import { Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Carregando } from '@/components/ui/Carregando'
import { AuthProvider } from '@/contexts/auth/AuthProvider'
import { PreferenciasProvider } from '@/contexts/preferencias/PreferenciasProvider'
import { EventoProvider } from '@/contexts/evento/EventoProvider'
import { ToastProvider } from '@/components/ui/toast/ToastProvider'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AppShell } from '@/components/layout/AppShell'
import { LayoutPublico } from '@/components/layout/LayoutPublico'
import { RequerPerfil } from '@/app/RequerPerfil'
import { RequerAdmin } from '@/app/RequerAdmin'
import { ContaRapidaProvider } from '@/features/auth/ContaRapidaProvider'
import { ObstaculosProvider } from '@/features/obstaculos/ObstaculosProvider'
import { AlertasProvider } from '@/features/alertas/AlertasProvider'
import { lazyComRecarga } from '@/lib/lazy'

import BoasVindasPage from '@/features/boas-vindas/BoasVindasPage'
import EntrarPage from '@/features/auth/EntrarPage'
import InicioPage from '@/features/inicio/InicioPage'
import LibrasPage from '@/features/libras/LibrasPage'
import ProgramacaoPage from '@/features/programacao/ProgramacaoPage'
import PerfilPage from '@/features/perfil/PerfilPage'
import AcessibilidadePage from '@/features/acessibilidade/AcessibilidadePage'
import NaoEncontradaPage from '@/features/erros/NaoEncontradaPage'

// Telas pesadas (mapa, rotas, microfone/FFT, admin): baixadas só quando abertas
const MapaPage = lazyComRecarga(() => import('@/features/mapa/MapaPage'))
const RotaPage = lazyComRecarga(() => import('@/features/rotas/RotaPage'))
const SentirPage = lazyComRecarga(() => import('@/features/sentir/SentirPage'))
const AdminPage = lazyComRecarga(() => import('@/features/admin/AdminPage'))
// Obstáculos: usam o grafo de ruas (nome da rua, aresta mais próxima), que é pesado
const ReportarPage = lazyComRecarga(() => import('@/features/obstaculos/ReportarPage'))
const ObstaculosPage = lazyComRecarga(() => import('@/features/obstaculos/ObstaculosPage'))
const ObstaculoPage = lazyComRecarga(() => import('@/features/obstaculos/ObstaculoPage'))
// Galeria de componentes (desenvolvimento): pública, fora da navegação do app
const UiPage = lazyComRecarga(() => import('@/features/dev/UiPage'))

/**
 * O app não exige login: a primeira abertura pede só o perfil (/boas-vindas).
 * Conta só para reportar/validar obstáculos (guarda de conta) e para o /admin.
 */
export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <PreferenciasProvider>
              <ContaRapidaProvider>
                <Routes>
                  <Route element={<LayoutPublico />}>
                    <Route path="/boas-vindas" element={<BoasVindasPage />} />
                    <Route path="/entrar" element={<EntrarPage />} />
                  </Route>

                  <Route
                    path="/dev/ui"
                    element={
                      <Suspense fallback={<Carregando telaCheia texto="Abrindo a galeria…" />}>
                        <UiPage />
                      </Suspense>
                    }
                  />

                  <Route element={<RequerPerfil />}>
                    {/* Estado da Vesperata (intérprete, músicas), obstáculos e alertas em tempo real para todas as telas */}
                    <Route
                      element={
                        <EventoProvider>
                          <ObstaculosProvider>
                            <AlertasProvider>
                              <AppShell />
                            </AlertasProvider>
                          </ObstaculosProvider>
                        </EventoProvider>
                      }
                    >
                      <Route index element={<InicioPage />} />
                      <Route path="/sentir" element={<SentirPage />} />
                      <Route path="/libras" element={<LibrasPage />} />
                      <Route path="/programacao" element={<ProgramacaoPage />} />
                      <Route path="/mapa" element={<MapaPage />} />
                      <Route path="/rota" element={<RotaPage />} />
                      <Route path="/reportar" element={<ReportarPage />} />
                      <Route path="/obstaculos" element={<ObstaculosPage />} />
                      <Route path="/obstaculo/:id" element={<ObstaculoPage />} />
                      <Route path="/perfil" element={<PerfilPage />} />
                      <Route path="/acessibilidade" element={<AcessibilidadePage />} />
                      <Route
                        path="/admin"
                        element={
                          <RequerAdmin>
                            <AdminPage />
                          </RequerAdmin>
                        }
                      />
                      <Route path="*" element={<NaoEncontradaPage />} />
                    </Route>
                  </Route>
                </Routes>
              </ContaRapidaProvider>
            </PreferenciasProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
