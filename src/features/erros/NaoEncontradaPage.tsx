import { useLocation } from 'react-router'
import { House, MapPinOff } from 'lucide-react'
import { LinkBotao } from '@/components/ui/Button'
import { Divisor } from '@/components/ui/Divisor'
import { TituloPagina } from '@/components/ui/TituloPagina'

export default function NaoEncontradaPage() {
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col items-start gap-5 px-4 pt-5 pb-8">
      <Divisor variante="ornamento" className="w-full" />
      <MapPinOff aria-hidden="true" className="size-10 text-texto-suave" />
      <TituloPagina>Página não encontrada</TituloPagina>
      <p>
        O endereço <code className="rounded-pequeno bg-afundada px-1.5 font-bold break-all">{pathname}</code> não existe
        no SenteVesperata. Confira o link ou volte para o início.
      </p>
      <LinkBotao to="/" icone={House}>
        Voltar ao início
      </LinkBotao>
    </div>
  )
}
