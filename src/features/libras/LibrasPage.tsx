import { Hand } from 'lucide-react'
import { EmConstrucao } from '@/components/ui/EmConstrucao'
import { Moldura } from '@/components/ui/Moldura'

export default function LibrasPage() {
  return (
    <EmConstrucao titulo="Libras">
      {/* Prévia do lugar do player: moldura clássica + fundo noite (o único destaque escuro da tela) */}
      <Moldura legenda="O vídeo com a intérprete de Libras vai aparecer aqui.">
        <div className="tema-noite flex aspect-video flex-col items-center justify-center gap-2 p-4 text-center">
          <Hand aria-hidden="true" className="size-10 text-primaria" />
          <p className="font-bold">Player de Libras</p>
        </div>
      </Moldura>
    </EmConstrucao>
  )
}
