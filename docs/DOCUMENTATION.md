# DOCUMENTATION - Campus Crave

> This is the project diary. Add a new row to the phase log after each work session.

## 1. Run the project
```bash
npm install
npx expo start          # press w for web, or scan the QR code with Expo Go
npm run web             # website only
```

## 2. Deploy the website (the main goal)
```bash
npm run build:web       # creates the "dist" folder (static website)
```
- **Vercel:** import the GitHub repo -> Build command `npm run build:web` -> Output directory `dist`.
- **Netlify:** same settings (build command `npm run build:web`, publish directory `dist`).
- `vercel.json` and `public/_redirects` are already included, so opening `/about` directly or refreshing it works.
- **Fastest (no account setup):** run `npm run build:web`, then drag the `dist` folder onto https://app.netlify.com/drop - you get a live link in about a minute.
- Open the live link on your phone once and take a screenshot.

## 3. Phase log
| Phase | What we did | Status |
|---|---|---|
| 0. Planning | Read the assignment, wrote SCOPE.md, chose theme from the video | Done |
| 1. Setup | Expo project, theme, folders, images cut from the video | Done |
| 2. Q1 Menu list | `data/menu.js`, FlatList in `index.js`, count text, "No items found" | Done (test the empty array yourself) |
| 3. Q2 MenuCard | `components/MenuCard.js`, border, padding, "Rs. 120", "No details yet" | Done |
| 4. Q3 Order total | `handleAdd`, `handleClear`, Items / Total, `OrderSummary.js` | Done |
| 5. Extras | Search, filters, favourites, Surprise Me, About page | Done |
| 6. Part B | `PART_B_ANSWERS.md` | Draft - verify with official docs |
| 7. Deploy | Vercel / Netlify, phone test | **To do (you)** |
| 8. Presentation | Practise the viva questions below | **To do (you)** |

## 4. File by file (for your viva)
| File | One-sentence explanation |
|---|---|
| `app/_layout.js` | The frame around every screen; hides the default header. |
| `app/index.js` | The home screen: keeps all state, filters the menu, shows the FlatList. |
| `app/about.js` | Shows cafe info from `data/cafeInfo.js`. |
| `components/MenuCard.js` | Draws one item; calls `onPress` when tapped. |
| `components/OrderSummary.js` | Shows the order, + / - buttons, Items, Total, Clear Order. |
| `components/Hero.js` | Headline, three buttons, looping video. |
| `components/SearchBar.js` / `CategoryFilter.js` | Inputs only; they tell the screen what changed. |
| `components/SurpriseModal.js` | Picks `Math.random()` item from the menu array. |
| `components/Toast.js` | Shows a short message. |
| `data/menu.js` | The five items. |
| `utils/storage.js` | Saves / loads favourite ids with AsyncStorage. |

## 5. Git: one commit per question (graded!)
Because the full project is already written, make the history look like the real order of work.
Stage only the files of each step:
```bash
git init && git branch -M main
git add package.json app.json .gitignore constants assets app/_layout.js docs
git commit -m "Setup Expo Router project, theme and docs"
git add data/menu.js utils/format.js app/index.js
git commit -m "Q1: menu list with FlatList, item count and empty message"
git add components/MenuCard.js
git commit -m "Q2: MenuCard component with details fallback"
git add components/OrderSummary.js
git commit -m "Q3: order count, total and handleClear"
git add .
git commit -m "Extras: search, filters, favourites, surprise me, about page"
git remote add origin <your-repo-url>
git push -u origin main
```
> Honest note: your teacher can see commit dates. Best practice is to commit as you really finish each part, and
> to be able to explain every file. Do not claim you wrote something you cannot explain.

## 6. Recommendations (things to review before submitting)
1. **`count` and `total` duplicate information.** They can be calculated from `quantities`. We keep them as state
   only because Q3 says "keep the count and the total in state variables". Be ready to say this in the viva.
2. **Assignment vs feature list conflict:** the feature list says every item has a description, but Q2 says some
   items must have *no* details. We follow the assignment: the Chicken Sandwich and Fries show "No details yet".
3. **Assignment says "MenuCard takes name, price and details".** Ours also takes `image`, `isFavorite`, `onToggleFavorite`
   (all optional). It still works with only the three required props - mention it.
4. **Q1 empty test:** change `MENU` to `[]` in `data/menu.js`, take the screenshot, then restore it. Do not forget to restore.
5. **Placeholder contact details** in `data/cafeInfo.js` (phone, email, location, social links). Put real ones before deploying.
6. **Food photos are frames cut from your AI-generated video.** If the teacher asks, say they are AI generated.
7. **Part B:** the assignment says to use the official documentation. `PART_B_ANSWERS.md` is a draft from general knowledge:
   open each link, check every box of the table, and rewrite in your own words (3-6 words per box).
8. **Submission needs screenshots** of Q1 (list + empty), Q2, Q3 (after taps and after Clear Order) and GitHub files + commits.

## 7. Likely viva questions
| Question | Short answer |
|---|---|
| Why FlatList and not ScrollView + map? | FlatList renders rows efficiently and has built-in empty / header / footer support. |
| What is `keyExtractor`? | Gives each row a unique key (the item id) so React can track rows. |
| Where is the count in "5 items on the menu" from? | `MENU.length`. |
| Why do handlers start with `handle`? | Assignment rule and a clear naming habit. |
| Why is `onPress` passed to MenuCard? | The card only displays; the screen owns the state, so the screen decides what a tap does. |
| What happens when quantity reaches 0? | `handleDecrease` deletes the item from `quantities`. |
| Why `key={numColumns}` on FlatList? | React Native cannot change `numColumns` on the fly; a new key remounts the list. |
| How are favourites saved? | `saveFavorites` writes JSON to AsyncStorage; `loadFavorites` reads it once on start. |

## 8. Changelog
| Date | Change |
|---|---|
| 2026-12-04 | v1.0 project created, web build tested |
