-- Run once in the SQL Editor of the restaurant's Supabase project.
-- No client may read or write these tables directly.
begin;
create schema if not exists restaurant;
revoke all on schema restaurant from public, anon, authenticated;

create table restaurant.staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table restaurant.orders (
  id uuid primary key,
  table_number integer not null check (table_number between 1 and 999),
  items jsonb not null,
  total integer not null check (total > 0),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'cooking', 'serving', 'cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table restaurant.staff enable row level security;
alter table restaurant.orders enable row level security;
revoke all on all tables in schema restaurant from public, anon, authenticated;

create function restaurant.is_staff()
returns boolean language sql stable security definer
set search_path = pg_catalog
as $$ select exists (select 1 from restaurant.staff where user_id = auth.uid()) $$;
revoke all on function restaurant.is_staff() from public, anon, authenticated;

create function public.restaurant_create_order(p_id uuid, p_table integer, p_items jsonb)
returns jsonb language plpgsql security definer
set search_path = pg_catalog
as $$
declare
  item jsonb;
  opts jsonb;
  opt text;
  item_id text;
  item_name text;
  item_type text;
  qty integer;
  normal_price integer;
  special_price integer;
  unit_price integer;
  total_price integer := 0;
  validated_items jsonb := '[]'::jsonb;
  saved restaurant.orders%rowtype;
begin
  if p_id is null or p_table is null or p_table not between 1 and 999
     or jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Invalid order';
  end if;
  perform pg_advisory_xact_lock(92731, p_table);
  select * into saved from restaurant.orders where id = p_id;
  if found then
    if saved.table_number <> p_table then raise exception 'Invalid order'; end if;
    return jsonb_build_object('id', saved.id, 'total', saved.total);
  end if;

  for item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(item) is distinct from 'object' or jsonb_typeof(item->'options') is distinct from 'array'
       or jsonb_typeof(item->'quantity') is distinct from 'number'
       or (item->>'quantity') !~ '^[1-9][0-9]{0,1}$' then
      raise exception 'Invalid item';
    end if;
    item_id := item->>'id';
    opts := item->'options';
    qty := (item->>'quantity')::integer;
    select v.name, v.kind, v.normal, v.special
      into item_name, item_type, normal_price, special_price
      from (values
        ('pork','ก๋วยเตี๋ยวหมูชิ้น','noodle',50,60),
        ('wonton','ก๋วยเตี๋ยวเกี๊ยวหมู','noodle',50,60),
        ('crispy-chicken','ก๋วยเตี๋ยวไก่กรอบ','noodle',55,65),
        ('red-pork','ก๋วยเตี๋ยวหมูแดง (สันคอ)','noodle',55,65),
        ('crispy-pork','ก๋วยเตี๋ยวหมูกรอบ','noodle',55,65),
        ('seafood','ก๋วยเตี๋ยวทะเล','noodle',55,65),
        ('beef','ก๋วยเตี๋ยวเนื้อสด','noodle',55,65),
        ('stewed-chicken','ก๋วยเตี๋ยวไก่ตุ๋น','noodle',55,65),
        ('combo','ก๋วยเตี๋ยวรวม','noodle',70,80),
        ('shrimp','ก๋วยเตี๋ยวกุ้ง','noodle',70,80),
        ('rice-basil','ข้าวกะเพรา','rice',50,60),
        ('rice-garlic','ข้าวกระเทียม','rice',50,60),
        ('rice-black-pepper','ข้าวผัดพริกไทยดำ','rice',50,60),
        ('rice-chili-paste','ข้าวผัดพริกเผา','rice',50,60),
        ('rice-spicy-salad','ข้าวยำแซ่บ','rice',50,60),
        ('tamarind-fish','ข้าวปลาทอดซอสมะขาม','fish',60,70),
        ('thai-tea','ชาไทย','plain',25,null),
        ('green-tea','ชาเขียว','plain',25,null),
        ('cocoa','โกโก้','plain',25,null),
        ('honey-lemon','น้ำผึ้งมะนาว','plain',25,null),
        ('grass-jelly-milk','เฉาก๊วยนมสด','plain',20,null),
        ('pepsi','เป๊ปซี่','plain',15,null),
        ('crispy-noodle-shrimp','หมี่กรอบต้มยำกุ้ง','recommended',70,80),
        ('crispy-wonton-salad','ยำเกี๊ยวกรอบ','plain',45,null),
        ('pork-beef','ลวกจิ้มหมู+เนื้อ','plain',85,null),
        ('vegetables','ผักลวก','plain',15,null),
        ('rice','ข้าวเปล่า','plain',10,null),
        ('lava-egg','ไข่ลาวา','plain',10,null),
        ('fried-wonton','เกี๊ยวทอด','plain',10,null)
      ) as v(id, name, kind, normal, special) where v.id = item_id;
    if not found then raise exception 'Unknown menu item'; end if;
    if exists (select 1 from jsonb_array_elements(opts) x where jsonb_typeof(x) <> 'string') then
      raise exception 'Invalid options';
    end if;
    unit_price := normal_price;
    if item_type <> 'plain' then
      if coalesce(opts->>0, '') not in ('ธรรมดา', 'พิเศษ') then raise exception 'Invalid size'; end if;
      if opts->>0 = 'พิเศษ' then unit_price := special_price; end if;
    end if;
    if item_type = 'noodle' then
      if jsonb_array_length(opts) <> 4
        or coalesce(opts->>1, '') not in ('เส้นเล็ก','เส้นใหญ่','หมี่ขาว','วุ้นเส้น','บะหมี่','หมี่หยก','หมี่กรอบ','มาม่า','เกาเหลา')
        or coalesce(opts->>2, '') not in ('ต้มยำ','ต้มยำน้ำข้น','แห้งยำ','น้ำใส','แห้ง','น้ำตก','น้ำตกต้มยำ','เย็นตาโฟ','เย็นตาโฟต้มยำ')
        or opts->>3 is distinct from 'ไข่ลาวาฟรี 1 ฟอง' then raise exception 'Invalid noodle options'; end if;
      if opts->>1 = 'มาม่า' then unit_price := unit_price + 6; end if;
    elsif item_type = 'recommended' then
      if jsonb_array_length(opts) <> 2 or opts->>1 is distinct from 'ไข่ลาวาฟรี 1 ฟอง'
        then raise exception 'Invalid options'; end if;
    elsif item_type in ('rice', 'fish') then
      if item_type = 'rice' then
        if jsonb_array_length(opts) < 3 or coalesce(opts->>2, '') not in ('เผ็ดน้อย','เผ็ดกลาง','เผ็ดมาก')
          then raise exception 'Invalid rice options'; end if;
        case opts->>1
          when 'หมู' then normal_price := 50;
          when 'หมูกรอบ' then normal_price := 55;
          when 'ไก่กรอบ' then normal_price := 55;
          when 'เนื้อ' then normal_price := 55;
          when 'ทะเล' then normal_price := 55;
          when 'หมึก' then normal_price := 55;
          when 'กุ้ง' then normal_price := 70;
          else raise exception 'Invalid protein';
        end case;
        unit_price := normal_price + case when opts->>0 = 'พิเศษ' then 10 else 0 end;
      end if;
      for opt in select value from jsonb_array_elements_text(opts) with ordinality
        where ordinality > case when item_type = 'rice' then 3 else 1 end
      loop
        if opt not in ('ไข่ดาว','ไข่ลาวา','ไข่เจียว') then raise exception 'Invalid extra'; end if;
        unit_price := unit_price + 10;
      end loop;
      if (select count(*) <> count(distinct value) from jsonb_array_elements_text(opts) with ordinality
          where ordinality > case when item_type = 'rice' then 3 else 1 end)
        then raise exception 'Duplicate extra'; end if;
    elsif jsonb_array_length(opts) <> 0 then
      raise exception 'Invalid options';
    end if;
    if (item->>'unitPrice') is distinct from unit_price::text then
      raise exception 'Menu price changed; please check your cart';
    end if;
    total_price := total_price + unit_price * qty;
    validated_items := validated_items || jsonb_build_array(jsonb_build_object(
      'id', item_id, 'name', item_name, 'options', opts, 'quantity', qty, 'unitPrice', unit_price
    ));
  end loop;
  insert into restaurant.orders (id, table_number, items, total)
    values (p_id, p_table, validated_items, total_price);
  return jsonb_build_object('id', p_id, 'total', total_price);
end $$;

create function public.restaurant_my_orders(p_ids uuid[])
returns jsonb language sql stable security definer
set search_path = pg_catalog
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'table', table_number, 'items', items, 'total', total,
    'status', status, 'createdAt', created_at, 'paidAt', paid_at
  ) order by created_at desc), '[]'::jsonb)
  from restaurant.orders where id = any(p_ids) and cardinality(p_ids) <= 100
$$;

create function public.restaurant_staff_orders()
returns jsonb language plpgsql stable security definer
set search_path = pg_catalog
as $$
begin
  if not restaurant.is_staff() then raise exception 'Not authorized'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'table', table_number, 'items', items, 'total', total,
    'status', status, 'createdAt', created_at, 'paidAt', paid_at
  ) order by created_at desc), '[]'::jsonb)
  from (select * from restaurant.orders where paid_at is null and status <> 'cancelled'
    union all
    (select * from restaurant.orders where paid_at is not null or status = 'cancelled'
      order by created_at desc limit 200)) recent);
end $$;

create function public.restaurant_set_status(p_id uuid, p_status text)
returns void language plpgsql security definer
set search_path = pg_catalog
as $$
declare current_order restaurant.orders%rowtype;
begin
  if not restaurant.is_staff() then raise exception 'Not authorized'; end if;
  select * into current_order from restaurant.orders where id = p_id;
  if not found then raise exception 'Order not found'; end if;
  perform pg_advisory_xact_lock(92731, current_order.table_number);
  update restaurant.orders set status = p_status where id = p_id
    and ((status <> 'cancelled' and paid_at is null and p_status = 'cancelled')
      or (status = 'pending' and paid_at is null and p_status = 'accepted')
      or (status = 'accepted' and p_status = 'cooking')
      or (status = 'cooking' and p_status = 'serving'));
  if not found then raise exception 'Order status changed; refresh and try again'; end if;
end $$;

create function public.restaurant_settle_table(p_table integer, p_expected_total integer)
returns void language plpgsql security definer
set search_path = pg_catalog
as $$
declare current_total integer;
begin
  if not restaurant.is_staff() then raise exception 'Not authorized'; end if;
  if p_table is null or p_table not between 1 and 999 or p_expected_total is null then raise exception 'Invalid table'; end if;
  perform pg_advisory_xact_lock(92731, p_table);
  if exists (select 1 from restaurant.orders where table_number = p_table and paid_at is null and status = 'pending')
    then raise exception 'There are orders awaiting acceptance'; end if;
  select coalesce(sum(total),0) into current_total from restaurant.orders
    where table_number = p_table and paid_at is null and status in ('accepted','cooking','serving');
  if current_total = 0 or current_total <> p_expected_total
    then raise exception 'Table total changed; refresh and try again'; end if;
  update restaurant.orders set paid_at = now()
    where table_number = p_table and paid_at is null and status in ('accepted','cooking','serving');
end $$;

revoke all on function public.restaurant_create_order(uuid, integer, jsonb) from public;
revoke all on function public.restaurant_my_orders(uuid[]) from public;
revoke all on function public.restaurant_staff_orders() from public;
revoke all on function public.restaurant_set_status(uuid, text) from public;
revoke all on function public.restaurant_settle_table(integer, integer) from public;
grant execute on function public.restaurant_create_order(uuid, integer, jsonb) to anon, authenticated;
grant execute on function public.restaurant_my_orders(uuid[]) to anon, authenticated;
grant execute on function public.restaurant_staff_orders() to authenticated;
grant execute on function public.restaurant_set_status(uuid, text) to authenticated;
grant execute on function public.restaurant_settle_table(integer, integer) to authenticated;
commit;
