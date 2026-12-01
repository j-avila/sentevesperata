# SenteVesperata — Design

> Regra de ouro: **a estética clássica é o tempero; a acessibilidade é o prato.**
> Quando as duas entram em conflito, a acessibilidade vence (e o ajuste fica registrado aqui).

Galeria viva de todos os componentes: **`/dev/ui`** (aceita `?tema=alto&fonte=150`).
Tokens: [`src/styles/theme.css`](../src/styles/theme.css). Componentes: [`src/components/ui/`](../src/components/ui/).

## 1. Conceito

Um **programa de concerto antigo** impresso em papel creme, com a tinta escura e os filetes dourados
das serenatas nas sacadas de Diamantina. A **janela em arco** do casario colonial emoldura o que importa,
e o **ingresso** organiza a noite música a música. Tudo calmo, familiar e muito legível.

## 2. Princípios

1. **Tema claro em papel** (nunca branco puro). O escuro "noite" é só destaque: **no máximo 1 por tela**.
2. **Nada só por cor, nada só por som**: estado = cor + ícone/forma + texto.
3. **Ornamento nunca atrás de texto**, sempre `aria-hidden`, e some no alto contraste.
4. **Tudo em rem**: a fonte do usuário vai a 150% sem cortar texto; cartões crescem na altura.
5. **Alvos de 48 px** (botões grandes: 56 px). Corpo de 16 px; 18 px na Programação e na Rota.
6. **Use só tokens.** A paleta padrão do Tailwind foi removida: `bg-red-500` nem existe.

## 3. Tokens

### 3.1 Cores (classe Tailwind → token)

| Classe | Token | Claro | Alto contraste | Uso |
|---|---|---|---|---|
| `bg-fundo` | `--cor-fundo` | `#F5EFE3` papel | `#000000` | Fundo das telas |
| `bg-superficie` | `--cor-superficie` | `#FBF8F1` | `#000000` | Cartões, barra inferior, campos |
| `bg-afundada` | `--cor-superficie-afundada` | `#ECE4D4` | `#000000` | Áreas rebaixadas, hover |
| `text-texto` | `--cor-texto` | `#1F1B14` tinta | `#FFFFFF` | Texto principal |
| `text-texto-suave` | `--cor-texto-suave` | `#4F473A` | `#FFFFFF` | Texto secundário (**nunca mais claro**) |
| `border-borda` | `--cor-borda` | `#D9CFBC` | `#FFFFFF` | Borda fina **decorativa** de cartões |
| `border-borda-controle` | `--cor-borda-controle` | `#857861` | `#FFFFFF` | Campos, opções, interruptores (≥ 3:1) |
| `border-divisor` | `--cor-divisor` | `#D9CFBC` | `#FFFFFF` | Linhas entre itens |
| `text-ornamento` | `--cor-ornamento` | `#B8955A` dourado | (some) | Molduras, filetes, florões, picote |
| `bg-primaria` | `--cor-primaria` | `#0065A2` azul UFVJM | `#FFD60A` amarelo | Botão principal, links, item ativo |
| `text-sobre-primaria` | `--cor-sobre-primaria` | `#FFFFFF` | `#000000` | Texto sobre a primária |
| `bg-primaria-hover` / `-pressionada` | | `#00578C` / `#004670` | `#FFE45C` / `#FFEB85` | Estados do botão |
| `bg-primaria-suave` | `--cor-primaria-suave` | `#DCEAF3` | `#262200` | Hover de botões claros, opção marcada |
| `bg-destaque` | `--cor-destaque` | `#A3D869` verde UFVJM | `#B8F27A` | **Só fundo** de selos ("Tocando agora", pontos) |
| `text-sobre-destaque` | `--cor-sobre-destaque` | `#16300A` | `#000000` | Texto sobre o verde |
| `text-destaque-texto` | `--cor-destaque-texto` | `#39731C` verde-escuro | `#B8F27A` | Verde em texto/ícone sobre claro |
| `text-sucesso` / `bg-sucesso-fundo` | | `#2E6B22` / `#E1EDD3` | `#5CFF8F` / preto | Status: sucesso |
| `text-aviso` / `bg-aviso-fundo` | | `#8A5200` / `#F7E6C4` | `#FFB020` / preto | Status: atenção |
| `text-perigo` / `bg-perigo-fundo` | | `#A3301C` / `#F6DCD3` | `#FF7A7A` / preto | Status: erro, bloqueio |
| `text-info` / `bg-info-fundo` | | `#005A8F` / `#DCEAF3` | `#7CC8FF` / preto | Status: informação |
| `outline-foco` | `--cor-foco` | `#0065A2` | `#5CE1FF` ciano | Anel de foco |
| `bg-desabilitado` | `--cor-desabilitado` | `#E4DCCB` (texto `#6E6556`) | preto (texto `#BFBFBF`) | Controles desabilitados |

**Cartão noite** (`<Card variante="noite">` ou classe `tema-noite`): redefine os tokens lá dentro —
fundo `#1F1E1A`, texto `#F3EDE0`, texto suave `#CFC6B4`, primária `#6CB4E6` com texto `#0B1F2E`,
foco `#6CB4E6`, verde `#A3D869` liberado para ícones. Os componentes dentro dele se adaptam sozinhos.

### 3.2 Tipografia

| Classe | Token | Tamanho | Fonte | Uso |
|---|---|---|---|---|
| `text-titulo` + `font-classica` | `--texto-titulo-tela` | 36 px (ver nota) | Luxurious Roman 400 | **Só o h1 de tela** (`<TituloPagina>`) |
| `text-numero` + `font-classica` | `--texto-numero` | 56 px | Luxurious Roman 400 | Números decorativos "01" (ingresso, etapas) |
| `text-secao` | `--texto-secao` | 24 px | Atkinson 700 | h2 |
| `text-subtitulo` | `--texto-subtitulo` | 20 px | Atkinson 700 | h3, horários, título de cartão |
| `text-corpo` | `--texto-corpo-grande` | 18 px | Atkinson 400 | Corpo da Programação e da Rota |
| `text-base` | `--texto-base` | 16 px | Atkinson 400 | Texto padrão (mínimo) |
| `text-rotulo` | `--texto-rotulo` | 14 px | Atkinson **700** | Só rótulos curtos: pílulas, selos, barra inferior |

- Pesos: só `font-normal` (400) e `font-bold` (700). Sem itálico, sem caixa-alta em frases.
- Caixa-alta só em rótulo curto, negrito e ≥ 14 px. Nunca letras finas espaçadas.
- Luxurious Roman só tem peso 400: o h1 usa `font-synthesis: none` (sem negrito falso).
- **Nota do h1:** `min(2.25rem, max(2rem, 12vw))` — 36 px normalmente; com fonte grande cresce até
  caber na largura do celular, nunca abaixo de 2 rem (≥ 32 px). Assim "Administração" cabe a 150% num
  celular de 360 px. Títulos usam `hyphens: auto` (pt-BR) como rede de segurança.
- Fontes via `@fontsource`, só o subconjunto latino (cobre o português).

### 3.3 Espaçamento, medidas, raios, sombras

- Espaços (`--espaco-1…8`): 4, 8, 12, 16, 24, 32, 40, 48 px (em rem). No Tailwind, a escala padrão (`p-4` = 16 px).
- Alvo de toque: `size-alvo` / `min-h-alvo` = 48 px; `min-h-alvo-grande` = 56 px.
- Coluna: `max-w-coluna` = 480 px. Margem lateral das telas: 16 px (`px-4`).
- Raios: `rounded-pequeno` 6 px · `rounded-medio` 12 px (botões, campos) · `rounded-grande` 16 px (cartões) · `rounded-full`.
- Bordas: utilitário `borda` (1 px; 2 px no alto contraste) e `borda-controle` (2 px). `borda-topo`/`borda-base` para uma linha.
- Sombras leves: `shadow-cartao`, `shadow-elevada`, `shadow-flutuante` (somem no alto contraste).

### 3.4 Movimento

- `--duracao-rapida` 120 ms (hover, cores) · `--duracao-media` 200 ms (modal) · `--duracao-lenta` 320 ms (painel de baixo).
- Utilitário `transicao` para cores/transformações. Tudo vai a **0 ms** com "reduzir animações" (do app ou do sistema).
- Variante `pouco-movimento:` para desligar animações próprias (ex.: `animate-spin pouco-movimento:animate-none`).
- Nada pisca mais de 3 vezes por segundo (ondas de vibração pulsam a cada 1,8 s).

### 3.5 Estados

| Estado | Como aparece |
|---|---|
| Hover | primária escurece (`primaria-hover`); botões claros ganham fundo `primaria-suave`; cartões clicáveis ganham borda azul. Só em aparelhos com mouse. |
| Pressionado | `primaria-pressionada` / fundo `afundada` |
| Foco (teclado) | anel de 3 px `--cor-foco`, afastado 2 px do componente (contrasta com o fundo, não com o botão) |
| Desabilitado | fundo `desabilitado`, texto `sobre-desabilitado`, cursor bloqueado |
| Carregando | `aria-busy` + ícone girando; o botão **não** perde o foco (`aria-disabled`, não `disabled`) |
| Erro em campo | borda `perigo` + ícone + mensagem em texto + `aria-invalid` |
| Selecionado / ativo | preenchimento + negrito + ícone de check (nunca só cor) |

### 3.6 Variantes próprias do Tailwind

- `alto-contraste:` aplica só no tema de alto contraste (ex.: `alto-contraste:hidden`).
- `pouco-movimento:` aplica com "reduzir animações" ligado ou `prefers-reduced-motion`.
- Classe `ornamento`: decorativo que some no alto contraste. Classe `arco`: topo em semicírculo. Classe `picote`: linha tracejada do ingresso.

## 4. Contrastes verificados (WCAG 2.2 AA)

Calculados com a fórmula de luminância relativa da WCAG a partir dos valores de `theme.css`.
Texto: mínimo 4,5:1. Bordas de controles, ícones informativos e anel de foco: mínimo 3:1.

| Grupo | Primeiro plano | Fundo | Razão | Mínimo | Resultado |
|---|---|---|---|---|---|
| Tema claro | Texto tinta #1F1B14 | papel #F5EFE3 | 14,97:1 | 4,5:1 | passa |
|  | Texto tinta #1F1B14 | cartão #FBF8F1 | 16,16:1 | 4,5:1 | passa |
|  | Texto tinta #1F1B14 | afundada #ECE4D4 | 13,56:1 | 4,5:1 | passa |
|  | Texto suave #4F473A | papel #F5EFE3 | 7,99:1 | 4,5:1 | passa |
|  | Texto suave #4F473A | cartão #FBF8F1 | 8,63:1 | 4,5:1 | passa |
|  | Texto suave #4F473A | afundada #ECE4D4 | 7,24:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | primária #0065A2 | 6,21:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | primária hover #00578C | 7,66:1 | 4,5:1 | passa |
|  | Branco #FFFFFF | primária pressionada #004670 | 9,95:1 | 4,5:1 | passa |
|  | Primária #0065A2 (link, ícone) | papel #F5EFE3 | 5,42:1 | 4,5:1 | passa |
|  | Primária #0065A2 | cartão #FBF8F1 | 5,85:1 | 4,5:1 | passa |
|  | Primária #0065A2 | afundada #ECE4D4 | 4,91:1 | 4,5:1 | passa |
|  | Primária #0065A2 | primária suave #DCEAF3 | 5,06:1 | 4,5:1 | passa |
|  | Verde-escuro #39731C | papel #F5EFE3 | 5,03:1 | 4,5:1 | passa |
|  | Verde-escuro #39731C | cartão #FBF8F1 | 5,43:1 | 4,5:1 | passa |
|  | Verde-escuro #39731C | afundada #ECE4D4 | 4,56:1 | 4,5:1 | passa |
|  | Texto do selo #16300A | verde UFVJM #A3D869 | 8,61:1 | 4,5:1 | passa |
|  | Borda de controle #857861 | papel #F5EFE3 | 3,78:1 | 3:1 | passa |
|  | Borda de controle #857861 | cartão #FBF8F1 | 4,08:1 | 3:1 | passa |
|  | Borda de controle #857861 | afundada #ECE4D4 | 3,42:1 | 3:1 | passa |
|  | Anel de foco #0065A2 | papel #F5EFE3 | 5,42:1 | 3:1 | passa |
|  | Sucesso #2E6B22 | cartão #FBF8F1 | 6,11:1 | 4,5:1 | passa |
|  | Sucesso #2E6B22 | fundo sucesso #E1EDD3 | 5,32:1 | 4,5:1 | passa |
|  | Aviso #8A5200 | cartão #FBF8F1 | 6,02:1 | 4,5:1 | passa |
|  | Aviso #8A5200 | fundo aviso #F7E6C4 | 5,19:1 | 4,5:1 | passa |
|  | Perigo #A3301C | cartão #FBF8F1 | 6,61:1 | 4,5:1 | passa |
|  | Perigo #A3301C | fundo perigo #F6DCD3 | 5,37:1 | 4,5:1 | passa |
|  | Informação #005A8F | cartão #FBF8F1 | 6,92:1 | 4,5:1 | passa |
|  | Informação #005A8F | fundo informação #DCEAF3 | 5,98:1 | 4,5:1 | passa |
| Cartão noite | Texto #F3EDE0 | noite #1F1E1A | 14,30:1 | 4,5:1 | passa |
|  | Texto suave #CFC6B4 | noite #1F1E1A | 9,84:1 | 4,5:1 | passa |
|  | Azul-noite #6CB4E6 (link, ícone, foco) | noite #1F1E1A | 7,39:1 | 4,5:1 | passa |
|  | Texto #0B1F2E | azul-noite #6CB4E6 | 7,45:1 | 4,5:1 | passa |
|  | Texto #0B1F2E | azul-noite hover #8CC5EC | 9,05:1 | 4,5:1 | passa |
|  | Borda de controle #8A8373 | noite #1F1E1A | 4,43:1 | 3:1 | passa |
|  | Verde UFVJM #A3D869 (ondas, ícone) | noite #1F1E1A | 10,00:1 | 3:1 | passa |
| Alto contraste | Branco #FFFFFF | preto #000000 | 21,00:1 | 4,5:1 | passa |
|  | Amarelo #FFD60A (primária) | preto #000000 | 14,88:1 | 4,5:1 | passa |
|  | Preto #000000 | amarelo #FFD60A | 14,88:1 | 4,5:1 | passa |
|  | Ciano #5CE1FF (foco) | preto #000000 | 13,67:1 | 3:1 | passa |
|  | Verde #B8F27A (destaque) | preto #000000 | 16,02:1 | 4,5:1 | passa |
|  | Sucesso #5CFF8F | preto #000000 | 16,16:1 | 4,5:1 | passa |
|  | Aviso #FFB020 | preto #000000 | 11,48:1 | 4,5:1 | passa |
|  | Perigo #FF7A7A | preto #000000 | 8,32:1 | 4,5:1 | passa |
|  | Informação #7CC8FF | preto #000000 | 11,56:1 | 4,5:1 | passa |
| Só decorativo | Dourado #B8955A | papel #F5EFE3 | 2,45:1 | — | decorativo |
|  | Borda de cartão #D9CFBC | cartão #FBF8F1 | 1,46:1 | — | decorativo |
|  | Verde UFVJM #A3D869 | papel #F5EFE3 | 1,46:1 | — | decorativo |
|  | Primária #0065A2 | noite #1F1E1A | 2,69:1 | — | decorativo |

As quatro últimas linhas **não podem** carregar informação: dourado e borda de cartão são só enfeite
(cartões são identificados pelo conteúdo; controles usam `borda-controle`); o verde UFVJM é só **fundo**
de selo (texto `#16300A`); a primária azul **não** é usada dentro do cartão noite (lá vira `#6CB4E6`).

**Ajuste feito:** o verde-escuro pedido, `#3D7A1E`, dava 4,15:1 na superfície afundada. Foi escurecido
6% para **`#39731C`** (passa nas três superfícies claras). Nenhuma outra cor da paleta precisou mudar.

## 5. Componentes: quando usar

| Componente | Use para | Não use para |
|---|---|---|
| `Button` | Ações (verbo: "Traçar rota"). `primaria` 1 por tela; `secundaria` alternativas; `perigo` ações destrutivas; `fantasma` "Agora não". `tamanho="grande"` para a ação principal de formulário. `carregando` durante envio. | Navegar (use `LinkBotao`) |
| `LinkBotao` | Navegar para outra tela com cara de botão | Ações |
| `IconButton` / `IconLink` | Ações universais só com ícone (voltar, fechar, acessibilidade). `rotulo` obrigatório. | Ações que precisam de texto |
| `Card` | Agrupar informação (`claro`); área secundária (`afundado`); destaque escuro (`noite`, **máx. 1 por tela**) | Itens clicáveis |
| `CardRodape` | Linha final de cartão com ação e seta ("Começar →") | — |
| `CardAcao` | Cartão clicável da Início: ícone no arco, título, 1 linha de descrição. `tamanho`: `destaque` (as 2 ações principais, borda azul), `normal` (rodapé com seta), `compacto` (uma linha, seta à direita). `aoClicar` permite pedir conta antes de navegar | Listas densas |
| `CardIngresso` | Cada música da Programação (`claro`) e o "Vesperata hoje" da Início (`noite`). Use `como="li"` em listas. `tom="atual"` = borda azul de 3 px (música tocando agora, **sempre** junto do selo "Tocando agora"); `tom="discreto"` = fundo rebaixado sem sombra (já tocou, com selo "Já tocou"); `rodape` = ação no fim do cartão ("Sentir esta música") | Conteúdo sem horário/ordem |
| `Pilula` | Categoria/etiqueta contornada ("Degrau", "Banda da Sacada 1") | Status (use `Badge`) |
| `Badge` | Status com ícone (`sucesso`, `aviso`, `perigo`, `info`) e destaque verde ("Tocando agora", pontos) | Botões |
| `Alerta` | Mensagem dentro da página (erro de formulário: `papel="alert"`) | Avisos passageiros (use toast) |
| Toast (`useToast().avisar`) | Retorno rápido de ação ("Obstáculo enviado"). Erros são anunciados na hora. | Informação que a pessoa precisa guardar |
| `Modal` | Confirmações; `papel="alertdialog"` para alertas gerais do evento (chuva, segurança) | Formulários longos |
| `BottomSheet` | Detalhes rápidos (obstáculo no mapa), filtros, escolhas | Alertas críticos |
| `Moldura` | Player de Libras e imagens de destaque | Cartões comuns |
| `ImagemArco` | Imagens com máscara de janela colonial. `alt` obrigatório; **nunca texto por cima** | Fotos com informação nas bordas |
| `Divisor` | `linha` entre seções; `dupla` (filete) sob cabeçalhos; `ornamento` (florão) no topo de telas | Substituir títulos de seção |
| `Etapa` | Passos numerados ("01", "02") do reporte de obstáculo | Listas comuns |
| `OndasVibracao` | Tela Sentir; `ativo` pulsa. Estado da vibração sempre escrito ao lado | Indicador único de estado |
| `CampoTexto`, `CampoSenha`, `Select` | Formulários: rótulo visível, `dica`, `erro` | Placeholder como rótulo |
| `CampoAreaTexto` | Texto de várias linhas com contador ("12 de 200 caracteres"), ex.: descrição do obstáculo | Textos de uma linha |
| `Toggle` | Preferência liga/desliga que vale na hora (`role="switch"`) | Escolhas que só valem ao enviar (use checkbox) |
| `SegmentedControl` | 2 a 4 opções curtas (tamanho da fonte, intensidade). Com `descricao` nas opções, elas ficam empilhadas com o mesmo destaque (fonte do som na tela Sentir) | Mais de 4 opções (use `Select`) |
| `Abas` | 2 ou 3 abas que trocam o conteúdo abaixo ("Criar conta" / "Já tenho conta"). Padrão ARIA: setas, Home e End. Rótulos longos: `empilharSeEstreito` (uma embaixo da outra com fonte grande) | Escolha que vale como preferência (use `SegmentedControl`) |
| `Slider` | Valor contínuo (sensibilidade); sempre com valor em texto | Valores exatos importantes |
| `EmptyState` / `ErrorState` / `ListaEsqueleto` / `Carregando` | Os estados obrigatórios de toda tela com dados | — |
| `TituloPagina` | O único h1 de cada tela (foco ao navegar) | Títulos de seção |
| `MapaBase` (`features/mapa`) | Todo mapa: tiles do OSM com atribuição, limites no centro histórico, zoom de 48 px em português. `rotulo` obrigatório dizendo onde está a versão em texto | Mapa sem alternativa em texto (sempre ofereça lista/passo a passo) |
| Marcadores do mapa (`iconeMarcador`) | Pontos clicáveis (48 px, `role="button"`, nome em `sr-only`); `pequeno` só para marcas não clicáveis (trechos evitados) | Informação só pela cor do marcador (o ícone muda por tipo) |
| Obstáculos no mapa (`iconeObstaculo`) | Ícone da categoria + status pela forma: pendente = só contorno tracejado e selo "?"; confirmado = preenchido e selo "!"; removido não aparece | Status só pela cor |
| Alerta geral (`AlertaGlobal`, `features/alertas`) | Tela cheia `role="alertdialog"` com faixa na cor do tipo, ícone grande e **"Alerta: {tipo}" escrito**; moldura que pulsa a cada 1,8 s (parada com "evitar flashes"/"reduzir animações"); depois do "Entendi", faixa fixa sob o cabeçalho | Avisos que a pessoa não precisa confirmar (use toast) |
| `Header` / `BottomNav` | Já montados no `AppShell`; não use nas telas | — |
| `Logo` | Cabeçalho da Início, topo de Entrar/Cadastro, cartão noite (`variante="escuro"`) | Fundo de textos |

## 6. Elementos da identidade

- **Arco colonial** (`arco`): cabeçalho da Início, ícones do `CardAcao`, `EmptyState`, `ImagemArco`.
- **Ingresso**: número grande em Luxurious Roman, horário em Atkinson negrito, picote dourado tracejado
  com furos laterais. Cresce na altura com o texto.
- **Moldura dourada**: filete duplo fino com cantos, só no player de Libras e em imagens de destaque.
- **Filetes**: linha dupla dourada sob o cabeçalho; linha dourada sobre a barra inferior.
- **Florão**: ornamento sutil no topo das telas, acima do h1. Nunca atrás de texto.
- **Pílulas contornadas** para categorias; **números grandes** nos passos do reporte.
- **Ondas de vibração** do logo reaproveitadas na tela Sentir Vesperata.

## 7. Alto contraste (`[data-alto-contraste="true"]`)

Fundo preto, texto branco, primária amarela `#FFD60A` com texto preto, foco ciano, todas as bordas brancas
de 2 px. **Sem** sombras, ornamentos, florões, cantos de moldura, furos de ingresso (o picote vira linha
contínua) e sem o cartão escuro (vira preto com borda branca). O logo troca sozinho para a versão de
letras claras. Liga pela preferência `altoContraste` do `AcessibilidadeContext` (tela `/acessibilidade`; na galeria,
`/dev/ui?tema=alto`) e é aplicado antes do primeiro
desenho (script no `index.html`).

## 8. Referências: o que aproveitamos e o que descartamos

| Referência | Aproveitado | Descartado por acessibilidade |
|---|---|---|
| `referencia_interface_1.jpg` (museu, telas creme e oliva) | Títulos serifados grandes (h1 em Luxurious Roman), arco como máscara/moldura, linhas finas entre seções, números grandes "01" | Títulos e textos em caixa-alta finos e espaçados; texto sobre retratos; menu hambúrguer; botão "CHECK" em elipse fina |
| `referencia_interface_2.jpg` (cartões de museu) | Cartões cor de papel com borda fina, rótulos em pílula contornada, rodapé do cartão com ação e seta | Fundo escuro geral (nosso tema é claro); texto pequeno em caixa-alta; palavra sublinhada no título (sublinhado fica reservado a links) |
| `referencia_interface_3.jpg` (moldura dourada, damasco) | Moldura clássica fina (simplificada para filete duplo + cantos) no player de Libras; ornamento sutil só no topo das telas | Padrão damasco atrás do conteúdo; itálico claro de baixo contraste; carrossel com títulos cortados nas bordas; barra de ícones sem rótulo |
| `referencia_interface_4.jpg` (ingressos) | Ingresso com picote pontilhado, furos laterais, número e horário (Programação e "Vesperata hoje") | Pinturas como fundo; código de barras e textos minúsculos; cores de cartão de baixo contraste |

## 9. Adaptações feitas nesta identidade (e por quê)

1. **Verde-escuro** `#3D7A1E` → `#39731C`: passar 4,5:1 também na superfície afundada.
2. **Logo "branco"**: o arquivo tinha um retângulo branco de fundo. A cópia em `public/imagens/` foi
   gerada sem ele (transparente sobre o papel creme). O original em `docs/referencias/` está intacto.
3. **Borda de cartão `#D9CFBC` é decorativa** (1,46:1). Controles (campos, opções, interruptores) usam
   `#857861` (≥ 3,4:1) para cumprir os 3:1 de componentes.
4. **h1 em Luxurious Roman com teto pela largura da tela**: a 150%, "Administração" (54 px) não cabia
   num celular de 360 px. O h1 fica entre 2 rem e 36 px × escala, limitado a 12vw.
5. **Título do cabeçalho em 18 px** (o h1 grande já está no conteúdo) e com hifenização.
6. **Toggle**: o texto "Ligado/Desligado" fica sob o rótulo, para não espremer o rótulo a 150%.
7. **Alto contraste**: sombras viram "sombra nula" válida (não `none`), porque a borda do ingresso é
   uma sombra interna combinada com a sombra do cartão.
8. **Fonte grande sem palavras partidas**: `CardAcao` e os cartões de perfil são `@container` e medem a
   própria largura em rem (que cresce com a fonte). Abaixo de 16–17 rem (fonte a 150% num celular), o ícone
   decorativo do arco sai ou vai para cima do título, para o texto ganhar a largura toda.
9. **Ícones do PWA** gerados pelo Chrome headless (`scripts/gerar-icones.sh`): o ImageMagick ignorava a
   transparência das ondas do ícone.
10. **Aviso dentro do cartão noite** (banner "Revezamento" na tela cheia do player de Libras): os tokens de
   status (`info-fundo`, `aviso-fundo`…) **não** são redefinidos no `tema-noite`, então o fundo ficava claro
   com texto claro. O banner usa `bg-primaria-suave` + `border-primaria` + `text-texto`, que o noite e o
   alto contraste redefinem: legível nos três temas.
11. **Músicas que já tocaram** ficam "discretas" sem perder contraste: fundo `afundada` e número em
   `texto-suave` (7,24:1), nunca opacidade reduzida.
12. **Mapa (Leaflet)**: o Leaflet grava cor como atributo do SVG, onde `var(--token)` não funciona; linhas,
   zonas e marcadores usam classes (`.mapa-rota`, `.mapa-piso--pedra`, `.marcador--zona`…) que leem os tokens.
   Marcadores em **px** (são presos a um ponto do mapa). No alto contraste os tiles ficam em cinza invertido
   (mapa escuro) para a rota amarela e os marcadores aparecerem. O h1 da tela Mapa é `sr-only`: o cabeçalho já
   diz "Mapa" e o título grande tiraria espaço do mapa. A aba **Lista** é a versão do mapa para leitor de tela.
13. **Piso no mapa**: pé-de-moleque é linha **tracejada** e asfalto, **contínua** (forma, não só cor).
14. **Obstáculos no mapa**: o status vem da forma e de um selo escrito ("?" pendente, contorno tracejado;
   "!" confirmado, círculo cheio), não só da cor. A legenda explica os dois.
15. **Botão "Reportar" sobre o mapa**: texto visível curto ("Reportar"; o nome acessível é "Reportar
   obstáculo"). Com fonte a 150% o mapa fica baixo e um botão largo o cobriria.
16. **Abas da lista de obstáculos**: "Precisam de confirmação" não cabia em meia largura a 150%; com
   `empilharSeEstreito` as abas ficam uma embaixo da outra abaixo de 22 rem (sem partir palavras).
17. **Passo a passo do reporte**: "Passo X de 4" visível (com barra de progresso decorativa); o foco vai
   para o título de cada passo, que o leitor de tela lê como "Passo 2 de 4: O que é?".
18. **Cores dos alertas**: a faixa usa a cor de status como fundo (`info`, `perigo`, `aviso`, `primaria`, `texto`)
   com texto `superficie` (≥ 6:1 no tema claro; no alto contraste vira preto sobre a cor clara). O nome do
   tipo sempre aparece escrito.
19. **Painel do administrador**: é um painel de controle, então tem dois botões primários (o "Enviar para
   todos" e, só na hora do revezamento, o "Fazer revezamento"). O cronômetro não é região viva (seria lido
   a cada segundo); o aviso "Hora do revezamento!" é.

## 10. Checklist para cada tela nova

- [ ] Um único `<TituloPagina>`; seções com h2 em `text-secao font-bold`.
- [ ] Só tokens (`bg-superficie`, `text-texto-suave`…); nada de hex ou cores do Tailwind.
- [ ] No máximo **um** `Card variante="noite"` e **um** botão primário.
- [ ] Estados de carregando, vazio e erro (`ListaEsqueleto`, `EmptyState`, `ErrorState`).
- [ ] Todo status com ícone + texto; todo aviso sonoro com equivalente visual.
- [ ] Alvos de 48 px; nada de link pequeno no meio do texto para ações.
- [ ] Conferir em `/dev/ui` e na tela real a 390 × 844, normal e alto contraste, fonte 150%.
- [ ] Ornamentos com `aria-hidden` e classe `ornamento`; nunca atrás de texto.
- [ ] Dados fictícios marcados como "dados de demonstração".
