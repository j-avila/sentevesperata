import type { PerfilUsuario, StatusObstaculo } from '@/lib/database.types'

/**
 * Tipos do grafo de ruas (src/data/grafo.json, gerado por scripts/gerar-grafo.mjs) e das rotas.
 * Este módulo e os vizinhos são TypeScript puro, sem React: o script de dados roda o mesmo
 * algoritmo direto no Node para garantir a demonstração. Por isso os imports entre eles são
 * relativos e com extensão .ts.
 */

export type Piso = 'asfalto' | 'pe_de_moleque'
export type Inclinacao = 'plana' | 'moderada' | 'ingreme'
/** [latitude, longitude] */
export type Coordenada = [number, number]

export interface ArestaDados {
  /** Estável entre gerações: w{via OSM}-{nó OSM A}-{nó OSM B} */
  id: string
  /** Índices em GrafoDados.nos */
  de: number
  para: number
  /** Vazio = rua sem nome ("viela") */
  nome: string
  /** Metros (haversine) */
  comprimento: number
  piso: Piso
  degraus: boolean
  inclinacao: Inclinacao
  /** Do nó "de" ao nó "para", inclusive */
  geometria: Coordenada[]
}

export interface GrafoDados {
  fonte: string
  aviso: string
  geradoEm: string
  caixa: { sul: number; oeste: number; norte: number; leste: number }
  /** Índice = id do nó */
  nos: Coordenada[]
  arestas: ArestaDados[]
}

export interface ObstaculoRota {
  aresta_id: string
  status: StatusObstaculo
}

/** Uma aresta percorrida, no sentido da caminhada */
export interface Passo {
  aresta: ArestaDados
  /** true = percorrida de "para" até "de" */
  invertida: boolean
}

export type TipoManobra = 'inicio' | 'frente' | 'direita' | 'esquerda' | 'retorno' | 'chegada'

export interface Instrucao {
  tipo: TipoManobra
  texto: string
  /** Distância (m) desde o início da rota até o ponto desta instrução */
  distanciaInicio: number
  /** Metros a seguir depois da manobra (0 na chegada) */
  metros: number
  ponto: Coordenada
}

export interface RotaCalculada {
  passos: Passo[]
  geometria: Coordenada[]
  /** Distância acumulada (m) em cada ponto da geometria */
  acumuladas: number[]
  comprimento: number
  minutos: number
  metrosPeDeMoleque: number
  ladeirasIngremes: number
  ladeirasModeradas: number
  degraus: number
  obstaculosNaRota: number
  instrucoes: Instrucao[]
}

export type MotivoTrecho = 'pe_de_moleque' | 'ingreme' | 'moderada' | 'degraus' | 'obstaculo_pendente' | 'obstaculo_confirmado'

export interface TrechoAgrupado {
  nome: string
  metros: number
  motivos: MotivoTrecho[]
  /** Meio do trecho, para o marcador de aviso no mapa */
  ponto: Coordenada
  arestas: string[]
}

export interface ResultadoRotas {
  perfil: PerfilUsuario
  /** Rota para o perfil (null = nem com o FA1 há caminho) */
  rota: RotaCalculada | null
  /** Só pela distância, para comparar */
  maisCurta: RotaCalculada | null
  /** FA1: não há caminho totalmente acessível; a rota usa trechos com dificuldade */
  semCaminhoAcessivel: boolean
  trechosComDificuldade: TrechoAgrupado[]
  aviso: string | null
  /** Trechos da mais curta que a rota do perfil evita, com o motivo */
  trechosEvitados: TrechoAgrupado[]
  obstaculosEvitados: number
  /** A rota do perfil é a própria mais curta */
  mesmaRota: boolean
}
