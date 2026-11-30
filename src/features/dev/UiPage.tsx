import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CloudRain,
  Hand,
  Map as IconeMapa,
  MapPin,
  Music,
  Route,
  Send,
  Star,
  Trash2,
  TriangleAlert,
  AudioWaveform,
  House,
  UserRound,
  Accessibility,
  Settings,
} from 'lucide-react'
import { useAcessibilidade } from '@/contexts/acessibilidade/useAcessibilidade'
import { aplicarNoDocumento, type EscalaFonte } from '@/contexts/acessibilidade/preferencias'
import { Abas } from '@/components/ui/Abas'
import { Alerta } from '@/components/ui/Alerta'
import { Badge } from '@/components/ui/Badge'
import { BottomNav } from '@/components/ui/BottomNav'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button, LinkBotao } from '@/components/ui/Button'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { CampoAreaTexto } from '@/components/ui/CampoAreaTexto'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { Card } from '@/components/ui/Card'
import { CardAcao } from '@/components/ui/CardAcao'
import { CardIngresso } from '@/components/ui/CardIngresso'
import { Carregando } from '@/components/ui/Carregando'
import { Divisor } from '@/components/ui/Divisor'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Etapa } from '@/components/ui/Etapa'
import { Header } from '@/components/ui/Header'
import { IconButton, IconLink } from '@/components/ui/IconButton'
import { ImagemArco } from '@/components/ui/ImagemArco'
import { Logo } from '@/components/ui/Logo'
import { Modal } from '@/components/ui/Modal'
import { Moldura } from '@/components/ui/Moldura'
import { OndasVibracao } from '@/components/ui/OndasVibracao'
import { Pilula } from '@/components/ui/Pilula'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Select } from '@/components/ui/Select'
import { ListaEsqueleto } from '@/components/ui/Skeleton'
import { Slider } from '@/components/ui/Slider'
import { Toggle } from '@/components/ui/Toggle'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { useToast } from '@/components/ui/toast/useToast'

type Tema = 'normal' | 'alto'
type Fonte = '100' | '125' | '150'

const SECOES = [
  ['cores', 'Cores'],
  ['tipografia', 'Tipografia'],
  ['botoes', 'Botões'],
  ['rotulos', 'Rótulos'],
  ['cartoes', 'Cartões'],
  ['ingressos', 'Ingressos'],
  ['imagens', 'Moldura e arco'],
  ['ornamentos', 'Ornamentos'],
  ['formulario', 'Formulário'],
  ['avisos', 'Avisos'],
  ['estados', 'Estados'],
  ['sobreposicoes', 'Modal e painel'],
  ['navegacao', 'Navegação'],
] as const

const CORES: readonly [string, string, string][] = [
  ['bg-fundo', 'Papel (fundo)', '--cor-fundo'],
  ['bg-superficie', 'Cartão', '--cor-superficie'],
  ['bg-afundada', 'Superfície afundada', '--cor-superficie-afundada'],
  ['bg-texto', 'Tinta (texto)', '--cor-texto'],
  ['bg-texto-suave', 'Texto suave', '--cor-texto-suave'],
  ['bg-primaria', 'Primária (azul UFVJM)', '--cor-primaria'],
  ['bg-destaque', 'Destaque (verde UFVJM)', '--cor-destaque'],
  ['bg-destaque-texto', 'Verde-escuro (texto)', '--cor-destaque-texto'],
  ['bg-ornamento', 'Dourado (decorativo)', '--cor-ornamento'],
  ['bg-borda', 'Borda de cartão', '--cor-borda'],
  ['bg-borda-controle', 'Borda de controle', '--cor-borda-controle'],
  ['bg-sucesso', 'Sucesso', '--cor-sucesso'],
  ['bg-aviso', 'Aviso', '--cor-aviso'],
  ['bg-perigo', 'Perigo', '--cor-perigo'],
  ['bg-info', 'Informação', '--cor-info'],
]

// Dados de demonstração (músicas do seed)
const MUSICAS = [
  { numero: 1, horario: '20:00', titulo: 'Peixe Vivo', autor: 'Tradicional mineira', banda: 'Banda da Sacada 1' },
  { numero: 2, horario: '20:12', titulo: 'Carinhoso', autor: 'Pixinguinha', banda: 'Banda da Sacada 2' },
  { numero: 3, horario: '20:24', titulo: 'Tico-Tico no Fubá', autor: 'Zequinha de Abreu', banda: 'Banda da Sacada 1' },
]

const ITENS_NAV = [
  { para: '/', rotulo: 'Início', icone: House },
  { para: '/mapa', rotulo: 'Mapa', icone: IconeMapa },
  { para: '/libras', rotulo: 'Libras', icone: Hand },
  { para: '/sentir', rotulo: 'Sentir', icone: AudioWaveform },
  { para: '/perfil', rotulo: 'Perfil', icone: UserRound },
]

function Secao({ id, titulo, children, descricao }: { id: string; titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="flex scroll-mt-4 flex-col gap-4">
      <Divisor variante="linha" />
      <div className="flex flex-col gap-1">
        <h2 id={`${id}-titulo`} className="text-secao font-bold">
          {titulo}
        </h2>
        {descricao && <p className="text-texto-suave">{descricao}</p>}
      </div>
      {children}
    </section>
  )
}

function Rotulo({ children }: { children: ReactNode }) {
  return <p className="text-rotulo font-bold text-texto-suave">{children}</p>
}

/** Galeria de componentes da identidade visual (página de desenvolvimento). */
export default function UiPage() {
  const { preferencias } = useAcessibilidade()
  const { avisar } = useToast()
  const [parametros, setParametros] = useSearchParams()

  // Valores iniciais: o que vier na URL (?tema=alto&fonte=150) ou as preferências atuais
  const [tema, setTema] = useState<Tema>(() => {
    const p = parametros.get('tema')
    if (p === 'alto' || p === 'normal') return p
    return preferencias.altoContraste ? 'alto' : 'normal'
  })
  const [fonte, setFonte] = useState<Fonte>(() => {
    const p = parametros.get('fonte')
    if (p === '100' || p === '125' || p === '150') return p
    return preferencias.escalaFonte === 1.5 ? '150' : preferencias.escalaFonte === 1.25 ? '125' : '100'
  })
  const [reduzir, setReduzir] = useState(parametros.get('animacoes') === 'nao')

  // Prévia temporária: aplica no <html> sem gravar nas preferências da pessoa
  useEffect(() => {
    aplicarNoDocumento({
      ...preferencias,
      altoContraste: tema === 'alto',
      escalaFonte: (Number(fonte) / 100) as EscalaFonte,
      reduzirAnimacoes: reduzir,
    })
    document.title = 'Componentes · SenteVesperata'
    return () => aplicarNoDocumento(preferencias)
  }, [tema, fonte, reduzir, preferencias])

  function atualizarUrl(chave: string, valor: string) {
    const novos = new URLSearchParams(parametros)
    novos.set(chave, valor)
    setParametros(novos, { replace: true })
  }

  // Estados dos exemplos
  const [vibracao, setVibracao] = useState(true)
  const [voz, setVoz] = useState(false)
  const [intensidade, setIntensidade] = useState<'fraca' | 'media' | 'forte'>('media')
  const [volume, setVolume] = useState(60)
  const [categoria, setCategoria] = useState('')
  const [descricao, setDescricao] = useState('')
  const [modalAberto, setModalAberto] = useState(false)
  const [alertaAberto, setAlertaAberto] = useState(false)
  const [painelAberto, setPainelAberto] = useState(false)
  const [aba, setAba] = useState<'criar' | 'entrar'>('criar')

  return (
    <div className="min-altura-tela bg-fundo">
      <main id="conteudo" className="mx-auto flex w-full max-w-coluna flex-col gap-8 px-4 pt-6 pb-16">
        <header className="flex flex-col items-center gap-4 text-center">
          <Logo className="w-full max-w-72" />
          <Divisor variante="ornamento" className="w-full" />
          <TituloPagina centralizado>Componentes</TituloPagina>
          <p className="text-texto-suave">
            Galeria da identidade visual do SenteVesperata. Textos e números são dados de demonstração.
          </p>
        </header>

        {/* Prévia de tema, fonte e animações (não grava nada) */}
        <Card variante="afundado" className="flex flex-col gap-4">
          <p className="flex items-center gap-2 font-bold">
            <Settings aria-hidden="true" className="size-5" />
            Ver a galeria com
          </p>
          <SegmentedControl<Tema>
            rotulo="Tema"
            opcoes={[
              { valor: 'normal', rotulo: 'Normal' },
              { valor: 'alto', rotulo: 'Alto contraste' },
            ]}
            valor={tema}
            aoMudar={(v) => {
              setTema(v)
              atualizarUrl('tema', v)
            }}
          />
          <SegmentedControl<Fonte>
            rotulo="Tamanho da fonte"
            opcoes={[
              { valor: '100', rotulo: '100%' },
              { valor: '125', rotulo: '125%' },
              { valor: '150', rotulo: '150%' },
            ]}
            valor={fonte}
            aoMudar={(v) => {
              setFonte(v)
              atualizarUrl('fonte', v)
            }}
          />
          <Toggle
            rotulo="Reduzir animações"
            descricao="Para esqueletos, ondas e painéis."
            ligado={reduzir}
            aoMudar={(v) => {
              setReduzir(v)
              atualizarUrl('animacoes', v ? 'nao' : 'sim')
            }}
          />
          <p className="text-texto-suave">Vale só nesta página. As preferências da sua conta não mudam.</p>
        </Card>

        <nav aria-label="Seções da galeria">
          <ul className="flex flex-wrap gap-2">
            {SECOES.map(([id, nome]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="transicao inline-flex min-h-alvo items-center rounded-full borda-controle border-borda-controle bg-superficie px-4 font-bold no-underline hover:bg-afundada"
                >
                  {nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Secao id="cores" titulo="Cores" descricao="Tokens semânticos. No alto contraste, os mesmos nomes mudam de valor.">
          <ul className="grid grid-cols-1 gap-2 min-[22rem]:grid-cols-2">
            {CORES.map(([classe, nome, token]) => (
              <li key={token} className="flex items-center gap-3 rounded-medio borda border-borda bg-superficie p-2">
                <span aria-hidden="true" className={`size-10 shrink-0 rounded-pequeno borda border-borda-controle ${classe}`} />
                <span className="flex min-w-0 flex-col">
                  <span className="font-bold">{nome}</span>
                  <code className="text-rotulo break-all text-texto-suave">{token}</code>
                </span>
              </li>
            ))}
          </ul>
          <Card variante="noite" className="flex flex-col gap-1">
            <p className="font-bold">Cartão noite (#1F1E1A)</p>
            <p className="text-texto-suave">Texto #F3EDE0. Primária vira #6CB4E6 aqui dentro.</p>
          </Card>
        </Secao>

        <Secao id="tipografia" titulo="Tipografia" descricao="Luxurious Roman só no h1 de tela (36 px) e em números decorativos. O resto em Atkinson Hyperlegible.">
          <div className="flex flex-col gap-3">
            <p className="font-classica text-titulo [font-synthesis:none]">Título de tela (h1)</p>
            <p className="text-secao font-bold">Seção (h2) — 24 px</p>
            <p className="text-subtitulo font-bold">Subtítulo (h3) — 20 px</p>
            <p className="text-corpo">Corpo grande — 18 px, usado na Programação e na Rota.</p>
            <p>Texto base — 16 px. Atkinson Hyperlegible diferencia I, l, 1 e 0, O.</p>
            <p className="text-texto-suave">Texto suave — nunca mais claro que #4F473A.</p>
            <p className="text-rotulo font-bold">Rótulo — 14 px, sempre em negrito e curto</p>
            <p aria-hidden="true" className="font-classica text-numero text-primaria [font-synthesis:none]">
              01 02 03
            </p>
          </div>
        </Secao>

        <Secao id="botoes" titulo="Botões" descricao="Texto com verbo. Primário: no máximo um por tela.">
          <div className="flex flex-col gap-3">
            <Button icone={Route}>Traçar rota</Button>
            <Button variante="secundaria" icone={CalendarDays}>
              Ver programação
            </Button>
            <Button variante="perigo" icone={Trash2}>
              Apagar reporte
            </Button>
            <Button variante="fantasma">Agora não</Button>
            <Rotulo>Grande, largura total, com seta</Rotulo>
            <Button tamanho="grande" larguraTotal iconeDireita={ArrowRight}>
              Começar
            </Button>
            <Rotulo>Carregando e desabilitado</Rotulo>
            <Button carregando icone={Send}>
              Enviando…
            </Button>
            <Button disabled>Indisponível</Button>
            <Rotulo>Link com cara de botão</Rotulo>
            <LinkBotao to="/dev/ui#botoes" variante="secundaria" iconeDireita={ArrowRight}>
              Abrir mapa
            </LinkBotao>
            <Rotulo>Botões só com ícone (48 px, com nome acessível)</Rotulo>
            <div className="flex flex-wrap gap-2">
              <IconButton icone={Bell} rotulo="Notificações" />
              <IconButton icone={MapPin} rotulo="Centralizar no mapa" variante="contornado" />
              <IconButton icone={Send} rotulo="Enviar" variante="primario" />
              <IconLink to="/dev/ui" icone={Accessibility} rotulo="Opções de acessibilidade" />
            </div>
          </div>
        </Secao>

        <Secao id="rotulos" titulo="Rótulos" descricao="Pílula contornada = categoria. Selo preenchido = status ou destaque (status sempre com ícone).">
          <div className="flex flex-wrap gap-2">
            <Pilula>Degrau</Pilula>
            <Pilula>Banda da Sacada 1</Pilula>
            <Pilula tom="primaria" icone={MapPin}>
              Centro histórico
            </Pilula>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variante="destaque" icone={Music}>
              Tocando agora
            </Badge>
            <Badge variante="destaque" icone={Star}>
              120 pontos
            </Badge>
            <Badge variante="sucesso">Confirmado</Badge>
            <Badge variante="aviso">Pendente</Badge>
            <Badge variante="perigo">Bloqueia a rota</Badge>
            <Badge variante="info">Novo</Badge>
            <Badge>Removido</Badge>
          </div>
        </Secao>

        <Secao id="cartoes" titulo="Cartões" descricao="Cartão claro agrupa; CardAcao é clicável inteiro (destaque, normal ou compacto); noite é o destaque (máx. 1 por tela no app).">
          <Card className="flex flex-col gap-2">
            <h3 className="text-subtitulo font-bold">Cartão claro</h3>
            <p className="text-texto-suave">Cor de papel com borda fina. Para agrupar informações.</p>
          </Card>
          <Card variante="afundado" className="flex flex-col gap-2">
            <h3 className="text-subtitulo font-bold">Cartão afundado</h3>
            <p className="text-texto-suave">Para áreas secundárias, sem chamar atenção.</p>
          </Card>
          <Card variante="noite" className="flex flex-col gap-3">
            <Logo variante="escuro" className="w-full max-w-60" />
            <h3 className="text-subtitulo font-bold">Cartão noite</h3>
            <p className="text-texto-suave">O clima noturno da Vesperata. Componentes dentro dele se adaptam sozinhos.</p>
            <Button icone={Hand}>Abrir Libras</Button>
          </Card>
          <ul className="flex flex-col gap-3">
            <li>
              <CardAcao
                para="/dev/ui#cartoes"
                icone={CalendarDays}
                titulo="Programação"
                descricao="Músicas e horários da noite."
                acao="Ver programação"
                nivelTitulo="h3"
                tamanho="destaque"
              />
            </li>
            <li>
              <CardAcao
                para="/dev/ui#cartoes"
                icone={TriangleAlert}
                titulo="Reportar obstáculo"
                descricao="Avise sobre algo no caminho."
                acao="Começar"
                nivelTitulo="h3"
              />
            </li>
            <li>
              <CardAcao
                para="/dev/ui#cartoes"
                icone={Route}
                titulo="Rota acessível"
                descricao="Caminho sem degraus nem obstáculos."
                nivelTitulo="h3"
                tamanho="compacto"
              />
            </li>
          </ul>
        </Secao>

        <Secao id="ingressos" titulo="Ingressos" descricao="Um por música da Programação; o noite é o cartão “Vesperata hoje” da Início.">
          <CardIngresso
            variante="noite"
            numero={1}
            rotuloNumero="Vesperata hoje"
            horario="20:00"
            titulo="Vesperata hoje"
            subtitulo="Rua da Quitanda, Centro de Diamantina"
            canhoto="Sábado · dados de demonstração"
            selo={
              <Badge variante="destaque" icone={Music}>
                Tocando agora
              </Badge>
            }
            nivelTitulo="h3"
            como="div"
          />
          <ol className="flex flex-col gap-3">
            {MUSICAS.map((m, i) => (
              <CardIngresso
                key={m.numero}
                como="li"
                numero={m.numero}
                horario={m.horario}
                titulo={m.titulo}
                subtitulo={m.autor}
                canhoto={<Pilula>{m.banda}</Pilula>}
                selo={
                  i === 0 ? (
                    <Badge variante="destaque" icone={Music}>
                      Tocando agora
                    </Badge>
                  ) : undefined
                }
              />
            ))}
          </ol>
        </Secao>

        <Secao id="imagens" titulo="Moldura e arco" descricao="Moldura clássica para o player de Libras e imagens de destaque; arco para imagens.">
          <Moldura legenda="Intérprete Ana · dados de demonstração">
            <div className="tema-noite flex aspect-video flex-col items-center justify-center gap-2 p-4 text-center">
              <Hand aria-hidden="true" className="size-10 text-primaria" />
              <p className="font-bold">Player de Libras</p>
            </div>
          </Moldura>
          <div className="mx-auto w-full max-w-56">
            <ImagemArco
              src="/favicon.svg"
              alt="Ícone do SenteVesperata: janela colonial com ondas de vibração"
              proporcao="quadrado"
            />
          </div>
        </Secao>

        <Secao id="ornamentos" titulo="Ornamentos" descricao="Decorativos, finos e nunca atrás de texto. Somem no alto contraste.">
          <Rotulo>Linha</Rotulo>
          <Divisor variante="linha" />
          <Rotulo>Filete duplo</Rotulo>
          <Divisor variante="dupla" />
          <Rotulo>Florão (topo de telas)</Rotulo>
          <Divisor variante="ornamento" />
          <Rotulo>Etapas do reporte de obstáculo</Rotulo>
          <div className="flex flex-col gap-5">
            <Etapa numero={1} total={3} titulo="Onde está o obstáculo?" nivelTitulo="h3">
              <p className="text-texto-suave">Marque o ponto no mapa.</p>
            </Etapa>
            <Etapa numero={2} total={3} titulo="O que é?" nivelTitulo="h3">
              <p className="text-texto-suave">Escolha a categoria e tire uma foto.</p>
            </Etapa>
            <Etapa numero={3} total={3} titulo="Enviar" nivelTitulo="h3">
              <p className="text-texto-suave">Outra pessoa confirma e a rota se ajusta.</p>
            </Etapa>
          </div>
          <Rotulo>Ondas de vibração (paradas e pulsando)</Rotulo>
          <div className="grid grid-cols-2 gap-4">
            <OndasVibracao />
            <Card variante="noite" comEspaco={false} className="p-3">
              <OndasVibracao ativo />
            </Card>
          </div>
        </Secao>

        <Secao id="formulario" titulo="Formulário" descricao="Rótulo sempre visível, dica acima do campo e erro com ícone e texto.">
          <Abas
            rotulo="Exemplo de abas"
            abas={[
              { valor: 'criar', rotulo: 'Criar conta' },
              { valor: 'entrar', rotulo: 'Já tenho conta' },
            ]}
            valor={aba}
            aoMudar={setAba}
          >
            <p className="text-texto-suave">
              {aba === 'criar' ? 'Conteúdo da aba “Criar conta”.' : 'Conteúdo da aba “Já tenho conta”.'}
            </p>
          </Abas>
          <CampoTexto rotulo="Nome" autoComplete="off" defaultValue="Maria" />
          <CampoTexto rotulo="Descrição" dica="Conte em poucas palavras o que você viu." autoComplete="off" />
          <CampoAreaTexto
            rotulo="Descrição longa (opcional)"
            dica="Várias linhas, com contador."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            maxLength={200}
          />
          <CampoTexto rotulo="E-mail" type="email" autoComplete="off" defaultValue="maria@" erro="Digite um e-mail válido, como nome@exemplo.com." />
          <CampoSenha rotulo="Senha" autoComplete="off" />
          <Select
            rotulo="Categoria"
            textoVazio="Escolha uma categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            opcoes={[
              { valor: 'mesa_calcada', rotulo: 'Mesa na calçada' },
              { valor: 'buraco', rotulo: 'Buraco' },
              { valor: 'degrau', rotulo: 'Degrau' },
              { valor: 'sem_rampa', rotulo: 'Sem rampa' },
              { valor: 'rua_lotada', rotulo: 'Rua lotada' },
              { valor: 'outro', rotulo: 'Outro' },
            ]}
          />
          <div className="flex flex-col gap-1 rounded-grande borda border-borda bg-superficie p-1">
            <Toggle rotulo="Vibração" descricao="O celular vibra no ritmo da música." ligado={vibracao} aoMudar={setVibracao} />
            <Divisor className="mx-3" />
            <Toggle rotulo="Leitura por voz" ligado={voz} aoMudar={setVoz} />
          </div>
          <SegmentedControl
            rotulo="Intensidade da vibração"
            opcoes={[
              { valor: 'fraca', rotulo: 'Fraca' },
              { valor: 'media', rotulo: 'Média' },
              { valor: 'forte', rotulo: 'Forte' },
            ]}
            valor={intensidade}
            aoMudar={setIntensidade}
          />
          <Slider
            rotulo="Sensibilidade do microfone"
            valor={volume}
            aoMudar={setVolume}
            passo={10}
            formatarValor={(v) => `${v}%`}
            rotulosExtremos={['Baixa', 'Alta']}
          />
        </Secao>

        <Secao id="avisos" titulo="Avisos" descricao="Sempre com ícone e texto. Avisos rápidos (toast) são anunciados pelo leitor de tela.">
          <Alerta tipo="info" titulo="Informação">
            A próxima música começa às 20:24.
          </Alerta>
          <Alerta tipo="sucesso" titulo="Sucesso">
            Obstáculo enviado. Obrigado!
          </Alerta>
          <Alerta tipo="aviso" titulo="Atenção">
            Rua lotada perto da Praça.
          </Alerta>
          <Alerta tipo="perigo" titulo="Erro">
            Sem conexão com a internet.
          </Alerta>
          <div className="grid grid-cols-2 gap-2">
            <Button variante="secundaria" onClick={() => avisar({ tipo: 'sucesso', mensagem: 'Obstáculo enviado. Obrigado!' })}>
              Sucesso
            </Button>
            <Button variante="secundaria" onClick={() => avisar({ tipo: 'info', mensagem: 'Intérprete trocou: agora é o Bruno.' })}>
              Info
            </Button>
            <Button variante="secundaria" onClick={() => avisar({ tipo: 'aviso', mensagem: 'Bateria fraca: a vibração pode falhar.' })}>
              Atenção
            </Button>
            <Button variante="secundaria" onClick={() => avisar({ tipo: 'erro', mensagem: 'Sem conexão. Tente de novo.' })}>
              Erro
            </Button>
          </div>
        </Secao>

        <Secao id="estados" titulo="Estados" descricao="Toda tela com dados tem carregando, vazio e erro.">
          <EmptyState
            titulo="Nenhum obstáculo por aqui"
            descricao="Viu algo no caminho? Avise e ajude outras pessoas."
            nivelTitulo="h3"
            acao={
              <LinkBotao to="/dev/ui#estados" icone={TriangleAlert}>
                Reportar obstáculo
              </LinkBotao>
            }
          />
          <ErrorState mensagem="Sem conexão com a internet. Verifique sua rede e tente de novo." aoTentarDeNovo={() => undefined} />
          <ListaEsqueleto rotulo="Carregando a programação…" quantidade={2} />
          <Carregando texto="Abrindo a tela…" />
        </Secao>

        <Secao id="sobreposicoes" titulo="Modal e painel" descricao="Prendem o foco, fecham pelo botão “Fechar” e devolvem o foco a quem abriu.">
          <Button variante="secundaria" onClick={() => setModalAberto(true)}>
            Abrir confirmação
          </Button>
          <Button variante="secundaria" icone={CloudRain} onClick={() => setAlertaAberto(true)}>
            Abrir alerta geral
          </Button>
          <Button variante="secundaria" onClick={() => setPainelAberto(true)}>
            Abrir painel de baixo
          </Button>

          <Modal
            aberto={modalAberto}
            aoFechar={() => setModalAberto(false)}
            titulo="Confirmar obstáculo?"
            descricao="Você está no local e viu o degrau."
            acoes={
              <>
                <Button larguraTotal onClick={() => setModalAberto(false)}>
                  Confirmar
                </Button>
                <Button larguraTotal variante="fantasma" onClick={() => setModalAberto(false)}>
                  Cancelar
                </Button>
              </>
            }
          />
          <Modal
            papel="alertdialog"
            aberto={alertaAberto}
            aoFechar={() => setAlertaAberto(false)}
            titulo="Alerta de chuva"
            descricao="A organização pausou a Vesperata por 15 minutos. (dados de demonstração)"
            acoes={
              <Button larguraTotal onClick={() => setAlertaAberto(false)}>
                Entendi
              </Button>
            }
          />
          <BottomSheet
            aberto={painelAberto}
            aoFechar={() => setPainelAberto(false)}
            titulo="Degrau alto na calçada"
            acoes={
              <>
                <Button larguraTotal onClick={() => setPainelAberto(false)}>
                  Confirmar que existe
                </Button>
                <Button larguraTotal variante="secundaria" onClick={() => setPainelAberto(false)}>
                  Não está mais lá
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <Pilula>Degrau</Pilula>
                <Badge variante="aviso">Pendente</Badge>
              </div>
              <p>Rua da Quitanda, em frente ao nº 30. Reportado há 5 minutos. (dados de demonstração)</p>
            </div>
          </BottomSheet>
        </Secao>

        <Secao id="navegacao" titulo="Navegação" descricao="Cabeçalho com filete dourado e barra inferior com ícone + texto.">
          <div className="overflow-hidden rounded-grande borda border-borda">
            <Header
              titulo="Programação"
              aoVoltar={() => undefined}
              acoes={<IconButton icone={Accessibility} rotulo="Opções de acessibilidade (exemplo)" />}
            />
          </div>
          <div className="overflow-hidden rounded-grande borda border-borda">
            <Header titulo="Início" mostrarLogo acoes={<Badge variante="destaque" icone={Star}>120</Badge>} />
          </div>
          <div className="overflow-hidden rounded-grande borda border-borda">
            <BottomNav itens={ITENS_NAV} ativo="/mapa" rotulo="Exemplo de barra inferior" />
          </div>
        </Secao>
      </main>
    </div>
  )
}
