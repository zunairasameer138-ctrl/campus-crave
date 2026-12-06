const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');

function loadModule(relativePath, mocks = {}) {
  const file = path.join(root, relativePath);
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), {
    plugins: ['@babel/plugin-transform-modules-commonjs'],
  }).code;
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require: (name) => {
      if (Object.prototype.hasOwnProperty.call(mocks, name)) return mocks[name];
      return require(name);
    },
  });
  return exports;
}

function createFavoritesClient({ rows = [], error = null } = {}) {
  const calls = [];
  const client = {
    from(table) {
      const query = {
        select(columns) {
          calls.push({ method: 'select', table, columns });
          return query;
        },
        eq(column, value) {
          calls.push({ method: 'eq', table, column, value });
          return query;
        },
        insert(row) {
          calls.push({ method: 'insert', table, row });
          return Promise.resolve({ error });
        },
        delete() {
          calls.push({ method: 'delete', table });
          return query;
        },
        then(resolve, reject) {
          return Promise.resolve({ data: rows, error }).then(resolve, reject);
        },
      };
      return query;
    },
  };
  return { client, calls };
}

test('cart increments unique product quantities and calculates count and actual-price total', () => {
  const cart = loadModule('utils/cart.js');
  let quantities = cart.incrementCart({}, 'meal-1');
  quantities = cart.incrementCart(quantities, 'meal-1');
  quantities = cart.incrementCart(quantities, 'meal-2');

  const summary = cart.summarizeCart([
    { id: 'meal-1', name: 'First meal', price: 12.5 },
    { id: 'meal-2', name: 'Second meal', price: 7 },
  ], quantities);

  assert.equal(quantities['meal-1'], 2);
  assert.equal(summary.count, 3);
  assert.equal(summary.total, 32);
  assert.equal(summary.orderLines.length, 2);
});

test('decreasing to zero removes one item and clearing empties the cart', () => {
  const cart = loadModule('utils/cart.js');
  const quantities = { 'meal-1': 2, 'meal-2': 1 };
  const afterDecrease = cart.decrementCart(quantities, 'meal-1');
  const afterRemove = cart.decrementCart(afterDecrease, 'meal-2');

  assert.equal(afterDecrease['meal-1'], 1);
  assert.equal(Object.prototype.hasOwnProperty.call(afterRemove, 'meal-2'), false);
  assert.deepEqual(JSON.parse(JSON.stringify(cart.clearCart())), {});
});

test('cart and guest favorites persist through AsyncStorage', async () => {
  const records = new Map();
  const asyncStorage = {
    async getItem(key) {
      return records.has(key) ? records.get(key) : null;
    },
    async setItem(key, value) {
      records.set(key, value);
    },
  };
  const storage = loadModule('utils/storage.js', {
    '@react-native-async-storage/async-storage': {
      __esModule: true,
      default: asyncStorage,
    },
  });

  await storage.saveCart({ 'meal-1': 2, 'meal-2': 1 });
  await storage.saveFavorites(['meal-1', 'meal-2']);

  assert.deepEqual(
    JSON.parse(JSON.stringify(await storage.loadCart())),
    { 'meal-1': 2, 'meal-2': 1 },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(await storage.loadFavorites())),
    ['meal-1', 'meal-2'],
  );
});

test('favorite heart state toggles immediately between add and remove', () => {
  const favorites = loadModule('utils/favorites.js');
  const added = favorites.toggleFavoriteId([], 'meal-1');
  const removed = favorites.toggleFavoriteId(added, 'meal-1');

  assert.deepEqual(JSON.parse(JSON.stringify(added)), ['meal-1']);
  assert.deepEqual(JSON.parse(JSON.stringify(removed)), []);
});

test('authenticated favorites load by user and map menu UUIDs to local item IDs', async () => {
  const favorites = loadModule('utils/favorites.js');
  const { client, calls } = createFavoritesClient({
    rows: [{ menu_item_id: 'uuid-1' }, { menu_item_id: 'uuid-1' }, { menu_item_id: 'unknown' }],
  });
  const ids = await favorites.loadUserFavorites(client, 'user-1', [
    { id: 'meal-1', databaseId: 'uuid-1' },
    { id: 'meal-2', databaseId: 'uuid-2' },
  ]);

  assert.deepEqual(JSON.parse(JSON.stringify(ids)), ['meal-1']);
  assert.ok(calls.some((call) => call.method === 'eq' && call.column === 'user_id' && call.value === 'user-1'));
});

test('authenticated favorite add and remove use scoped Supabase operations', async () => {
  const favorites = loadModule('utils/favorites.js');
  const item = { id: 'meal-1', databaseId: 'uuid-1' };

  const addCall = createFavoritesClient();
  await favorites.saveUserFavorite(addCall.client, 'user-1', item, true);
  assert.ok(addCall.calls.some((call) =>
    call.method === 'insert' &&
    call.row.user_id === 'user-1' &&
    call.row.menu_item_id === 'uuid-1',
  ));

  const removeCall = createFavoritesClient();
  await favorites.saveUserFavorite(removeCall.client, 'user-1', item, false);
  assert.ok(removeCall.calls.some((call) =>
    call.method === 'eq' && call.column === 'user_id' && call.value === 'user-1',
  ));
  assert.ok(removeCall.calls.some((call) =>
    call.method === 'eq' && call.column === 'menu_item_id' && call.value === 'uuid-1',
  ));
});

test('Supabase favorites policy errors are surfaced without local fallback', async () => {
  const favorites = loadModule('utils/favorites.js');
  const { client } = createFavoritesClient({ error: { message: 'row-level security policy denied' } });

  await assert.rejects(
    favorites.saveUserFavorite(client, 'user-1', { id: 'meal-1', databaseId: 'uuid-1' }, true),
    /row-level security policy denied/,
  );
});
