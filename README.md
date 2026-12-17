# Surveyor

[🇦🇷 Español](#es) · [🇺🇸 English](#en) · [🇧🇷 Português](#pt)

---

<a id="es"></a>

## 🇦🇷 Español

Guía de consulta para peritos clasificadores de granos.

Surveyor reúne en una app las normas de calidad de granos, los rubros con fotos de referencia, los contratos comerciales y las calculadoras que el perito usa en su trabajo. Funciona **sin conexión** y en **español, inglés y portugués**.

### Qué tiene

- **Normas por grano:** grados, bases y tolerancias.
- **Rubros con fotos:** por ejemplo, dañados se divide en subrubros (por calor, fermentados, podridos), cada uno con foto y descripción.
- **Contratos:** ANEC 41 (calidad), GAFTA y FOSFA (muestreo, con calculadora de toma de incrementos) y OAIC (trigo).
- **Calculadoras:** tal cual a sustancia seca, peso hectolítrico (kg/hl ⇄ lb/bushel) y conversor de unidades.
- **Enlaces externos:** sitios web para seguimiento de buques.
- **Color por grano:** toda la app toma el color de la mercadería que se está viendo.
- **Acceso por invitación:** cada perito entra con un código; las bajas se aplican al reconectarse.

### Tecnologías

| App | Backend |
| --- | --- |
| Expo + React Native + TypeScript | Supabase |
| Expo Router | PostgreSQL |
| SQLite (expo-sqlite) | Auth + Edge Functions |
| i18next + expo-localization | Row Level Security |
| expo-image · expo-web-browser | Storage |
| Jest · EAS Build | Supabase CLI |

### Estructura

```
surveyor/
├── mobile/     ← la app (Expo)
├── supabase/   ← el backend (tablas, permisos y funciones)
└── docs/       ← documentación
```

### Cómo empezar

Requisitos: Node.js LTS, Git y la app Expo Go en el celular.

```bash
git clone https://github.com/lucasfpalacios/surveyor.git
cd surveyor/mobile
npm install
```

Crear `mobile/.env` a partir de `mobile/.env.example` con los datos de Supabase (Settings → API).

```bash
npx expo start
```

Escanear el código QR con Expo Go.

### Commits

En inglés, con [Conventional Commits](https://www.conventionalcommits.org): `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore` y `db`. Ejemplo: `feat(mobile): add grain color carousel on home`.

### Estado

En desarrollo. Las fotos de granos del diseño son de muestra.

### Equipo

Kevin (idea y contenido) y Lucas Palacios (desarrollo).

---

<a id="en"></a>

## 🇺🇸 English

Reference guide for grain inspectors.

Surveyor brings together grain quality standards, grading factors with reference photos, trade contracts and the calculators an inspector uses on the job. It works **offline** and in **Spanish, English and Portuguese**.

### Features

- **Standards by commodity:** grades, bases and tolerances.
- **Grading factors with photos:** for example, damaged kernels split into sub-factors (heat-damaged, fermented, rotten), each with a photo and a description.
- **Contracts:** ANEC 41 (quality), GAFTA and FOSFA (sampling, with an increment calculator) and OAIC (wheat).
- **Calculators:** as-is to dry matter, test weight (kg/hl ⇄ lb/bushel) and unit converter.
- **External links:** vessel tracking websites.
- **Color by commodity:** the whole app takes the color of the commodity being viewed.
- **Invite-only access:** each inspector signs in with a code; deactivations apply on reconnect.

### Tech stack

| App | Backend |
| --- | --- |
| Expo + React Native + TypeScript | Supabase |
| Expo Router | PostgreSQL |
| SQLite (expo-sqlite) | Auth + Edge Functions |
| i18next + expo-localization | Row Level Security |
| expo-image · expo-web-browser | Storage |
| Jest · EAS Build | Supabase CLI |

### Structure

```
surveyor/
├── mobile/     ← the app (Expo)
├── supabase/   ← the backend (tables, permissions and functions)
└── docs/       ← documentation
```

### Getting started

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

### Commits

In English, following [Conventional Commits](https://www.conventionalcommits.org): `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore` and `db`. Example: `feat(mobile): add grain color carousel on home`.

### Status

In development. Grain photos in the design are placeholders.

### Team

Kevin (idea and content) and Lucas Palacios (development).

---

<a id="pt"></a>

## 🇧🇷 Português

Guia de consulta para classificadores de grãos.

O Surveyor reúne em um app as normas de qualidade de grãos, os defeitos com fotos de referência, os contratos comerciais e as calculadoras que o classificador usa no trabalho. Funciona **sem conexão** e em **espanhol, inglês e português**.

### O que tem

- **Normas por grão:** graus, bases e tolerâncias.
- **Defeitos com fotos:** por exemplo, avariados se divide em subitens (por calor, fermentados, podres), cada um com foto e descrição.
- **Contratos:** ANEC 41 (qualidade), GAFTA e FOSFA (amostragem, com calculadora de incrementos) e OAIC (trigo).
- **Calculadoras:** tal qual para matéria seca, peso hectolítrico (kg/hl ⇄ lb/bushel) e conversor de unidades.
- **Links externos:** sites para acompanhamento de navios.
- **Cor por grão:** todo o app assume a cor da mercadoria exibida.
- **Acesso por convite:** cada classificador entra com um código; os bloqueios valem ao reconectar.

### Tecnologias

| App | Backend |
| --- | --- |
| Expo + React Native + TypeScript | Supabase |
| Expo Router | PostgreSQL |
| SQLite (expo-sqlite) | Auth + Edge Functions |
| i18next + expo-localization | Row Level Security |
| expo-image · expo-web-browser | Storage |
| Jest · EAS Build | Supabase CLI |

### Estrutura

```
surveyor/
├── mobile/     ← o app (Expo)
├── supabase/   ← o backend (tabelas, permissões e funções)
└── docs/       ← documentação
```

### Como começar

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

### Commits

Em inglês, seguindo [Conventional Commits](https://www.conventionalcommits.org): `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore` e `db`. Exemplo: `feat(mobile): add grain color carousel on home`.

### Status

Em desenvolvimento. As fotos de grãos do design são de exemplo.

### Equipe

Kevin (ideia e conteúdo) e Lucas Palacios (desenvolvimento).
