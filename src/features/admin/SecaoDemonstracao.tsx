import { useEffect, useState } from 'react'
import { Download, QrCode, RotateCcw, Wrench } from 'lucide-react'
import QRCodeLib from 'qrcode'
import { useAuth } from '@/contexts/auth/useAuth'
import { useEvento } from '@/contexts/evento/useEvento'
import { Button } from '@/components/ui/Button'
import { classesBotao } from '@/components/ui/estilos'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/toast/useToast'
import { useAlertas } from '@/features/alertas/useAlertas'
import { useObstaculos } from '@/features/obstaculos/useObstaculos'
import { resetarDemonstracao } from './api'
import { Secao } from './Secao'

/** "Resetar dados de demonstração" entre um ensaio e outro (rpc resetar_demo) */
export function SecaoDemonstracao() {
  const { avisar } = useToast()
  const { recarregar: recarregarEvento } = useEvento()
  const { recarregar: recarregarObstaculos } = useObstaculos()
  const { recarregar: recarregarAlertas } = useAlertas()
  const { recarregarPerfil } = useAuth()
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)

  async function resetar() {
    setEnviando(true)
    const r = await resetarDemonstracao()
    setEnviando(false)
    if (r.erro) {
      avisar({ tipo: 'erro', mensagem: r.erro })
      return
    }
    setConfirmando(false)
    avisar({ tipo: 'sucesso', mensagem: 'Dados de demonstração restaurados.' })
    void Promise.all([recarregarEvento(), recarregarObstaculos(), recarregarAlertas(), recarregarPerfil()])
  }

  return (
    <Secao id="secao-demonstracao" titulo="Demonstração" icone={Wrench} descricao="Use entre um ensaio e outro.">
      <Button variante="perigo" larguraTotal icone={RotateCcw} onClick={() => setConfirmando(true)}>
        Resetar dados de demonstração
      </Button>
      <Modal
        aberto={confirmando}
        aoFechar={() => setConfirmando(false)}
        titulo="Resetar a demonstração?"
        acoes={
          <>
            <Button larguraTotal variante="perigo" icone={RotateCcw} carregando={enviando} onClick={() => void resetar()}>
              Resetar agora
            </Button>
            <Button larguraTotal variante="secundaria" onClick={() => setConfirmando(false)} data-foco-inicial>
              Cancelar
            </Button>
          </>
        }
      >
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <li>Apaga os obstáculos reportados e todas as validações.</li>
          <li>Os 8 obstáculos de demonstração voltam a "a confirmar".</li>
          <li>Encerra os alertas e zera os pontos de todos.</li>
          <li>Volta ao primeiro intérprete e à primeira música.</li>
        </ul>
      </Modal>
    </Secao>
  )
}

/** QR code do app para o slide da apresentação */
export function SecaoQrCode() {
  const endereco = window.location.origin
  const [imagem, setImagem] = useState<string | null>(null)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    let ativo = true
    QRCodeLib.toDataURL(endereco, { width: 720, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } })
      .then((url) => {
        if (ativo) setImagem(url)
      })
      .catch(() => {
        if (ativo) setErro(true)
      })
    return () => {
      ativo = false
    }
  }, [endereco])

  return (
    <Secao id="secao-qrcode" titulo="QR code do app" icone={QrCode} descricao="Para os colegas abrirem o app no próprio celular.">
      {erro ? (
        <p>Não foi possível gerar o QR code. Use o endereço abaixo.</p>
      ) : imagem ? (
        <img
          src={imagem}
          alt={`QR code que abre o app SenteVesperata: ${endereco}`}
          className="mx-auto aspect-square w-full max-w-80 rounded-medio borda-controle border-borda-controle"
        />
      ) : (
        <p role="status">Gerando o QR code…</p>
      )}
      <p className="text-center text-corpo font-bold break-all">{endereco}</p>
      {imagem && (
        <a href={imagem} download="sentevesperata-qrcode.png" className={classesBotao({ variante: 'secundaria', larguraTotal: true })}>
          <Download aria-hidden="true" className="size-5 shrink-0" />
          <span>Baixar PNG</span>
        </a>
      )}
    </Secao>
  )
}
