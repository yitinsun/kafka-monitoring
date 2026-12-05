# Frontend technology stack

This is the only allowed toolchain for `frontend/`. It is not part of `pom.xml`.

## 1. Versions

* **Runtime:** Node.js **24**
* **UI:** React 19, TypeScript 5
* **Build:** Vite 6
* **Tests:** Vitest and React Testing Library

Module root: `frontend/` (`frontend/package.json`). Do not create that tree until a human asks for the client. These files only specify it.

## 2. Dependency allow-list

Runtime and build:

* `react`, `react-dom`
* `vite`, `@vitejs/plugin-react`, `typescript`
* `@fontsource/source-sans-3`, `@fontsource/source-code-pro`

Test only:

* `vitest`, `jsdom`
* `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`
* `@types/react`, `@types/react-dom`

Do not add a component library, CSS framework, router, chart package, or HTTP client framework. Use `fetch`. Statistics are HTML tables parsed from Prometheus text.

## 3. Dev server and the API

Dev server port **5173**. Proxy both prefixes to `http://localhost:8080`:

* `/api`
* `/actuator`

The browser calls same-origin paths: `fetch("/api/users/u42/status")` and `fetch("/actuator/prometheus")`. Do not add a CORS filter to the Spring service from this spec.

`VITE_API_ORIGIN` is empty in dev. A built client may set it to the public API origin. No auth header.

## 4. Layout when the app is generated

```text
frontend/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── api/monitoring.ts
    └── styles.css
```

`api/monitoring.ts` is the only module that knows paths, status codes, and which Prometheus names to parse. Components do not build those URL strings.

## 5. Backend gate

Editing frontend files does not unlock `pom.xml` or `src/**`. `AGENTS.md` still gates Java. This spec does not add a dependency to the Spring Boot module.
