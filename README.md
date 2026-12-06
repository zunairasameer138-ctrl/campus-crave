# Campus Crave

A small university cafe website/app built with **Expo Router** (React Native). Runs on phone (Expo Go) and as a website.
Made for CSI-513 Assignment 1.

## Run
```bash
npm install
npx expo start      # press "w" for web
```

## Build the website
```bash
npm run build:web   # output in /dist (deploy to Vercel or Netlify)
```

## Supabase
Copy `.env.example` to `.env.local` and set your project URL and publishable key.
`.env.local` is ignored by Git. Expo includes `EXPO_PUBLIC_` values in client
bundles, so only use a Supabase publishable key here, never a secret key.

The configured client is exported from `lib/supabase.js`.

## Project documents
Everything about the project plan is in the [`docs`](./docs) folder:

- [SCOPE.md](./docs/SCOPE.md) - what we build and what we do not
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) - folders, components, state, data flow
- [DOCUMENTATION.md](./docs/DOCUMENTATION.md) - run, deploy, phase log, viva questions, recommendations
- [PART_B_ANSWERS.md](./docs/PART_B_ANSWERS.md) - database table and answers for Part B
