CREATE OR REPLACE FUNCTION public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_fulfillment_type text,
  p_delivery_address text,
  p_notes text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_input jsonb;
  v_line record;
  v_snapshot jsonb;
  v_menu_item_id uuid;
  v_item_name text;
  v_unit_price numeric;
  v_quantity integer;
  v_line_total numeric;
  v_order_id uuid;
  v_snapshots jsonb := '[]'::jsonb;
  v_subtotal numeric := 0;
  v_tax numeric := 0;
  v_delivery_fee numeric := 0;
  v_discount numeric := 0;
  v_total numeric;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication is required to place an order.';
  END IF;

  IF pg_catalog.btrim(COALESCE(p_customer_name, '')) = '' THEN
    RAISE EXCEPTION 'Customer name is required.';
  END IF;

  IF pg_catalog.btrim(COALESCE(p_customer_phone, '')) = '' THEN
    RAISE EXCEPTION 'Customer phone is required.';
  END IF;

  IF p_fulfillment_type NOT IN ('pickup', 'delivery') THEN
    RAISE EXCEPTION 'Fulfillment type must be pickup or delivery.';
  END IF;

  IF p_fulfillment_type = 'delivery'
     AND pg_catalog.btrim(COALESCE(p_delivery_address, '')) = '' THEN
    RAISE EXCEPTION 'A delivery address is required for delivery orders.';
  END IF;

  IF p_items IS NULL
     OR pg_catalog.jsonb_typeof(p_items) IS DISTINCT FROM 'array'
     OR pg_catalog.jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'An order must contain at least one item.';
  END IF;

  FOR v_input IN
    SELECT value FROM pg_catalog.jsonb_array_elements(p_items)
  LOOP
    IF pg_catalog.jsonb_typeof(v_input) IS DISTINCT FROM 'object'
       OR pg_catalog.jsonb_typeof(v_input -> 'menu_item_id') IS DISTINCT FROM 'string'
       OR pg_catalog.jsonb_typeof(v_input -> 'quantity') IS DISTINCT FROM 'number'
       OR (v_input - 'menu_item_id' - 'quantity') <> '{}'::jsonb
       OR COALESCE(v_input ->> 'quantity', '') !~ '^[1-9][0-9]*$'
       OR (v_input ->> 'quantity')::numeric > 2147483647 THEN
      RAISE EXCEPTION 'Each item must contain only a menu_item_id and a positive integer quantity.';
    END IF;
  END LOOP;

  FOR v_line IN
    SELECT
      (entry.value ->> 'menu_item_id')::uuid AS menu_item_id,
      pg_catalog.sum((entry.value ->> 'quantity')::numeric) AS quantity
    FROM pg_catalog.jsonb_array_elements(p_items) AS entry(value)
    GROUP BY (entry.value ->> 'menu_item_id')::uuid
    ORDER BY (entry.value ->> 'menu_item_id')::uuid
  LOOP
    IF v_line.quantity > 2147483647 THEN
      RAISE EXCEPTION 'Combined quantity for a menu item is too large.';
    END IF;

    v_menu_item_id := v_line.menu_item_id;
    v_quantity := v_line.quantity::integer;

    SELECT item.name, item.price
    INTO v_item_name, v_unit_price
    FROM public.menu_items AS item
    WHERE item.id = v_menu_item_id
      AND item.is_available IS TRUE
    FOR SHARE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'A requested menu item is unavailable.';
    END IF;

    v_line_total := v_unit_price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
    v_snapshots := v_snapshots || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'menu_item_id', v_menu_item_id,
        'item_name', v_item_name,
        'unit_price', v_unit_price,
        'quantity', v_quantity,
        'line_total', v_line_total
      )
    );
  END LOOP;

  -- No tax, delivery-fee, or discount settings exist in this project; keep each at zero.
  v_total := v_subtotal + v_tax + v_delivery_fee - v_discount;

  INSERT INTO public.orders (
    user_id,
    customer_name,
    customer_phone,
    fulfillment_type,
    delivery_address,
    notes,
    subtotal,
    tax,
    delivery_fee,
    discount,
    total_amount,
    status
  )
  VALUES (
    v_user_id,
    pg_catalog.btrim(p_customer_name),
    pg_catalog.btrim(p_customer_phone),
    p_fulfillment_type,
    CASE
      WHEN p_fulfillment_type = 'delivery' THEN pg_catalog.btrim(p_delivery_address)
      ELSE NULL
    END,
    NULLIF(pg_catalog.btrim(COALESCE(p_notes, '')), ''),
    v_subtotal,
    v_tax,
    v_delivery_fee,
    v_discount,
    v_total,
    'pending'
  )
  RETURNING id INTO v_order_id;

  FOR v_snapshot IN
    SELECT value FROM pg_catalog.jsonb_array_elements(v_snapshots)
  LOOP
    INSERT INTO public.order_items (
      order_id,
      menu_item_id,
      item_name,
      unit_price,
      quantity,
      line_total
    )
    VALUES (
      v_order_id,
      (v_snapshot ->> 'menu_item_id')::uuid,
      v_snapshot ->> 'item_name',
      (v_snapshot ->> 'unit_price')::numeric,
      (v_snapshot ->> 'quantity')::integer,
      (v_snapshot ->> 'line_total')::numeric
    );
  END LOOP;

  RETURN pg_catalog.jsonb_build_object(
    'order_id', v_order_id,
    'status', 'pending',
    'subtotal', v_subtotal,
    'tax', v_tax,
    'delivery_fee', v_delivery_fee,
    'discount', v_discount,
    'total_amount', v_total
  );
END;
$function$;

REVOKE ALL PRIVILEGES ON FUNCTION public.place_order(text, text, text, text, text, jsonb)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_order(text, text, text, text, text, jsonb)
  TO authenticated;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES ON TABLE public.orders, public.order_items
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.orders, public.order_items TO authenticated;

DO $policies$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'orders'
      AND policyname = 'orders_customer_select_own'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY orders_customer_select_own
      ON public.orders AS PERMISSIVE FOR SELECT TO authenticated
      USING (user_id = (SELECT auth.uid()))
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'orders'
      AND policyname = 'orders_customer_select_own_guard'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY orders_customer_select_own_guard
      ON public.orders AS RESTRICTIVE FOR SELECT TO authenticated
      USING (user_id = (SELECT auth.uid()))
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_items'
      AND policyname = 'order_items_customer_select_own'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY order_items_customer_select_own
      ON public.order_items AS PERMISSIVE FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1
          FROM public.orders AS customer_order
          WHERE customer_order.id = order_items.order_id
            AND customer_order.user_id = (SELECT auth.uid())
        )
      )
    $policy$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_items'
      AND policyname = 'order_items_customer_select_own_guard'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY order_items_customer_select_own_guard
      ON public.order_items AS RESTRICTIVE FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1
          FROM public.orders AS customer_order
          WHERE customer_order.id = order_items.order_id
            AND customer_order.user_id = (SELECT auth.uid())
        )
      )
    $policy$;
  END IF;
END
$policies$;
