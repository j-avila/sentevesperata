import { enviarFoto, reportar, type NovoReporte } from './api'
import type { Obstaculo } from './textos'

/** Comprime a foto para ~300 KB em JPEG (até 1280 px). A biblioteca só é baixada aqui. */
export async function comprimirFoto(foto: File): Promise<Blob> {
  const { default: imageCompression } = await import('browser-image-compression')
  return imageCompression(foto, {
    maxSizeMB: 0.3,
    maxWidthOrHeight: 1280,
    fileType: 'image/jpeg',
    initialQuality: 0.8,
    // Sem Web Worker: o worker da biblioteca seria baixado de um CDN externo
    useWebWorker: false,
  })
}

export type FalhaEnvio = { etapa: 'foto' | 'reporte'; mensagem: string }

/**
 * Envio do reporte em etapas, guardando o que já deu certo: se o insert falhar depois do
 * upload, "Tentar de novo" não manda a foto outra vez.
 */
export class EnvioReporte {
  private foto: File | null = null
  private comprimida: Blob | null = null
  private caminho: string | null = null

  /** Troca a foto (ou tira, com null): descarta a compressão e o upload anteriores */
  definirFoto(foto: File | null) {
    if (foto === this.foto) return
    this.foto = foto
    this.comprimida = null
    this.caminho = null
  }

  async enviar(
    uid: string,
    dados: Omit<NovoReporte, 'foto_path'>,
    aoMudarEtapa: (etapa: 'preparando' | 'foto' | 'reporte') => void,
  ): Promise<{ ok: true; obstaculo: Obstaculo } | { ok: false; falha: FalhaEnvio }> {
    if (this.foto && !this.caminho) {
      try {
        if (!this.comprimida) {
          aoMudarEtapa('preparando')
          this.comprimida = await comprimirFoto(this.foto)
        }
      } catch {
        return { ok: false, falha: { etapa: 'foto', mensagem: 'Não conseguimos preparar esta foto. Escolha outra ou envie sem foto.' } }
      }
      aoMudarEtapa('foto')
      const r = await enviarFoto(uid, this.comprimida)
      if (!r.ok) return { ok: false, falha: { etapa: 'foto', mensagem: r.erro } }
      this.caminho = r.dados
    }

    aoMudarEtapa('reporte')
    const r = await reportar({ ...dados, foto_path: this.foto ? this.caminho : null })
    if (!r.ok) return { ok: false, falha: { etapa: 'reporte', mensagem: r.erro } }
    return { ok: true, obstaculo: r.dados }
  }
}
