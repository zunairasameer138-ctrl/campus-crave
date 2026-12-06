import { summarizeCart } from './cart';

export function validateCheckout(form, quantities) {
  const errors = {};

  if (!form.customerName.trim()) errors.customerName = 'Enter your full name.';
  if (!form.customerPhone.trim()) errors.customerPhone = 'Enter your phone number.';
  if (!['pickup', 'delivery'].includes(form.fulfillmentType)) {
    errors.fulfillmentType = 'Choose pickup or delivery.';
  }
  if (form.fulfillmentType === 'delivery' && !form.deliveryAddress.trim()) {
    errors.deliveryAddress = 'Enter a delivery address.';
  }
  if (!quantities || !Object.values(quantities).some((quantity) => quantity > 0)) {
    errors.cart = 'Your order is empty.';
  }

  return errors;
}

export function calculateCheckoutBill(menu, quantities) {
  const { orderLines, count, total: subtotal } = summarizeCart(menu, quantities);
  const tax = 0;
  const deliveryFee = 0;
  const discount = 0;

  return {
    orderLines,
    count,
    subtotal,
    tax,
    deliveryFee,
    discount,
    total: subtotal + tax + deliveryFee - discount,
  };
}

export function buildOrderItems(menu, quantities) {
  const requestedItems = Object.entries(quantities || {}).filter(([, quantity]) => quantity !== 0);
  if (requestedItems.length === 0) throw new Error('Your order is empty.');

  return requestedItems.map(([id, quantity]) => {
    const item = menu.find((menuItem) => String(menuItem.id) === id);
    if (!item || !item.databaseId) {
      throw new Error('A product in your cart is no longer available.');
    }
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new Error('Cart quantities must be positive whole numbers.');
    }

    return {
      menu_item_id: item.databaseId,
      quantity,
    };
  });
}

export async function submitCheckout(supabase, form, quantities, menu) {
  const errors = validateCheckout(form, quantities);
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0]);
  }

  const items = buildOrderItems(menu, quantities);
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error(`Could not check your account: ${sessionError.message}`);

  let session = sessionData.session;
  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw new Error(`Guest checkout could not start: ${error.message}`);
    session = data.session;
  }
  if (!session?.user?.id) {
    throw new Error('Checkout requires an authenticated user session.');
  }

  const { data, error } = await supabase.rpc('place_order', {
    p_customer_name: form.customerName.trim(),
    p_customer_phone: form.customerPhone.trim(),
    p_fulfillment_type: form.fulfillmentType,
    p_delivery_address:
      form.fulfillmentType === 'delivery' ? form.deliveryAddress.trim() : null,
    p_notes: form.notes.trim() || null,
    p_items: items,
  });

  if (error) throw new Error(`Order could not be placed: ${error.message}`);
  if (!data || typeof data.order_id !== 'string') {
    throw new Error('Checkout returned an invalid order confirmation.');
  }
  return data;
}

export async function loadOrderHistory(supabase) {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error(`Could not check your account: ${sessionError.message}`);

  const userId = sessionData.session?.user?.id;
  if (!userId) return { userId: null, orders: [] };

  const { data: orderRows, error: ordersError } = await supabase
    .from('orders')
    .select(
      'id,user_id,customer_name,customer_phone,fulfillment_type,delivery_address,notes,subtotal,tax,delivery_fee,discount,total_amount,status,created_at',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (ordersError) throw new Error(`Could not load your orders: ${ordersError.message}`);
  if (orderRows.length === 0) return { userId, orders: [] };

  const orderIds = orderRows.map((order) => order.id);
  const { data: itemRows, error: itemsError } = await supabase
    .from('order_items')
    .select('id,order_id,menu_item_id,item_name,unit_price,quantity,line_total')
    .in('order_id', orderIds);

  if (itemsError) throw new Error(`Could not load order items: ${itemsError.message}`);

  return {
    userId,
    orders: orderRows.map((order) => ({
      ...order,
      items: itemRows.filter((item) => item.order_id === order.id),
    })),
  };
}

export async function loadOrderConfirmation(supabase, orderId) {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error(`Could not check your account: ${sessionError.message}`);

  const userId = sessionData.session?.user?.id;
  if (!userId) throw new Error('Sign in to view this order confirmation.');

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select(
      'id,user_id,fulfillment_type,subtotal,tax,delivery_fee,discount,total_amount,status,created_at',
    )
    .eq('id', orderId)
    .eq('user_id', userId)
    .single();

  if (orderError) throw new Error(`Could not load order confirmation: ${orderError.message}`);

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('id,order_id,menu_item_id,item_name,unit_price,quantity,line_total')
    .eq('order_id', order.id);

  if (itemsError) throw new Error(`Could not load confirmed order items: ${itemsError.message}`);
  return { ...order, items };
}
