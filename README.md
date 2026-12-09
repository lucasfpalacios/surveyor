# Surveyor

**Español** · [English](README.en.md) · [Português](README.pt.md)

Guía de consulta para peritos clasificadores de granos.

Surveyor reúne en una app las normas de calidad de granos, los rubros con fotos de referencia, los contratos comerciales y las calculadoras que el perito usa en su trabajo. Funciona **sin conexión** y en **español, inglés y portugués**.

## Qué tiene

- **Normas por grano:** grados, bases y tolerancias.
- **Rubros con fotos:** por ejemplo, dañados se divide en subrubros (por calor, fermentados, podridos), cada uno con foto y descripción.
- **Contratos:** ANEC 41 (calidad), GAFTA y FOSFA (muestreo, con calculadora de toma de incrementos) y OAIC (trigo).
- **Calculadoras:** tal cual a sustancia seca, peso hectolítrico (kg/hl ⇄ lb/bushel) y conversor de unidades.
- **Enlaces externos:** seguimiento de buques (bot de Telegram y sitios web).
- **Color por grano:** toda la app toma el color de la mercadería que se está viendo.
- **Acceso por invitación:** cada perito entra con un código; las bajas se aplican al reconectarse.

## Tecnologías

| App | Backend |
| --- | --- |
| Expo + React Native + TypeScript | Supabase |
| Expo Router | PostgreSQL |
| SQLite (expo-sqlite) | Auth + Edge Functions |
| i18next + expo-localization | Row Level Security |
| expo-image · expo-web-browser | Storage |
| Jest · EAS Build | Supabase CLI |

## Estructura

```
surveyor/
├── mobile/     ← la app (Expo)
├── supabase/   ← el backend (tablas, permisos y funciones)
└── docs/       ← documentación
```

## Cómo empezar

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

## Commits

En inglés, con [Conventional Commits](https://www.conventionalcommits.org): `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore` y `db`. Ejemplo: `feat(mobile): add grain color carousel on home`.

## Estado

En desarrollo. Las fotos de granos del diseño son de muestra.

## Equipo

Kevin (idea y contenido) y Lucas Palacios (desarrollo).
