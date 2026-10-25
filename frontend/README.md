# React + TypeScript + Vite

## Sitemap and SEO

`npm run build` generates `public/sitemap.xml` before the Vite build, so the
production output contains `dist/sitemap.xml` and `dist/robots.txt`. Run
`npm run generate:sitemap` to generate the sitemap on its own, or
`npm test` to test URL normalization, XML escaping, and sitemap splitting.

The sitemap includes only routes implemented by the frontend. At present,
React Router implements `/` only. Although anime cards link to `/anime/:slug`,
there is no anime detail route or matching detail API in this repository, so
those URLs are intentionally omitted rather than publishing broken pages. Add
anime URLs only after the route exists and serves valid anime content. When
database-backed detail pages are implemented, the build generator can be
extended to read public slugs using a server-side, read-only Supabase key; do
not expose a service-role key through a `VITE_` variable.

This repository has no frontend deployment workflow or checked-in Zoho
Catalyst/Onslate deployment configuration. Deploy the generated `frontend/dist`
directory using the existing hosting configuration. A frontend deployment is
required for changes to the deployed sitemap; the backend data-sync workflows
do not deploy the frontend.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
