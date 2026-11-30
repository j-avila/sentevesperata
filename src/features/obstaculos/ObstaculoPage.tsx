import { useParams } from 'react-router'
import { EmConstrucao } from '@/components/ui/EmConstrucao'

export default function ObstaculoPage() {
  const { id } = useParams()
  return <EmConstrucao titulo={`Obstáculo nº ${id ?? ''}`} />
}
