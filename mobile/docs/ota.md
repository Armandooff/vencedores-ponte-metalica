# Expo Update (OTA) — canal preview

O projeto está configurado para receber atualizações JavaScript pelo Expo Update apenas em builds nativos que incluam o `expo-updates`.

## Configuração atual

- `app.json`
  - `updates.url`: `https://u.expo.dev/21f1b8ca-78a0-4901-ae17-d41c57359d98` (endpoint derivado do `extra.eas.projectId` existente, não é uma URL de aplicação em produção).
  - `runtimeVersion.policy`: `appVersion` (hoje `0.1.0`).
  - `updates.checkAutomatically`: `ON_LOAD`.
  - `updates.fallbackToCacheTimeout`: `0`.
- `eas.json`
  - o perfil `preview` usa o canal `preview`;
  - o perfil `production` foi mantido sem canal configurado neste bloco.

## Importante

- O Expo Update **não substitui o bundle do Expo Go**. Abrir o projeto no Expo Go usa o Metro/servidor de desenvolvimento, não o canal `preview` publicado.
- Para uma atualização OTA ter efeito, é necessário um build nativo (preview ou release) que já tenha sido instalado no aparelho.
- Um build de preview precisa ser gerado depois desta configuração para nascer apontando para o canal `preview`.
- Atualizações OTA não mudam código nativo, permissões, plugins nem a versão do runtime. Mudanças desse tipo exigem um novo build e, se necessário, incremento de `version` (runtime) ou `versionCode`/`buildNumber`.

## Publicação (não executada neste bloco)

Quando houver um build de preview validado, a publicação pode ser feita com:

```bash
npx eas-cli@latest update --channel preview --message "Descrição da mudança" --environment preview
```

O comando acima exige login no EAS e não foi executado neste trabalho. O perfil `preview` do `eas.json` mantém as variáveis `EXPO_PUBLIC_*` inline para o build; para publicar uma atualização com `--environment preview`, essas mesmas variáveis também precisam estar disponíveis no ambiente `preview` do EAS (ou ser informadas pelo fluxo de CI). Não há publicação em produção, loja ou deploy neste bloco.

## Teste

1. Gerar/instalar um build nativo de preview com `channel: preview`.
2. Publicar uma atualização no canal.
3. Fechar e abrir o app nativo até duas vezes para baixar/aplicar a atualização.
4. Conferir `Updates.channel`/`Updates.updateId` em um build de release, se necessário.
