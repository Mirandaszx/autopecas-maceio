import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

/**
 * Banco SQLite do AutoPeças. Cada coleção do frontend vira uma tabela com
 * id, posição (ordem da lista), o registro em JSON e a data da última gravação.
 * Simples de propósito: o frontend envia a coleção inteira e ela é substituída numa transação.
 */
const TABELAS = {
  parts: 'pecas',
  orders: 'ordens_servico',
  movements: 'movimentacoes',
  suppliers: 'fornecedores',
}
export const COLECOES = Object.keys(TABELAS)

export function abrirBanco(arquivo) {
  mkdirSync(dirname(arquivo), { recursive: true })
  const db = new DatabaseSync(arquivo)
  db.exec('PRAGMA journal_mode = WAL')
  for (const tabela of Object.values(TABELAS)) {
    db.exec(`CREATE TABLE IF NOT EXISTS ${tabela} (
      id TEXT PRIMARY KEY,
      posicao INTEGER NOT NULL,
      dados TEXT NOT NULL,
      atualizado_em TEXT NOT NULL DEFAULT (datetime('now'))
    )`)
  }

  function tabelaDe(colecao) {
    const tabela = TABELAS[colecao]
    if (!tabela) throw new Error(`Coleção desconhecida: ${colecao}`)
    return tabela
  }

  function lerTudo() {
    return Object.fromEntries(COLECOES.map(colecao => [colecao,
      db.prepare(`SELECT dados FROM ${tabelaDe(colecao)} ORDER BY posicao`).all().map(linha => JSON.parse(linha.dados))]))
  }

  function salvarColecao(colecao, itens) {
    const tabela = tabelaDe(colecao)
    if (!Array.isArray(itens)) throw new Error('A coleção deve ser uma lista.')
    itens.forEach((item, posicao) => {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id) {
        throw new Error(`Item ${posicao + 1} sem id em texto.`)
      }
    })
    const inserir = db.prepare(`INSERT INTO ${tabela} (id, posicao, dados) VALUES (?, ?, ?)`)
    db.exec('BEGIN')
    try {
      db.exec(`DELETE FROM ${tabela}`)
      itens.forEach((item, posicao) => inserir.run(item.id, posicao, JSON.stringify(item)))
      db.exec('COMMIT')
    } catch (erro) {
      db.exec('ROLLBACK')
      throw erro
    }
  }

  return { lerTudo, salvarColecao, fechar: () => db.close() }
}
