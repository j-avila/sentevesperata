# SenteVesperata — contexto do projeto

## O que é
PWA mobile-first de acessibilidade para a Vesperata de Diamantina (MG), trabalho da disciplina
Engenharia de Software I. Na apresentação, colegas vão testar no PRÓPRIO celular (Android/Chrome
e iPhone/Safari), executar 10 tarefas e responder o questionário SUS (System Usability Scale).
Prioridade máxima: tudo funcionar de ponta a ponta, sem erros, e ser fácil de usar na primeira vez.

## Stack (não trocar sem eu pedir)
- React 19 + Vite + TypeScript strict
- Tailwind CSS v4 (@tailwindcss/vite). Tokens em src/styles/theme.css; regras visuais em docs/DESIGN.md
- React Router (modo biblioteca)
- @supabase/supabase-js v2: Auth (e-mail/senha), Postgres, Storage, Realtime. Não há backend próprio.
- Leaflet + react-leaflet, tiles do OpenStreetMap
- vite-plugin-pwa, lucide-react, browser-image-compression, ios-haptics
- Deploy na Vercel (SPA com rewrite para /index.html). Cada git push em main publica.

## Atores e perfis
- perfis.perfil: 'surdo' | 'cego' | 'cadeirante_idoso' | 'turista'. perfis.is_admin é separado.
- Todas as funcionalidades ficam acessíveis a qualquer perfil. O perfil muda a ordem da tela
  Início, os padrões de acessibilidade e o custo das rotas.

## Acesso (decisão do grupo: acessibilidade sem barreira)
- O app NÃO exige login para ser usado. A primeira tela (/boas-vindas) pergunta só o perfil e entra
  direto. Perfil e preferências ficam no localStorage (e em perfis quando a pessoa tiver conta).
- Conta (e-mail e senha) só é exigida para: reportar e validar obstáculos (a RN1 precisa de
  usuários distintos; pontos) e para o /admin. Pedir a conta no momento da ação e depois voltar
  exatamente para onde a pessoa estava.
- Visitante (role anon) LÊ: interpretes, musicas, estado_evento, alertas, obstaculos, ranking() e
  as fotos. Não lê perfis nem validacoes. Toda escrita exige login (RLS).

## Banco (já criado; fonte da verdade: supabase/schema.sql, supabase/seed.sql e supabase/migracoes/)
- Tabelas: perfis, interpretes, musicas, estado_evento (linha única id=1), alertas, obstaculos, validacoes.
- Funções RPC: ranking(limite), revezar_interprete(), resetar_demo(), is_admin().
- Triggers fazem: criar perfil no cadastro (options.data = { nome, perfil }), +10 pontos por reporte,
  +5 por validação, RN1 (status 'confirmado' com 2 usuários distintos), bloqueio de autovalidação.
- Insert em obstaculos: enviar SOMENTE categoria, descricao, foto_path, lat, lng, aresta_id.
  Insert em validacoes: enviar SOMENTE obstaculo_id e tipo. Update em perfis: SOMENTE nome, perfil,
  preferencias. As demais colunas têm default ou são protegidas por permissão de coluna.
- Fotos: bucket público 'obstaculos', caminho obrigatório {auth.uid()}/{timestamp}.jpg.
- Realtime ativo em: obstaculos, validacoes, alertas, estado_evento. Sempre limpar as inscrições
  no unmount e refazer o fetch ao voltar para a aba (visibilitychange). Se o Realtime falhar,
  usar polling a cada 10 s como plano B.
- Nunca usar a service_role/secret key. Variáveis: VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.
- Não alterar o schema sem me avisar. Se precisar, gere um SQL em supabase/migracoes/ e me peça para rodar.

## Regras de negócio
- RN1: obstáculo 'confirmado' bloqueia o trecho (aresta) nas rotas de cadeirante_idoso e cego.
  O front só lê o status; quem decide é o trigger.
- Revezamento: a cada estado_evento.duracao_turno_min (padrão 20) o sistema avisa o admin;
  o admin aciona revezar_interprete(). Todos os usuários veem a troca em tempo real.
- Haptics: latência de processamento alvo < 50 ms; liberar o microfone ao sair da tela.

## Acessibilidade (obrigatória em TODA tela; é o tema do trabalho)
- <html lang="pt-BR">, HTML semântico (header, nav, main, button, um h1 por tela), todo controle
  com nome acessível, ícones decorativos com aria-hidden, imagens com alt descritivo.
- Alvos de toque de no mínimo 48x48 px; texto base de no mínimo 16 px; tamanhos em rem
  (o usuário pode aumentar a fonte em 125% e 150% sem quebrar o layout).
- Contraste WCAG AA (4,5:1 texto; 3:1 componentes e foco). Tema de alto contraste funcional.
- Nunca transmitir informação só por cor nem só por som (o público inclui surdos e cegos):
  todo aviso sonoro tem equivalente visual e todo estado tem texto.
- aria-live="polite" para mudanças de estado; role="alertdialog" para alertas gerais.
- Respeitar prefers-reduced-motion e a preferência "reduzir animações"; flashes de tela
  no máximo 3 por segundo (WCAG 2.3.1).
- Foco visível; modais e bottom sheets prendem o foco, fecham por botão visível e devolvem o foco.
- Não bloquear o zoom (sem maximum-scale ou user-scalable=no).

## Convenções
- Todo texto de interface em português do Brasil, frases curtas, botões com verbos ("Traçar rota").
- Projetar para 360–430 px de largura; testar em 390x844. No desktop, coluna central de até 480 px.
- Componentes base em src/components/ui; telas e lógica em src/features/<funcionalidade>/.
- Toda tela que busca dados tem estado de carregando, vazio e erro, com mensagem acionável em português.
- Lógica pesada (FFT, Dijkstra, instruções de rota) em módulos TypeScript puros, sem React.
- Dados fictícios do evento são marcados como "dados de demonstração" onde aparecem.
- Sem dependências novas sem necessidade clara.

## Fora do escopo (não implementar)
Audiodescrição por BLE, SOS, guia voluntário, leitura de cardápio, IA nas fotos, pacotes offline,
relatórios para a prefeitura, bloqueio de usuários.

## Ao terminar cada tarefa
1. npm run build e npm run lint sem erros nem avisos novos.
2. Conferir a UI em viewport 390x844, nos temas normal e alto contraste, com fonte em 150%.
3. Commit com mensagem em português (feat:/fix:/chore:) e git push.
4. Me entregar um resumo curto: o que mudou, como testar no celular e qualquer pendência.
