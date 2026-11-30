#!/usr/bin/env node
/**
 * Gera src/data/grafo.json e src/data/pontos.json a partir do OpenStreetMap (Overpass API).
 * Roda uma vez; o resultado vai para o repositório. Uso:
 *
 *   node scripts/gerar-grafo.mjs              (usa o cache em scripts/.cache, se houver)
 *   node scripts/gerar-grafo.mjs --atualizar  (busca de novo na Overpass)
 *   node scripts/gerar-grafo.mjs --manual     (testa o grafo manual de reserva)
 *
 * Depois de gerar, roda o mesmo algoritmo de rotas do app (src/features/rotas, em TypeScript;
 * o Node 24 executa .ts direto) e confere a GARANTIA DA DEMONSTRAÇÃO. Sai com erro se ela falhar.
 */
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { setDefaultAutoSelectFamily } from 'node:net'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { calcularRotas } from '../src/features/rotas/calcularRota.ts'
import { haversine } from '../src/features/rotas/geo.ts'
import { criarGrafo, noMaisProximo } from '../src/features/rotas/grafo.ts'
import { elementosManuais } from './grafo-manual.mjs'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..')
const ARQUIVO_CACHE = join(RAIZ, 'scripts/.cache/overpass.json')
const ARQUIVO_ATRIBUTOS = join(RAIZ, 'src/data/atributos-ruas.json')
const ARQUIVO_GRAFO = join(RAIZ, 'src/data/grafo.json')
const ARQUIVO_PONTOS = join(RAIZ, 'src/data/pontos.json')
const LIMITE_BYTES = 300 * 1024

// Centro histórico (leste estendido de -43.5945 para -43.5925: o Mercado Velho ficava colado na borda)
const CAIXA = { sul: -18.2475, oeste: -43.6075, norte: -18.2355, leste: -43.5925 }
const MARGEM_GRAUS = 0.0003 // ~33 m além da caixa, para as ruas da borda não ficarem cortadas no meio
const TIPOS_VIA = ['residential', 'living_street', 'pedestrian', 'footway', 'steps', 'unclassified', 'tertiary', 'secondary', 'service', 'path']
const PISO_LISO = new Set(['asphalt', 'paved', 'concrete', 'concrete:plates', 'concrete:lanes'])
const TOLERANCIA_SIMPLIFICACAO_M = 1.5

const ENDPOINT = 'https://overpass-api.de/api/interpreter'
// A Overpass recusa o User-Agent padrão; este é genérico (sem dados pessoais)
const USER_AGENT = 'sentevesperata-gerar-grafo/1.0 (trabalho academico; script executado uma vez)'
const ESPERAS_S = [5, 10, 20, 40, 80]

// Em algumas redes a escolha automática IPv4/IPv6 do fetch do Node expira (ETIMEDOUT)
// mesmo com o servidor acessível; o curl funciona. Desligar a escolha resolve.
setDefaultAutoSelectFamily(false)

const espera = (s) => new Promise((r) => setTimeout(r, s * 1000))
const arredondar = (v, casas = 6) => Number(v.toFixed(casas))

// ───────────────────────── 1. Dados do OSM ─────────────────────────

function montarConsulta() {
  const c = `${CAIXA.sul},${CAIXA.oeste},${CAIXA.norte},${CAIXA.leste}`
  return `[out:json][timeout:120];
(
  way["highway"~"^(${TIPOS_VIA.join('|')})$"](${c});
  nwr["amenity"="place_of_worship"]["name"~"Catedral"](${c});
  nwr["name"~"^Mercado Velho"](${c});
);
out body geom;`
}

async function consultarOverpass() {
  const corpo = new URLSearchParams({ data: montarConsulta() })
  for (let tentativa = 0; tentativa <= ESPERAS_S.length; tentativa++) {
    try {
      const resposta = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: corpo,
        signal: AbortSignal.timeout(150_000),
      })
      if (resposta.ok) return await resposta.json()
      if (![429, 502, 503, 504].includes(resposta.status)) throw new Error(`Overpass respondeu HTTP ${resposta.status}`)
      console.warn(`Overpass ocupada (HTTP ${resposta.status}).`)
    } catch (erro) {
      if (String(erro.message).startsWith('Overpass respondeu')) throw erro
      console.warn(`Falha na Overpass: ${erro.message}`)
    }
    if (tentativa < ESPERAS_S.length) {
      console.warn(`Tentando de novo em ${ESPERAS_S[tentativa]} s…`)
      await espera(ESPERAS_S[tentativa])
    }
  }
  throw new Error('Overpass indisponível depois de todas as tentativas')
}

async function obterElementos() {
  if (process.argv.includes('--manual')) {
    console.warn('⚠️  --manual: usando o grafo manual de reserva (teste).')
    return { elementos: elementosManuais(), manual: true }
  }
  const atualizar = process.argv.includes('--atualizar')
  if (!atualizar && existsSync(ARQUIVO_CACHE)) {
    console.log('Usando o cache da Overpass (scripts/.cache/overpass.json). Use --atualizar para buscar de novo.')
    return { elementos: JSON.parse(await readFile(ARQUIVO_CACHE, 'utf8')).elements, manual: false }
  }
  try {
    console.log('Consultando a Overpass API…')
    const dados = await consultarOverpass()
    await mkdir(dirname(ARQUIVO_CACHE), { recursive: true })
    await writeFile(ARQUIVO_CACHE, JSON.stringify(dados))
    return { elementos: dados.elements, manual: false }
  } catch (erro) {
    console.warn('\n⚠️  ' + erro.message)
    console.warn('⚠️  USANDO O GRAFO MANUAL (~25 nós sobre as ruas reais aproximadas). Avise o grupo.\n')
    return { elementos: elementosManuais(), manual: true }
  }
}

// ───────────────────────── 2. Marcos (por nome) ─────────────────────────

function centroDe(elemento) {
  if (elemento.type === 'node') return [elemento.lat, elemento.lon]
  if (elemento.center) return [elemento.center.lat, elemento.center.lon]
  const g = elemento.geometry ?? []
  if (g.length === 0) return null
  return [g.reduce((s, p) => s + p.lat, 0) / g.length, g.reduce((s, p) => s + p.lon, 0) / g.length]
}

/** Meio da linha formada pelas vias com este nome (ponto sobre a rua) */
function meioDaRua(elementos, nome) {
  const vias = elementos.filter((e) => e.type === 'way' && e.tags?.highway && e.tags?.name === nome && e.geometry)
  if (vias.length === 0) return null
  const pontos = vias.flatMap((v) => v.geometry.map((p) => [p.lat, p.lon]))
  const centro = [pontos.reduce((s, p) => s + p[0], 0) / pontos.length, pontos.reduce((s, p) => s + p[1], 0) / pontos.length]
  return pontos.reduce((melhor, p) => (haversine(p, centro) < haversine(melhor, centro) ? p : melhor))
}

function encontrarMarcos(elementos) {
  const aproximacoes = []
  const quitanda = meioDaRua(elementos, 'Rua da Quitanda')
  const catedralEl = elementos.find((e) => e.tags?.amenity === 'place_of_worship' && /Catedral/i.test(e.tags?.name ?? ''))
  const mercadoEl =
    elementos.find((e) => e.type === 'node' && /^Mercado Velho$/i.test(e.tags?.name ?? '')) ??
    elementos.find((e) => /^Mercado Velho/i.test(e.tags?.name ?? ''))
  const marcos = {
    quitanda: quitanda ?? (aproximacoes.push('Rua da Quitanda'), [-18.24515, -43.59678]),
    catedral: (catedralEl && centroDe(catedralEl)) ?? (aproximacoes.push('Catedral'), [-18.24468, -43.59749]),
    mercado: (mercadoEl && centroDe(mercadoEl)) ?? (aproximacoes.push('Mercado Velho'), [-18.24395, -43.59645]),
  }
  return { marcos, aproximacoes, nomes: { catedral: catedralEl?.tags?.name, mercado: mercadoEl?.tags?.name } }
}

// ───────────────────────── 3. Grafo ─────────────────────────

function dentroComMargem([lat, lng]) {
  return (
    lat >= CAIXA.sul - MARGEM_GRAUS &&
    lat <= CAIXA.norte + MARGEM_GRAUS &&
    lng >= CAIXA.oeste - MARGEM_GRAUS &&
    lng <= CAIXA.leste + MARGEM_GRAUS
  )
}

/** Corta cada via nos pontos fora da caixa: sobram pedaços só com pontos de dentro */
function pedacosDasVias(vias) {
  const pedacos = []
  for (const via of vias) {
    let atual = null
    via.nodes.forEach((idNo, i) => {
      const p = [via.geometry[i].lat, via.geometry[i].lon]
      if (dentroComMargem(p)) {
        if (!atual) {
          atual = { via, nos: [], pontos: [] }
          pedacos.push(atual)
        }
        atual.nos.push(idNo)
        atual.pontos.push(p)
      } else {
        atual = null
      }
    })
  }
  return pedacos.filter((p) => p.nos.length >= 2)
}

function interpretarInclinacao(valor) {
  if (!valor) return 'plana'
  const v = String(valor).trim().toLowerCase()
  const numero = /^(-?\d+(?:[.,]\d+)?)\s*%?$/.exec(v)
  if (numero) {
    const pct = Math.abs(Number(numero[1].replace(',', '.')))
    return pct < 5 ? 'plana' : pct <= 8 ? 'moderada' : 'ingreme'
  }
  if (['up', 'down', 'yes'].includes(v)) return 'moderada'
  return 'plana'
}

/** Douglas–Peucker em metros (projeção local), mantendo as pontas */
function simplificar(pontos, tolerancia) {
  if (pontos.length <= 2) return pontos
  const lat0 = (pontos[0][0] * Math.PI) / 180
  const xy = pontos.map(([lat, lng]) => [lng * 111_320 * Math.cos(lat0), lat * 110_574])
  const manter = new Array(pontos.length).fill(false)
  manter[0] = manter[pontos.length - 1] = true
  const pilha = [[0, pontos.length - 1]]
  while (pilha.length) {
    const [a, b] = pilha.pop()
    let maior = 0
    let indice = -1
    const [ax, ay] = xy[a]
    const [bx, by] = xy[b]
    const dx = bx - ax
    const dy = by - ay
    const comp2 = dx * dx + dy * dy
    for (let i = a + 1; i < b; i++) {
      const [px, py] = xy[i]
      const t = comp2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / comp2))
      const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
      if (d > maior) {
        maior = d
        indice = i
      }
    }
    if (maior > tolerancia && indice > 0) {
      manter[indice] = true
      pilha.push([a, indice], [indice, b])
    }
  }
  return pontos.filter((_, i) => manter[i])
}

function comprimento(pontos) {
  let total = 0
  for (let i = 1; i < pontos.length; i++) total += haversine(pontos[i - 1], pontos[i])
  return total
}

function construirGrafo(elementos, atributos) {
  const vias = elementos.filter(
    (e) => e.type === 'way' && TIPOS_VIA.includes(e.tags?.highway) && Array.isArray(e.nodes) && Array.isArray(e.geometry),
  )
  const pedacos = pedacosDasVias(vias)

  // Nó do grafo = ponta de pedaço ou nó OSM usado mais de uma vez (interseção)
  const usos = new Map()
  for (const p of pedacos) for (const id of p.nos) usos.set(id, (usos.get(id) ?? 0) + 1)
  const ehNoDoGrafo = (pedaco, i) => i === 0 || i === pedaco.nos.length - 1 || usos.get(pedaco.nos[i]) > 1

  const coordenadas = new Map()
  const arestas = []
  const idsUsados = new Set()
  const sobrescritas = atributos.ruas ?? {}
  const ruasSobrescritas = new Set()

  for (const pedaco of pedacos) {
    const tags = pedaco.via.tags
    const nome = tags.name ?? ''
    const extra = sobrescritas[nome]
    if (extra) ruasSobrescritas.add(nome)
    let inicio = 0
    for (let i = 1; i < pedaco.nos.length; i++) {
      if (!ehNoDoGrafo(pedaco, i)) continue
      const a = pedaco.nos[inicio]
      const b = pedaco.nos[i]
      const pontos = pedaco.pontos.slice(inicio, i + 1)
      inicio = i
      if (a === b) continue // laço fechado sem outra saída: não serve para rota
      coordenadas.set(a, pontos[0])
      coordenadas.set(b, pontos[pontos.length - 1])
      let id = `w${pedaco.via.id}-${a}-${b}`
      for (let n = 2; idsUsados.has(id); n++) id = `w${pedaco.via.id}-${a}-${b}-${n}`
      idsUsados.add(id)
      arestas.push({
        id,
        a,
        b,
        nome,
        comprimento: comprimento(pontos),
        piso: extra?.piso ?? (PISO_LISO.has(tags.surface) ? 'asfalto' : 'pe_de_moleque'),
        degraus: tags.highway === 'steps',
        inclinacao: extra?.inclinacao ?? interpretarInclinacao(tags.incline),
        pontos,
      })
    }
  }

  // Maior componente conexo
  const vizinhos = new Map()
  for (const e of arestas) {
    if (!vizinhos.has(e.a)) vizinhos.set(e.a, [])
    if (!vizinhos.has(e.b)) vizinhos.set(e.b, [])
    vizinhos.get(e.a).push(e.b)
    vizinhos.get(e.b).push(e.a)
  }
  const componente = new Map()
  let maior = { id: -1, tamanho: 0 }
  let proximo = 0
  for (const inicioNo of vizinhos.keys()) {
    if (componente.has(inicioNo)) continue
    const id = proximo++
    const fila = [inicioNo]
    componente.set(inicioNo, id)
    let tamanho = 0
    while (fila.length) {
      const no = fila.pop()
      tamanho++
      for (const v of vizinhos.get(no)) {
        if (!componente.has(v)) {
          componente.set(v, id)
          fila.push(v)
        }
      }
    }
    if (tamanho > maior.tamanho) maior = { id, tamanho }
  }

  const indice = new Map()
  const nos = []
  const arestasFinais = []
  for (const e of arestas) {
    if (componente.get(e.a) !== maior.id) continue
    for (const no of [e.a, e.b]) {
      if (!indice.has(no)) {
        indice.set(no, nos.length)
        const [lat, lng] = coordenadas.get(no)
        nos.push([arredondar(lat), arredondar(lng)])
      }
    }
    arestasFinais.push({
      id: e.id,
      de: indice.get(e.a),
      para: indice.get(e.b),
      nome: e.nome,
      comprimento: arredondar(e.comprimento, 1),
      piso: e.piso,
      degraus: e.degraus,
      inclinacao: e.inclinacao,
      geometria: simplificar(e.pontos, TOLERANCIA_SIMPLIFICACAO_M).map(([lat, lng]) => [arredondar(lat), arredondar(lng)]),
    })
  }

  const naoEncontradas = Object.keys(sobrescritas).filter((nome) => !ruasSobrescritas.has(nome))
  return { nos, arestas: arestasFinais, componentes: proximo, descartadas: arestas.length - arestasFinais.length, naoEncontradas }
}

// ───────────────────────── 4. Pontos (dados de demonstração) ─────────────────────────

const M_POR_GRAU_LAT = 110_574
const mPorGrauLng = (lat) => 111_320 * Math.cos((lat * Math.PI) / 180)

/** Desloca um ponto em metros (norte e leste positivos) */
function deslocar([lat, lng], norte, leste) {
  return [lat + norte / M_POR_GRAU_LAT, lng + leste / mPorGrauLng(lat)]
}

/** Retângulo pequeno (largura × altura em metros) centrado no ponto */
function retangulo(centro, largura, altura) {
  const cantos = [
    [altura / 2, -largura / 2],
    [altura / 2, largura / 2],
    [-altura / 2, largura / 2],
    [-altura / 2, -largura / 2],
  ]
  return cantos.map(([n, l]) => deslocar(centro, n, l).map((v) => arredondar(v)))
}

function definirPontos(marcos, elementos) {
  const rua = (nome, reserva) => meioDaRua(elementos, nome) ?? reserva
  const q = marcos.quitanda
  return {
    origem: {
      id: 'origem',
      tipo: 'origem',
      nome: 'Você está aqui',
      descricao: 'Posição simulada do evento, ao lado do Mercado Velho.',
      perto: marcos.mercado,
    },
    pontos: [
      {
        id: 'apresentacao',
        tipo: 'apresentacao',
        nome: 'Vesperata: Rua da Quitanda',
        descricao: 'Local da apresentação. Os músicos tocam das sacadas dos casarões.',
        chegada: 'à Rua da Quitanda, local da apresentação',
        perto: q,
      },
      {
        id: 'zona-libras',
        tipo: 'zona',
        nome: 'Zona Libras: visão do intérprete',
        descricao: 'De frente para o telão com a intérprete de Libras. Boa visão das sacadas.',
        chegada: 'à Zona Libras',
        centro: deslocar(q, 12, -14),
        tamanho: [40, 24],
      },
      {
        id: 'zona-acessivel',
        tipo: 'zona',
        nome: 'Zona acessível: espaço para cadeiras de rodas',
        descricao: 'Piso mais regular e espaço reservado para cadeiras de rodas e acompanhantes.',
        chegada: 'à Zona acessível',
        // Na junção da Rua do Carmo mais perto da Quitanda (o fim da rota acessível da demonstração)
        juncao: { rua: 'Rua do Carmo', perto: q, norte: 4, leste: -6 },
        tamanho: [40, 24],
      },
      {
        id: 'zona-tranquila',
        tipo: 'zona',
        nome: 'Zona tranquila: menos ruído',
        descricao: 'Mais afastada das caixas de som e da multidão. Boa para quem precisa de calma.',
        chegada: 'à Zona tranquila',
        centro: deslocar(marcos.catedral, -18, -10),
        tamanho: [36, 22],
      },
      {
        id: 'descanso-catedral',
        tipo: 'descanso',
        nome: 'Bancos do adro da Catedral',
        descricao: 'Bancos à sombra, ao lado da Catedral.',
        chegada: 'aos bancos do adro da Catedral',
        perto: deslocar(marcos.catedral, 0, 22),
      },
      {
        id: 'descanso-jk',
        tipo: 'descanso',
        nome: 'Praça JK',
        descricao: 'Praça pequena com bancos e pouco movimento.',
        chegada: 'à Praça JK',
        perto: rua('Praça JK', deslocar(q, 120, -60)),
      },
      {
        id: 'descanso-dom-joaquim',
        tipo: 'descanso',
        nome: 'Praça Dom Joaquim',
        descricao: 'Bancos e espaço amplo para esperar o início.',
        chegada: 'à Praça Dom Joaquim',
        perto: rua('Praça Dom Joaquim', deslocar(marcos.catedral, -40, -60)),
      },
      {
        id: 'descanso-mercado',
        tipo: 'descanso',
        nome: 'Bancos do Mercado Velho',
        descricao: 'Área coberta com bancos. Boa em caso de chuva.',
        chegada: 'aos bancos do Mercado Velho',
        perto: deslocar(marcos.mercado, -12, 8),
      },
      {
        id: 'banheiro-acessivel',
        tipo: 'banheiro',
        nome: 'Banheiro acessível',
        descricao: 'Banheiro com barras de apoio e porta larga, no Mercado Velho.',
        chegada: 'ao banheiro acessível',
        perto: deslocar(marcos.mercado, 10, 15),
      },
    ],
  }
}

/** Nó de uma rua (pelo nome) mais perto de um ponto: a zona fica presa a uma junção conhecida */
function noDaRua(grafo, rua, perto) {
  let melhor = null
  for (const a of grafo.dados.arestas) {
    if (a.nome !== rua) continue
    for (const no of [a.de, a.para]) {
      const d = haversine(grafo.dados.nos[no], perto)
      if (!melhor || d < melhor.d) melhor = { no, d }
    }
  }
  if (!melhor) throw new Error(`Rua "${rua}" não está no grafo`)
  return melhor.no
}

function prepararPontos(base, grafo) {
  const fixar = (p) => {
    if (p.juncao) {
      const noJuncao = noDaRua(grafo, p.juncao.rua, p.juncao.perto)
      p = { ...p, centro: deslocar(grafo.dados.nos[noJuncao], p.juncao.norte, p.juncao.leste), noFixo: noJuncao }
    }
    const centro = p.centro ?? p.perto
    const no = p.noFixo ?? noMaisProximo(grafo, centro)
    // A origem fica exatamente sobre um nó do grafo (é dali que a rota parte)
    const posicao = p.tipo === 'origem' ? grafo.dados.nos[no] : centro
    const saida = {
      id: p.id,
      tipo: p.tipo,
      nome: p.nome,
      descricao: p.descricao,
      ...(p.chegada ? { chegada: p.chegada } : {}),
      lat: arredondar(posicao[0]),
      lng: arredondar(posicao[1]),
      no,
    }
    if (p.tamanho) saida.poligono = retangulo(p.centro, p.tamanho[0], p.tamanho[1])
    return saida
  }
  return { origem: fixar(base.origem), pontos: base.pontos.map(fixar) }
}

// ───────────────────────── 5. Garantia da demonstração ─────────────────────────

function descreverRota(rota) {
  const ruas = []
  for (const p of rota.passos) {
    const nome = p.aresta.nome || '(viela)'
    const ultima = ruas[ruas.length - 1]
    if (ultima && ultima.nome === nome) ultima.metros += p.aresta.comprimento
    else ruas.push({ nome, metros: p.aresta.comprimento })
  }
  return ruas.map((r) => `${r.nome} (${Math.round(r.metros)} m)`).join(' → ')
}

function comprimentoEmComum(a, b) {
  const ids = new Set(b.passos.map((p) => p.aresta.id))
  return a.passos.filter((p) => ids.has(p.aresta.id)).reduce((s, p) => s + p.aresta.comprimento, 0)
}

function verificarDemonstracao(grafo, origem, destino) {
  const base = { grafo, origem: origem.no, destino: destino.no, chegada: destino.chegada }
  const cadeirante = calcularRotas({ ...base, perfil: 'cadeirante_idoso' })
  const turista = calcularRotas({ ...base, perfil: 'turista' })
  const curta = cadeirante.maisCurta
  const acessivel = cadeirante.rota
  const falhas = []

  console.log(`\nDEMONSTRAÇÃO: ${origem.nome} → ${destino.nome}`)
  if (!curta || !acessivel) {
    console.log('  Sem rota!')
    return { ok: false, falhas: ['sem rota entre a origem e o destino'] }
  }
  console.log(`  Mais curta (turista): ${Math.round(curta.comprimento)} m · ${descreverRota(curta)}`)
  console.log(
    `    pé-de-moleque ${Math.round(curta.metrosPeDeMoleque)} m · íngremes ${curta.ladeirasIngremes} · degraus ${curta.degraus}`,
  )
  console.log(`  Acessível (cadeirante_idoso): ${Math.round(acessivel.comprimento)} m · ${descreverRota(acessivel)}`)
  console.log(
    `    pé-de-moleque ${Math.round(acessivel.metrosPeDeMoleque)} m · íngremes ${acessivel.ladeirasIngremes} · degraus ${acessivel.degraus}`,
  )
  const razao = acessivel.comprimento / curta.comprimento
  const emComum = comprimentoEmComum(acessivel, curta) / acessivel.comprimento
  console.log(`  Razão de comprimento: ${razao.toFixed(2)} · em comum com a mais curta: ${Math.round(emComum * 100)}%`)

  if (!turista.mesmaRota) falhas.push('a rota do turista deveria ser a mais curta')
  if (curta.metrosPeDeMoleque === 0 && curta.ladeirasIngremes === 0) falhas.push('(a) a mais curta não passa por pé-de-moleque nem ladeira íngreme')
  if (cadeirante.semCaminhoAcessivel) falhas.push('(b) a rota do cadeirante caiu no FA1')
  if (razao > 1.8) falhas.push(`(b) a rota acessível é ${razao.toFixed(2)}× a mais curta (máximo 1,8)`)
  if (acessivel.degraus > 0 || acessivel.ladeirasIngremes > 0) falhas.push('(b) a rota acessível tem degraus ou ladeira íngreme')
  if (acessivel.metrosPeDeMoleque > 0) console.log(`  Aviso: a rota acessível ainda tem ${Math.round(acessivel.metrosPeDeMoleque)} m de pé-de-moleque (meta: 0)`)
  if (emComum > 0.5) falhas.push(`(c) só ${Math.round((1 - emComum) * 100)}% da rota acessível é diferente da mais curta`)

  // (d) Bloqueio de cada aresta da rota acessível
  console.log('  Bloqueando cada aresta da rota acessível (obstáculo confirmado):')
  const candidatas = []
  acessivel.passos.forEach((p, i) => {
    const r = calcularRotas({ ...base, perfil: 'cadeirante_idoso', obstaculos: [{ aresta_id: p.aresta.id, status: 'confirmado' }] })
    const ok = r.rota && !r.semCaminhoAcessivel
    const texto = ok
      ? `${Math.round(r.rota.comprimento)} m (${(r.rota.comprimento / curta.comprimento).toFixed(2)}× a mais curta)`
      : r.semCaminhoAcessivel
        ? 'só pelo FA1'
        : 'sem rota'
    console.log(`    ${ok ? '✓' : '✗'} ${p.aresta.id} ${p.aresta.nome || '(viela)'} ${Math.round(p.aresta.comprimento)} m → ${texto}`)
    const ponta = i === 0 || i === acessivel.passos.length - 1
    if (ok && !ponta) candidatas.push({ passo: p, rota: r.rota })
  })
  // Aresta da demonstração do Prompt 7: a mais longa com alternativa razoável (≤ 2,5× a mais curta)
  const escolhida = candidatas
    .filter((c) => c.rota.comprimento <= 2.5 * curta.comprimento)
    .sort((a, b) => b.passo.aresta.comprimento - a.passo.aresta.comprimento)[0]
  if (!escolhida) {
    falhas.push('(d) nenhuma aresta do meio da rota acessível tem alternativa razoável se for bloqueada')
  } else {
    console.log(
      `  Aresta de demonstração (Prompt 7): ${escolhida.passo.aresta.id} (${escolhida.passo.aresta.nome || 'viela'})\n` +
        `  Terceira alternativa: ${Math.round(escolhida.rota.comprimento)} m · ${descreverRota(escolhida.rota)}`,
    )
  }

  return { ok: falhas.length === 0, falhas, arestaObstaculo: escolhida?.passo.aresta.id ?? null, curta, acessivel }
}

// ───────────────────────── Execução ─────────────────────────

const { elementos, manual } = await obterElementos()
const atributos = JSON.parse(await readFile(ARQUIVO_ATRIBUTOS, 'utf8'))
const { marcos, aproximacoes, nomes } = encontrarMarcos(elementos)
console.log('Marcos:')
console.log(`  Rua da Quitanda: ${marcos.quitanda.map((v) => v.toFixed(6)).join(', ')}`)
console.log(`  Catedral: ${marcos.catedral.map((v) => v.toFixed(6)).join(', ')} (${nomes.catedral ?? 'aproximação'})`)
console.log(`  Mercado Velho: ${marcos.mercado.map((v) => v.toFixed(6)).join(', ')} (${nomes.mercado ?? 'aproximação'})`)
if (aproximacoes.length) console.warn(`⚠️  Não achei pelo nome: ${aproximacoes.join(', ')} (usei aproximação)`)

const construido = construirGrafo(elementos, atributos)
if (construido.naoEncontradas.length) console.warn(`⚠️  Ruas de atributos-ruas.json não encontradas: ${construido.naoEncontradas.join(', ')}`)

const grafoDados = {
  fonte: '© colaboradores do OpenStreetMap (ODbL), via Overpass API' + (manual ? ' — GRAFO MANUAL APROXIMADO' : ''),
  aviso: 'Gerado por scripts/gerar-grafo.mjs. Piso e inclinação de algumas ruas vêm de src/data/atributos-ruas.json (atributos de demonstração).',
  geradoEm: new Date().toISOString().slice(0, 10),
  caixa: CAIXA,
  nos: construido.nos,
  arestas: construido.arestas,
}
const textoGrafo = JSON.stringify(grafoDados)
const bytes = Buffer.byteLength(textoGrafo)
console.log(
  `\nGrafo: ${grafoDados.nos.length} nós, ${grafoDados.arestas.length} arestas ` +
    `(${construido.componentes} componentes; ${construido.descartadas} arestas fora do maior), ${(bytes / 1024).toFixed(1)} KB`,
)
if (bytes > LIMITE_BYTES) throw new Error(`grafo.json passou de 300 KB (${(bytes / 1024).toFixed(1)} KB)`)
if (grafoDados.arestas.length === 0) throw new Error('O grafo ficou vazio: confira os dados da Overpass ou o grafo manual')

const grafo = criarGrafo(grafoDados)
const { origem, pontos } = prepararPontos(definirPontos(marcos, elementos), grafo)
const destino = pontos.find((p) => p.id === 'zona-acessivel')
const verificacao = verificarDemonstracao(grafo, origem, destino)

await writeFile(ARQUIVO_GRAFO, textoGrafo + '\n')
await writeFile(
  ARQUIVO_PONTOS,
  JSON.stringify(
    {
      aviso: 'Dados de demonstração: posição simulada, zonas, descansos e banheiro não representam o evento real.',
      origem,
      pontos,
      demonstracao: { origem: origem.id, destino: destino.id, arestaObstaculo: verificacao.arestaObstaculo },
    },
    null,
    2,
  ) + '\n',
)
console.log(`\nGravados: src/data/grafo.json e src/data/pontos.json`)

if (!verificacao.ok) {
  console.error('\n✗ GARANTIA DA DEMONSTRAÇÃO FALHOU:')
  for (const f of verificacao.falhas) console.error('  - ' + f)
  console.error('Ajuste src/data/atributos-ruas.json (ou a posição da Zona acessível) e rode de novo.')
  process.exit(1)
}
console.log('\n✓ Garantia da demonstração OK')
