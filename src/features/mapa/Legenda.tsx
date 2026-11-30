import type { ReactNode } from 'react'
import { Accessibility, Armchair, Ear, Hand, Hole, Music, Toilet, Users } from 'lucide-react'
import { BottomSheet } from '@/components/ui/BottomSheet'

/** Amostra de marcador igual à do mapa (mesmas classes do index.css) */
function AmostraMarcador({ estilo, children }: { estilo: string; children: ReactNode }) {
  return (
    <span aria-hidden="true" className={`marcador marcador--${estilo} legenda-marcador`}>
      {children}
    </span>
  )
}

/** Obstáculo como no mapa: o desenho muda com a categoria; a forma e o selo, com o status */
function AmostraObstaculo({ status }: { status: 'pendente' | 'confirmado' }) {
  return (
    <span aria-hidden="true" className={`marcador marcador--obstaculo marcador--obstaculo-${status} legenda-marcador`}>
      <Hole />
      <span className="marcador-selo">{status === 'confirmado' ? '!' : '?'}</span>
    </span>
  )
}

function AmostraLinha({ classe }: { classe: string }) {
  return (
    <svg aria-hidden="true" width="48" height="16" viewBox="0 0 48 16" className="shrink-0">
      <line x1="2" y1="8" x2="46" y2="8" className={classe} />
    </svg>
  )
}

function Item({ amostra, children }: { amostra: ReactNode; children: ReactNode }) {
  return (
    <li className="flex min-h-alvo items-center gap-3">
      <span className="flex w-12 shrink-0 justify-center">{amostra}</span>
      <span>{children}</span>
    </li>
  )
}

/** O que cada símbolo do mapa quer dizer (tudo também está escrito na aba Lista) */
export function Legenda({ aberto, aoFechar }: { aberto: boolean; aoFechar: () => void }) {
  return (
    <BottomSheet aberto={aberto} aoFechar={aoFechar} titulo="Legenda do mapa">
      <ul className="flex flex-col gap-1">
        <Item amostra={<span className="marcador-voce" aria-hidden="true" />}>Você está aqui</Item>
        <Item amostra={<AmostraMarcador estilo="apresentacao"><Music /></AmostraMarcador>}>Local da apresentação</Item>
        <Item amostra={<AmostraMarcador estilo="zona"><Hand /></AmostraMarcador>}>Zona Libras: visão do intérprete</Item>
        <Item amostra={<AmostraMarcador estilo="zona"><Accessibility /></AmostraMarcador>}>
          Zona acessível: espaço para cadeiras de rodas
        </Item>
        <Item amostra={<AmostraMarcador estilo="zona"><Ear /></AmostraMarcador>}>Zona tranquila: menos ruído</Item>
        <Item amostra={<span aria-hidden="true" className="legenda-area" />}>Área da zona de conforto</Item>
        <Item amostra={<AmostraMarcador estilo="descanso"><Armchair /></AmostraMarcador>}>Ponto de descanso (bancos)</Item>
        <Item amostra={<AmostraMarcador estilo="banheiro"><Toilet /></AmostraMarcador>}>Banheiro acessível</Item>
        <Item amostra={<AmostraObstaculo status="pendente" />}>
          Obstáculo a confirmar: só o contorno, com “?”
        </Item>
        <Item amostra={<AmostraObstaculo status="confirmado" />}>
          Obstáculo confirmado: preenchido, com “!”. As rotas de cadeirantes e pessoas cegas desviam
        </Item>
        <Item amostra={<AmostraLinha classe="mapa-piso mapa-piso--asfalto" />}>Linha contínua: rua com asfalto (piso liso)</Item>
        <Item amostra={<AmostraLinha classe="mapa-piso mapa-piso--pedra" />}>
          Linha tracejada: pé-de-moleque (pedras irregulares)
        </Item>
        <Item amostra={<AmostraMarcador estilo="zona"><Users /></AmostraMarcador>}>Outras zonas de conforto</Item>
      </ul>
      <p className="mt-3 text-texto-suave">
        Pontos, zonas e o piso de algumas ruas são dados de demonstração. Mapa: © colaboradores do OpenStreetMap.
      </p>
    </BottomSheet>
  )
}
