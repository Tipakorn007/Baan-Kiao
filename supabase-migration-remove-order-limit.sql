-- รันครั้งเดียวหลัง supabase-migration-20261201.sql หากฐานข้อมูลยังมีโควตา 5 ออเดอร์ใน 10 นาที
begin;

create or replace function public.restaurant_create_order(p_id uuid, p_table integer, p_items jsonb, p_table_token uuid)
returns jsonb language plpgsql security definer
set search_path = pg_catalog
as $$
begin
  if p_id is null or p_table is null or p_table_token is null then
    raise exception 'Invalid table QR code';
  end if;
  perform 1 from restaurant.table_keys where table_number = p_table and token = p_table_token for share;
  if not found then raise exception 'Invalid table QR code'; end if;
  perform pg_advisory_xact_lock(92731, p_table);
  return restaurant.restaurant_create_order(p_id, p_table, p_items);
end;
$$;

notify pgrst, 'reload schema';
commit;
