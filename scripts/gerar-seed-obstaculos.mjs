/**
 * Gera supabase/seed_obstaculos.sql: 8 obstáculos de demonstração sobre arestas reais do grafo.
 *
 * - 1 deles fica numa aresta da rota acessível da demonstração (Mercado Velho → Zona acessível,
 *   perfil cadeirante): a mesma aresta de pontos.json → demonstracao.arestaObstaculo.
 * - Os outros 7 ficam espalhados, longe das rotas da demonstração (não mudam o que se vê na tela).
 * - O script confere, com o mesmo algoritmo do app, que:
 *   a) com os 8 pendentes, a rota do cadeirante ainda passa pela aresta da demonstração;
 *   b) com ela confirmada, existe uma alternativa razoável (sem cair no FA1);
 *   c) nenhum dos outros 7 está nessas rotas.
 *
 * Uso: node scripts/gerar-seed-obstaculos.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { criarGrafo } from '../src/features/rotas/grafo.ts'
import { calcularRotas } from '../src/features/rotas/calcularRota.ts'
import { acumular, haversine, pontoNaDistancia } from '../src/features/rotas/geo.ts'

const raiz = (caminho) => fileURLToPath(new URL(`../${caminho}`, import.meta.url))
const grafo = criarGrafo(JSON.parse(readFileSync(raiz('src/data/grafo.json'), 'utf8')))
const pontos = JSON.parse(readFileSync(raiz('src/data/pontos.json'), 'utf8'))

const destino = pontos.pontos.find((p) => p.id === pontos.demonstracao.destino)
const ARESTA_DEMO = pontos.demonstracao.arestaObstaculo
const origem = [pontos.origem.lat, pontos.origem.lng]
const base = { grafo, origem: pontos.origem.no, destino: destino.no, chegada: destino.chegada }
const ids = (r) => (r?.passos ?? []).map((p) => p.aresta.id)
const arestas = grafo.dados.arestas

function falhar(msg) {
  console.error(`✗ ${msg}`)
  process.exit(1)
}

/** Ponto no meio da aresta (sobre a rua) */
function meio(aresta) {
  const acumuladas = acumular(aresta.geometria)
  const [lat, lng] = pontoNaDistancia(aresta.geometria, acumuladas, acumuladas[acumuladas.length - 1] / 2)
  return [Number(lat.toFixed(6)), Number(lng.toFixed(6))]
}

// ── Arestas que os outros 7 não podem tocar: todas as rotas da demonstração ──
const proibidas = new Set([ARESTA_DEMO])
for (const perfil of ['cadeirante_idoso', 'cego', 'turista', 'surdo']) {
  for (const status of [undefined, 'pendente', 'confirmado']) {
    const r = calcularRotas({ ...base, perfil, obstaculos: status ? [{ aresta_id: ARESTA_DEMO, status }] : [] })
    for (const id of [...ids(r.rota), ...ids(r.maisCurta)]) proibidas.add(id)
  }
}
// Nem encostar nelas: arestas que compartilham um nó com as proibidas também ficam de fora
const nosProibidos = new Set()
for (const id of proibidas) {
  const a = arestas[grafo.indicePorId.get(id)]
  nosProibidos.add(a.de)
  nosProibidos.add(a.para)
}

// ── Os outros 7: um por rua, espalhados (≥ 140 m entre si), até ~650 m da posição simulada ──
const OUTROS = [
  { categoria: 'buraco', descricao: 'Buraco fundo no meio da calçada, perto do meio-fio.' },
  { categoria: 'degrau', descricao: 'Degrau alto na entrada da calçada, sem rampa ao lado.' },
  { categoria: 'sem_rampa', descricao: 'Esquina sem rampa: o meio-fio é alto dos dois lados.' },
  { categoria: 'rua_lotada', descricao: 'Muita gente parada na rua para ver as sacadas.' },
  { categoria: 'mesa_calcada', descricao: 'Cadeiras de bar ocupam a calçada até a esquina.' },
  { categoria: 'outro', descricao: 'Cavalete de obra no caminho, com fita de isolamento.' },
  { categoria: 'buraco', descricao: 'Pedras soltas no calçamento formam um buraco.' },
]

const demo = arestas[grafo.indicePorId.get(ARESTA_DEMO)]
const escolhidas = [{ aresta: demo, ponto: meio(demo) }]
const candidatas = arestas
  .filter((a) => a.nome && a.comprimento >= 20 && !proibidas.has(a.id) && !nosProibidos.has(a.de) && !nosProibidos.has(a.para))
  .map((a) => ({ aresta: a, ponto: meio(a) }))
  .filter((c) => haversine(c.ponto, origem) <= 650)
  // Ordem estável: das mais perto às mais longe da posição simulada
  .sort((x, y) => haversine(x.ponto, origem) - haversine(y.ponto, origem))

for (const c of candidatas) {
  if (escolhidas.length === 1 + OUTROS.length) break
  if (escolhidas.some((e) => e.aresta.nome === c.aresta.nome)) continue
  if (escolhidas.some((e) => haversine(e.ponto, c.ponto) < 140)) continue
  escolhidas.push(c)
}
if (escolhidas.length < 1 + OUTROS.length) falhar(`Só achei ${escolhidas.length - 1} arestas para os outros obstáculos`)

const obstaculos = [
  {
    ...escolhidas[0],
    categoria: 'mesa_calcada',
    descricao: 'Mesas e cadeiras de bar ocupam a calçada inteira. Não passa cadeira de rodas.',
  },
  ...OUTROS.map((o, i) => ({ ...escolhidas[i + 1], ...o })),
]

// ── Conferências com o mesmo algoritmo do app ──
const todosPendentes = obstaculos.map((o) => ({ aresta_id: o.aresta.id, status: 'pendente' }))
const comDemoConfirmado = todosPendentes.map((o) => (o.aresta_id === ARESTA_DEMO ? { ...o, status: 'confirmado' } : o))
const outrosIds = new Set(obstaculos.slice(1).map((o) => o.aresta.id))

const antes = calcularRotas({ ...base, perfil: 'cadeirante_idoso', obstaculos: todosPendentes })
if (!ids(antes.rota).includes(ARESTA_DEMO)) falhar('Com os 8 pendentes, a rota do cadeirante não passa mais pela aresta da demonstração')
const naRota = obstaculos.filter((o) => ids(antes.rota).includes(o.aresta.id))
if (naRota.length !== 1) falhar(`Esperava 1 obstáculo na rota acessível; há ${naRota.length}`)

for (const perfil of ['cadeirante_idoso', 'cego']) {
  const depois = calcularRotas({ ...base, perfil, obstaculos: comDemoConfirmado })
  if (!depois.rota) falhar(`${perfil}: sem rota com o obstáculo confirmado`)
  if (depois.semCaminhoAcessivel) falhar(`${perfil}: confirmar o obstáculo cai no FA1`)
  if (ids(depois.rota).includes(ARESTA_DEMO)) falhar(`${perfil}: a rota ainda passa pelo obstáculo confirmado`)
  if (ids(depois.rota).some((id) => outrosIds.has(id))) falhar(`${perfil}: a rota nova passa por outro obstáculo`)
  const razao = depois.rota.comprimento / antes.rota.comprimento
  if (perfil === 'cadeirante_idoso' && razao > 1.5) falhar(`A alternativa é ${Math.round(razao * 100)}% da rota original`)
  console.log(
    `✓ ${perfil}: com o obstáculo confirmado, rota de ${Math.round(depois.rota.comprimento)} m ` +
      `(antes ${Math.round(calcularRotas({ ...base, perfil, obstaculos: todosPendentes }).rota.comprimento)} m), sem FA1`,
  )
}
console.log(`✓ Rota acessível (cadeirante, ${Math.round(antes.rota.comprimento)} m) passa por 1 obstáculo: ${demo.nome}`)

// ── SQL ──
const sql = (texto) => `'${texto.replace(/'/g, "''")}'`
const linhas = obstaculos.map((o, i) => {
  const minutos = [6, 14, 22, 9, 31, 18, 40, 27][i]
  const local = `${o.aresta.nome}, ${Math.round(haversine(o.ponto, origem))} m da posição simulada`
  return (
    `  -- ${i + 1}. ${o.categoria} · ${local}${i === 0 ? ' · NA ROTA ACESSÍVEL DA DEMONSTRAÇÃO' : ''}\n` +
    `  (${sql(o.categoria)}, ${sql(o.descricao)}, ${o.ponto[0]}, ${o.ponto[1]}, ${sql(o.aresta.id)}, now() - interval '${minutos} minutes')`
  )
})

const saida = `-- =====================================================================
-- SenteVesperata — obstáculos de demonstração (8, sem foto, semente = true)
-- Gerado por scripts/gerar-seed-obstaculos.mjs a partir de src/data/grafo.json.
-- Rodar no SQL Editor do Supabase depois do schema, do seed e da migração 001.
-- Pode rodar de novo: apaga os obstáculos de demonstração antigos (e as validações deles).
-- Precisa de uma conta de administrador (perfis.is_admin = true): ela aparece como quem reportou.
--
-- O 1º obstáculo fica na rota acessível da demonstração (Mercado Velho → Zona acessível,
-- perfil cadeirante). Confirmado (2 pessoas), a rota desvia por um caminho de tamanho parecido.
-- Os outros 7 ficam longe das rotas da demonstração.
-- =====================================================================

begin;

do $$
begin
  if not exists (select 1 from public.perfis where is_admin) then
    raise exception 'Nenhum administrador encontrado. Crie uma conta no app e rode: update public.perfis set is_admin = true where id = ''<id da conta>'';';
  end if;
end $$;

delete from public.obstaculos where semente = true;

insert into public.obstaculos (categoria, descricao, lat, lng, aresta_id, criado_em, reportado_por, semente)
select v.categoria, v.descricao, v.lat, v.lng, v.aresta_id, v.criado_em,
       (select id from public.perfis where is_admin order by criado_em limit 1), true
from (values
${linhas.join(',\n')}
) as v(categoria, descricao, lat, lng, aresta_id, criado_em);

commit;

-- Conferência: deve listar 8 linhas pendentes
select id, categoria, status, confirmacoes, aresta_id from public.obstaculos where semente order by id;
`

writeFileSync(raiz('supabase/seed_obstaculos.sql'), saida)
console.log('✓ supabase/seed_obstaculos.sql gerado')
for (const o of obstaculos) console.log(`  ${o.categoria.padEnd(12)} ${o.aresta.nome} (${Math.round(haversine(o.ponto, origem))} m)`)
