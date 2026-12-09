# Surveyor

[Español](README.md) · [English](README.en.md) · **Português**

Guia de consulta para classificadores de grãos.

O Surveyor reúne em um app as normas de qualidade de grãos, os defeitos com fotos de referência, os contratos comerciais e as calculadoras que o classificador usa no trabalho. Funciona **sem conexão** e em **espanhol, inglês e português**.

## O que tem

- **Normas por grão:** graus, bases e tolerâncias.
- **Defeitos com fotos:** por exemplo, avariados se divide em subitens (por calor, fermentados, podres), cada um com foto e descrição.
- **Contratos:** ANEC 41 (qualidade), GAFTA e FOSFA (amostragem, com calculadora de incrementos) e OAIC (trigo).
- **Calculadoras:** tal qual para matéria seca, peso hectolítrico (kg/hl ⇄ lb/bushel) e conversor de unidades.
- **Links externos:** acompanhamento de navios (bot do Telegram e sites).
- **Cor por grão:** todo o app assume a cor da mercadoria exibida.
- **Acesso por convite:** cada classificador entra com um código; os bloqueios valem ao reconectar.

## Tecnologias

| App | Backend |
| --- | --- |
| Expo + React Native + TypeScript | Supabase |
| Expo Router | PostgreSQL |
| SQLite (expo-sqlite) | Auth + Edge Functions |
| i18next + expo-localization | Row Level Security |
| expo-image · expo-web-browser | Storage |
| Jest · EAS Build | Supabase CLI |

## Estrutura

```
surveyor/
├── mobile/     ← o app (Expo)
├── supabase/   ← o backend (tabelas, permissões e funções)
└── docs/       ← documentação
```

## Como começar

Requisitos: Node.js LTS, Git e o app Expo Go no celular.

```bash
git clone https://github.com/lucasfpalacios/surveyor.git
cd surveyor/mobile
npm install
```

Criar `mobile/.env` a partir de `mobile/.env.example` com os dados do Supabase (Settings → API).

```bash
npx expo start
```

Escanear o QR code com o Expo Go.

## Commits

Em inglês, seguindo [Conventional Commits](https://www.conventionalcommits.org): `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore` e `db`. Exemplo: `feat(mobile): add grain color carousel on home`.

## Status

Em desenvolvimento. As fotos de grãos do design são de exemplo.

## Equipe

Kevin (ideia e conteúdo) e Lucas Palacios (desenvolvimento).
