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

const menu = [
  { id: '1', databaseId: 'menu-uuid-1', name: 'Burger', price: 250 },
  { id: '2', databaseId: 'menu-uuid-2', name: 'Juice', price: 80 },
];
const form = {
  customerName: '  Alex Student  ',
  customerPhone: ' 03001234567 ',
  fulfillmentType: 'pickup',
  deliveryAddress: '',
  notes: '',
};

function createCheckoutClient({ session = null, signInError = null, rpcResult } = {}) {
  const calls = [];
  return {
    calls,
    auth: {
      async getSession() {
        calls.push({ method: 'getSession' });
        return { data: { session }, error: null };
      },
      async signInAnonymously() {
        calls.push({ method: 'signInAnonymously' });
        return {
          data: { session: signInError ? null : { user: { id: 'anonymous-user' } } },
          error: signInError,
        };
      },
    },
    async rpc(name, args) {
      calls.push({ method: 'rpc', name, args });
      return rpcResult || {
        data: {
          order_id: 'order-uuid',
          status: 'pending',
          subtotal: 330,
          tax: 0,
          delivery_fee: 0,
          discount: 0,
          total_amount: 330,
        },
        error: null,
      };
    },
  };
}

test('checkout validates customer details, pickup/delivery, and empty cart', () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });

  assert.deepEqual(JSON.parse(JSON.stringify(checkout.validateCheckout(form, { '1': 1 }))), {});
  assert.deepEqual(JSON.parse(JSON.stringify(checkout.validateCheckout({
    ...form,
    customerName: '',
    customerPhone: '',
    fulfillmentType: 'delivery',
    deliveryAddress: '',
  }, {}))), {
    customerName: 'Enter your full name.',
    customerPhone: 'Enter your phone number.',
    deliveryAddress: 'Enter a delivery address.',
    cart: 'Your order is empty.',
  });
  assert.equal(Object.keys(checkout.validateCheckout({
    ...form,
    fulfillmentType: 'delivery',
    deliveryAddress: 'Campus residence',
  }, { '1': 1 })).length, 0);
});

test('billing uses current menu prices and configured amounts remain zero', () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const pickup = checkout.calculateCheckoutBill(menu, { '1': 2, '2': 1 });
  const delivery = checkout.calculateCheckoutBill(menu, { '1': 2, '2': 1 });

  assert.equal(pickup.count, 3);
  assert.equal(pickup.orderLines[0].price, 250);
  assert.equal(pickup.orderLines[0].quantity, 2);
  assert.equal(pickup.orderLines[0].price * pickup.orderLines[0].quantity, 500);
  assert.equal(pickup.subtotal, 580);
  assert.equal(pickup.tax, 0);
  assert.equal(delivery.deliveryFee, 0);
  assert.equal(pickup.discount, 0);
  assert.equal(pickup.total, 580);
  assert.equal(delivery.total, 580);
});

test('RPC payload contains only database product IDs and quantities', () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const items = checkout.buildOrderItems(menu, { '1': 2, '2': 1 });

  assert.deepEqual(JSON.parse(JSON.stringify(items)), [
    { menu_item_id: 'menu-uuid-1', quantity: 2 },
    { menu_item_id: 'menu-uuid-2', quantity: 1 },
  ]);
  assert.ok(items.every((item) => !Object.prototype.hasOwnProperty.call(item, 'price')));
});

test('empty, invalid-quantity, and unmapped carts cannot be submitted', () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });

  assert.throws(() => checkout.buildOrderItems(menu, {}), /empty/);
  assert.throws(() => checkout.buildOrderItems(menu, { '1': 0.5 }), /positive whole numbers/);
  assert.throws(() => checkout.buildOrderItems(menu, { '3': 1 }), /no longer available/);
});

test('guest checkout creates an anonymous session before invoking the RPC', async () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const client = createCheckoutClient();
  const result = await checkout.submitCheckout(client, form, { '1': 1, '2': 1 }, menu);

  assert.equal(result.order_id, 'order-uuid');
  assert.ok(client.calls.some((call) => call.method === 'signInAnonymously'));
  const rpc = client.calls.find((call) => call.method === 'rpc');
  assert.equal(rpc.name, 'place_order');
  assert.equal(rpc.args.p_fulfillment_type, 'pickup');
  assert.equal(rpc.args.p_delivery_address, null);
  assert.equal(rpc.args.p_customer_name, 'Alex Student');
  assert.equal(Object.prototype.hasOwnProperty.call(rpc.args, 'user_id'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(rpc.args, 'total'), false);
});

test('registered customer checkout reuses session and supports delivery', async () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const client = createCheckoutClient({ session: { user: { id: 'registered-user' } } });
  const deliveryForm = {
    ...form,
    fulfillmentType: 'delivery',
    deliveryAddress: 'Campus residence, room 8',
    notes: 'Call on arrival',
  };

  await checkout.submitCheckout(client, deliveryForm, { '1': 1 }, menu);
  assert.equal(client.calls.some((call) => call.method === 'signInAnonymously'), false);
  const rpc = client.calls.find((call) => call.method === 'rpc');
  assert.equal(rpc.args.p_fulfillment_type, 'delivery');
  assert.equal(rpc.args.p_delivery_address, 'Campus residence, room 8');
  assert.equal(rpc.args.p_notes, 'Call on arrival');
});

test('anonymous sign-in and unavailable-product RPC errors are surfaced', async () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const signInClient = createCheckoutClient({ signInError: { message: 'Anonymous sign-in is disabled.' } });
  await assert.rejects(
    checkout.submitCheckout(signInClient, form, { '1': 1 }, menu),
    /Anonymous sign-in is disabled/,
  );

  const unavailableClient = createCheckoutClient({
    session: { user: { id: 'registered-user' } },
    rpcResult: { data: null, error: { message: 'A requested menu item is unavailable.' } },
  });
  await assert.rejects(
    checkout.submitCheckout(unavailableClient, form, { '1': 1 }, menu),
    /unavailable/,
  );
});

function createHistoryClient({ session, orders = [], items = [] }) {
  const calls = [];
  return {
    calls,
    auth: {
      async getSession() {
        return { data: { session }, error: null };
      },
    },
    from(table) {
      const query = {
        select(columns) {
          calls.push({ table, method: 'select', columns });
          return query;
        },
        eq(column, value) {
          calls.push({ table, method: 'eq', column, value });
          return query;
        },
        order(column, options) {
          calls.push({ table, method: 'order', column, options });
          return query;
        },
        in(column, values) {
          calls.push({ table, method: 'in', column, values });
          return query;
        },
        single() {
          query.singleResult = true;
          return query;
        },
        then(resolve, reject) {
          const data = table === 'orders' ? orders : items;
          return Promise.resolve({
            data: query.singleResult ? data[0] : data,
            error: null,
          }).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

test('order history is scoped to the current session and includes only related line items', async () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const order = { id: 'order-1', user_id: 'user-1', total_amount: 250 };
  const item = { id: 'line-1', order_id: 'order-1', item_name: 'Burger' };
  const client = createHistoryClient({
    session: { user: { id: 'user-1' } },
    orders: [order],
    items: [item],
  });

  const history = await checkout.loadOrderHistory(client);
  assert.equal(history.orders[0].items[0].item_name, 'Burger');
  assert.ok(client.calls.some((call) =>
    call.table === 'orders' && call.method === 'eq' && call.column === 'user_id' && call.value === 'user-1',
  ));
});

test('order history and confirmation require and scope to the authenticated session', async () => {
  const checkout = loadModule('utils/checkout.js', {
    './cart': loadModule('utils/cart.js'),
  });
  const guest = createHistoryClient({ session: null });
  const emptyHistory = await checkout.loadOrderHistory(guest);
  assert.equal(emptyHistory.orders.length, 0);
  assert.equal(guest.calls.length, 0);

  const client = createHistoryClient({
    session: { user: { id: 'user-1' } },
    orders: [{ id: 'order-1', user_id: 'user-1', total_amount: 250 }],
    items: [{ id: 'line-1', order_id: 'order-1', item_name: 'Burger' }],
  });
  const confirmation = await checkout.loadOrderConfirmation(client, 'order-1');
  assert.equal(confirmation.id, 'order-1');
  assert.ok(client.calls.some((call) =>
    call.table === 'orders' && call.method === 'eq' && call.column === 'user_id' && call.value === 'user-1',
  ));
});

test('checkout migration uses server prices, availability checks, and blocks direct client writes', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261206180000_secure_checkout.sql'), 'utf8');

  assert.match(sql, /SECURITY DEFINER/);
  assert.match(sql, /auth\.uid\(\)/);
  assert.match(sql, /item\.is_available IS TRUE/);
  assert.match(sql, /item\.price/);
  assert.match(sql, /REVOKE ALL PRIVILEGES ON TABLE public\.orders, public\.order_items/);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.place_order/);
  assert.match(sql, /'pending'/);
});
