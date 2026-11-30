const menu = [
  { id: "basil", name: "ข้าวกะเพราหมูสับ", description: "หมูสับผัดกะเพราหอม ๆ รสจัดจ้าน เสิร์ฟพร้อมข้าวสวย", price: 89, category: "จานเดียว", badge: "ขายดี", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80" },
  { id: "padthai", name: "ผัดไทยกุ้งสด", description: "เส้นเหนียวนุ่มผัดซอสสูตรพิเศษ พร้อมกุ้งตัวโต", price: 129, category: "จานเดียว", badge: "แนะนำ", image: "https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&w=800&q=80" },
  { id: "curry", name: "แกงเขียวหวานไก่", description: "แกงกะทิเข้มข้น หอมเครื่องแกง เสิร์ฟพร้อมข้าว", price: 119, category: "กับข้าว", badge: "สูตรของร้าน", image: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=800&q=80" },
  { id: "tom-yum", name: "ต้มยำกุ้งน้ำข้น", description: "ต้มยำรสกลมกล่อม หอมสมุนไพรไทยและกุ้งสด", price: 169, category: "กับข้าว", badge: "แนะนำ", image: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&w=800&q=80" },
  { id: "spring-roll", name: "ปอเปี๊ยะทอด", description: "ปอเปี๊ยะกรอบไส้แน่น เสิร์ฟพร้อมน้ำจิ้มสูตรเด็ด", price: 79, category: "ทานเล่น", badge: "", image: "https://images.unsplash.com/photo-1768701544400-dfa8ca509d10?auto=format&fit=crop&w=800&q=80" },
  { id: "tea", name: "ชาไทยเย็น", description: "ชาไทยหอมละมุน หวานกำลังดี เติมความสดชื่น", price: 55, category: "เครื่องดื่ม", badge: "", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80" },
];
const categories = [{ name: "ทั้งหมด", icon: "✳" }, { name: "จานเดียว", icon: "🍚" }, { name: "กับข้าว", icon: "🍲" }, { name: "ทานเล่น", icon: "🥢" }, { name: "เครื่องดื่ม", icon: "🥤" }];
const app = document.querySelector("#app");
const dialog = document.querySelector("#item-dialog");
const toast = document.querySelector("#toast");
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const money = amount => `฿${amount.toLocaleString("th-TH")}`;
const validTable = value => /^[1-9]\d{0,2}$/.test(value || "");
const params = new URLSearchParams(location.search);
let table = validTable(params.get("table")) ? params.get("table") : "";
let screen = "menu";
let category = "ทั้งหมด";
let search = "";
let dialogQuantity = 1;
let currentItem = null;
let toastTimer;
const cartKey = () => `lamoon-cart-${table || "unassigned"}`;
const ordersKey = () => `lamoon-orders-${table || "unassigned"}`;
const read = (key, fallback) => {
  const value = sessionStorage.getItem(key);
  return value ? JSON.parse(value) : fallback;
};
let cart = read(cartKey(), []);
let orders = read(ordersKey(), []);
const saveCart = () => sessionStorage.setItem(cartKey(), JSON.stringify(cart));
const saveOrders = () => sessionStorage.setItem(ordersKey(), JSON.stringify(orders));
const cartCount = () => cart.reduce((sum, item) => sum + item.quantity, 0);
const cartTotal = () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

function updateChrome() {
  document.querySelectorAll("[data-table-label]").forEach(el => { el.textContent = table ? `โต๊ะ ${table}` : "ยังไม่ระบุโต๊ะ"; });
  document.querySelectorAll("[data-cart-count]").forEach(el => { el.textContent = cartCount(); });
  document.querySelectorAll("[data-nav]").forEach(el => {
    const active = el.dataset.nav === (screen === "checkout" ? "cart" : screen);
    el.classList.toggle("active", active);
    if (active) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
  });
}

function notice(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function tableNotice() {
  if (table) return "";
  return `<div class="demo-banner"><strong>ยังไม่ได้ระบุหมายเลขโต๊ะ</strong> · สแกน QR Code ที่โต๊ะ หรือกรอกหมายเลขโต๊ะเพื่อทดลองใช้งาน
    <form class="table-form" id="table-form"><input id="table-input" name="table" type="number" min="1" max="999" step="1" placeholder="หมายเลขโต๊ะ เช่น 5" aria-label="หมายเลขโต๊ะ" required><button type="submit">ยืนยันโต๊ะ</button></form></div>`;
}

function foodCards() {
  const filtered = menu.filter(item => (category === "ทั้งหมด" || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()));
  const target = document.querySelector("#food-results");
  const count = document.querySelector("#result-count");
  if (!target || !count) return;
  count.textContent = `${filtered.length} เมนู`;
  target.innerHTML = filtered.length ? filtered.map(item => `<article class="food-card">
    <div class="photo-wrap"><img class="food-photo" src="${item.image}" alt="${item.name}" loading="lazy">${item.badge ? `<span class="food-badge ${item.badge === "ขายดี" ? "hot" : ""}">✦ ${item.badge}</span>` : ""}</div>
    <div class="food-info"><div class="food-top"><h4 class="food-name">${item.name}</h4></div><p class="food-description">${item.description}</p><div class="food-bottom"><span class="price">${money(item.price)}<small>/ ${item.category === "เครื่องดื่ม" ? "แก้ว" : "จาน"}</small></span><button class="add-button" data-add="${item.id}" aria-label="เลือก ${item.name}">${icon("plus")}</button></div></div></article>`).join("") : `<div class="empty">ไม่พบเมนูที่ค้นหา ลองค้นหาด้วยคำอื่นนะคะ</div>`;
}

function renderMenu() {
  app.innerHTML = `${tableNotice()}<section class="hero">
    <div class="hero-copy"><div class="eyebrow">WELCOME TO KHRUA LAMOON</div><h1>ความอร่อยง่าย ๆ<br><span>เริ่มได้ที่โต๊ะคุณ</span></h1><p>อาหารจานโปรด ปรุงสดใหม่ด้วยความใส่ใจ<br>พร้อมเสิร์ฟความสุขในทุก ๆ วัน</p><div class="hero-tag">✳ &nbsp; อร่อยได้เลย ไม่ต้องรอ</div></div>
    <img class="hero-image" src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85" alt="อาหารพร้อมเสิร์ฟ"><span class="hero-flower">✳</span>
  </section>
  <div class="section-heading"><div><h2>วันนี้รับอะไรดีคะ <span style="color:#d3ad79">✳</span></h2><p>เลือกความอร่อยที่ใช่ ในแบบที่คุณชอบ</p></div><label class="search-box">${icon("search")}<input id="search" type="search" placeholder="ค้นหาเมนูที่อยากทาน..." aria-label="ค้นหาเมนูอาหาร" value="${escapeHTML(search)}"></label></div>
  <div class="category-row" aria-label="หมวดหมู่อาหาร">${categories.map(cat => `<button class="category ${category === cat.name ? "active" : ""}" data-category="${cat.name}" aria-pressed="${category === cat.name}"><span class="cat-icon">${cat.icon}</span>${cat.name}</button>`).join("")}</div>
  <div class="menu-subhead"><div><h3>${category === "ทั้งหมด" ? "เมนูทั้งหมด" : category}</h3><p>คัดสรรความอร่อยมาให้คุณแล้ว</p></div><span id="result-count"></span></div>
  <div id="food-results" class="menu-grid"></div>`;
  foodCards();
}

function summary(buttonLabel, buttonAction) {
  return `<div class="panel"><h2>สรุปรายการ</h2><div class="summary-row"><span>ค่าอาหาร (${cartCount()} รายการ)</span><strong>${money(cartTotal())}</strong></div><div class="summary-row"><span>ค่าบริการ</span><strong>฿0</strong></div><div class="summary-row summary-total"><span>ยอดรวมทั้งหมด</span><strong>${money(cartTotal())}</strong></div><button class="primary-button" data-action="${buttonAction}" ${!cart.length || !table ? "disabled" : ""}>${buttonLabel} ${icon("arrow")}</button><p class="summary-note">${!table ? "กรุณาระบุหมายเลขโต๊ะก่อนดำเนินการ" : "ราคาทั้งหมดเป็นราคาสำหรับต้นแบบ"}</p></div>`;
}

function renderCart() {
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="menu">${icon("back")} กลับไปเลือกเมนู</button><h1>ตะกร้าของฉัน</h1><p>ตรวจสอบความอร่อยก่อนยืนยันออเดอร์</p></div>${tableNotice()}${cart.length ? `<div class="content-layout"><section class="panel"><h2>รายการอาหาร · ${cartCount()} รายการ</h2>${cart.map((item, index) => `<article class="cart-item"><img src="${item.image}" alt=""><div class="cart-detail"><h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.options.join(" · "))}</p><strong>${money(item.unitPrice)}</strong></div><div class="cart-control"><button class="remove" data-remove="${index}">ลบรายการ</button><div class="quantity"><button data-quantity="${index}" data-delta="-1" aria-label="ลดจำนวน ${escapeHTML(item.name)}">${icon("minus")}</button><span>${item.quantity}</span><button data-quantity="${index}" data-delta="1" aria-label="เพิ่มจำนวน ${escapeHTML(item.name)}">${icon("plus")}</button></div></div></article>`).join("")}</section>${summary("ไปชำระเงิน", "checkout")}</div>` : `<div class="empty"><p>ยังไม่มีรายการในตะกร้า</p><p>ไปเลือกเมนูอร่อย ๆ กันค่ะ</p><button class="outline-button" style="max-width:180px;margin:20px auto 0" data-nav="menu">ดูเมนูอาหาร</button></div>`}`;
}

function renderCheckout() {
  if (!cart.length || !table) { screen = "cart"; renderCart(); return; }
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="cart">${icon("back")} กลับไปตะกร้า</button><h1>ชำระเงิน</h1><p>อีกนิดเดียวก็ได้อิ่มอร่อยแล้ว</p></div><div class="demo-banner"><strong>การชำระเงินจำลอง</strong> · ไม่มีการตัดเงินจริง และร้านจะไม่ได้รับออเดอร์นี้</div><div class="content-layout"><section class="panel"><h2>ช่องทางชำระเงิน</h2><label class="payment-option"><input type="radio" name="payment" checked><span class="payment-icon">▦</span><span><strong>ชำระเงินออนไลน์ (จำลอง)</strong><small>ทดลองขั้นตอนชำระเงิน โดยไม่มีการโอนเงินจริง</small></span></label><p class="demo-note" style="text-align:left">สำหรับการใช้งานจริง ต้องเชื่อมต่อผู้ให้บริการชำระเงินและยืนยันผลกับระบบร้าน</p><div class="summary-row" style="margin-top:24px"><span>สั่งสำหรับ</span><strong>โต๊ะ ${escapeHTML(table)}</strong></div></section>${summary("ยืนยันและจำลองชำระเงิน", "pay")}</div>`;
}

function orderStep(order) {
  const elapsed = Date.now() - order.createdAt;
  return elapsed >= 60000 ? 2 : elapsed >= 30000 ? 1 : 0;
}

function renderOrders() {
  const steps = [{ title: "รับออเดอร์แล้ว", description: "เราได้รับรายการอาหารของคุณแล้ว" }, { title: "กำลังปรุง", description: "ครัวกำลังตั้งใจปรุงอาหารของคุณ" }, { title: "กำลังนำมาเสิร์ฟ", description: "อาหารกำลังเดินทางไปที่โต๊ะ" }];
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="menu">${icon("back")} กลับไปเลือกเมนู</button><h1>ติดตามออเดอร์</h1><p>ติดตามความอร่อยของคุณได้ที่นี่</p></div>${tableNotice()}<div class="demo-banner"><strong>สถานะจำลอง</strong> · ออเดอร์ไม่ได้ส่งไปที่ร้าน สถานะจะเปลี่ยนตามเวลาทดลอง</div>${orders.length ? orders.map(order => {
    const step = orderStep(order);
    return `<section class="panel order-card"><div class="content-layout"><div><div class="order-success"><div class="success-icon">${icon("check")}</div><h2>สั่งอาหารเรียบร้อย!</h2><p>ออเดอร์จำลอง #${escapeHTML(order.id)} · โต๊ะ ${escapeHTML(order.table)}</p><p>ชำระเงินจำลองแล้ว · ${money(order.total)}</p></div><div class="order-items">${order.items.map(item => `<div><span>${escapeHTML(item.name)} × ${item.quantity}<br><small>${escapeHTML(item.options.join(" · "))}</small></span><strong>${money(item.unitPrice * item.quantity)}</strong></div>`).join("")}</div></div><div><h2>สถานะออเดอร์</h2><ol class="step-list">${steps.map((s, i) => `<li class="${i < step ? "done" : i === step ? "current" : ""}" ${i === step ? 'aria-current="step"' : ""}><span class="step-icon">${icon(i < step ? "check" : i === 1 ? "sparkle" : i === 2 ? "arrow" : "receipt")}</span><span><strong>${s.title}</strong><p>${s.description}</p></span></li>`).join("")}</ol><button class="outline-button" data-nav="menu">สั่งอาหารเพิ่ม ${icon("arrow")}</button></div></div></section>`;
  }).join("") : `<div class="empty"><p>ยังไม่มีออเดอร์สำหรับโต๊ะนี้</p><p>เลือกเมนูโปรดเพื่อเริ่มสั่งอาหารได้เลย</p><button class="outline-button" style="max-width:180px;margin:20px auto 0" data-nav="menu">ดูเมนูอาหาร</button></div>`}`;
}

function render() {
  updateChrome();
  if (screen === "menu") renderMenu();
  else if (screen === "cart") renderCart();
  else if (screen === "checkout") renderCheckout();
  else renderOrders();
}

function navigate(next) {
  screen = next;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
  app.focus({ preventScroll: true });
}

function showItem(id) {
  currentItem = menu.find(item => item.id === id);
  if (!currentItem) return;
  dialogQuantity = 1;
  const drink = currentItem.category === "เครื่องดื่ม";
  dialog.innerHTML = `<img class="dialog-photo" src="${currentItem.image}" alt=""><button class="dialog-close" data-action="close-dialog" aria-label="ปิด">${icon("close")}</button><div class="dialog-body"><div class="dialog-heading"><h2 id="dialog-title">${currentItem.name}</h2><span class="price">${money(currentItem.price)}</span></div><p>${currentItem.description}</p>
    <div class="option-heading"><span>${drink ? "ระดับความหวาน" : "ระดับความเผ็ด"}</span><small>เลือก 1 ระดับ</small></div>
    ${(drink ? ["หวานปกติ", "หวานน้อย", "ไม่หวาน"] : ["เผ็ดปกติ", "เผ็ดน้อย", "ไม่เผ็ด"]).map((label, index) => `<label class="option"><span><input type="radio" name="preference" value="${label}" ${index === 0 ? "checked" : ""}>${label}</span></label>`).join("")}
    <div class="option-heading"><span>เพิ่มเติม</span><small>เลือกได้ตามต้องการ</small></div>
    ${drink ? `<label class="option"><span><input type="checkbox" name="extra" value="เพิ่มช็อตชา" data-price="10">เพิ่มช็อตชา</span><span>+ ฿10</span></label>` : `<label class="option"><span><input type="checkbox" name="extra" value="ไข่ดาว" data-price="15">ไข่ดาว</span><span>+ ฿15</span></label><label class="option"><span><input type="checkbox" name="extra" value="พิเศษ" data-price="20">เพิ่มปริมาณพิเศษ</span><span>+ ฿20</span></label>`}
    <div class="dialog-bottom"><div class="quantity"><button data-action="dialog-minus" aria-label="ลดจำนวน">${icon("minus")}</button><span id="dialog-quantity">1</span><button data-action="dialog-plus" aria-label="เพิ่มจำนวน">${icon("plus")}</button></div><button class="primary-button" data-action="add-to-cart">เพิ่มลงตะกร้า · <span id="dialog-total">${money(currentItem.price)}</span></button></div></div>`;
  dialog.showModal();
}

function dialogPrice() {
  const extras = [...dialog.querySelectorAll('input[name="extra"]:checked')];
  return currentItem.price + extras.reduce((sum, extra) => sum + Number(extra.dataset.price), 0);
}
function updateDialog() {
  dialog.querySelector("#dialog-quantity").textContent = dialogQuantity;
  dialog.querySelector("#dialog-total").textContent = money(dialogPrice() * dialogQuantity);
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.nav) { navigate(button.dataset.nav); return; }
  if (button.dataset.category) { category = button.dataset.category; renderMenu(); return; }
  if (button.dataset.add) { showItem(button.dataset.add); return; }
  if (button.dataset.remove !== undefined) { cart.splice(Number(button.dataset.remove), 1); saveCart(); render(); return; }
  if (button.dataset.quantity !== undefined) {
    const index = Number(button.dataset.quantity);
    cart[index].quantity += Number(button.dataset.delta);
    if (cart[index].quantity <= 0) cart.splice(index, 1);
    saveCart(); render(); return;
  }
  switch (button.dataset.action) {
    case "close-dialog": dialog.close(); break;
    case "dialog-minus": dialogQuantity = Math.max(1, dialogQuantity - 1); updateDialog(); break;
    case "dialog-plus": dialogQuantity++; updateDialog(); break;
    case "add-to-cart": {
      const options = [dialog.querySelector('input[name="preference"]:checked').value, ...[...dialog.querySelectorAll('input[name="extra"]:checked')].map(input => input.value)];
      const unitPrice = dialogPrice();
      const existing = cart.find(item => item.id === currentItem.id && JSON.stringify(item.options) === JSON.stringify(options));
      if (existing) existing.quantity += dialogQuantity;
      else cart.push({ id: currentItem.id, name: currentItem.name, image: currentItem.image, unitPrice, options, quantity: dialogQuantity });
      saveCart(); updateChrome(); dialog.close(); notice("เพิ่มเมนูลงตะกร้าแล้ว"); break;
    }
    case "checkout": if (cart.length && table) navigate("checkout"); break;
    case "pay":
      if (!cart.length || !table) break;
      orders.unshift({ id: Date.now().toString().slice(-6), table, items: cart, total: cartTotal(), createdAt: Date.now() });
      saveOrders(); cart = []; saveCart(); navigate("orders"); break;
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "search") { search = event.target.value; foodCards(); }
  if (event.target.name === "extra") updateDialog();
});

document.addEventListener("submit", event => {
  if (event.target.id !== "table-form") return;
  event.preventDefault();
  const value = event.target.elements.table.value;
  if (!validTable(value)) { notice("กรุณาระบุหมายเลขโต๊ะ 1–999"); return; }
  const unassignedCart = cart;
  table = value;
  const storedCart = read(cartKey(), []);
  cart = [...storedCart, ...unassignedCart];
  sessionStorage.removeItem("lamoon-cart-unassigned");
  saveCart();
  orders = read(ordersKey(), []);
  const url = new URL(location.href);
  url.searchParams.set("table", table);
  history.replaceState(null, "", url);
  render(); notice(`เลือกโต๊ะ ${table} แล้ว`);
});

document.querySelectorAll(".brand, .mobile-brand").forEach(link => link.addEventListener("click", event => { event.preventDefault(); navigate("menu"); }));
setInterval(() => { if (screen === "orders" && orders.length) renderOrders(); }, 5000);
render();
