import { useState } from 'react'
import { BellOff, Megaphone, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { CampoAreaTexto } from '@/components/ui/CampoAreaTexto'
import { CampoTexto } from '@/components/ui/CampoTexto'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/toast/useToast'
import { ConteudoAlerta } from '@/features/alertas/ConteudoAlerta'
import { horarioAlerta, LIMITE_MENSAGEM, LIMITE_TITULO, ORDEM_TIPOS_ALERTA, rotuloTipo, TIPOS_ALERTA } from '@/features/alertas/tipos'
import { useAlertas } from '@/features/alertas/useAlertas'
import type { TipoAlerta } from '@/lib/database.types'
import { encerrarAlerta, enviarAlerta } from './api'
import { Secao } from './Secao'

/** Alertas gerais (US27): modelo por tipo, prévia, envio com confirmação e encerramento */
export function SecaoAlertas() {
  const { ativos, aplicar } = useAlertas()
  const { avisar } = useToast()
  const [tipo, setTipo] = useState<TipoAlerta>('chuva')
  const [titulo, setTitulo] = useState(TIPOS_ALERTA.chuva.modelo.titulo)
  const [mensagem, setMensagem] = useState(TIPOS_ALERTA.chuva.modelo.mensagem)
  const [erros, setErros] = useState<{ titulo?: string; mensagem?: string }>({})
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [encerrando, setEncerrando] = useState<number | null>(null)

  function trocarTipo(novo: TipoAlerta) {
    setTipo(novo)
    setTitulo(TIPOS_ALERTA[novo].modelo.titulo)
    setMensagem(TIPOS_ALERTA[novo].modelo.mensagem)
    setErros({})
  }

  function pedirConfirmacao() {
    const novosErros = {
      titulo: titulo.trim() ? undefined : 'Escreva um título.',
      mensagem: mensagem.trim() ? undefined : 'Escreva a mensagem do alerta.',
    }
    setErros(novosErros)
    if (novosErros.titulo || novosErros.mensagem) return
    setConfirmando(true)
  }

  async function enviar() {
    setEnviando(true)
    const r = await enviarAlerta({ tipo, titulo, mensagem })
    setEnviando(false)
    setConfirmando(false)
    if (r.erro !== null) {
      avisar({ tipo: 'erro', mensagem: r.erro })
      return
    }
    aplicar(r.dados)
    avisar({ tipo: 'sucesso', mensagem: 'Alerta enviado para todos.' })
  }

  async function encerrar(id: number) {
    setEncerrando(id)
    const r = await encerrarAlerta(id)
    setEncerrando(null)
    if (r.erro !== null) {
      avisar({ tipo: 'erro', mensagem: r.erro })
      return
    }
    aplicar(r.dados)
    avisar({ tipo: 'sucesso', mensagem: 'Alerta encerrado. A faixa sumiu de todos os celulares.' })
  }

  return (
    <Secao
      id="secao-alertas"
      titulo="Alertas para todos"
      icone={Megaphone}
      descricao="Aparecem em tela cheia em todos os celulares, com vibração e leitura em voz alta para quem usa."
    >
      <Select
        rotulo="Tipo do alerta"
        dica="Escolher o tipo preenche um modelo; dá para editar."
        opcoes={ORDEM_TIPOS_ALERTA.map((t) => ({ valor: t, rotulo: rotuloTipo(t) }))}
        value={tipo}
        onChange={(e) => trocarTipo(e.target.value as TipoAlerta)}
      />
      <CampoTexto
        rotulo="Título"
        value={titulo}
        maxLength={LIMITE_TITULO}
        onChange={(e) => setTitulo(e.target.value)}
        erro={erros.titulo}
        autoComplete="off"
      />
      <CampoAreaTexto
        rotulo="Mensagem"
        value={mensagem}
        maxLength={LIMITE_MENSAGEM}
        onChange={(e) => setMensagem(e.target.value.slice(0, LIMITE_MENSAGEM))}
        erro={erros.mensagem}
        rows={4}
      />

      <div className="flex flex-col gap-2">
        <p className="font-bold">Prévia</p>
        {/* Só visual: o leitor de tela já tem os campos acima */}
        <div aria-hidden="true" className="pointer-events-none">
          <ConteudoAlerta tipo={tipo} titulo={titulo} mensagem={mensagem} previa />
        </div>
      </div>

      <Button tamanho="grande" larguraTotal icone={Send} onClick={pedirConfirmacao}>
        Enviar para todos
      </Button>

      <div className="flex flex-col gap-3 borda-topo border-divisor pt-4">
        <h3 className="text-subtitulo font-bold">Alertas ativos ({ativos.length})</h3>
        {ativos.length === 0 ? (
          <p className="text-texto-suave">Nenhum alerta ativo agora.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {ativos.map((a) => (
              <li key={a.id} className={`flex flex-col gap-2 rounded-medio borda-controle bg-superficie p-3 ${TIPOS_ALERTA[a.tipo].borda}`}>
                <p className="font-bold">
                  {rotuloTipo(a.tipo)} · {horarioAlerta(a.criado_em)}
                </p>
                <p>
                  <strong>{a.titulo}</strong>: {a.mensagem}
                </p>
                <Button
                  variante="perigo"
                  icone={BellOff}
                  carregando={encerrando === a.id}
                  onClick={() => void encerrar(a.id)}
                >
                  Encerrar alerta<span className="sr-only">: {a.titulo}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        aberto={confirmando}
        aoFechar={() => setConfirmando(false)}
        titulo="Enviar este alerta?"
        descricao="Vai aparecer em tela cheia no celular de todos, com vibração."
        acoes={
          <>
            <Button larguraTotal icone={Send} carregando={enviando} onClick={() => void enviar()} data-foco-inicial>
              Enviar agora
            </Button>
            <Button larguraTotal variante="secundaria" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </>
        }
      >
        <p>
          <strong>{rotuloTipo(tipo)}:</strong> {titulo}
        </p>
      </Modal>
    </Secao>
  )
}
