# React + TypeScript + Vite

## Sitemap and SEO

Run `python generate_sitemap.py` from `workers/` (or
`uv run --project workers python workers/generate_sitemap.py` from the repository
root) to query Supabase and write `frontend/public/sitemap.xml`. Then run
`npm run build` from `frontend/` to copy the generated file and `robots.txt`
into `frontend/dist`. Sitemap generation is deliberately a separate manual step;
the frontend build does not call Supabase or replace the Python-generated file.

The sitemap includes only routes implemented by the frontend. At present,
the generator includes `/` and `/anime/:slug` only. It does not query the
episodes table or include episode-list or watch URLs. Anime records with invalid
or duplicate slugs are omitted.

The generator reads Supabase credentials from `workers/.env` or environment
variables. Keep those credentials out of the frontend and never use a `VITE_`
variable for a secret key. Sitemap changes reach the public site only after the
generated frontend build is deployed.

The Python generator tests can be run from `workers/` with
`python -m unittest test_generate_sitemap.py`.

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
