# Zent

Zent is a responsive software and AI studio landing page with an interactive client invitation flow, project showcase, 20 services, 32 developer starter packages, and a local demo admin workspace.

## Architecture

```text
src/
  App.tsx                 Public experience and admin workspace
  data/catalog.ts         Typed service and SDK catalog data
  domain/model.ts         Shared platform data contracts
  domain/security.ts      Secure randomness and input/URL validation
  domain/store.ts         State transitions for codes, projects, keys and settings
  domain/store.test.ts    Focused Vitest coverage for critical state transitions
  services/api.ts         Storage adapter; replace with Firebase/Supabase/API adapter
  styles.css              Responsive, dark/light and RTL design system
.github/workflows/
  deploy.yml              Tests, production build and GitHub Pages deployment
```

## Run locally

```sh
npm ci
npm run dev
npm test
npm run build
```

The public experience is available at `/`; the admin workspace is at `/admin`. The admin interface has no authentication in this static demo. Never put real credentials or client personal data in a public static site.

## GitHub Pages

The workflow builds and deploys the `main` branch after tests pass. In repository settings, enable **Pages → GitHub Actions**. The project is configured for the `https://elshamyhosam8-ux.github.io/Zent/` project-site path.

## Important security and deployment limits

GitHub Pages is static hosting; it cannot protect an admin route, enforce API key scopes, securely store API keys, receive private chat messages, or guarantee a code is redeemed only once across browsers/devices. This demo stores state in the current browser's `localStorage`, so generated codes and projects are local to that browser. Browser storage can be edited by its user and is not a secure database.

The code generator uses `crypto.getRandomValues` and rejects collisions against codes currently in local storage. Codes are marked used before onboarding, but a static browser cannot provide globally atomic redemption. API IDs and integration snippets are demonstrative; no server currently validates them or serves protected API endpoints. Before production, connect a trusted backend (Firebase, Supabase or a custom API), authenticate administrators, enforce one-time consumption transactionally, validate all permissions server-side, and keep secrets off the client.

Local data and the entire workspace can be exported/imported as JSON from Admin. Phone and social contact placeholders can be edited in Admin. The public GitHub contact is prefilled as `https://github.com/elshamyhosam8-ux`.

## Attribution

Designed & built by **Hossam Elshamy (حسام الشامي)** — [github.com/elshamyhosam8-ux](https://github.com/elshamyhosam8-ux).
