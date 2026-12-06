import { supabase } from '../lib/supabase';
import { MENU } from './menu';

const localMenuById = new Map(MENU.map((item) => [String(item.id), item]));
const localMenuOrder = new Map(MENU.map((item, index) => [String(item.id), index]));

export async function fetchMenuData() {
  const [categoriesResult, itemsResult] = await Promise.all([
    supabase
      .from('categories')
      .select('id,name,sort_order,is_active')
      .eq('is_active', true)
      .order('sort_order'),
    supabase
      .from('menu_items')
      .select('id,legacy_id,name,price,details,image_path,category_id,sort_order')
      .order('sort_order'),
  ]);

  if (categoriesResult.error) {
    throw new Error(`Could not load menu categories: ${categoriesResult.error.message}`);
  }
  if (itemsResult.error) {
    throw new Error(`Could not load menu items: ${itemsResult.error.message}`);
  }

  const categoriesById = new Map(
    categoriesResult.data.map((category) => [category.id, category]),
  );

  if (categoriesById.size === 0) {
    throw new Error('The Supabase categories table has no active categories.');
  }

  if (itemsResult.data.length !== MENU.length) {
    throw new Error(
      `Expected ${MENU.length} Supabase menu items but received ${itemsResult.data.length}.`,
    );
  }

  const seenIds = new Set();
  let hasOutOfSyncFields = false;
  const menu = itemsResult.data.map((row) => {
    const id = String(row.legacy_id);
    const localItem = localMenuById.get(id);
    const category = categoriesById.get(row.category_id);

    if (!localItem || seenIds.has(id)) {
      throw new Error(`Supabase menu item legacy_id "${id}" is missing or duplicated.`);
    }
    if (!category) {
      throw new Error(`Supabase menu item legacy_id "${id}" has an unknown category.`);
    }
    if (category.name !== localItem.category) {
      hasOutOfSyncFields = true;
    }
    if (
      row.name !== localItem.name ||
      Number(row.price) !== localItem.price ||
      (row.details ?? '') !== (localItem.details ?? '') ||
      row.image_path !== localItem.imageFilename
    ) {
      hasOutOfSyncFields = true;
    }

    seenIds.add(id);
    return {
      id,
      databaseId: row.id,
      name: row.name,
      price: Number(row.price),
      category: category.name,
      details: row.details ?? localItem.details,
      image: localItem.image,
    };
  });

  if (seenIds.size !== localMenuById.size) {
    throw new Error('Some local menu items are missing from Supabase.');
  }

  return {
    categories: categoriesResult.data.map((category) => category.name),
    menu: menu.sort(
      (first, second) => localMenuOrder.get(first.id) - localMenuOrder.get(second.id),
    ),
    warning: hasOutOfSyncFields
      ? 'Some Supabase fields differ from data/menu.js; local images are preserved and missing descriptions use local data.'
      : '',
  };
}
