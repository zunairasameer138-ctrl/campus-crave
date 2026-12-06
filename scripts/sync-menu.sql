BEGIN;

DO $$
DECLARE
  canonical jsonb := '[
    {"legacy_id":"1","name":"Classic Cheeseburger","price":350,"category":"Burgers","details":"Beef patty, melted cheese, lettuce and tomato in a sesame bun.","image_filename":"burger-classic.jpg"},
    {"legacy_id":"2","name":"Crispy Chicken Sandwich","price":320,"category":"Sandwiches","details":"Crispy chicken fillet, lettuce and creamy sauce in a toasted bun.","image_filename":"sandwich-crispy-chicken.jpg"},
    {"legacy_id":"3","name":"Loaded Fries","price":180,"category":"Snacks","details":null,"image_filename":"snack-loaded-fries.jpg"},
    {"legacy_id":"4","name":"Margherita Pizza Slice","price":250,"category":"Pizza","details":"Stretchy mozzarella, tomato and fresh basil.","image_filename":"pizza-margherita.jpg"},
    {"legacy_id":"5","name":"Iced Cola","price":120,"category":"Drinks","details":"Ice cold, served in a tall glass.","image_filename":"drink-iced-cola.jpg"},
    {"legacy_id":"6","name":"Double Beef Burger","price":480,"category":"Burgers","details":"Two beef patties, cheddar, onion and our signature sauce.","image_filename":"burger-double-beef.jpg"},
    {"legacy_id":"7","name":"Spicy Chicken Burger","price":390,"category":"Burgers","details":"Crispy chicken, spicy mayo, lettuce and pickles.","image_filename":"burger-spicy-chicken.jpg"},
    {"legacy_id":"8","name":"Veggie Burger","price":300,"category":"Burgers","details":"Grilled veggie patty, fresh lettuce, tomato and house sauce.","image_filename":"burger-veggie.jpg"},
    {"legacy_id":"9","name":"BBQ Bacon Burger","price":450,"category":"Burgers","details":"Juicy beef patty, crispy bacon, onion rings and smoky BBQ sauce.","image_filename":"burger-bbq-bacon.jpg"},
    {"legacy_id":"10","name":"Grilled Chicken Sandwich","price":340,"category":"Sandwiches","details":"Grilled chicken breast, lettuce and garlic mayo.","image_filename":"sandwich-grilled-chicken.jpg"},
    {"legacy_id":"11","name":"Club Sandwich","price":380,"category":"Sandwiches","details":"Chicken, egg, cheese, lettuce and tomato on toasted bread.","image_filename":"sandwich-club.jpg"},
    {"legacy_id":"12","name":"Zinger Wrap","price":360,"category":"Sandwiches","details":"Crunchy chicken strips, slaw and spicy sauce in a soft wrap.","image_filename":"sandwich-zinger-wrap.jpg"},
    {"legacy_id":"13","name":"Cheese and Tomato Panini","price":290,"category":"Sandwiches","details":"Melted cheese, tomato and herbs pressed in panini bread.","image_filename":"sandwich-panini.jpg"},
    {"legacy_id":"14","name":"Tuna Melt","price":330,"category":"Sandwiches","details":"Tuna, mayonnaise and melted cheese on toasted bread.","image_filename":"sandwich-tuna-melt.jpg"},
    {"legacy_id":"15","name":"Peri Peri Fries","price":200,"category":"Snacks","details":"Crispy fries tossed with spicy peri peri seasoning.","image_filename":"snack-peri-peri-fries.jpg"},
    {"legacy_id":"16","name":"Cheesy Fries","price":240,"category":"Snacks","details":"Golden fries topped with warm cheese sauce.","image_filename":"snack-cheesy-fries.jpg"},
    {"legacy_id":"17","name":"Chicken Nuggets","price":260,"category":"Snacks","details":"Six crispy chicken nuggets served with dip.","image_filename":"snack-chicken-nuggets.jpg"},
    {"legacy_id":"18","name":"Mozzarella Sticks","price":280,"category":"Snacks","details":"Breaded mozzarella sticks with tangy tomato dip.","image_filename":"snack-mozzarella-sticks.jpg"},
    {"legacy_id":"19","name":"Garlic Bread","price":220,"category":"Snacks","details":"Toasted bread brushed with garlic butter and herbs.","image_filename":"snack-garlic-bread.jpg"},
    {"legacy_id":"20","name":"Pepperoni Pizza Slice","price":280,"category":"Pizza","details":"Tomato sauce, mozzarella and pepperoni.","image_filename":"pizza-pepperoni.jpg"},
    {"legacy_id":"21","name":"BBQ Chicken Pizza Slice","price":300,"category":"Pizza","details":"Chicken, onions and BBQ sauce with melted cheese.","image_filename":"pizza-bbq-chicken.jpg"},
    {"legacy_id":"22","name":"Four Cheese Pizza Slice","price":290,"category":"Pizza","details":"A rich blend of mozzarella, cheddar, parmesan and cream cheese.","image_filename":"pizza-four-cheese.jpg"},
    {"legacy_id":"23","name":"Veggie Supreme Pizza Slice","price":270,"category":"Pizza","details":"Peppers, mushrooms, olives and sweetcorn.","image_filename":"pizza-veggie-supreme.jpg"},
    {"legacy_id":"24","name":"Chicken Fajita Pizza Slice","price":310,"category":"Pizza","details":"Spiced chicken, peppers, onions and mozzarella.","image_filename":"pizza-chicken-fajita.jpg"},
    {"legacy_id":"25","name":"Fresh Lemonade","price":150,"category":"Drinks","details":"Fresh lemon juice served chilled over ice.","image_filename":"drink-lemonade.jpg"},
    {"legacy_id":"26","name":"Mango Smoothie","price":220,"category":"Drinks","details":"Creamy mango smoothie blended until smooth.","image_filename":"drink-mango-smoothie.jpg"},
    {"legacy_id":"27","name":"Iced Coffee","price":190,"category":"Drinks","details":"Cold coffee poured over ice with milk.","image_filename":"drink-iced-coffee.jpg"},
    {"legacy_id":"28","name":"Mint Lime Cooler","price":180,"category":"Drinks","details":"Refreshing lime, mint and sparkling soda.","image_filename":"drink-mint-lime-cooler.jpg"},
    {"legacy_id":"29","name":"Chocolate Shake","price":230,"category":"Drinks","details":"Rich chocolate ice cream shaken with chilled milk.","image_filename":"drink-chocolate-shake.jpg"}
  ]'::jsonb;
  item jsonb;
  category_uuid uuid;
  affected_rows integer;
  expected_categories text[] := ARRAY['Burgers', 'Sandwiches', 'Snacks', 'Pizza', 'Drinks'];
BEGIN
  IF jsonb_array_length(canonical) <> 29 THEN
    RAISE EXCEPTION 'Expected 29 canonical menu items.';
  END IF;

  IF (
    SELECT count(*)
    FROM public.menu_items
    WHERE legacy_id IN (
      SELECT value->>'legacy_id'
      FROM jsonb_array_elements(canonical)
    )
  ) <> 29 THEN
    RAISE EXCEPTION 'Expected exactly one existing row for each of the 29 legacy IDs.';
  END IF;

  IF (
    SELECT count(DISTINCT legacy_id)
    FROM public.menu_items
    WHERE legacy_id IN (
      SELECT value->>'legacy_id'
      FROM jsonb_array_elements(canonical)
    )
  ) <> 29 THEN
    RAISE EXCEPTION 'Duplicate legacy IDs found; no menu rows were synchronized.';
  END IF;

  IF (
    SELECT count(*)
    FROM public.categories
    WHERE is_active AND name = ANY(expected_categories)
  ) <> 5 THEN
    RAISE EXCEPTION 'Expected all five active menu categories.';
  END IF;

  FOR item IN SELECT value FROM jsonb_array_elements(canonical)
  LOOP
    SELECT id INTO category_uuid
    FROM public.categories
    WHERE is_active AND name = item->>'category';

    IF category_uuid IS NULL THEN
      RAISE EXCEPTION 'Missing active category: %', item->>'category';
    END IF;

    UPDATE public.menu_items
    SET
      name = item->>'name',
      price = (item->>'price')::numeric,
      category_id = category_uuid,
      details = item->>'details',
      image_path = item->>'image_filename'
    WHERE legacy_id = item->>'legacy_id';

    GET DIAGNOSTICS affected_rows = ROW_COUNT;
    IF affected_rows <> 1 THEN
      RAISE EXCEPTION 'Expected to update one menu row for legacy_id %, updated %.', item->>'legacy_id', affected_rows;
    END IF;
  END LOOP;
END $$;

COMMIT;
