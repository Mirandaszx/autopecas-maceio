import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { abrirBanco, COLECOES } from '../banco.js'

function bancoTemporario() {
  const pasta = mkdtempSync(join(tmpdir(), 'autopecas-banco-'))
  const banco = abrirBanco(join(pasta, 'teste.db'))
  return { banco, limpar: () => { banco.fechar(); rmSync(pasta, { recursive: true, force: true }) } }
}

test('banco novo começa com todas as coleções vazias', () => {
  const { banco, limpar } = bancoTemporario()
  assert.deepEqual(banco.lerTudo(), { parts: [], orders: [], movements: [], suppliers: [] })
  assert.deepEqual(COLECOES, ['parts', 'orders', 'movements', 'suppliers'])
  limpar()
})

test('salvar uma coleção substitui o conteúdo e preserva a ordem', () => {
  const { banco, limpar } = bancoTemporario()
  banco.salvarColecao('parts', [{ id: 'b', nome: 'Filtro' }, { id: 'a', nome: 'Pastilha' }])
  banco.salvarColecao('parts', [{ id: 'c', nome: 'Correia' }, { id: 'b', nome: 'Filtro 2' }])
  assert.deepEqual(banco.lerTudo().parts, [{ id: 'c', nome: 'Correia' }, { id: 'b', nome: 'Filtro 2' }])
  limpar()
})

test('os dados sobrevivem a fechar e reabrir o arquivo', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'autopecas-banco-'))
  const arquivo = join(pasta, 'teste.db')
  const primeiro = abrirBanco(arquivo)
  primeiro.salvarColecao('suppliers', [{ id: 's1', name: 'Alagoas Autopeças' }])
  primeiro.fechar()
  const segundo = abrirBanco(arquivo)
  assert.deepEqual(segundo.lerTudo().suppliers, [{ id: 's1', name: 'Alagoas Autopeças' }])
  segundo.fechar()
  rmSync(pasta, { recursive: true, force: true })
})

test('coleção desconhecida é recusada', () => {
  const { banco, limpar } = bancoTemporario()
  assert.throws(() => banco.salvarColecao('usuarios', []), /Coleção desconhecida/)
  limpar()
})

test('item sem id em texto é recusado e nada é gravado', () => {
  const { banco, limpar } = bancoTemporario()
  banco.salvarColecao('orders', [{ id: 'o1' }])
  assert.throws(() => banco.salvarColecao('orders', [{ id: 'o2' }, { nome: 'sem id' }]), /id/)
  assert.deepEqual(banco.lerTudo().orders, [{ id: 'o1' }])
  limpar()
})
