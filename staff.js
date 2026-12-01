const content = document.querySelector("#staff-content");
const message = document.querySelector("#staff-message");
const signOut = document.querySelector("#sign-out");
const api = window.restaurantAPI;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const money = amount => `฿${amount.toLocaleString("th-TH")}`;
const aliasKey = "baan-kiao-staff-alias";
const validAlias = value => /^[a-z0-9._-]{2,32}$/i.test(value);
let orders = [];
let busy = false;
let stale = false;
const recoveryParams = new URLSearchParams(window.location.hash.slice(1));
const recoveryRequested = recoveryParams.get("type") === "recovery";
let recoveryToken = recoveryRequested ? recoveryParams.get("access_token") : null;
if (recoveryRequested) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);

function showMessage(text) {
  message.textContent = text;
  message.hidden = !text;
}

function readAlias() {
  const raw = localStorage.getItem(aliasKey);
  if (!raw) return null;
  const saved = JSON.parse(raw);
  if (!saved || typeof saved.name !== "string" || !validAlias(saved.name) || typeof saved.email !== "string" || !saved.email.includes("@")) {
    throw new Error("Invalid saved staff alias");
  }
  return saved;
}

function loginView() {
  signOut.hidden = true;
  let saved = null;
  try { saved = readAlias(); }
  catch (error) {
    console.error("Could not read staff username", error);
    showMessage("อ่านชื่อผู้ใช้ที่บันทึกไม่ได้ กรุณาใช้อีเมลเข้าสู่ระบบหรือตรวจสอบการตั้งค่าเบราว์เซอร์");
  }
  content.innerHTML = `<section class="panel staff-login"><span class="staff-eyebrow">บ้านเกี๊ยว · ระบบร้าน</span><h1>เข้าสู่ระบบร้าน</h1><p>จัดการออเดอร์และตรวจสอบยอดของแต่ละโต๊ะได้ที่นี่</p><form id="staff-login"><label>อีเมลหรือชื่อผู้ใช้<input type="text" name="identity" autocomplete="username" required placeholder="${saved ? "ชื่อผู้ใช้หรืออีเมล" : "อีเมลพนักงาน"}" autocapitalize="none" spellcheck="false"></label><label>รหัสผ่าน<input type="password" name="password" autocomplete="current-password" required placeholder="รหัสผ่านเดิม"></label><details class="staff-alias-settings"><summary>ตั้งชื่อผู้ใช้สั้น ๆ บนเครื่องนี้</summary><p>ครั้งแรกให้ใส่อีเมลและรหัสผ่านเดิมด้านบน แล้วตั้งชื่อด้านล่าง ระบบจะบันทึกชื่อและอีเมลในเบราว์เซอร์นี้เท่านั้น ไม่บันทึกรหัสผ่าน</p><label>ชื่อผู้ใช้ใหม่ (ไม่บังคับ)<input type="text" name="alias" maxlength="32" autocomplete="off" placeholder="เช่น staff" autocapitalize="none" spellcheck="false"></label><small>ใช้ตัวอักษรอังกฤษ ตัวเลข จุด ขีด หรือขีดล่าง 2–32 ตัว${saved ? " · ชื่อใหม่จะแทนชื่อเดิม" : ""}</small></details><button class="primary-button">เข้าสู่ระบบ</button></form>${saved ? `<p class="staff-alias-saved">ชื่อที่บันทึกไว้: <strong>${escapeHTML(saved.name)}</strong></p><button class="staff-forget-alias" type="button" data-forget-alias>ลบชื่อผู้ใช้ออกจากเครื่องนี้</button>` : ""}<p class="staff-login-note">ใช้เฉพาะเครื่องที่ไว้ใจได้ · ยังต้องใช้รหัสผ่านเดิม</p></section>`;
}

function passwordRecoveryView() {
  signOut.hidden = true;
  content.innerHTML = `<section class="panel staff-login"><span class="staff-eyebrow">บ้านเกี๊ยว · ระบบร้าน</span><h1>ตั้งรหัสผ่านใหม่</h1><p>ตั้งรหัสผ่านใหม่สำหรับบัญชีพนักงาน</p><form id="staff-password-recovery"><label>รหัสผ่านใหม่<input type="password" name="password" autocomplete="new-password" minlength="8" required></label><label>ยืนยันรหัสผ่านใหม่<input type="password" name="confirmation" autocomplete="new-password" minlength="8" required></label><button class="primary-button">บันทึกรหัสผ่านใหม่</button></form></section>`;
}

function orderCard(order) {
  const displayStatus = window.restaurantOrderStatus(order);
  const action = displayStatus.complete ? "" : order.status === "pending"
    ? `<button data-status="accepted" data-id="${escapeHTML(order.id)}">รับออเดอร์</button>`
    : order.status === "accepted"
      ? `<button data-status="cooking" data-id="${escapeHTML(order.id)}">เริ่มปรุง</button>`
      : order.status === "cooking" ? `<button data-status="serving" data-id="${escapeHTML(order.id)}">กำลังนำไปเสิร์ฟ</button>` : "";
  const cancel = !displayStatus.complete && order.status !== "cancelled" ? `<button class="staff-cancel" data-status="cancelled" data-id="${escapeHTML(order.id)}">ยกเลิกออเดอร์</button>` : "";
  return `<article class="staff-order"><div class="staff-order-heading"><span class="staff-status staff-status-${escapeHTML(displayStatus.key)}">${escapeHTML(displayStatus.label)}</span><span>${new Date(order.createdAt).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" })}</span></div><div class="staff-order-id">ออเดอร์ #${escapeHTML(order.id.slice(0, 8))}</div><div class="order-items">${order.items.map(item => `<div><span><strong>${escapeHTML(item.name)} × ${item.quantity}</strong><br><small>${escapeHTML(item.options.join(" · "))}</small></span><strong>${money(item.unitPrice * item.quantity)}</strong></div>`).join("")}</div><div class="staff-order-sum"><span>รวมออเดอร์</span><strong>${money(order.total)}</strong></div>${action || cancel ? `<div class="staff-actions">${action}${cancel}</div>` : ""}</article>`;
}

function renderDashboard() {
  const openPanels = new Map([...content.querySelectorAll("details[data-panel]")].map(panel => [panel.dataset.panel, panel.open]));
  const focused = document.activeElement;
  const focusKey = focused?.closest("#staff-content") && focused.dataset ? { status: focused.dataset.status, id: focused.dataset.id, settle: focused.dataset.settle, refresh: focused.hasAttribute("data-refresh"), panel: focused.parentElement?.dataset.panel, container: focused.closest("details[data-panel]")?.dataset.panel } : null;
  signOut.hidden = false;
  const active = orders.filter(order => !order.paidAt && order.status !== "cancelled");
  const tables = [...new Set(active.map(order => order.table))].sort((a, b) => {
    const pending = table => active.some(order => order.table === table && order.status === "pending");
    return Number(pending(b)) - Number(pending(a)) || a - b;
  });
  const history = orders.filter(order => order.paidAt || order.status === "cancelled");
  const pendingCount = active.filter(order => order.status === "pending").length;
  const totalAccepted = active.filter(order => order.status !== "pending").reduce((sum, order) => sum + order.total, 0);
  content.innerHTML = `<div class="staff-title"><div><span class="staff-eyebrow">ภาพรวมร้าน</span><h1>จัดการออเดอร์</h1><p>ตรวจสอบรายการ รับออเดอร์ และสรุปยอดแต่ละโต๊ะ</p></div><div class="staff-refresh"><span class="${stale ? "staff-sync-error" : "staff-sync"}">${stale ? "ข้อมูลอาจไม่เป็นปัจจุบัน" : "อัปเดตอัตโนมัติทุก 5 วินาที"}</span><button class="outline-button" data-refresh>รีเฟรชข้อมูล</button></div></div>
  <section class="staff-overview" aria-label="สรุปออเดอร์"><div><span>รอรับออเดอร์</span><strong>${pendingCount}</strong><small>ออเดอร์</small></div><div><span>โต๊ะที่มีออเดอร์</span><strong>${tables.length}</strong><small>โต๊ะ</small></div><div><span>ยอดที่รับแล้ว</span><strong>${money(totalAccepted)}</strong><small>ยังไม่รวมออเดอร์ที่รอรับ</small></div></section>
  <section class="staff-current"><div class="staff-section-heading"><div><h2>ออเดอร์แต่ละโต๊ะ</h2><p>โต๊ะที่มีออเดอร์รอรับจะแสดงก่อน</p></div><span>${tables.length} โต๊ะ</span></div>${tables.length ? `<div class="staff-tables">${tables.map(table => {
    const tableOrders = active.filter(order => order.table === table);
    const pending = tableOrders.some(order => order.status === "pending");
    const pendingAtTable = tableOrders.filter(order => order.status === "pending").length;
    const total = tableOrders.filter(order => order.status !== "pending").reduce((sum, order) => sum + order.total, 0);
    const sorted = [...tableOrders].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
    return `<details class="panel staff-table" data-panel="table-${table}" ${openPanels.get(`table-${table}`) !== false ? "open" : ""}><summary class="staff-table-heading"><span class="staff-table-number"><span>โต๊ะ</span><strong>${table}</strong></span><span class="staff-table-meta"><strong>${tableOrders.length} ออเดอร์</strong><small>${pending ? `รอรับ ${pendingAtTable} ออเดอร์` : "ไม่มีออเดอร์รอรับ"}</small></span><span class="staff-chevron" aria-hidden="true">⌄</span></summary><div class="staff-table-body">${sorted.map(orderCard).join("")}<div class="staff-total"><span><strong>ยอดที่รับแล้ว</strong><small>ไม่รวมออเดอร์ที่รอรับ</small></span><strong>${money(total)}</strong></div>${pending ? '<p class="staff-warning">กรุณารับหรือยกเลิกออเดอร์ที่รอรับทั้งหมดก่อนบันทึกการชำระเงิน</p>' : '<p class="staff-payment-note">ตรวจสอบยอดและรับเงินจริงก่อนกดบันทึก</p>'}<button class="primary-button" data-settle="${table}" data-total="${total}" ${pending || !total || stale ? "disabled" : ""}>บันทึกว่าชำระแล้ว · ${money(total)}</button></div></details>`;
  }).join("")}</div>` : '<div class="empty staff-empty"><strong>ยังไม่มีออเดอร์ที่ค้างอยู่</strong><p>เมื่อมีลูกค้าสั่งอาหาร รายการจะแสดงที่นี่</p></div>'}</section>
  <details class="staff-history panel" data-panel="history" ${openPanels.has("history") && openPanels.get("history") ? "open" : ""}><summary><span><strong>ประวัติออเดอร์</strong><small>รายการที่ชำระแล้วหรือยกเลิกล่าสุดไม่เกิน 200 ออเดอร์</small></span><span class="staff-history-count">${history.length} รายการ <span class="staff-chevron" aria-hidden="true">⌄</span></span></summary><div class="staff-history-list">${history.length ? history.map(order => `<section class="staff-history-card"><h3>โต๊ะ ${order.table} · ${order.paidAt ? `ชำระแล้ว ${new Date(order.paidAt).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" })}` : "ยกเลิกแล้ว"}</h3>${orderCard(order)}</section>`).join("") : '<div class="empty">ยังไม่มีประวัติ</div>'}</div></details>`;
  if (stale) content.querySelectorAll("[data-status]").forEach(button => { button.disabled = true; });
  if (focusKey) {
    const target = focusKey.panel ? content.querySelector(`details[data-panel="${focusKey.panel}"] > summary`)
      : [...content.querySelectorAll("button")].find(button => focusKey.refresh ? button.hasAttribute("data-refresh")
        : focusKey.settle ? button.dataset.settle === focusKey.settle
          : focusKey.id && button.dataset.id === focusKey.id && button.dataset.status === focusKey.status);
    const fallback = focusKey.container && content.querySelector(`details[data-panel="${focusKey.container}"] > summary`);
    (target || fallback || content.querySelector("[data-refresh]"))?.focus({ preventScroll: true });
  }
}

async function refresh() {
  if (busy || !api.hasSession()) return;
  busy = true;
  try {
    const updated = await api.staff("restaurant_staff_orders");
    const changed = JSON.stringify(updated) !== JSON.stringify(orders) || stale || signOut.hidden;
    orders = updated;
    stale = false;
    showMessage("");
    if (changed) renderDashboard();
  } catch (error) {
    console.error("Could not load staff orders", error);
    stale = true;
    if (error.status === 401 || error.status === 403 || error.message === "Not authorized") {
      api.clearSession();
      loginView();
      showMessage("เซสชันหมดอายุหรือไม่มีสิทธิ์ กรุณาเข้าสู่ระบบอีกครั้ง");
    } else {
      showMessage("โหลดข้อมูลร้านไม่สำเร็จ ตรวจสอบรายการเดิมก่อนลองใหม่ แล้วกดรีเฟรช หากยังไม่แน่ใจให้แจ้งผู้ดูแลร้าน");
      renderDashboard();
    }
  } finally { busy = false; }
}

document.addEventListener("submit", async event => {
  if (event.target.id === "staff-password-recovery") {
    event.preventDefault();
    if (busy) return;
    const form = event.target;
    const submit = form.querySelector("button");
    if (form.elements.password.value !== form.elements.confirmation.value) {
      showMessage("รหัสผ่านทั้งสองช่องไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง");
      form.elements.confirmation.focus();
      return;
    }
    busy = true;
    submit.disabled = true;
    showMessage("");
    try {
      await api.updatePassword(recoveryToken, form.elements.password.value);
      recoveryToken = null;
      loginView();
      showMessage("ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่");
    } catch (error) {
      console.error("Password recovery failed", error);
      showMessage("ตั้งรหัสผ่านไม่สำเร็จ ลิงก์อาจหมดอายุหรือมีปัญหาการเชื่อมต่อ กรุณาขออีเมลกู้คืนใหม่");
      submit.disabled = false;
    } finally { busy = false; }
    return;
  }
  if (event.target.id !== "staff-login") return;
  event.preventDefault();
  if (busy) return;
  const form = event.target;
  const submit = form.querySelector("button");
  const identity = form.elements.identity.value.trim();
  const alias = form.elements.alias.value.trim();
  if (alias && !validAlias(alias)) {
    showMessage("ชื่อผู้ใช้ต้องมี 2–32 ตัว ใช้อักษรอังกฤษ ตัวเลข จุด ขีด หรือขีดล่างเท่านั้น");
    form.elements.alias.focus();
    return;
  }
  let email = identity;
  if (!identity.includes("@")) {
    try {
      const saved = readAlias();
      if (!saved || saved.name.toLowerCase() !== identity.toLowerCase()) {
        showMessage("ไม่พบชื่อผู้ใช้บนเครื่องนี้ กรุณาใช้อีเมลเดิมเข้าสู่ระบบและตั้งชื่อก่อน");
        return;
      }
      email = saved.email;
    } catch (error) {
      console.error("Could not read staff username", error);
      showMessage("อ่านชื่อผู้ใช้ที่บันทึกไม่ได้ กรุณาใช้อีเมลเข้าสู่ระบบ");
      return;
    }
  }
  busy = true;
  submit.disabled = true;
  showMessage("");
  try {
    await api.signIn(email, form.elements.password.value);
    orders = await api.staff("restaurant_staff_orders");
    form.elements.password.value = "";
    stale = false;
    renderDashboard();
    if (alias) {
      try { localStorage.setItem(aliasKey, JSON.stringify({ name: alias, email })); }
      catch (error) {
        console.error("Could not save staff username", error);
        showMessage("เข้าสู่ระบบแล้ว แต่บันทึกชื่อผู้ใช้ไม่ได้ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
      }
    }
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
  if (button.hasAttribute("data-forget-alias")) {
    try {
      localStorage.removeItem(aliasKey);
      showMessage("");
      loginView();
      showMessage("ลบชื่อผู้ใช้ออกจากเครื่องนี้แล้ว บัญชีและรหัสผ่านยังใช้ได้ตามเดิม");
      content.querySelector('[name="identity"]').focus();
    } catch (error) {
      console.error("Could not remove staff username", error);
      showMessage("ลบชื่อผู้ใช้ไม่สำเร็จ กรุณาตรวจสอบการตั้งค่าเบราว์เซอร์");
    }
    return;
  }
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
    showMessage("บันทึกไม่สำเร็จหรือข้อมูลเปลี่ยนแล้ว กรุณาตรวจสอบรายการเดิมก่อนทำซ้ำ แล้วรีเฟรช หากยังไม่แน่ใจให้แจ้งผู้ดูแลร้าน");
    renderDashboard();
  } finally { busy = false; }
});

if (!api.configured) {
  loginView();
  showMessage("ยังไม่ได้ตั้งค่า Supabase หรือ API key ไม่ถูกต้อง จึงยังใช้งานระบบร้านไม่ได้");
} else if (recoveryRequested) {
  if (recoveryToken) passwordRecoveryView();
  else {
    loginView();
    showMessage("ลิงก์กู้คืนรหัสผ่านหมดอายุหรือไม่ถูกต้อง กรุณาขออีเมลกู้คืนใหม่");
  }
} else {
  loginView();
  if (api.hasSession()) refresh();
}
setInterval(() => { if (!document.hidden && api.hasSession()) refresh(); }, 5000);
