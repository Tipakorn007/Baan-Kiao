-- รันหลัง supabase-setup.sql เท่านั้น และสำรองฐานข้อมูลก่อน
begin; -- เริ่มธุรกรรมเพื่อให้ทุกการเปลี่ยนแปลงสำเร็จหรือย้อนกลับพร้อมกัน
create table restaurant.table_keys ( -- เก็บรหัส QR แยกจากข้อมูลออเดอร์
  table_number integer primary key check (table_number between 1 and 999), -- หมายเลขโต๊ะที่อนุญาต
  token uuid not null unique default gen_random_uuid() -- รหัสสุ่มเฉพาะโต๊ะ ไม่ซ้ำกัน
); -- จบการสร้างตาราง
alter table restaurant.table_keys enable row level security; -- เปิด RLS สำหรับตารางรหัสโต๊ะ
revoke all on restaurant.table_keys from public, anon, authenticated; -- ไม่อนุญาตให้ไคลเอนต์อ่านหรือเขียนรหัสโดยตรง
create index restaurant_orders_table_created_at_idx on restaurant.orders (table_number, created_at); -- ช่วยค้นหาออเดอร์ล่าสุดของแต่ละโต๊ะ
alter function public.restaurant_create_order(uuid, integer, jsonb) set schema restaurant; -- ย้ายตัวตรวจรายการเดิมไปเป็นฟังก์ชันภายใน
revoke all on function restaurant.restaurant_create_order(uuid, integer, jsonb) from public, anon, authenticated; -- ปิดทางเรียกฟังก์ชันเดิมโดยตรง
create function public.restaurant_create_order(p_id uuid, p_table integer, p_items jsonb, p_table_token uuid) -- สร้างทางส่งออเดอร์ที่ต้องมีรหัสโต๊ะ
returns jsonb language plpgsql security definer -- ให้ฟังก์ชันตรวจและทำงานด้วยสิทธิ์เจ้าของ
set search_path = pg_catalog -- ไม่ค้นหาวัตถุจาก schema ที่ผู้เรียกควบคุมได้
as $$ -- เริ่มเนื้อหาฟังก์ชัน
begin -- เริ่มตรวจคำขอ
  if p_id is null or p_table is null or p_table_token is null then -- ตรวจข้อมูลที่จำเป็น
    raise exception 'Invalid table QR code'; -- ปฏิเสธคำขอที่ไม่มีรหัสโต๊ะ
  end if; -- จบการตรวจข้อมูลที่จำเป็น
  perform 1 from restaurant.table_keys where table_number = p_table and token = p_table_token for share; -- ตรวจและล็อกรหัสโต๊ะระหว่างสร้างออเดอร์
  if not found then raise exception 'Invalid table QR code'; end if; -- ปฏิเสธ QR ที่รหัสไม่ตรง
  perform pg_advisory_xact_lock(92731, p_table); -- ล็อกโต๊ะเดียวกันขณะตรวจจำนวนและสร้างออเดอร์
  if exists (select 1 from restaurant.orders where id = p_id) then -- การส่งซ้ำด้วยรหัสออเดอร์เดิม
    return restaurant.restaurant_create_order(p_id, p_table, p_items); -- ให้ฟังก์ชันเดิมตรวจโต๊ะและคืนผลเดิมโดยไม่นับเพิ่ม
  end if; -- จบกรณีส่งซ้ำ
  if (select count(*) from restaurant.orders where table_number = p_table -- นับออเดอร์ใหม่ของโต๊ะนี้
      and created_at > clock_timestamp() - interval '10 minutes') >= 5 then -- จำกัดไม่เกิน 5 ออเดอร์ใน 10 นาที
    raise exception 'Table order limit reached'; -- แจ้งว่าเกินขีดจำกัดโดยไม่บันทึกออเดอร์
  end if; -- จบการตรวจขีดจำกัด
  return restaurant.restaurant_create_order(p_id, p_table, p_items); -- ตรวจรายการและราคาด้วยฟังก์ชันเดิมก่อนบันทึก
end; -- จบการทำงานของฟังก์ชัน
$$; -- จบนิยามฟังก์ชัน
revoke all on function public.restaurant_create_order(uuid, integer, jsonb, uuid) from public; -- ปิดสิทธิ์เริ่มต้นของทุกบทบาท
grant execute on function public.restaurant_create_order(uuid, integer, jsonb, uuid) to anon, authenticated; -- เปิดเฉพาะทางส่งออเดอร์ที่ตรวจ QR แล้ว
create or replace function public.restaurant_staff_orders() -- ปรับรายการที่ส่งให้หน้าร้านโดยคงชื่อและสิทธิ์เดิม
returns jsonb language plpgsql stable security definer -- อ่านข้อมูลด้วยสิทธิ์เจ้าของหลังตรวจสิทธิ์พนักงาน
set search_path = pg_catalog -- ไม่ค้นหาวัตถุจาก schema ที่ผู้เรียกควบคุมได้
as $$ -- เริ่มเนื้อหาฟังก์ชัน
begin -- เริ่มตรวจสิทธิ์และรวบรวมออเดอร์
  if not restaurant.is_staff() then raise exception 'Not authorized'; end if; -- ปฏิเสธผู้ที่ไม่ใช่พนักงาน
  return (select coalesce(jsonb_agg(jsonb_build_object( -- รวมผลเป็นรายการ JSON หรือรายการว่าง
    'id', id, 'table', table_number, 'items', items, 'total', total, -- ส่งข้อมูลออเดอร์ที่หน้าร้านต้องใช้
    'status', status, 'createdAt', created_at, 'paidAt', paid_at -- ส่งสถานะ เวลาเปิด และเวลาชำระ
  ) order by created_at desc), '[]'::jsonb) -- เรียงออเดอร์ใหม่ก่อน
  from (select * from restaurant.orders where -- รวมออเดอร์ที่ยังต้องจัดการทุกอัน
    (paid_at is null and status <> 'cancelled') or (paid_at is not null and status in ('accepted', 'cooking')) -- รวมออเดอร์ชำระแล้วที่ยังรอปรุงหรือเสิร์ฟ
    union all -- ต่อด้วยประวัติที่ไม่ซ้ำกับออเดอร์ที่ยังต้องจัดการ
    (select * from restaurant.orders where status = 'cancelled' or -- ประวัติที่ยกเลิก
      (paid_at is not null and status not in ('accepted', 'cooking')) -- หรือชำระแล้วและไม่ต้องเปลี่ยนสถานะต่อ
      order by created_at desc limit 200)) recent); -- จำกัดเฉพาะประวัติส่วนนี้ไว้ 200 ออเดอร์ล่าสุด
end; -- จบการทำงานของฟังก์ชัน
$$; -- จบนิยามฟังก์ชัน
notify pgrst, 'reload schema'; -- ขอให้ PostgREST โหลดรายชื่อฟังก์ชันใหม่หลังธุรกรรมสำเร็จ
commit; -- ยืนยันการเปลี่ยนแปลงทั้งหมด
