export function incrementCart(quantities, itemId) {
  const id = String(itemId);
  return {
    ...quantities,
    [id]: (quantities[id] || 0) + 1,
  };
}

export function decrementCart(quantities, itemId) {
  const id = String(itemId);
  const current = quantities[id] || 0;
  if (current <= 1) {
    const updated = { ...quantities };
    delete updated[id];
    return updated;
  }
  return { ...quantities, [id]: current - 1 };
}

export function clearCart() {
  return {};
}

export function summarizeCart(menu, quantities) {
  const orderLines = menu
    .filter((item) => quantities[item.id] > 0)
    .map((item) => ({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      quantity: quantities[item.id],
    }));

  return {
    orderLines,
    count: orderLines.reduce((sum, item) => sum + item.quantity, 0),
    total: orderLines.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };
}
