import { EmConstrucao } from '@/components/ui/EmConstrucao'
import { RequerConta } from '@/features/auth/RequerConta'

export default function ReportarPage() {
  return (
    <RequerConta titulo="Reportar obstáculo">
      <EmConstrucao titulo="Reportar obstáculo" />
    </RequerConta>
  )
}
