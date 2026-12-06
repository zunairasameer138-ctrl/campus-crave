export function toggleFavoriteId(favorites, itemId) {
  const id = String(itemId);
  return favorites.includes(id)
    ? favorites.filter((favoriteId) => favoriteId !== id)
    : [...favorites, id];
}

export async function loadUserFavorites(supabase, userId, menuItems) {
  const databaseIds = new Map(
    menuItems.map((item) => [String(item.databaseId), String(item.id)]),
  );
  if (menuItems.some((item) => !item.databaseId)) {
    throw new Error('Supabase menu IDs are unavailable for loading favorites.');
  }

  const { data, error } = await supabase
    .from('favorites')
    .select('menu_item_id')
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Could not load account favorites: ${error.message}`);
  }

  return [...new Set(
    (data || [])
      .map((favorite) => databaseIds.get(String(favorite.menu_item_id)))
      .filter(Boolean),
  )];
}

export async function saveUserFavorite(supabase, userId, item, isFavorite) {
  if (!userId || !item.databaseId) {
    throw new Error('An authenticated user and Supabase menu item are required.');
  }

  const request = supabase.from('favorites');
  const result = isFavorite
    ? await request.insert({
        user_id: userId,
        menu_item_id: item.databaseId,
      })
    : await request
        .delete()
        .eq('user_id', userId)
        .eq('menu_item_id', item.databaseId);

  if (result.error) {
    throw new Error(`Could not save account favorite: ${result.error.message}`);
  }
}
