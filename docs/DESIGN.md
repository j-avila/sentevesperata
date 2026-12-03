# SenteVesperata — Design

> Regra de ouro: **a estética da Vesperata é o tempero; a acessibilidade é o prato.**
> Quando as duas entram em conflito, a acessibilidade vence (e o ajuste fica registrado aqui).

Galeria viva de todos os componentes: **`/dev/ui`** (aceita `?tema=alto&fonte=150`).
Tokens: [`src/styles/theme.css`](../src/styles/theme.css). Componentes: [`src/components/ui/`](../src/components/ui/).
Protótipo navegável que originou este redesenho: [`docs/prototipo/index.html`](prototipo/index.html).

## 1. Conceito

**Minimalista e calmo**, com a alma da Vesperata: papel creme, tinta escura, a **terracota** dos telhados
e o **dourado** das sacadas iluminadas. A informação vem em **listas limpas** (linhas separadas por fios
finos, sem sombras); a identidade aparece nos detalhes: o título em Luxurious Roman, o arco colonial nos
ícones e no cartão noite, e o casario de Diamantina desenhado em ASCII, bem apagado, no fundo.

Por que mudou (testes com usuários): as opções de acessibilidade eram difíceis de achar; reportar e
confirmar obstáculos ficavam perdidos no meio da Início; e o visual foi visto como poluído.

## 2. Princípios

1. **Tema claro em papel** (nunca branco puro). O escuro "noite" é só destaque: **no máximo 1 por tela**
   (a Início e o palco da tela Sentir).
2. **Nada só por cor, nada só por som**: estado = cor + ícone/forma + texto.
3. **Decoração de fundo quase invisível**: o casario ASCII e as notas podem ficar atrás do conteúdo só com
   opacidade muito baixa (casario 0,075; notas 0,14–0,24), sempre `aria-hidden`; somem no alto contraste e
   ficam paradas com "reduzir animações". Nas telas Sentir e Mapa não há fundo (a onda e o mapa já preenchem).
4. **Tudo em rem**: a fonte do usuário vai a 150% sem cortar texto; linhas e cartões crescem na altura.
5. **Alvos de 48 px** (botões grandes: 56 px). Corpo de 16 px; 18 px na Programação e na Rota.
6. **Use só tokens.** A paleta padrão do Tailwind foi removida: `bg-red-500` nem existe.
7. **Um caminho óbvio por tarefa**: cada ação importante tem lugar fixo (ver seção 6).

## 3. Tokens

### 3.1 Cores (classe Tailwind → token)

| Classe | Token | Claro | Alto contraste | Uso |
|---|---|---|---|---|
| `bg-fundo` | `--cor-fundo` | `#F5EFE3` papel | `#000000` | Fundo das telas |
| `bg-superficie` | `--cor-superficie` | `#FBF8F1` | `#000000` | Cartões, listas, barra inferior, campos |
| `bg-afundada` | `--cor-superficie-afundada` | `#ECE4D4` | `#000000` | Trilho das abas, hover, opção desabilitada |
| `text-texto` | `--cor-texto` | `#1F1B14` tinta | `#FFFFFF` | Texto principal |
| `text-texto-suave` | `--cor-texto-suave` | `#4F473A` | `#FFFFFF` | Texto secundário (**nunca mais claro**) |
| `border-borda` | `--cor-borda` | `#D9CFBC` | `#FFFFFF` | Borda fina **decorativa** de cartões e fios das listas |
| `border-borda-controle` | `--cor-borda-controle` | `#857861` | `#FFFFFF` | Campos, opções, interruptores (≥ 3:1) |
| `border-divisor` | `--cor-divisor` | `#D9CFBC` | `#FFFFFF` | Linhas entre itens |
| `text-ornamento` | `--cor-ornamento` | `#B8955A` dourado | (some) | Filetes, picote, losango, casario |
| `bg-primaria` | `--cor-primaria` | `#B15047` terracota | `#FFD60A` amarelo | **Só preenchimento**: botão principal, pílula ativa da barra, interruptor ligado |
| `text-primaria-texto` / `border-primaria-texto` | `--cor-primaria-texto` | `#9C4239` terracota escura | `#FFD60A` | Terracota em **texto, ícone e borda** sobre o creme |
| `text-sobre-primaria` | `--cor-sobre-primaria` | `#FFFFFF` | `#000000` | Texto sobre a primária |
| `bg-primaria-hover` / `-pressionada` | | `#9A463E` / `#843B34` | `#FFE45C` / `#FFEB85` | Estados do botão |
| `bg-primaria-suave` | `--cor-primaria-suave` | `#F6E4E0` | `#262200` | Botão Acessibilidade, ícones em arco, opção marcada |
| `bg-destaque` | `--cor-destaque` | `#8C6A2E` dourado | `#E6C27A` | **Só fundo** de selos ("Tocando agora", "Mais próximo") e a onda do Sentir |
| `text-sobre-destaque` | `--cor-sobre-destaque` | `#FFFFFF` | `#000000` | Texto sobre o dourado |
| `text-destaque-texto` | `--cor-destaque-texto` | `#755826` | `#E6C27A` | Dourado em texto/ícone sobre claro ("1 de 2 confirmações") |
| `text-sucesso` / `bg-sucesso-fundo` | | `#755826` / `#F3EADB` | `#E6C27A` / preto | Status: sucesso |
| `text-aviso` / `bg-aviso-fundo` | | `#8A5200` / `#F7E6C4` | `#FFB020` / preto | Status: atenção |
| `text-perigo` / `bg-perigo-fundo` | | `#A3301C` / `#F6DCD3` | `#FF7A7A` / preto | Status: erro, bloqueio, contador da barra |
| `text-info` / `bg-info-fundo` | | `#005A8F` / `#DCEAF3` | `#7CC8FF` / preto | Status: informação; "você está aqui" no mapa |
| `outline-foco` | `--cor-foco` | `#9C4239` | `#5CE1FF` ciano | Anel de foco |
| `bg-desabilitado` | `--cor-desabilitado` | `#E4DCCB` (texto `#6E6556`) | preto (texto `#BFBFBF`) | Controles desabilitados |

**Por que duas terracotas:** `#B15047` dá 5,11:1 com texto branco (ótimo para preencher botões), mas só
4,46:1 como texto sobre o papel. Para texto, ícone e borda sobre o creme usamos `#9C4239` (≥ 5,1:1 nas três
superfícies). Regra: `bg-primaria` para preencher; `text-primaria-texto`/`border-primaria-texto` para o resto.

**Cartão noite** (`<Card variante="noite">` ou classe `tema-noite`): redefine os tokens lá dentro —
fundo `#1F1E1A` com degradê vindo de `#241C1A` no topo, texto `#F3EDE0`, texto suave `#CFC6B4`,
primária/terracota `#E8988D` com texto `#2B0F0B`, dourado em texto `#C9A25C`, foco `#E8988D`.
Os componentes dentro dele se adaptam sozinhos.

### 3.2 Tipografia

| Classe | Token | Tamanho | Fonte | Uso |
|---|---|---|---|---|
| `text-titulo` + `font-classica` | `--texto-titulo-tela` | 40 px (ver nota) | Luxurious Roman 400 | **Só o h1 de tela** (`<TituloPagina>`) |
| `text-titulo-compacto` | `--texto-titulo-compacto` | 34 px | Luxurious Roman 400 | h1 de telas com mapa (sobra espaço para o mapa) |
| `text-numero` + `font-classica` | `--texto-numero` | 56 px | Luxurious Roman 400 | Números decorativos "01" (ingresso, etapas) |
| `text-secao` | `--texto-secao` | 20 px | Space Mono 700 | h2 |
| `text-subtitulo` | `--texto-subtitulo` | 18 px | Space Mono 700 | h3, horários, título de linha/cartão |
| `text-corpo` | `--texto-corpo-grande` | 18 px | Space Mono 400 | Corpo da Programação e da Rota |
| `text-base` | `--texto-base` | 16 px | Space Mono 400 | Texto padrão (mínimo) |
| `text-rotulo` | `--texto-rotulo` | 14 px | Space Mono **700** | Só rótulos curtos: pílulas, selos, barra inferior |

- **Space Mono** é monoespaçada e larga (cada letra ≈ 0,6 em): h2 e h3 são menores que antes porque ela
  já "pesa" bastante. Rótulos de abas e botões são curtos para caber em meia largura a 390 px.
- Pesos: só `font-normal` (400) e `font-bold` (700). Sem itálico, sem caixa-alta em frases.
- Luxurious Roman só tem peso 400: o h1 usa `font-synthesis: none` (sem negrito falso).
- **Nota do h1:** `min(2.5rem, max(1.75rem, 11vw))` — 40 px normalmente; com fonte grande fica limitado
  pela largura do celular, nunca abaixo de 1,75 rem. Títulos usam `hyphens: auto` (pt-BR) como rede de segurança.
- Fontes via `@fontsource`, só o subconjunto latino (cobre o português).

### 3.3 Espaçamento, medidas, raios, sombras

- Espaços (`--espaco-1…8`): 4, 8, 12, 16, 24, 32, 40, 48 px (em rem). No Tailwind, a escala padrão (`p-4` = 16 px).
- Telas: `px-4 pt-6 pb-10`. Alvo de toque: `size-alvo` / `min-h-alvo` = 48 px; `min-h-alvo-grande` = 56 px; linhas de lista `min-h-16` (64 px).
- Coluna: `max-w-coluna` = 480 px. Margem lateral das telas: 16 px (`px-4`).
- Raios: `rounded-pequeno` 6 px · `rounded-medio` 12 px (botões, campos) · `rounded-grande` 16 px (cartões, listas) · `rounded-full`.
- Bordas: utilitário `borda` (1 px; 2 px no alto contraste) e `borda-controle` (2 px). `borda-topo`/`borda-base` para uma linha.
- **Sem sombra nos cartões** (`shadow-cartao` é nula: visual plano). `shadow-elevada` só no que flutua sobre o
  mapa; `shadow-flutuante` em modais e painéis. Todas somem no alto contraste.

### 3.4 Movimento

- `--duracao-rapida` 120 ms (hover, cores) · `--duracao-media` 200 ms (modal) · `--duracao-lenta` 320 ms (painel de baixo).
- Utilitário `transicao` para cores/transformações. Tudo vai a **0 ms** com "reduzir animações" (do app ou do sistema).
- Variante `pouco-movimento:` para desligar animações próprias (ex.: `animate-spin pouco-movimento:animate-none`).
- Notas do fundo: sobem em 14–28 s. Janelas acesas do cartão noite: brilham em ciclos de 3–8 s. Ponto
  "ao vivo": anel a cada 2,4 s. Com "reduzir animações", tudo fica parado numa posição fixa.
- Nada pisca mais de 3 vezes por segundo: o clarão do Sentir segue as batidas com intervalo mínimo de 1/3 s
  e some com "evitar flashes" ou "reduzir animações".

### 3.5 Estados

| Estado | Como aparece |
|---|---|
| Hover | primária escurece (`primaria-hover`); linhas de lista ganham fundo `afundada`. Só em aparelhos com mouse. |
| Pressionado | `primaria-pressionada` / fundo `afundada` |
| Foco (teclado) | anel de 3 px `--cor-foco`, afastado 2 px do componente; dentro de listas, o anel fica por dentro da linha |
| Desabilitado | fundo `desabilitado`, texto `sobre-desabilitado`, cursor bloqueado |
| Carregando | `aria-busy` + ícone girando; o botão **não** perde o foco (`aria-disabled`, não `disabled`) |
| Erro em campo | borda `perigo` + ícone + mensagem em texto + `aria-invalid` |
| Selecionado (opções, perfil) | fundo `primaria-suave` + marca redonda preenchida com check |
| Aba ativa | "levantada": fundo claro e contorno de 2 px `primaria-texto` sobre o trilho rebaixado (forma, não só cor) |
| Tela atual na barra | pílula preenchida atrás do ícone + `aria-current="page"` |

### 3.6 Variantes e classes próprias

- `alto-contraste:` aplica só no tema de alto contraste (ex.: `alto-contraste:hidden`).
- `pouco-movimento:` aplica com "reduzir animações" ligado ou `prefers-reduced-motion`.
- Classe `ornamento`: decorativo que some no alto contraste. `arco-abatido`: topo em arco baixo (cartão noite).
  `icone-arco`: ícone dentro de uma janelinha em arco. `picote`: linha tracejada do ingresso.
- Classe `ascii`: texto pré-formatado do casario e da onda (px fixos: é desenho, não texto).

## 4. Contrastes verificados (WCAG 2.2 AA)

Calculados com a fórmula de luminância relativa da WCAG a partir dos valores de `theme.css`.
Texto: mínimo 4,5:1. Bordas de controles, ícones informativos e anel de foco: mínimo 3:1.

| Grupo | Primeiro plano | Fundo | Razão | Mínimo | Resultado |
|---|---|---|---|---|---|
| Tema claro | Texto tinta #1F1B14 | papel #F5EFE3 | 14,97:1 | 4,5:1 | passa |
|  | Texto tinta #1F1B14 | cartão #FBF8F1 | 16,16:1 | 4,5:1 | passa |
|  | Texto tinta #1F1B14 | afundada #ECE4D4 | 13,56:1 | 4,5:1 | passa |
|  | Texto tinta #1F1B14 | terracota clara #F6E4E0 | 13,95:1 | 4,5:1 | passa |
|  | Texto suave #4F473A | papel #F5EFE3 | 7,99:1 | 4,5:1 | passa |
|  | Texto suave #4F473A | cartão #FBF8F1 | 8,63:1 | 4,5:1 | passa |
|  | Texto suave #4F473A | afundada #ECE4D4 | 7,24:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | terracota #B15047 | 5,11:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | terracota hover #9A463E | 6,33:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | terracota pressionada #843B34 | 7,91:1 | 4,5:1 | passa |
|  | Terracota texto #9C4239 (link, ícone, borda) | papel #F5EFE3 | 5,64:1 | 4,5:1 | passa |
|  | Terracota texto #9C4239 | cartão #FBF8F1 | 6,09:1 | 4,5:1 | passa |
|  | Terracota texto #9C4239 | afundada #ECE4D4 | 5,11:1 | 4,5:1 | passa |
|  | Terracota texto #9C4239 | terracota clara #F6E4E0 | 5,26:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | dourado #8C6A2E (selos) | 4,98:1 | 4,5:1 | passa |
|  | Dourado texto #755826 | papel #F5EFE3 | 5,77:1 | 4,5:1 | passa |
|  | Dourado texto #755826 | cartão #FBF8F1 | 6,23:1 | 4,5:1 | passa |
|  | Dourado texto #755826 | afundada #ECE4D4 | 5,22:1 | 4,5:1 | passa |
|  | Sucesso #755826 | fundo sucesso #F3EADB | 5,54:1 | 4,5:1 | passa |
|  | Borda de controle #857861 | papel #F5EFE3 | 3,78:1 | 3:1 | passa |
|  | Borda de controle #857861 | cartão #FBF8F1 | 4,08:1 | 3:1 | passa |
|  | Borda de controle #857861 | afundada #ECE4D4 | 3,42:1 | 3:1 | passa |
|  | Anel de foco #9C4239 | papel #F5EFE3 | 5,64:1 | 3:1 | passa |
|  | Aviso #8A5200 | cartão #FBF8F1 | 6,02:1 | 4,5:1 | passa |
|  | Aviso #8A5200 | fundo aviso #F7E6C4 | 5,19:1 | 4,5:1 | passa |
|  | Perigo #A3301C | cartão #FBF8F1 | 6,61:1 | 4,5:1 | passa |
|  | Perigo #A3301C | fundo perigo #F6DCD3 | 5,37:1 | 4,5:1 | passa |
|  | Informação #005A8F | cartão #FBF8F1 | 6,92:1 | 4,5:1 | passa |
|  | Informação #005A8F | fundo informação #DCEAF3 | 5,98:1 | 4,5:1 | passa |
| Cartão noite | Texto #F3EDE0 | noite #1F1E1A | 14,30:1 | 4,5:1 | passa |
|  | Texto #F3EDE0 | topo do degradê #241C1A | 14,33:1 | 4,5:1 | passa |
|  | Texto suave #CFC6B4 | noite #1F1E1A | 9,84:1 | 4,5:1 | passa |
|  | Terracota-noite #E8988D (link, ícone, foco) | noite #1F1E1A | 7,39:1 | 4,5:1 | passa |
|  | Texto #2B0F0B | terracota-noite #E8988D | 7,91:1 | 4,5:1 | passa |
|  | Texto #2B0F0B | terracota-noite hover #EBA399 | 8,70:1 | 4,5:1 | passa |
|  | Dourado-noite #C9A25C ("Tocando agora") | noite #1F1E1A | 7,00:1 | 4,5:1 | passa |
|  | Borda de controle #8A8373 | noite #1F1E1A | 4,43:1 | 3:1 | passa |
|  | Onda do Sentir #8C6A2E | noite #1F1E1A | 3,35:1 | 3:1 | passa (gráfico) |
| Alto contraste | Branco #FFFFFF | preto #000000 | 21,00:1 | 4,5:1 | passa |
|  | Amarelo #FFD60A (primária) | preto #000000 | 14,88:1 | 4,5:1 | passa |
|  | Preto #000000 | amarelo #FFD60A | 14,88:1 | 4,5:1 | passa |
|  | Amarelo #FFD60A | primária suave #262200 | 11,34:1 | 4,5:1 | passa |
|  | Dourado #E6C27A (destaque, sucesso) | preto #000000 | 12,36:1 | 4,5:1 | passa |
|  | Ciano #5CE1FF (foco) | preto #000000 | 13,67:1 | 3:1 | passa |
|  | Aviso #FFB020 | preto #000000 | 11,48:1 | 4,5:1 | passa |
|  | Perigo #FF7A7A | preto #000000 | 8,32:1 | 4,5:1 | passa |
|  | Informação #7CC8FF | preto #000000 | 11,56:1 | 4,5:1 | passa |
| Só decorativo | Dourado #B8955A | papel #F5EFE3 | 2,45:1 | — | decorativo |
|  | Borda de cartão #D9CFBC | cartão #FBF8F1 | 1,46:1 | — | decorativo |
|  | Terracota #B15047 como texto | papel #F5EFE3 | 4,46:1 | — | **não usar em texto** |
|  | Terracota clara #F6E4E0 | papel #F5EFE3 | 1,07:1 | — | só fundo (a borda de 2 px `#9C4239` delimita) |

As linhas "só decorativo" **não podem** carregar informação: dourado e borda de cartão são enfeite
(controles usam `borda-controle`); `#B15047` só preenche (com texto branco); o botão Acessibilidade tem fundo
`#F6E4E0`, mas quem o delimita é a borda de 2 px `#9C4239` (5,64:1).

## 5. Componentes: quando usar

| Componente | Use para | Não use para |
|---|---|---|
| `Button` | Ações (verbo: "Traçar rota"). `primaria` 1 por tela; `secundaria` alternativas; `perigo` ações destrutivas; `fantasma` "Agora não". `tamanho="grande"` para a ação principal. `carregando` durante envio. | Navegar (use `LinkBotao`) |
| `LinkBotao` | Navegar para outra tela com cara de botão | Ações |
| `IconButton` / `IconLink` | Ações universais só com ícone (voltar, fechar). `rotulo` obrigatório. | Ações que precisam de texto |
| `BotaoAcessibilidade` | O botão "Acessibilidade" com ícone **e texto**, no canto do cabeçalho de toda tela (já montado no `AppShell` e no `LayoutPublico`) | Repetir dentro das telas |
| `Grupo` + `LinhaLink` / `LinhaBotao` | **Padrão das listas**: linhas de 64 px dentro de uma caixa com fios finos (Início, Perfil, Obstáculos, opções). `icone` vai numa janelinha em arco (`IconeArco`, some abaixo de 16 rem); seta à direita | Conteúdo longo (use `Card`) |
| `Card` | Agrupar informação (`claro`); área secundária (`afundado`); destaque escuro (`noite`, **máx. 1 por tela**) | Itens clicáveis (use `Grupo`) |
| `CardIngresso` | Cada música da Programação. `tom="atual"` = contorno terracota de 3 px (sempre junto do selo "Tocando agora"); `tom="discreto"` = fundo rebaixado ("Já tocou") | Conteúdo sem horário/ordem |
| `Pilula` | Categoria/etiqueta contornada ("Banda da Sacada 1") | Status (use `Badge`) |
| `Badge` | Status com ícone (`sucesso`, `aviso`, `perigo`, `info`) e destaque dourado ("Tocando agora", "Mais próximo") | Botões |
| `Alerta` | Mensagem dentro da página (erro de formulário: `papel="alert"`) | Avisos passageiros (use toast) |
| Toast (`useToast().avisar`) | Retorno rápido de ação ("Obstáculo enviado") | Informação que a pessoa precisa guardar |
| `Modal` | Confirmações; `papel="alertdialog"` para alertas gerais do evento | Formulários longos |
| `BottomSheet` | Detalhes rápidos (ponto ou obstáculo no mapa), legenda | Alertas críticos |
| `Moldura` | Player de Libras | Cartões comuns |
| `Etapa` | Passos numerados ("01", "02") do reporte de obstáculo | Listas comuns |
| `CampoTexto`, `CampoSenha`, `Select`, `CampoAreaTexto` | Formulários: rótulo visível, `dica`, `erro`, contador | Placeholder como rótulo |
| `Toggle` | Preferência liga/desliga que vale na hora (`role="switch"`). Vai **dentro de um `Grupo`** (vira uma linha da lista) | Escolhas que só valem ao enviar |
| `SegmentedControl` | 2 a 4 opções curtas (tamanho da fonte, intensidade). Com `descricao`, as opções ficam empilhadas (fonte do som) | Mais de 4 opções (use `Select`) |
| `Abas` | 2 ou 3 abas que trocam o conteúdo abaixo (Mapa/Lista, A confirmar/Confirmados, Criar conta/Já tenho conta). Padrão ARIA: setas, Home e End. `empilharSeEstreito` para rótulos longos | Preferências (use `SegmentedControl`) |
| `Slider` | Valor contínuo (sensibilidade); sempre com valor em texto | Valores exatos importantes |
| `EmptyState` / `ErrorState` / `ListaEsqueleto` / `Carregando` | Os estados obrigatórios de toda tela com dados | — |
| `TituloPagina` | O único h1 de cada tela (foco ao navegar) | Títulos de seção |
| `FundoDecorativo` / `CenaCasario` | Casario ASCII + notas: o fundo das telas (já no `AppShell`/`LayoutPublico`) e a cena do cartão noite da Início | Telas com mapa ou com a onda |
| `MapaBase` (`features/mapa`) | Todo mapa: tiles do OSM com créditos, limites no centro histórico, zoom de 48 px em português (`posicaoZoom`: em cima ou embaixo à direita). `rotulo` obrigatório dizendo onde está a versão em texto | Mapa sem alternativa em texto |
| Marcadores do mapa (`iconeMarcador`) | Pontos clicáveis (48 px, `role="button"`, nome em `sr-only`). Apresentação e destino em tinta; "você" em azul | Informação só pela cor (o ícone muda por tipo) |
| Obstáculos (`iconeObstaculo`, `StatusObstaculo`) | Status pela forma: pendente = contorno tracejado e "?" + "1 de 2 confirmações"; confirmado = preenchido e "!" + "Confirmado" | Status só pela cor |
| Alerta geral (`AlertaGlobal`) | Tela cheia `role="alertdialog"` com **"Alerta: {tipo}" escrito**; depois do "Entendi", faixa fixa sob o cabeçalho | Avisos que não precisam de confirmação |
| `Header` / `BottomNav` | Já montados no `AppShell`; não use nas telas | — |
| `Logo` | Cabeçalho das telas principais (claro no tema normal, escuro no alto contraste) e topo das Boas-vindas | Fundo de textos |

## 6. Navegação (onde fica cada coisa)

- **Barra inferior** (4 itens com ícone e texto): **Início · Mapa · Obstáculos · Perfil**. O item
  Obstáculos mostra um contador com quantos reportes a pessoa ainda pode confirmar ("9+" acima de 9; o
  leitor de tela ouve "Obstáculos, 3 precisam de confirmação").
- **Acessibilidade**: botão com texto no canto superior direito de **toda** tela (inclusive Boas-vindas
  e Entrar), com fundo terracota clara e borda de 2 px. Na própria tela ele fica preenchido
  (`aria-current="page"`). Depois das Boas-vindas aparece **uma única vez** uma dica apontando para ele
  ("Entendi" fecha e devolve o foco ao botão; tocar no botão também fecha).
- **Cabeçalho**: telas principais mostram o logo; telas internas mostram "Voltar" (volta no histórico ou para
  a tela pai). O título da tela é sempre o h1 do conteúdo, não o cabeçalho.
- **Obstáculos** (aba própria): botão principal "Reportar obstáculo" no topo; abaixo, "Confirme os reportes"
  com as abas "A confirmar" e "Confirmados". No detalhe, a pergunta "Ainda está lá?" vem antes da situação.
- **Início**: saudação, perfil (com "Trocar"), o cartão noite "Tocando agora" e a lista "O que você quer
  fazer?", na ordem do perfil (surdo: Libras primeiro; cadeirante/idoso e cego: rota primeiro; turista:
  obstáculos primeiro).
- **Mapa**: abas Mapa/Lista (a Lista é a versão em texto); botão "Traçar rota acessível" fixo abaixo do mapa.

## 7. Elementos da identidade

- **Logo**: `public/imagens/logo-horizontal-claro.svg` (tema normal) e `logo-horizontal-escuro.svg`
  (alto contraste), com o texto e **sem** a moldura arredondada do ícone. O ícone do app (PWA, favicon,
  Apple) usa `docs/referencias/icone.svg`. Tudo gerado por `scripts/gerar-icones.sh`.
- **Casario ASCII** (`src/lib/ascii.ts`): sobrados, casarões, igrejas e postes de Diamantina, com estrelas
  no céu. Apagado na base das telas; no cartão noite, com as janelas acesas brilhando (as sacadas da Vesperata).
- **Notas subindo** (♪ ♫ ◇ ✦) em dourado e terracota, muito leves.
- **Arco colonial**: topo do cartão noite (`arco-abatido`) e janelinha dos ícones das listas (`icone-arco`).
- **Ingresso**: número grande em Luxurious Roman, picote dourado tracejado com furos laterais (Programação).
- **Onda em ASCII** no palco da tela Sentir: ocupa o cartão escuro de borda a borda; cada batida vira um anel.
- **Losango** dourado ao lado do sobretítulo das Boas-vindas.

## 8. Alto contraste (`[data-alto-contraste="true"]`)

Fundo preto, texto branco, primária amarela `#FFD60A` com texto preto, dourado `#E6C27A`, foco ciano,
todas as bordas brancas de 2 px. **Sem** sombras, casario, notas, furos de ingresso (o picote vira linha
contínua) e sem o degradê do cartão noite (vira preto com borda branca). O logo troca sozinho para a versão
escura (letras claras). Liga pela preferência `altoContraste` do `AcessibilidadeContext` (tela
`/acessibilidade`; na galeria, `/dev/ui?tema=alto`) e é aplicado antes do primeiro desenho (script no `index.html`).

## 9. Referências: o que aproveitamos e o que descartamos

| Referência | Aproveitado | Descartado por acessibilidade |
|---|---|---|
| `referencia_interface_1.jpg` (museu, telas creme e oliva) | Títulos serifados grandes (h1 em Luxurious Roman), arco como moldura, linhas finas entre itens, números grandes "01" | Títulos e textos em caixa-alta finos e espaçados; texto sobre retratos; menu hambúrguer |
| `referencia_interface_2.jpg` (cartões de museu) | Cor de papel com borda fina, rótulos em pílula contornada | Fundo escuro geral (nosso tema é claro); texto pequeno em caixa-alta |
| `referencia_interface_3.jpg` (moldura dourada, damasco) | Moldura clássica fina no player de Libras | Padrão damasco atrás do conteúdo (nosso fundo é quase invisível); itálico claro de baixo contraste; barra de ícones sem rótulo |
| `referencia_interface_4.jpg` (ingressos) | Ingresso com picote, furos laterais, número e horário (Programação) | Pinturas como fundo; textos minúsculos; cores de baixo contraste |

## 10. Adaptações feitas nesta identidade (e por quê)

1. **Duas terracotas**: `#B15047` (pedida) passa com texto branco (5,11:1), mas não como texto sobre o creme
   (4,46:1). Para texto, ícone e borda: `#9C4239`. No cartão noite: `#E8988D`.
2. **Dourado `#8C6A2E`** (substituiu o verde): fundo de selo com texto branco (4,98:1). Em texto sobre o
   creme ele dá menos de 4,5:1 na superfície afundada, então o texto usa `#755826`; na noite, `#C9A25C`.
3. **Logos**: o `viewBox` dos arquivos horizontais foi recortado (`28 39 1195 223`) para tirar a margem vazia;
   a moldura arredondada do ícone não entra no cabeçalho. Os originais em `docs/referencias/` ficam intactos.
4. **Borda de cartão `#D9CFBC` é decorativa** (1,46:1). Controles usam `#857861` (≥ 3,4:1).
5. **h1 com teto pela largura da tela**: a 150% o título fica limitado a 11vw (10vw nas telas com mapa).
6. **Sem título no cabeçalho**: o logo (ou "Voltar") e o botão Acessibilidade. O nome da tela é o h1.
7. **Toggle**: o texto "Ligado/Desligado" fica sob o rótulo, para não espremer o rótulo a 150%.
8. **Fonte grande sem palavras partidas**: as listas (`Grupo`) são `@container`; abaixo de 16 rem de largura
   (fonte a 150% num celular), o ícone em arco sai e o texto ganha a largura toda.
9. **Ícones do PWA** gerados pelo Chrome headless (`scripts/gerar-icones.sh`): o ImageMagick ignorava a
   transparência. O ícone "maskable" e o da Apple saem sem os cantos arredondados (o sistema recorta).
10. **Desenho ASCII em px fixos** (classe `ascii`: 11 px; a onda do Sentir, 13 px): é ilustração decorativa, não texto; não cresce com
   a fonte para não virar um borrão. Tudo que é informação continua em rem.
11. **Músicas que já tocaram** ficam "discretas" sem perder contraste: fundo `afundada` e número em
   `texto-suave` (7,24:1), nunca opacidade reduzida.
12. **Mapa (Leaflet)**: o Leaflet grava cor como atributo do SVG, onde `var(--token)` não funciona; linhas,
   zonas e marcadores usam classes (`.mapa-rota`, `.marcador--zona`…) que leem os tokens. Marcadores em **px**.
   No alto contraste os tiles ficam em cinza invertido (mapa escuro).
13. **Botões sobre o mapa**: "Me localizar" e "Legenda", um embaixo do outro em cima à esquerda; o zoom fica
   embaixo à direita, acima dos créditos do OpenStreetMap (que nunca ficam cobertos). Com fonte grande o mapa
   não fica menor que 16 rem: a tela rola.
14. **Piso no mapa**: pé-de-moleque é linha **tracejada** e asfalto, **contínua** (forma, não só cor).
15. **Abas sem ícone de check**: com a Space Mono larga, o check fazia "A confirmar (17)" quebrar em três
   linhas a 390 px. A aba ativa continua marcada pela forma (contorno de 2 px e fundo levantado) e por
   `aria-selected`. As opções (`SegmentedControl`, perfil) mantêm o check.
16. **Abas da lista de obstáculos**: com `empilharSeEstreito`, abaixo de 22 rem ficam uma embaixo da outra.
17. **Passo a passo do reporte**: "Passo X de 4" visível; o foco vai para o título de cada passo.
18. **Confirmar um obstáculo**: depois de responder "Ainda está lá?", o foco vai para "Situação", que já mostra
   o novo estado (o leitor de tela ouve o resultado).
19. **Cores dos alertas**: a faixa usa a cor de status como fundo com texto `superficie`; o nome do tipo sempre
   aparece escrito.
20. **Painel do administrador**: é um painel de controle, então tem dois botões primários (o "Enviar para
   todos" e, só na hora do revezamento, o "Fazer revezamento").

## 11. Checklist para cada tela nova

- [ ] Um único `<TituloPagina>`; seções com h2 em `text-secao font-bold`.
- [ ] Só tokens (`bg-superficie`, `text-primaria-texto`…); nada de hex ou cores do Tailwind.
- [ ] Terracota: `bg-primaria` só para preencher; texto/ícone/borda com `primaria-texto`.
- [ ] No máximo **um** `Card variante="noite"` e **um** botão primário.
- [ ] Listas de opções e links em `Grupo` (sem cartões soltos com sombra).
- [ ] Estados de carregando, vazio e erro (`ListaEsqueleto`, `EmptyState`, `ErrorState`).
- [ ] Todo status com ícone + texto; todo aviso sonoro com equivalente visual.
- [ ] Alvos de 48 px; nada de link pequeno no meio do texto para ações.
- [ ] Conferir em `/dev/ui` e na tela real a 390 × 844, normal e alto contraste, fonte 150%.
- [ ] Decoração com `aria-hidden`, quase invisível, fora do alto contraste e parada com "reduzir animações".
- [ ] Dados fictícios marcados como "dados de demonstração".
