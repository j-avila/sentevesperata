/**
 * Grafo de RESERVA, usado só se a Overpass API falhar e não houver cache: ~25 nós sobre as ruas
 * reais do entorno da Rua da Quitanda (coordenadas aproximadas, tiradas do OSM em 2026-11-30).
 * Devolve "elementos" no mesmo formato da Overpass, para o resto do script não mudar.
 * Piso e inclinação: os padrões do script (pé-de-moleque, plana) + src/data/atributos-ruas.json.
 */

const NOS = {
  1: [-18.24372, -43.59647],
  2: [-18.24430, -43.59698],
  3: [-18.24426, -43.59683],
  4: [-18.24422, -43.59667],
  5: [-18.24485, -43.59628],
  6: [-18.24476, -43.59638],
  7: [-18.24477, -43.59646],
  8: [-18.24395, -43.59508],
  9: [-18.24553, -43.59466],
  10: [-18.24488, -43.59686],
  11: [-18.24279, -43.59519],
  12: [-18.24409, -43.59627],
  13: [-18.24474, -43.59622],
  14: [-18.24435, -43.59590],
  15: [-18.24338, -43.59493],
  16: [-18.24595, -43.59535],
  17: [-18.24560, -43.59568],
  18: [-18.24504, -43.59607],
  19: [-18.24597, -43.59603],
  20: [-18.24550, -43.59643],
  21: [-18.24663, -43.59670],
  22: [-18.24456, -43.59567],
  23: [-18.24572, -43.59480],
  24: [-18.24536, -43.59664],
  25: [-18.24478, -43.59720],
}

const VIAS = [
  { id: 900001, nome: "Praça Barão de Guaicuí", nos: [1, 2] },
  { id: 900002, nome: "Praça Barão de Guaicuí", nos: [2, 3] },
  { id: 900003, nome: "Praça Barão de Guaicuí", nos: [3, 4] },
  { id: 900004, nome: "Rua Antônio de Pádua", nos: [5, 6] },
  { id: 900005, nome: "Rua Antônio de Pádua", nos: [6, 7] },
  { id: 900006, nome: "Rua Antônio de Pádua", nos: [7, 4] },
  { id: 900007, nome: "Rua Antônio de Pádua", nos: [8, 9] },
  { id: 900008, nome: "Rua Campos Carvalho", nos: [7, 10] },
  { id: 900009, nome: "Rua Espírito Santo", nos: [11, 12] },
  { id: 900010, nome: "Rua do Amparo", nos: [6, 13] },
  { id: 900011, nome: "Rua do Amparo", nos: [13, 14] },
  { id: 900012, nome: "Rua do Amparo", nos: [14, 15] },
  { id: 900013, nome: "Rua do Bonfim", nos: [16, 17] },
  { id: 900014, nome: "Rua do Bonfim", nos: [17, 18] },
  { id: 900015, nome: "Rua do Bonfim", nos: [18, 5] },
  { id: 900016, nome: "Rua do Carmo", nos: [19, 20] },
  { id: 900017, nome: "Rua do Contrato", nos: [21, 19] },
  { id: 900018, nome: "Rua do Rosário", nos: [12, 14] },
  { id: 900019, nome: "Rua do Rosário", nos: [14, 22] },
  { id: 900020, nome: "Rua do Rosário", nos: [22, 23] },
  { id: 900021, nome: "Rua da Quitanda", nos: [10, 24] },
  { id: 900022, nome: "Beco da Tecla", nos: [2, 10] },
  { id: 900023, nome: "Beco do Ezéquias", nos: [22, 18] },
  { id: 900024, nome: "Praça Barão de Guaicuí", nos: [3, 3] },
  { id: 900025, nome: "Rua Campos Carvalho", nos: [10, 25] },
  { id: 900026, nome: "", nos: [24, 20] },
  { id: 900027, nome: "Rua do Contrato", nos: [19, 17] },
  { id: 900028, nome: "Rua Espírito Santo", nos: [4, 12] },
  { id: 900029, nome: "Rua do Amparo", nos: [13, 5] },
]

export function elementosManuais() {
  return VIAS.map((via) => ({
    type: 'way',
    id: via.id,
    tags: { highway: 'residential', ...(via.nome ? { name: via.nome } : {}) },
    nodes: via.nos,
    geometry: via.nos.map((n) => ({ lat: NOS[n][0], lon: NOS[n][1] })),
  }))
}
