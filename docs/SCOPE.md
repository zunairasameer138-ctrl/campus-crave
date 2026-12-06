# SCOPE - Campus Crave

> Update this file whenever the scope changes. Write the date and the reason.

## 1. Goal
Deploy a **small, working** cafe website/app (Expo Router, runs on phone and web)
that fulfils **Assignment 1 (CSI-513)** and shows the Campus Crave landing page theme.
**Finishing and deploying beats adding features.**

## 2. In scope (we build this)

| # | Feature (from the feature list) | Where it lives | Assignment link |
|---|---|---|---|
| 1 | Landing page: hero video, welcome text, Explore Menu / Order Now buttons, nav bar, footer | `Hero.js`, `NavBar.js`, `Footer.js` | - |
| 2 | Food menu: 5 cards with image, name, price, details, Add to Order, item count, empty message | `index.js`, `MenuCard.js` | Q1, Q2 |
| 3 | Search by name, updates while typing, Clear button | `SearchBar.js` | - |
| 4 | Category filters (+ All Items) | `CategoryFilter.js` | - |
| 6 | Add to order (tap card) + confirmation message | `index.js`, `Toast.js` | Q3 |
| 7 | Quantity + / - (removes at zero, never negative) | `OrderSummary.js` | Q3 |
| 8 + 14 | Automatic Items count and Total, order summary | `OrderSummary.js` | Q3 |
| 9 | Clear Order button | `handleClear` in `index.js` | Q3 |
| 10 | Favourites (heart), saved on the device | `utils/storage.js` | Part B (b) |
| 11 | Surprise Me! (random item, animation, Try Again) | `SurpriseModal.js` | - |
| 12 | Responsive layout (1 / 2 / 3 columns) | `index.js` | - |
| 13 | Empty cart message + Start Ordering button | `OrderSummary.js` | Q3 |
| 15 | Cafe information (hours, location, contact, about, social) | `about.js`, `data/cafeInfo.js` | - |

Also in scope: Part B answers (`docs/PART_B_ANSWERS.md`), GitHub commits, deployment.

## 3. Out of scope (deferred on purpose - scope creep control)

| Item | Why we skip it | When we could add it |
|---|---|---|
| Separate Food Details popup (feature 5) | The card already shows image, name, price and details | After deployment |
| "Featured and popular" section (feature 1) | There are only 5 items - the whole menu is featured | After deployment |
| Real database / login / placing an order for staff | Needs a backend. Part B is a *design* answer only | Version 2 |
| Payments | Not part of the assignment | Never for this project |
| Extra pages (separate Menu page, Favorites page) | Filters on one page are simpler to explain | Only if the teacher asks |
| Extra libraries (state managers, UI kits, animation libraries) | Plain React state is enough | Never for this project |

## 4. Rules to protect the scope
1. A new idea goes into the table above (as *deferred*), not into the code.
2. Nothing new is built until the assignment checklist (section 5) is fully done and deployed.
3. Keep every file small and single-purpose. If a file passes ~200 lines, split it.
4. No new package without a written reason in `DOCUMENTATION.md`.

## 5. Definition of done (check before submitting)
- [ ] Q1: cafe name, 5 items in a FlatList, "5 items on the menu", "No items found" when empty (tested once)
- [ ] Q2: `components/MenuCard.js`, border + padding, "Rs. 120", "No details yet" on some items
- [ ] Q3: tap adds item, "Items: N" and "Total: Rs. N" update, Clear Order works (`handleClear`)
- [ ] All button functions start with `handle`; styles use `StyleSheet.create`
- [ ] Part B table + Q5 answers printed
- [ ] Repo on GitHub with one commit per question
- [ ] Screenshots: Q1 (list + empty), Q2, Q3 (after taps + after Clear Order), GitHub files + commits
- [ ] Website deployed and the link opened once on a phone

## 6. Scope change log
| Date | Change | Reason |
|---|---|---|
| 2026-12-04 | First version of the scope | Project start |
