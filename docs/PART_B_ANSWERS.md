# PART B - Where Should the Cafe Keep Its Data?

> DRAFT written from general knowledge. The assignment says to use the official documentation:
> open each link, check every box, and rewrite in your own words before you print this.

## Q4 - Know Your Databases

| | **AsyncStorage** | **SQLite** | **Supabase** | **Firebase Firestore** |
|---|---|---|---|---|
| Documentation link | https://react-native-async-storage.github.io/async-storage/ | https://docs.expo.dev/versions/latest/sdk/sqlite/ | https://supabase.com/docs | https://firebase.google.com/docs/firestore |
| Storage structure | Key-value (NoSQL) | Tabular SQL | Tabular SQL (Postgres) | Object-based NoSQL documents |
| Data it handles best | Small simple values | Structured relational data | Structured relational data | Flexible, changing data |
| Offline support | Fully offline, on phone | Fully offline, on phone | Needs internet | Offline cache on mobile |
| Ideal use case | Settings, session, small cache | Large local app data | Shared online app data | Real-time shared apps |
| Scalability | Small data only | Limited to one device | Scales on the server | Scales automatically |

## Q5 - Decide for the Cafe

| Data | Database | Reason (from a row of the table) |
|---|---|---|
| a) Menu and prices (owner changes daily) | **Supabase** | Ideal use case: shared online data, so one owner update reaches every student. |
| b) Favourite items (stay on phone) | **AsyncStorage** | Offline support: it stores small values on the phone itself. |
| c) Cart before the order is placed | **AsyncStorage** | Data it handles best: small simple values, and the cart survives closing the app. |
| d) Confirmed orders (staff must see) | **Supabase** | Ideal use case: shared online data that staff and students both read. |
| e) Login session | **AsyncStorage** | Ideal use case: session and settings; a small value kept on the phone. |

### Internet down for one hour
- **Still work:** (b) favourites, (c) cart, (e) login session - all three are stored on the phone.
- **Stop:** (a) the menu cannot be refreshed or loaded, and (d) orders cannot be sent or seen by staff - both live in Supabase and need internet.

### Change one choice so fewer things stop
Change **(a) the menu from Supabase to Firebase Firestore.**
Reason: Firestore's row says *offline cache on mobile*, so the last menu the student downloaded can still be shown
while the internet is down, and prices still update for everyone when the internet is back.
After this change only (d) stops. (d) must stay online because the cafe staff need to receive the order.

> Check before you submit: read Firestore's offline persistence page. It is documented for Android, Apple and web SDKs.
> With Expo (JavaScript SDK) you must confirm what is supported and say so honestly if your teacher asks.
