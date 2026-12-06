# ARCHITECTURE - Campus Crave

> Update this file when a file, component or data flow changes.

## 1. Tech stack (and why)
| Tool | Why |
|---|---|
| Expo + Expo Router | The assignment asks for it. Files inside `app/` become screens. |
| React Native (`FlatList`, `StyleSheet`) | Same code runs on phone and web. |
| `react-native-web` | Lets the same app run as a website. |
| `expo-video` | Plays the hero video (muted, looping). |
| `@react-native-async-storage/async-storage` | Saves favourites on the device (browser: localStorage). |
| `@supabase/supabase-js` | Loads menu items and active categories from Supabase. |

No Redux or UI library. Screen state uses plain `useState`.

## 2. Folder structure
```
campus-crave/
├── app/                    SCREENS (Expo Router: file name = URL)
│   ├── _layout.js          wraps all screens (hides default header)
│   ├── index.js            "/"  home: hero + menu + order  (Assignment Q1, Q3)
│   └── about.js            "/about"  cafe information
│   ├── checkout.js         customer details, fulfillment, bill and RPC submission
│   ├── confirmation.js     reloads the authenticated user's confirmed order
│   └── orders.js           current user's order history
├── components/             SMALL REUSABLE PIECES
│   ├── MenuCard.js         one food card                    (Assignment Q2)
│   ├── NavBar.js           top bar
│   ├── Hero.js             headline, buttons, video
│   ├── SearchBar.js        search box
│   ├── CategoryFilter.js   category buttons
│   ├── OrderSummary.js     order lines, + / -, Items, Total, Clear Order
│   ├── SurpriseModal.js    Surprise Me popup
│   ├── Toast.js            "Added ..." message
│   └── Footer.js           cafe info strip
├── data/
│   ├── menu.js             canonical menu items, categories, local image assets
│   ├── menuService.js      fetch and validate Supabase menu data
│   └── cafeInfo.js         name, hours, contact (placeholders!)
├── scripts/
│   └── sync-menu.sql       guarded transaction for syncing the canonical menu
├── supabase/migrations/
│   └── 20261206180000_secure_checkout.sql  transactional order RPC and RLS
├── lib/
│   └── supabase.js         configured Supabase client
├── constants/theme.js      colours, fonts, max width
├── utils/
│   ├── cart.js             cart quantity operations and price summary
│   ├── checkout.js         validation, guest auth, RPC, confirmation and history reads
│   ├── favorites.js        guest/account favorite operations
│   ├── format.js           formatPrice(350) -> "Rs. 350"
│   └── storage.js          AsyncStorage for guest favorites and cart
├── assets/                 images (cropped from the video) + hero video
└── docs/                   SCOPE, ARCHITECTURE, DOCUMENTATION, PART_B_ANSWERS
```

## 3. How the screen is built
```
index.js (HomeScreen) - holds ALL the state
 ├─ NavBar
 ├─ FlatList
 │    ├─ header : Hero + title + menu count + SearchBar + CategoryFilter
 │    ├─ rows   : MenuCard x N        (or "No items found")
 │    └─ footer : OrderSummary + Footer
 ├─ Toast
 └─ SurpriseModal
```

## 4. State (all in `app/index.js`)
| State | Type | Meaning |
|---|---|---|
| `quantities` | object `{id: qty}` | how many of each item (needed for + / - and subtotals) |
| `favorites` | array of ids | hearted items (Supabase for signed-in users; device storage for guests) |
| `cartReady` | boolean | local cart has finished loading before persistence begins |
| `search` | string | text in the search box |
| `category` | string | selected filter chip |
| `message` | string | text of the toast |
| `isLoadingMenu` | boolean | whether the Supabase menu request is pending |
| `menuError` | string | menu fetch failure shown while local menu remains available |
| `menuWarning` | string | indicates Supabase fields still differ from the canonical menu |
| `surpriseOpen` | boolean | is the Surprise popup open |

`visibleItems`, `orderLines`, `count`, and `total` are **not** state: they are calculated from the menu and current state on every render. The cart is persisted locally and is separate from finalized orders.

## 5. Data flow (props go down, handlers go up)
```
Supabase --> menuService.js --validate legacy_id/category/image--> index.js
data/menu.js ---------------------------local image mapping--> MenuCard
scripts/sync-menu.sql --project-owner SQL Editor--> existing menu_items rows
index.js --filter by search+category--> FlatList --> MenuCard
MenuCard tap     --onPress-->  handleAdd(item)  --> count, total, quantities change
OrderSummary +/- --onIncrease/onDecrease--> handleIncrease / handleDecrease
OrderSummary btn --onClear--> handleClear --> everything back to 0
Heart tap        --onToggleFavorite--> optimistic state + user-scoped Supabase row or guest AsyncStorage
Cart changes     --quantity map--> summarizeCart --> live menu prices and AsyncStorage
Checkout         --IDs + quantities--> place_order RPC --> server price lookup + atomic snapshots
Orders route     --current session UID--> RLS-scoped orders and order_items reads
```

Checkout stores the configured `Rs.` currency. No tax, delivery-fee, or discount
settings exist in the project, so their current amounts are zero until configured.
The cart remains local and is cleared only after the checkout RPC succeeds.

## 6. Component props
| Component | Props |
|---|---|
| MenuCard | `name, price, details, image, onPress, isFavorite, onToggleFavorite` |
| OrderSummary | `orderLines, count, total, onIncrease, onDecrease, onClear, onStartOrdering` |
| SearchBar | `value, onChangeText, onClear` |
| CategoryFilter | `categories, selected, onSelect` |
| SurpriseModal | `visible, menu, onAdd, onClose` |
| NavBar | `onHomePress, onMenuPress, onOrderPress, orderCount` |
| Hero | `onExplorePress, onOrderPress, onSurprisePress` |
| Toast | `message` |

## 7. Decisions
| Decision | Reason |
|---|---|
| One FlatList for the whole home page | Avoids a FlatList inside a ScrollView (React Native warns about it) and keeps "Items / Total below the list" |
| Count and total derived from cart quantities and menu prices | Prevents stale totals and uses current Supabase prices |
| Guest favorites and draft cart in AsyncStorage | Persists local state without inserting finalized orders |
| Signed-in favorites in Supabase | User-scoped queries let the existing RLS policies enforce access |
| Menu in Supabase | Product records use `legacy_id` to match `data/menu.js`; local images remain statically required |
| Theme in one file | Change a colour once, whole site changes |

## 8. Change log
| Date | Change |
|---|---|
| 2026-12-04 | First architecture (phase 1) |
