# Vencedores — app do atleta (protótipo)

Protótipo de aplicativo nativo do **Vencedores da Ponte Metálica**, construído com Expo + React Native + TypeScript. Usa a mesma conta e os mesmos dados do Supabase do site e do painel administrativo.

> **Isto é um protótipo para apresentação.** Não há publicação em lojas, notificações push nem painel administrativo no app. O cadastro de atletas continua sendo feito no site. O cache offline é somente de leitura e não envia escritas quando o aparelho está sem conexão.

- Site: https://vencedores-ponte-metalica.vercel.app
- Cadastro: https://vencedores-ponte-metalica.vercel.app/cadastro
- Instagram: [@vencedorespontemetalica](https://www.instagram.com/vencedorespontemetalica/)

## O que o protótipo faz

- **Login** com e-mail e senha do Supabase Auth, sessão persistida com `expo-secure-store` (web usa `localStorage`) e logout.
- **Início**: saudação, status da inscrição, categoria, próximo encontro com RSVP e últimas notícias.
- **Agenda**: próximos e encerrados, local, data, hora e categorias; confirmação e cancelamento de presença em `confirmacoes_evento`; pull-to-refresh e estados de carregamento, erro e vazio.
- **Notícias**: apenas publicadas, capa, detalhe e pull-to-refresh.
- **Trilha**: percurso gamificado de 30 fases de bodyboard, com progressão sequencial em `progresso_manobras`, dois cards de vídeo placeholder por fase e autoavaliação. A próxima fase só é liberada após a conclusão da anterior; a autoavaliação não substitui a validação da coordenação.
- **Configurações**: perfil, foto, nome, categoria, status, e-mail, telefone, história, tema, ajuda e saída.
- **Foto de perfil**: câmera ou galeria, recorte quadrado/redimensionamento local (`expo-image-picker` + `expo-image-manipulator`), upload para o bucket `atletas` na pasta do próprio usuário e atualização de `foto_url` pela RPC `atualizar_meu_perfil`. Inclui remoção e validação de tipo/tamanho.
- **Cache offline**: últimos eventos, notícias, perfil e progresso da trilha ficam no AsyncStorage. Em falha de rede, o app mostra os dados salvos com um aviso e permite tentar novamente; erros de autenticação não são mascarados e escritas não são enfileiradas offline.
- **Onboarding**: introdução curta de três passos (Agenda, confirmar presença e Trilha), dispensável e revisitável em Configurações > Como funciona.
- **OTA preview**: `expo-updates` configurado para o canal `preview`; só tem efeito em builds nativos, não no Expo Go. Ver `docs/ota.md`.
- Conta da coordenação é recusada com uma mensagem específica; o acesso administrativo continua no site.

## Requisitos

- Node.js 20 ou superior (testado com Node 24).
- npm.
- [Expo Go](https://expo.dev/go) no celular para testar o app nativo, com a mesma rede do computador.
- Um projeto Supabase com as tabelas `profiles`, `atletas`, `eventos`, `noticias`, `confirmacoes_evento` e `progresso_manobras`, além do bucket público `atletas`. A migração fica em `../supabase/schema.sql` e pode ser aplicada com `node scripts/migrate.mjs` na raiz do repositório.

## Como rodar

```bash
cd mobile
npm install
```

Crie o arquivo de ambiente a partir do exemplo:

```powershell
# Windows (PowerShell)
Copy-Item .env.example .env
```

```bash
# macOS/Linux
cp .env.example .env
```

Preencha `mobile/.env` com a URL e a chave **pública** (anon/publishable) do Supabase:

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

Nunca coloque a `service_role` no app.

Inicie o servidor:

```bash
npx expo start
```

Escaneie o QR Code com o **Expo Go** (Android) ou com a câmera (iOS). Para abrir no navegador:

```bash
npx expo start --web
```

O app usa a mesma conta criada no site. Quem ainda não tem conta deve se inscrever em https://vencedores-ponte-metalica.vercel.app/cadastro.

## Verificações

```bash
npx tsc --noEmit
npx expo export --platform web --output-dir dist-web
npx expo export --platform android --output-dir dist-android
npx expo export --platform ios --output-dir dist-ios
```

Os exports nativos acima geram os bundles JavaScript/Hermes das plataformas. Uma compilação de binário Android/iOS (EAS Build ou `expo run:android`/`expo run:ios`) não faz parte deste protótipo.

## Estrutura

```text
mobile/
  src/
    app/                     rotas do Expo Router
      (tabs)/                Início, Agenda, Notícias, Trilha e Configurações
      login.tsx              login do atleta
      noticia/[id].tsx       detalhe da notícia
      trilha/[id].tsx        detalhe da fase da trilha
      editar-perfil.tsx      edição de foto, telefone e história
      como-funciona.tsx      introdução revisitável
    components/
      Onboarding.tsx         introdução de três passos
      navigation/            tab bar customizada
      ui/                    Botao, Card, Badge, CampoTexto, estados etc.
      EventCard.tsx
      NoticiaCard.tsx
    lib/
      auth.tsx               sessão, perfil, cache de perfil e regras de acesso
      data.tsx               agenda, notícias, RSVP, trilha e cache offline
      cache.ts               cache local por usuário e classificação de erros
      onboarding.ts          persistência da introdução
      trilha.ts              conteúdo e regras de progressão das 30 fases
      supabase.ts            cliente Supabase e storage seguro
      format.ts / categorias.ts / errors.ts
    styles/web.css           foco visível no web
    theme.ts                 cores, fontes, espaçamento e sombras
  assets/images/             logo, ícone, splash e foto da comunidade
  docs/screenshots/          capturas do protótipo em 390 e 1440 px
  docs/trilha-fontes.md      fontes usadas na pesquisa das manobras
  docs/ota.md                configuração do Expo Update no canal preview
  app.json                   nome, slug, scheme, permissões e atualizações
  .env.example
```

## Regras de dados

- O app só libera as abas para contas com `profiles.role = 'atleta'` **e** uma linha correspondente em `atletas`.
- A RLS do Supabase limita eventos à categoria do atleta e confirmações ao próprio atleta.
- O RSVP é uma pré-confirmação para a coordenação; a presença oficial continua sendo registrada na chamada do evento.
- A edição de perfil chama a RPC `atualizar_meu_perfil(p_telefone, p_historia, p_foto_url)` e reenvia a foto atual para não apagá-la.
- A foto é enviada para `atletas/<auth.uid()>/perfil-<timestamp>.jpg`, com validação de tipo e limite de 8 MB na entrada e JPEG quadrado de até 2 MB na saída. A RLS do bucket exige que a primeira pasta seja o `auth.uid()`.
- O cache offline usa chaves por usuário (`@vencedores/cache:v1:<userId>:...`) e é limpo no logout. Falhas de rede podem usar dados salvos; erros de sessão/permissão continuam aparecendo. RSVP, conclusão de fase e edição de perfil nunca são gravados offline.
- Nome, e-mail, CPF, nascimento, categoria e responsáveis são somente leitura no app.
- A trilha grava a autoavaliação em `progresso_manobras` e libera as fases em ordem. A RLS permite que o atleta leia, insira e apague apenas o próprio progresso; o admin gerencia todos.

## Limitações conhecidas

- Sem push notifications, recuperação de senha, validação de fases pela coordenação ou publicação em lojas.
- O OTA está configurado apenas para o canal preview e só tem efeito em builds nativos com `expo-updates`; o Expo Go não aplica o canal publicado.
- Os cards de vídeo da trilha são placeholders “Vídeo em breve”; não há player, URLs ou mídia nesta versão.
- A conclusão das fases é uma autoavaliação no protótipo e não é validada por professor ou coordenação.
- O app é um protótipo de apresentação; os dados são os reais do projeto.
- Pull-to-refresh foi implementado com `RefreshControl`; em Expo Web o gesto nativo não se aplica, mas as telas podem ser atualizadas pelo navegador.
- O cache offline não substitui uma sessão válida: se a autenticação falhar, o app pede login novamente em vez de abrir dados salvos.
- Permissões de câmera/galeria são validadas no código e nos builds nativos; no Expo Web o navegador usa o seletor de arquivos e não reproduz a recusa nativa de permissão.
