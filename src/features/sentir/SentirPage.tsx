import { EmConstrucao } from '@/components/ui/EmConstrucao'
import { OndasVibracao } from '@/components/ui/OndasVibracao'

export default function SentirPage() {
  return (
    <EmConstrucao titulo="Sentir a música">
      <OndasVibracao className="mx-auto w-full max-w-64" />
      <p className="text-center text-texto-suave">
        Aqui o celular vai vibrar no ritmo da música, com aviso visual junto.
      </p>
    </EmConstrucao>
  )
}
