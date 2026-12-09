# Surveyor

[Español](README.md) · **English** · [Português](README.pt.md)

Reference guide for grain inspectors.

Surveyor brings together grain quality standards, grading factors with reference photos, trade contracts and the calculators an inspector uses on the job. It works **offline** and in **Spanish, English and Portuguese**.

## Features

- **Standards by commodity:** grades, bases and tolerances.
- **Grading factors with photos:** for example, damaged kernels split into sub-factors (heat-damaged, fermented, rotten), each with a photo and a description.
- **Contracts:** ANEC 41 (quality), GAFTA and FOSFA (sampling, with an increment calculator) and OAIC (wheat).
- **Calculators:** as-is to dry matter, test weight (kg/hl ⇄ lb/bushel) and unit converter.
- **External links:** vessel tracking (Telegram bot and websites).
- **Color by commodity:** the whole app takes the color of the commodity being viewed.
- **Invite-only access:** each inspector signs in with a code; deactivations apply on reconnect.

## Tech stack

| App | Backend |
| --- | --- |
| Expo + React Native + TypeScript | Supabase |
| Expo Router | PostgreSQL |
| SQLite (expo-sqlite) | Auth + Edge Functions |
| i18next + expo-localization | Row Level Security |
| expo-image · expo-web-browser | Storage |
| Jest · EAS Build | Supabase CLI |

## Structure

```
surveyor/
├── mobile/     ← the app (Expo)
├── supabase/   ← the backend (tables, permissions and functions)
└── docs/       ← documentation
```

## Getting started

Requirements: Node.js LTS, Git and the Expo Go app on your phone.

```bash
git clone https://github.com/lucasfpalacios/surveyor.git
cd surveyor/mobile
npm install
```

Create `mobile/.env` from `mobile/.env.example` with your Supabase values (Settings → API).

```bash
npx expo start
```

Scan the QR code with Expo Go.

## Commits

In English, following [Conventional Commits](https://www.conventionalcommits.org): `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore` and `db`. Example: `feat(mobile): add grain color carousel on home`.

## Status

In development. Grain photos in the design are placeholders.

## Team

Kevin (idea and content) and Lucas Palacios (development).
