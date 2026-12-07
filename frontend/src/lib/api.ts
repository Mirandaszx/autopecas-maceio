/**
 * Cliente da API com SQLite (pasta backend/). Em desenvolvimento o Vite repassa /api para o servidor.
 * Falhas nunca lançam: quem chama decide continuar só com o navegador.
 */
export const COLECOES = ['parts', 'orders', 'movements', 'suppliers'] as const
export type Colecao = typeof COLECOES[number]
export type DadosServidor = Record<Colecao, unknown[]>

const TEMPO_LIMITE_MS = 3000

/** Lê todas as coleções do banco; `null` quando o servidor não responde. */
export async function carregarDoServidor(): Promise<DadosServidor | null> {
  try {
    const resposta = await fetch('/api/dados', { signal: AbortSignal.timeout(TEMPO_LIMITE_MS) })
    if (!resposta.ok) return null
    const dados = await resposta.json()
    return COLECOES.every(colecao => Array.isArray(dados?.[colecao])) ? dados : null
  } catch {
    return null
  }
}

/** Substitui uma coleção no banco; `false` quando não conseguiu gravar. */
export async function salvarNoServidor(colecao: Colecao, itens: unknown[]): Promise<boolean> {
  try {
    const resposta = await fetch(`/api/dados/${colecao}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(itens),
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    })
    return resposta.ok
  } catch {
    return false
  }
}
