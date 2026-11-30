const content = document.querySelector("#staff-content");
const message = document.querySelector("#staff-message");
const signOut = document.querySelector("#sign-out");
const api = window.restaurantAPI;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const money = amount => `฿${amount.toLocaleString("th-TH")}`;
const statuses = { pending: "รอรับออเดอร์", accepted: "รับออเดอร์แล้ว", cooking: "กำลังปรุง", serving: "กำลังนำมาเสิร์ฟ", cancelled: "ยกเลิกแล้ว" };
let orders = [];
let busy = false;
let stale = false;

function showMessage(text) {
  message.textContent = text;
  message.hidden = !text;
}

function loginView() {
  signOut.hidden = true;
  content.innerHTML = `<section class="panel staff-login"><h1>เข้าสู่ระบบร้าน</h1><p>สำหรับพนักงานที่ได้รับสิทธิ์เท่านั้น</p><form id="staff-login"><label>อีเมล<input type="email" name="email" autocomplete="username" required></label><label>รหัสผ่าน<input type="password" name="password" autocomplete="current-password" required></label><button class="primary-button">เข้าสู่ระบบ</button></form></section>`;
}

function orderCard(order) {
  const action = order.status === "pending"
    ? `<button data-status="accepted" data-id="${escapeHTML(order.id)}">รับออเดอร์</button>`
    : order.status === "accepted"
      ? `<button data-status="cooking" data-id="${escapeHTML(order.id)}">เริ่มปรุง</button>`
      : order.status === "cooking" ? `<button data-status="serving" data-id="${escapeHTML(order.id)}">กำลังนำไปเสิร์ฟ</button>` : "";
  const cancel = !order.paidAt && order.status !== "cancelled" ? `<button data-status="cancelled" data-id="${escapeHTML(order.id)}">ยกเลิกออเดอร์</button>` : "";
  return `<article class="staff-order"><div class="staff-order-heading"><strong>${escapeHTML(statuses[order.status] || "ไม่ทราบสถานะ")}</strong><span>${new Date(order.createdAt).toLocaleString("th-TH")}</span></div><div class="order-items">${order.items.map(item => `<div><span>${escapeHTML(item.name)} × ${item.quantity}<br><small>${escapeHTML(item.options.join(" · "))}</small></span><strong>${money(item.unitPrice * item.quantity)}</strong></div>`).join("")}</div><div class="staff-order-heading"><strong>${money(order.total)}</strong><span>ออเดอร์ #${escapeHTML(order.id.slice(0, 8))}</span></div><div class="staff-actions">${action}${cancel}</div></article>`;
}

function renderDashboard() {
  signOut.hidden = false;
  const active = orders.filter(order => !order.paidAt && order.status !== "cancelled");
  const tables = [...new Set(active.map(order => order.table))].sort((a, b) => a - b);
  const history = orders.filter(order => order.paidAt || order.status === "cancelled");
  content.innerHTML = `<div class="staff-title"><div><h1>ออเดอร์ของร้าน</h1><p>อัปเดตอัตโนมัติทุก 10 วินาที</p></div><button class="outline-button" data-refresh>รีเฟรช</button></div><section><h2>โต๊ะที่มีออเดอร์</h2>${tables.length ? `<div class="staff-tables">${tables.map(table => {
    const tableOrders = active.filter(order => order.table === table);
    const pending = tableOrders.some(order => order.status === "pending");
    const total = tableOrders.filter(order => order.status !== "pending").reduce((sum, order) => sum + order.total, 0);
    return `<section class="panel staff-table"><div class="staff-table-heading"><h3>โต๊ะ ${table}</h3><span>${tableOrders.length} ออเดอร์</span></div>${tableOrders.map(orderCard).join("")}<div class="staff-total"><strong>ยอดที่รับแล้ว</strong><strong>${money(total)}</strong></div>${pending ? '<p class="staff-warning">รับหรือปฏิเสธออเดอร์ที่รอก่อนบันทึกการชำระเงิน</p>' : ""}<button class="primary-button" data-settle="${table}" data-total="${total}" ${pending || !total || stale ? "disabled" : ""}>บันทึกว่าชำระแล้ว · ${money(total)}</button></section>`;
  }).join("")}</div>` : '<div class="empty">ยังไม่มีออเดอร์ที่ค้างอยู่</div>'}</section><section class="staff-history"><h2>ประวัติชำระเงินและออเดอร์ที่ยกเลิก</h2><p>แสดงรายการล่าสุดไม่เกิน 200 ออเดอร์</p>${history.length ? history.map(order => `<section class="panel staff-history-card"><h3>โต๊ะ ${order.table} · ${order.paidAt ? `ชำระแล้ว ${new Date(order.paidAt).toLocaleString("th-TH")}` : "ยกเลิกแล้ว"}</h3>${orderCard(order)}</section>`).join("") : '<div class="empty">ยังไม่มีประวัติ</div>'}</section>`;
  if (stale) content.querySelectorAll("[data-status]").forEach(button => { button.disabled = true; });
}

async function refresh() {
  if (busy || !api.hasSession()) return;
  busy = true;
  try {
    orders = await api.staff("restaurant_staff_orders");
    stale = false;
    showMessage("");
    renderDashboard();
  } catch (error) {
    console.error("Could not load staff orders", error);
    stale = true;
    if (error.status === 401 || error.status === 403 || error.message === "Not authorized") {
      api.clearSession();
      loginView();
      showMessage("เซสชันหมดอายุหรือไม่มีสิทธิ์ กรุณาเข้าสู่ระบบอีกครั้ง");
    } else {
      showMessage("โหลดข้อมูลร้านไม่สำเร็จ ตรวจสอบการเชื่อมต่อ แล้วกดรีเฟรช");
      renderDashboard();
    }
  } finally { busy = false; }
}

document.addEventListener("submit", async event => {
  if (event.target.id !== "staff-login") return;
  event.preventDefault();
  if (busy) return;
  const form = event.target;
  const submit = form.querySelector("button");
  busy = true;
  submit.disabled = true;
  showMessage("");
  try {
    await api.signIn(form.elements.email.value, form.elements.password.value);
    orders = await api.staff("restaurant_staff_orders");
    form.elements.password.value = "";
    stale = false;
    renderDashboard();
  } catch (error) {
    console.error("Staff sign-in failed", error);
    api.clearSession();
    showMessage("เข้าสู่ระบบไม่ได้ ตรวจสอบอีเมล รหัสผ่าน สิทธิ์พนักงาน และการตั้งค่าระบบ");
    submit.disabled = false;
  } finally { busy = false; }
});

document.addEventListener("click", async event => {
  const button = event.target.closest("button");
  if (!button || busy) return;
  if (button.hasAttribute("data-refresh")) { await refresh(); return; }
  if (button === signOut) {
    busy = true;
    try { await api.signOut(); orders = []; showMessage(""); loginView(); }
    catch (error) { console.error("Sign-out failed", error); showMessage("ออกจากระบบไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่อ"); }
    finally { busy = false; }
    return;
  }
  if (!button.dataset.status && !button.dataset.settle) return;
  if (button.dataset.settle && !confirm(`ยืนยันว่าโต๊ะ ${button.dataset.settle} ชำระเงินจริงครบ ${money(Number(button.dataset.total))} แล้ว?`)) return;
  if (button.dataset.status === "cancelled" && !confirm("ยืนยันยกเลิกออเดอร์นี้? ยอดของออเดอร์จะไม่รวมในบิล")) return;
  busy = true;
  button.disabled = true;
  try {
    if (button.dataset.settle) await api.staff("restaurant_settle_table", { p_table: Number(button.dataset.settle), p_expected_total: Number(button.dataset.total) });
    else await api.staff("restaurant_set_status", { p_id: button.dataset.id, p_status: button.dataset.status });
    orders = await api.staff("restaurant_staff_orders");
    stale = false;
    showMessage("");
    renderDashboard();
  } catch (error) {
    console.error("Staff action failed", error);
    stale = true;
    showMessage("บันทึกไม่สำเร็จหรือข้อมูลเปลี่ยนแล้ว กรุณารีเฟรชและตรวจสอบสถานะก่อนทำรายการอีกครั้ง");
    renderDashboard();
  } finally { busy = false; }
});

loginView();
if (!api.configured) showMessage("ยังไม่ได้ตั้งค่า Supabase หรือ API key ไม่ถูกต้อง จึงยังใช้งานระบบร้านไม่ได้");
else if (api.hasSession()) refresh();
setInterval(() => { if (!document.hidden && api.hasSession()) refresh(); }, 10000);
