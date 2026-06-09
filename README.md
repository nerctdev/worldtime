# WorldTime

A global clock dashboard with live timezone converter. See the current time in multiple world cities at a glance, and convert times between timezones.

## Features

- **Live clocks** — up to 20 city clocks update every second with analog and digital readouts
- **Timezone converter** — pick a source time and see the converted time for all displayed cities
- **Configurable cities** — add or remove cities from 20 world capitals
- **i18n** — supports English, French, German, Spanish, Japanese, and Chinese (auto-detects browser language)
- **RTL support** — automatic right-to-left layout for Arabic and Hebrew
- **Persistent settings** — your city selection and converter preferences saved to localStorage

## Tech

- React 18 + Vite 6
- Tailwind CSS 3
- `Intl.DateTimeFormat` for timezone conversion (no heavy libraries)

## Usage

```bash
npm install
npm run dev     # development server
npm run build   # production build
npm run preview # preview production build
```

## Cities

20 world capitals with full IANA timezone support. Default view shows London, New York, Tokyo, Sydney, and Dubai.

---

Built by [nerct.dev](https://nerct.dev)
