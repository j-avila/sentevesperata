import { Link, useLocation } from 'react-router'
import { MapPinOff } from 'lucide-react'
import { TituloPagina } from '@/components/ui/TituloPagina'
import { classesBotao } from '@/components/ui/estilos'

export default function NaoEncontradaPage() {
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col items-start gap-4 p-4">
      <MapPinOff aria-hidden="true" className="size-10 text-texto-suave" />
      <TituloPagina>Página não encontrada</TituloPagina>
      <p>
        O endereço <code className="font-semibold break-all">{pathname}</code> não existe no SenteVesperata. Confira
        o link ou volte para o início.
      </p>
      <Link to="/" className={classesBotao('primaria')}>
        Voltar ao início
      </Link>
    </div>
  )
}
