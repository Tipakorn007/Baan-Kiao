const noodleItems = [
  ["pork", "หมูชิ้น", 50, 60],
  ["wonton", "เกี๊ยวหมู", 50, 60],
  ["crispy-chicken", "ไก่กรอบ", 55, 65],
  ["red-pork", "หมูแดง (สันคอ)", 55, 65],
  ["crispy-pork", "หมูกรอบ", 55, 65],
  ["seafood", "ทะเล", 55, 65],
  ["beef", "เนื้อสด", 55, 65],
  ["stewed-chicken", "ไก่ตุ๋น", 55, 65],
  ["combo", "รวม", 70, 80],
  ["shrimp", "กุ้ง", 70, 80],
];
const riceProteins = [
  { name: "หมู", price: 50, specialPrice: 60 },
  { name: "หมูกรอบ", price: 55, specialPrice: 65 },
  { name: "ไก่กรอบ", price: 55, specialPrice: 65 },
  { name: "เนื้อ", price: 55, specialPrice: 65 },
  { name: "ทะเล", price: 55, specialPrice: 65 },
  { name: "หมึก", price: 55, specialPrice: 65 },
  { name: "กุ้ง", price: 70, specialPrice: 80 },
];
const riceDishes = [
  ["rice-basil", "ข้าวกะเพรา", "basil"],
  ["rice-garlic", "ข้าวกระเทียม", "garlic"],
  ["rice-black-pepper", "ข้าวผัดพริกไทยดำ", "black-pepper"],
  ["rice-chili-paste", "ข้าวผัดพริกเผา", "chili-paste"],
  ["rice-spicy-salad", "ข้าวยำแซ่บ", "spicy-rice"],
];
const drinks = [
  ["thai-tea", "ชาไทย", 25, "thai-tea"],
  ["green-tea", "ชาเขียว", 25, "green-tea"],
  ["cocoa", "โกโก้", 25, "cocoa"],
  ["honey-lemon", "น้ำผึ้งมะนาว", 25, "honey-lemon"],
  ["grass-jelly-milk", "เฉาก๊วยนมสด", 20, "grass-jelly"],
  ["pepsi", "เป๊ปซี่", 15, "cola"],
];
const menu = [
  ...noodleItems.map(([id, name, price, specialPrice]) => ({ id, name: `ก๋วยเตี๋ยว${name}`, description: "เลือกเส้นและน้ำก๋วยเตี๋ยวได้ตามชอบ", price, specialPrice, category: "ก๋วยเตี๋ยว", type: "noodle", image: `/images/noodle-${id}.jpg` })),
  ...riceDishes.map(([id, name, image]) => ({ id, name, description: "เลือกเนื้อและระดับความเผ็ดได้ · ไข่สั่งเพิ่ม", price: 50, specialPrice: 60, category: "อาหารตามสั่ง", type: "rice", image: `/images/${image}.jpg` })),
  { id: "tamarind-fish", name: "ข้าวปลาทอดซอสมะขาม", description: "ปลาทอดซอสมะขามราดข้าว · ไข่สั่งเพิ่ม", price: 60, specialPrice: 70, category: "อาหารตามสั่ง", type: "rice-fish", image: "/images/tamarind-fish.jpg" },
  ...drinks.map(([id, name, price, image]) => ({ id, name, description: "เครื่องดื่ม", price, category: "เครื่องดื่ม", image: `/images/${image}.jpg` })),
  { id: "crispy-noodle-shrimp", name: "หมี่กรอบต้มยำกุ้ง", description: "เมนูแนะนำ · ไข่ลาวาฟรี 1 ฟอง", price: 70, specialPrice: 80, category: "เมนูแนะนำ", type: "recommended-noodle", image: "/images/crispy-noodle-shrimp.jpg" },
  { id: "crispy-wonton-salad", name: "ยำเกี๊ยวกรอบ", description: "เมนูแนะนำ", price: 45, category: "เมนูแนะนำ", image: "/images/crispy-wonton-salad.jpg" },
  { id: "pork-beef", name: "ลวกจิ้มหมู+เนื้อ", description: "เมนูแนะนำ", price: 85, category: "เมนูแนะนำ", image: "/images/side-pork-beef.jpg" },
  { id: "vegetables", name: "ผักลวก", description: "เครื่องเคียง", price: 15, category: "เครื่องเคียง", image: "/images/side-vegetables.jpg" },
  { id: "rice", name: "ข้าวเปล่า", description: "เครื่องเคียง", price: 10, category: "เครื่องเคียง", image: "/images/side-rice.jpg" },
  { id: "lava-egg", name: "ไข่ลาวา", description: "สั่งเพิ่ม", price: 10, category: "เครื่องเคียง", image: "/images/side-lava-egg.jpg" },
  { id: "fried-wonton", name: "เกี๊ยวทอด", description: "เครื่องเคียง", price: 10, category: "เครื่องเคียง", image: "/images/side-fried-wonton.jpg" },
];
const categories = [{ name: "ทั้งหมด" }, { name: "ก๋วยเตี๋ยว" }, { name: "อาหารตามสั่ง" }, { name: "เครื่องดื่ม" }, { name: "เมนูแนะนำ" }, { name: "เครื่องเคียง" }];
const noodles = ["เส้นเล็ก", "เส้นใหญ่", "หมี่ขาว", "วุ้นเส้น", "บะหมี่", "หมี่หยก", "หมี่กรอบ", "มาม่า", "เกาเหลา"];
const broths = ["ต้มยำ", "ต้มยำน้ำข้น", "แห้งยำ", "น้ำใส", "แห้ง", "น้ำตก", "น้ำตกต้มยำ", "เย็นตาโฟ", "เย็นตาโฟต้มยำ"];
const app = document.querySelector("#app");
const dialog = document.querySelector("#item-dialog");
const toast = document.querySelector("#toast");
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const money = amount => `฿${amount.toLocaleString("th-TH")}`;
const validTable = value => /^[1-9]\d{0,2}$/.test(value || "");
const params = new URLSearchParams(location.search);
const tableToken = new URLSearchParams(location.hash.slice(1)).get("token");
const validUuid = value => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const validTableToken = validUuid(tableToken);
const restaurantConfig = window.restaurantConfig ?? {};
const localDevelopmentHost = ["localhost", "127.0.0.1"].includes(location.hostname);
const demoMode = restaurantConfig.demoMode === true && localDevelopmentHost;
const liveMode = !demoMode;
const liveConfigReady = window.restaurantAPI?.configured === true;
let table = validTable(params.get("table")) ? params.get("table") : "";
let screen = "menu";
let category = "ทั้งหมด";
let search = "";
let dialogQuantity = 1;
let currentItem = null;
let toastTimer;
const cartKey = () => `lamoon-cart-${table || "unassigned"}`;
const ordersKey = () => `lamoon-orders-${table || "unassigned"}`;
const liveIdsKey = () => `baan-kiao-order-ids-${table}`;
const pendingKey = () => `baan-kiao-pending-${table}`;
const retryOrderAdvice = "ตรวจสอบออเดอร์เดิมก่อนส่งซ้ำ หากยังไม่แน่ใจว่าออเดอร์ถึงร้านหรือไม่ กรุณาเรียกพนักงาน";
let storageError = false;
class StorageError extends Error {}
function storageFailure(error) {
  console.error("Could not read or save customer data", error);
  storageError = true;
  if (dialog.open) dialog.close();
  toast.classList.remove("show");
  app.innerHTML = '<div class="page-title" role="alert"><h1>ไม่สามารถอ่านหรือบันทึกข้อมูลในเบราว์เซอร์</h1><p>กรุณาติดต่อพนักงาน หากเคยกดส่งออเดอร์แล้ว ให้ตรวจสอบกับร้านก่อนสั่งซ้ำ และอย่าล้างข้อมูลแท็บนี้จนกว่าจะตรวจสอบเสร็จ</p></div>';
  app.focus({ preventScroll: true });
  return new StorageError("Customer storage unavailable or invalid");
}
function getStored(key) {
  try { return sessionStorage.getItem(key); }
  catch (error) { throw storageFailure(error); }
}
function setStored(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); }
  catch (error) { throw storageFailure(error); }
}
function removeStored(key) {
  try { sessionStorage.removeItem(key); }
  catch (error) { throw storageFailure(error); }
}
function read(key, fallback, valid) {
  const value = getStored(key);
  if (value === null) return fallback;
  let parsed;
  try { parsed = JSON.parse(value); }
  catch (error) { throw storageFailure(error); }
  if (!valid(parsed)) throw storageFailure(new Error("Invalid saved customer data"));
  return parsed;
}
const validItems = items => Array.isArray(items) && items.every(item =>
  item && typeof item.id === "string" && typeof item.name === "string"
  && (item.image === undefined || typeof item.image === "string")
  && Array.isArray(item.options) && item.options.every(option => typeof option === "string")
  && Number.isSafeInteger(item.quantity) && item.quantity > 0
  && Number.isSafeInteger(item.unitPrice) && item.unitPrice >= 0);
const validOrders = value => Array.isArray(value) && value.every(order =>
  order && typeof order.id === "string" && (typeof order.table === "string" || typeof order.table === "number")
  && validItems(order.items) && Number.isSafeInteger(order.total)
  && typeof order.createdAt === "number" && Number.isFinite(order.createdAt));
const validPending = value => value && validUuid(value.id) && validItems(value.items) && value.items.length > 0;
const validOrderIds = value => Array.isArray(value) && value.every(validUuid);
let cart = [];
let orders = [];
try {
  cart = read(cartKey(), [], validItems);
  orders = read(ordersKey(), [], validOrders);
  const pending = liveMode ? read(pendingKey(), null, validPending) : null;
  if (pending) cart = pending.items;
} catch (error) {
  if (!(error instanceof StorageError)) throw error;
}
let liveOrders = [];
let ordersError = "";
let submitError = "";
let loadingOrders = false;
let submitting = false;
const pendingOrder = () => liveMode && getStored(pendingKey());
const saveCart = () => setStored(cartKey(), cart);
const saveOrders = () => setStored(ordersKey(), orders);
const cartCount = () => cart.reduce((sum, item) => sum + item.quantity, 0);
const cartTotal = () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
const hasUnavailableItems = () => cart.some(item => !menu.some(menuItem => menuItem.id === item.id));
function cartLimitError() {
  if (!liveMode) return "";
  if (cart.length > 50) return "หนึ่งออเดอร์มีได้ไม่เกิน 50 รายการ กรุณาลบรายการส่วนเกิน";
  if (cart.some(item => item.quantity > 99)) return "อาหารแต่ละรายการมีได้ไม่เกิน 99 ชิ้น กรุณาลดจำนวน";
  return "";
}

function updateChrome() {
  document.querySelectorAll("[data-table-label]").forEach(el => { el.textContent = table ? `โต๊ะ ${table}` : "ยังไม่ระบุโต๊ะ"; });
  const count = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = count;
    el.dataset.empty = String(count === 0);
  });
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
  if (liveMode && !liveConfigReady) return `<div class="demo-banner" role="alert">ระบบยังไม่พร้อม กรุณาเรียกพนักงาน</div>`;
  if (table) return "";
  const tableForm = `<form class="table-form" id="table-form"><input id="table-input" name="table" type="number" min="1" max="999" step="1" placeholder="หมายเลขโต๊ะ เช่น 5" aria-label="หมายเลขโต๊ะ" required><button type="submit">ยืนยันโต๊ะ</button></form>`;
  if (liveMode) {
    const instructions = validTableToken
      ? "กรอกหมายเลขโต๊ะให้ตรงกับ QR Code ที่สแกน"
      : "กรอกหมายเลขโต๊ะได้ แต่ต้องเปิดจาก QR Code ที่โต๊ะก่อนส่งออเดอร์";
    return `<div class="demo-banner" role="alert"><strong>ยังไม่ได้ระบุหมายเลขโต๊ะ</strong> · ${instructions}${tableForm}</div>`;
  }
  return `<div class="demo-banner"><strong>ยังไม่ได้ระบุหมายเลขโต๊ะ</strong> · สแกน QR Code ที่โต๊ะ หรือกรอกหมายเลขโต๊ะเพื่อทดลองใช้งาน${tableForm}</div>`;
}

function foodCards() {
  const filtered = menu.filter(item => (category === "ทั้งหมด" || item.category === category) && `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()));
  const target = document.querySelector("#food-results");
  const count = document.querySelector("#result-count");
  if (!target || !count) return;
  count.textContent = `${filtered.length} เมนู`;
  target.innerHTML = filtered.length ? filtered.map(item => `<article class="food-card">
    <div class="photo-wrap"><img class="food-photo" src="${item.image}" alt="ภาพประกอบ ${item.name}" loading="lazy">${item.badge ? `<span class="food-badge ${item.badge === "ขายดี" ? "hot" : ""}">${item.badge}</span>` : ""}</div>
    <div class="food-info"><div class="food-top"><h4 class="food-name">${item.name}</h4></div><p class="food-description">${item.description}</p><div class="food-bottom"><span class="price">${item.type === "rice" ? "<small>เริ่มต้น </small>" : ""}${money(item.price)}${item.specialPrice ? `<small> / พิเศษ${item.type === "rice" ? "เริ่มต้น" : ""} ${money(item.specialPrice)}</small>` : ""}</span><button class="add-button" data-add="${item.id}" aria-label="เลือก ${item.name}">${icon("plus")}</button></div></div></article>`).join("") : `<div class="empty">ไม่พบเมนูที่ค้นหา ลองค้นหาด้วยคำอื่นนะคะ</div>`;
}

function renderMenu() {
  app.innerHTML = `${tableNotice()}<section class="hero">
    <div class="hero-copy"><h1>สุดซี๊ด จัดจ้าน สะใจ</h1><p>ต้มยำ · น้ำตก · น้ำใส · เย็นตาโฟ<br>เปิดบริการตั้งแต่ 10:00 น.</p></div>
    <div class="hero-image-wrap"><img class="hero-image" src="/images/hero-noodle.jpg" alt="ก๋วยเตี๋ยวในชามพร้อมไข่ลาวา" loading="eager"></div>
  </section>
  <div class="section-heading"><div><h2>วันนี้รับอะไรดีคะ</h2><p>เลือกจานโปรด แล้วอิ่มอร่อยไปด้วยกัน</p></div><label class="search-box">${icon("search")}<input id="search" type="search" placeholder="ค้นหาเมนูที่อยากทาน..." aria-label="ค้นหาเมนูอาหาร" value="${escapeHTML(search)}"></label></div>
  <div class="category-row" aria-label="หมวดหมู่อาหาร">${categories.map(cat => `<button class="category ${category === cat.name ? "active" : ""}" data-category="${cat.name}" aria-pressed="${category === cat.name}">${cat.name}</button>`).join("")}</div>
  <div class="menu-subhead"><div><h3>${category === "ทั้งหมด" ? "เมนูทั้งหมด" : category}</h3><p>เลือกเครื่องก๋วยเตี๋ยวผสม เริ่มต้น ฿60–฿120 · สอบถามร้าน ยังสั่งแบบผสมออนไลน์ไม่ได้</p><p>ภาพประกอบสร้างด้วย AI อาจแตกต่างจากอาหารจริง</p></div><span id="result-count"></span></div>
  <div id="food-results" class="menu-grid"></div>`;
  const heroImage = app.querySelector(".hero-image");
  const setHeroImageMaxWidth = () => {
    if (heroImage.naturalWidth) {
      heroImage.closest(".hero-image-wrap").style.setProperty("--hero-image-native-width", `${heroImage.naturalWidth}px`);
    }
  };
  if (heroImage.complete) setHeroImageMaxWidth();
  else heroImage.addEventListener("load", setHeroImageMaxWidth, { once: true });
  foodCards();
}

function summary(buttonLabel, buttonAction) {
  const unavailable = hasUnavailableItems();
  const limitError = cartLimitError();
  const disabled = !cart.length || !table || unavailable || limitError || (liveMode && (!liveConfigReady || !validTableToken));
  const note = liveMode && !liveConfigReady ? "ระบบยังไม่พร้อม กรุณาเรียกพนักงาน"
    : !table ? (liveMode ? "กรุณาสแกน QR Code ที่โต๊ะก่อนดำเนินการ" : "กรุณาระบุหมายเลขโต๊ะก่อนดำเนินการ")
      : unavailable ? "กรุณาลบรายการจากเมนูเดิมก่อนดำเนินการ"
        : limitError || (liveMode && !validTableToken ? "กรุณาสแกน QR Code ใหม่ที่โต๊ะ หรือติดต่อพนักงาน"
          : liveMode ? "ชำระเงินกับพนักงานของร้าน" : "ราคาทั้งหมดเป็นราคาสำหรับต้นแบบ");
  return `<div class="panel"><h2>สรุปรายการ</h2><div class="summary-row"><span>ค่าอาหาร (${cartCount()} รายการ)</span><strong>${money(cartTotal())}</strong></div><div class="summary-row"><span>ค่าบริการ</span><strong>฿0</strong></div><div class="summary-row summary-total"><span>ยอดรวมทั้งหมด</span><strong>${money(cartTotal())}</strong></div><button class="primary-button" data-action="${buttonAction}" ${disabled ? "disabled" : ""}>${buttonLabel} ${icon("arrow")}</button><p class="summary-note">${note}</p></div>`;
}

function renderCart() {
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="menu">${icon("back")} กลับไปเลือกเมนู</button><h1>ตะกร้าของฉัน</h1><p>ตรวจสอบความอร่อยก่อนยืนยันออเดอร์</p></div>${tableNotice()}${pendingOrder() ? `<div class="demo-banner">${escapeHTML(submitError || "มีออเดอร์ที่ยังยืนยันผลไม่ได้ กรุณากดส่งออเดอร์เดิมอีกครั้งก่อนแก้ไขตะกร้า เพื่อป้องกันการสั่งซ้ำ")}</div>` : ""}${hasUnavailableItems() ? '<div class="demo-banner">มีรายการจากเมนูเดิมที่ไม่มีในเมนูปัจจุบัน กรุณาลบรายการดังกล่าวก่อนสั่งซื้อ</div>' : ""}${cart.length ? `<div class="content-layout"><section class="panel"><h2>รายการอาหาร · ${cartCount()} รายการ</h2>${cart.map((item, index) => `<article class="cart-item"><img src="${menu.find(menuItem => menuItem.id === item.id)?.image ?? item.image}" alt=""><div class="cart-detail"><h3>${escapeHTML(item.name)}</h3><p>${menu.some(menuItem => menuItem.id === item.id) ? "" : "ไม่มีในเมนูปัจจุบัน · "}${escapeHTML(item.options.join(" · "))}</p><strong>${money(item.unitPrice)}</strong></div><div class="cart-control"><button class="remove" data-remove="${index}" ${pendingOrder() ? "disabled" : ""}>ลบรายการ</button><div class="quantity"><button data-quantity="${index}" data-delta="-1" aria-label="ลดจำนวน ${escapeHTML(item.name)}" ${pendingOrder() ? "disabled" : ""}>${icon("minus")}</button><span>${item.quantity}</span><button data-quantity="${index}" data-delta="1" aria-label="เพิ่มจำนวน ${escapeHTML(item.name)}" ${pendingOrder() ? "disabled" : ""}>${icon("plus")}</button></div></div></article>`).join("")}</section>${summary(liveMode ? "ตรวจสอบและส่งออเดอร์" : "ไปชำระเงิน", "checkout")}</div>` : `<div class="empty"><p>ยังไม่มีรายการในตะกร้า</p><p>ไปเลือกเมนูอร่อย ๆ กันค่ะ</p><button class="outline-button" style="max-width:180px;margin:20px auto 0" data-nav="menu">ดูเมนูอาหาร</button></div>`}`;
}

function renderCheckout() {
  if (!cart.length || !table || hasUnavailableItems() || cartLimitError() || (liveMode && (!liveConfigReady || !validTableToken))) { screen = "cart"; renderCart(); return; }
  if (liveMode) {
    app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="cart">${icon("back")} กลับไปตะกร้า</button><h1>ยืนยันออเดอร์</h1><p>ตรวจสอบหมายเลขโต๊ะก่อนส่งให้ร้าน</p></div>${submitError ? `<div class="demo-banner" role="alert">${escapeHTML(submitError)}</div>` : ""}<div class="content-layout"><section class="panel"><h2>สั่งสำหรับโต๊ะ ${escapeHTML(table)}</h2><p>ร้านจะกดรับออเดอร์และสรุปยอดรวมให้ชำระกับพนักงาน</p><p>ออเดอร์ที่ส่งแล้วไม่สามารถแก้ไขเองได้ กรุณาติดต่อพนักงานหากต้องการเปลี่ยนรายการ</p></section>${summary(submitting ? "กำลังส่งออเดอร์…" : "ยืนยันส่งออเดอร์", "pay")}</div>`;
    const submit = app.querySelector('[data-action="pay"]');
    submit.disabled = submitting;
    return;
  }
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="cart">${icon("back")} กลับไปตะกร้า</button><h1>ชำระเงิน</h1><p>อีกนิดเดียวก็ได้อิ่มอร่อยแล้ว</p></div><div class="demo-banner"><strong>การชำระเงินจำลอง</strong> · ไม่มีการตัดเงินจริง และร้านจะไม่ได้รับออเดอร์นี้</div><div class="content-layout"><section class="panel"><h2>ช่องทางชำระเงิน</h2><label class="payment-option"><input type="radio" name="payment" checked><span class="payment-icon">▦</span><span><strong>ชำระเงินออนไลน์ (จำลอง)</strong><small>ทดลองขั้นตอนชำระเงิน โดยไม่มีการโอนเงินจริง</small></span></label><p class="demo-note" style="text-align:left">สำหรับการใช้งานจริง ต้องเชื่อมต่อผู้ให้บริการชำระเงินและยืนยันผลกับระบบร้าน</p><div class="summary-row" style="margin-top:24px"><span>สั่งสำหรับ</span><strong>โต๊ะ ${escapeHTML(table)}</strong></div></section>${summary("ยืนยันและจำลองชำระเงิน", "pay")}</div>`;
}

function orderStep(order) {
  const elapsed = Date.now() - order.createdAt;
  return elapsed >= 60000 ? 2 : elapsed >= 30000 ? 1 : 0;
}

function renderOrders() {
  if (liveMode) { renderLiveOrders(); return; }
  const steps = [{ title: "รับออเดอร์แล้ว", description: "เราได้รับรายการอาหารของคุณแล้ว" }, { title: "กำลังปรุง", description: "ครัวกำลังตั้งใจปรุงอาหารของคุณ" }, { title: "กำลังนำมาเสิร์ฟ", description: "อาหารกำลังเดินทางไปที่โต๊ะ" }];
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="menu">${icon("back")} กลับไปเลือกเมนู</button><h1>ติดตามออเดอร์</h1><p>ติดตามความอร่อยของคุณได้ที่นี่</p></div>${tableNotice()}<div class="demo-banner"><strong>สถานะจำลอง</strong> · ออเดอร์ไม่ได้ส่งไปที่ร้าน สถานะจะเปลี่ยนตามเวลาทดลอง</div>${orders.length ? orders.map(order => {
    const step = orderStep(order);
    return `<section class="panel order-card"><div class="content-layout"><div><div class="order-success"><div class="success-icon">${icon("check")}</div><h2>สั่งอาหารเรียบร้อย!</h2><p>ออเดอร์จำลอง #${escapeHTML(order.id)} · โต๊ะ ${escapeHTML(order.table)}</p><p>ชำระเงินจำลองแล้ว · ${money(order.total)}</p></div><div class="order-items">${order.items.map(item => `<div><span>${escapeHTML(item.name)} × ${item.quantity}<br><small>${escapeHTML(item.options.join(" · "))}</small></span><strong>${money(item.unitPrice * item.quantity)}</strong></div>`).join("")}</div></div><div><h2>สถานะออเดอร์</h2><ol class="step-list">${steps.map((s, i) => `<li class="${i < step ? "done" : i === step ? "current" : ""}" ${i === step ? 'aria-current="step"' : ""}><span class="step-icon">${icon(i < step ? "check" : i === 1 ? "sparkle" : i === 2 ? "arrow" : "receipt")}</span><span><strong>${s.title}</strong><p>${s.description}</p></span></li>`).join("")}</ol><button class="outline-button" data-nav="menu">สั่งอาหารเพิ่ม ${icon("arrow")}</button></div></div></section>`;
  }).join("") : `<div class="empty"><p>ยังไม่มีออเดอร์สำหรับโต๊ะนี้</p><p>เลือกเมนูโปรดเพื่อเริ่มสั่งอาหารได้เลย</p><button class="outline-button" style="max-width:180px;margin:20px auto 0" data-nav="menu">ดูเมนูอาหาร</button></div>`}`;
}

function renderLiveOrders() {
  if (!liveConfigReady) {
    app.innerHTML = tableNotice();
    return;
  }
  const statuses = { pending: "รอร้านรับออเดอร์", accepted: "รับออเดอร์แล้ว", cooking: "กำลังปรุง", serving: "กำลังนำมาเสิร์ฟ", cancelled: "ร้านยกเลิกออเดอร์" };
  app.innerHTML = `<div class="page-title"><button class="back-link" data-nav="menu">${icon("back")} กลับไปเลือกเมนู</button><h1>ติดตามออเดอร์</h1><p>รายการที่สั่งจากแท็บนี้ · โต๊ะ ${escapeHTML(table)}</p></div>${ordersError ? `<div class="demo-banner" role="alert">โหลดออเดอร์ไม่สำเร็จ: ${escapeHTML(ordersError)} <button class="back-link" data-action="refresh-orders">ลองอีกครั้ง</button></div>` : ""}${loadingOrders && !liveOrders.length ? '<div class="empty">กำลังโหลดออเดอร์…</div>' : liveOrders.length ? liveOrders.map(order => `<section class="panel order-card"><h2>${escapeHTML(statuses[order.status] || "ไม่ทราบสถานะ")}</h2><p>ออเดอร์ #${escapeHTML(order.id.slice(0, 8))} · โต๊ะ ${escapeHTML(order.table)}</p><p>${order.paidAt ? "พนักงานบันทึกว่าชำระแล้ว" : "ยังไม่ได้บันทึกการชำระเงิน"} · ${money(order.total)}</p><div class="order-items">${order.items.map(item => `<div><span>${escapeHTML(item.name)} × ${item.quantity}<br><small>${escapeHTML(item.options.join(" · "))}</small></span><strong>${money(item.unitPrice * item.quantity)}</strong></div>`).join("")}</div></section>`).join("") : '<div class="empty">ยังไม่มีออเดอร์ที่สั่งจากแท็บนี้</div>'}<button class="outline-button" style="margin-top:16px" data-nav="menu">สั่งอาหารเพิ่ม ${icon("arrow")}</button>`;
}

async function refreshLiveOrders() {
  if (!liveMode || !liveConfigReady || screen !== "orders" || loadingOrders || storageError) return;
  const requestedTable = table;
  try {
    const ids = read(liveIdsKey(), [], validOrderIds);
    loadingOrders = true;
    ordersError = "";
    renderLiveOrders();
    const result = ids.length ? await window.restaurantAPI.customer("restaurant_my_orders", { p_ids: ids.slice(-100) }) : [];
    if (table === requestedTable) liveOrders = result;
  } catch (error) {
    if (error instanceof StorageError) return;
    console.error("Could not load orders", error);
    ordersError = `โหลดออเดอร์ไม่สำเร็จ ตรวจสอบการเชื่อมต่อและลองโหลดใหม่ ${retryOrderAdvice}`;
  } finally {
    loadingOrders = false;
    if (!storageError && screen === "orders" && table === requestedTable) renderLiveOrders();
  }
}

async function submitLiveOrder() {
  if (storageError || submitting || !cart.length || !table || hasUnavailableItems() || cartLimitError() || !liveConfigReady || !validTableToken) return;
  submitting = true;
  submitError = "";
  renderCheckout();
  let reusedPending = false;
  try {
    let pending = read(pendingKey(), null, validPending);
    reusedPending = Boolean(pending);
    if (!pending) {
      pending = { id: crypto.randomUUID(), items: cart };
      setStored(pendingKey(), pending);
    }
    const result = await window.restaurantAPI.customer("restaurant_create_order", {
      p_id: pending.id, p_table: Number(table), p_items: pending.items, p_table_token: tableToken,
    });
    const ids = read(liveIdsKey(), [], validOrderIds);
    if (!ids.includes(result.id)) ids.push(result.id);
    setStored(liveIdsKey(), ids);
    cart = [];
    saveCart();
    removeStored(pendingKey());
    liveOrders = [];
    navigate("orders");
  } catch (error) {
    if (error instanceof StorageError) return;
    console.error("Could not submit order", error);
    const rejected = error.status === 400 && error.code === "P0001";
    const uncertainQr = rejected && reusedPending && error.message === "Invalid table QR code";
    if (rejected && !uncertainQr) {
      try { removeStored(pendingKey()); }
      catch (storageException) { if (storageException instanceof StorageError) return; throw storageException; }
    }
    submitError = !rejected ? `ยังยืนยันผลการส่งไม่ได้ ${retryOrderAdvice}`
      : uncertainQr ? "QR Code โต๊ะใช้ไม่ได้ และยังยืนยันออเดอร์เดิมไม่ได้"
      : error.message === "Invalid table QR code" ? "QR Code โต๊ะไม่ถูกต้อง กรุณาสแกนใหม่หรือติดต่อพนักงาน"
        : "รายการหรือราคาไม่ถูกต้อง กรุณาตรวจสอบตะกร้าหรือติดต่อร้าน";
    if (rejected) submitError = `${submitError} ${retryOrderAdvice}`;
    notice(submitError);
  } finally {
    submitting = false;
    if (!storageError && screen === "checkout") renderCheckout();
  }
}

function render() {
  if (storageError) return;
  try {
    updateChrome();
    if (screen === "menu") renderMenu();
    else if (screen === "cart") renderCart();
    else if (screen === "checkout") renderCheckout();
    else renderOrders();
  } catch (error) {
    if (!(error instanceof StorageError)) throw error;
  }
}

function navigate(next) {
  screen = next;
  render();
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  app.focus({ preventScroll: true });
  if (next === "orders" && liveMode) refreshLiveOrders();
}

function showItem(id) {
  currentItem = menu.find(item => item.id === id);
  if (!currentItem) return;
  dialogQuantity = 1;
  const isNoodle = currentItem.type === "noodle";
  const isRice = currentItem.type === "rice";
  const hasEggExtras = isRice || currentItem.type === "rice-fish";
  const hasSize = currentItem.specialPrice !== undefined;
  const hasFreeEgg = isNoodle || currentItem.type === "recommended-noodle";
  dialog.innerHTML = `<img class="dialog-photo" src="${currentItem.image}" alt=""><button class="dialog-close" data-action="close-dialog" aria-label="ปิด">${icon("close")}</button><div class="dialog-body"><div class="dialog-heading"><h2 id="dialog-title">${currentItem.name}</h2><span class="price" id="dialog-unit-price">${money(currentItem.price)}</span></div><p>${currentItem.description}</p>
    ${hasFreeEgg ? `<div class="egg-note">ไข่ลาวาฟรี 1 ฟองทุกชาม</div>` : ""}
    <p class="image-note">ภาพประกอบสร้างด้วย AI อาจแตกต่างจากอาหารจริง${hasEggExtras ? " · ไข่สั่งเพิ่มฟองละ ฿10" : ""}</p>
    ${isRice ? `<div class="select-field"><label for="protein">เลือกเนื้อ</label><select id="protein" name="protein">${riceProteins.map(protein => `<option value="${protein.name}">${protein.name} · ธรรมดา ${money(protein.price)} / พิเศษ ${money(protein.specialPrice)}</option>`).join("")}</select></div><div class="select-field"><label for="spice">ระดับความเผ็ด</label><select id="spice" name="spice"><option value="เผ็ดน้อย">เผ็ดน้อย</option><option value="เผ็ดกลาง">เผ็ดกลาง</option><option value="เผ็ดมาก">เผ็ดมาก</option></select></div>` : ""}
    ${hasSize ? `<fieldset class="choice-field"><legend>ขนาด</legend><label class="option"><span><input type="radio" name="size" value="ธรรมดา" checked>ธรรมดา</span><span data-size-price="normal">${money(currentItem.price)}</span></label><label class="option"><span><input type="radio" name="size" value="พิเศษ">พิเศษ</span><span data-size-price="special">${money(currentItem.specialPrice)}</span></label></fieldset>` : ""}
    ${isNoodle ? `<div class="select-field"><label for="noodle">เส้นก๋วยเตี๋ยว</label><select id="noodle" name="noodle">${noodles.map(noodle => `<option value="${noodle}">${noodle}${noodle === "มาม่า" ? " (+฿6)" : ""}</option>`).join("")}</select></div><div class="select-field"><label for="broth">น้ำก๋วยเตี๋ยว</label><select id="broth" name="broth">${broths.map(broth => `<option value="${broth}">${broth}</option>`).join("")}</select></div>` : ""}
    ${hasEggExtras ? `<fieldset class="choice-field"><legend>ไข่เพิ่มเติม</legend>${["ไข่ดาว", "ไข่ลาวา", "ไข่เจียว"].map(egg => `<label class="option"><span><input type="checkbox" name="extra" value="${egg}" data-price="10">${egg}</span><span>+ ฿10</span></label>`).join("")}</fieldset>` : ""}
    <p id="dialog-error" role="alert" hidden></p><div class="dialog-bottom"><div class="quantity"><button data-action="dialog-minus" aria-label="ลดจำนวน">${icon("minus")}</button><span id="dialog-quantity">1</span><button data-action="dialog-plus" aria-label="เพิ่มจำนวน">${icon("plus")}</button></div><button class="primary-button" data-action="add-to-cart">เพิ่มลงตะกร้า · <span id="dialog-total">${money(currentItem.price)}</span></button></div></div>`;
  dialog.showModal();
}

function dialogPrice() {
  const size = dialog.querySelector('input[name="size"]:checked');
  const protein = riceProteins.find(item => item.name === dialog.querySelector('select[name="protein"]')?.value);
  const basePrice = size?.value === "พิเศษ" ? (protein?.specialPrice ?? currentItem.specialPrice) : (protein?.price ?? currentItem.price);
  const noodle = dialog.querySelector('select[name="noodle"]');
  const extras = [...dialog.querySelectorAll('input[name="extra"]:checked')].reduce((sum, item) => sum + Number(item.dataset.price), 0);
  return basePrice + (noodle?.value === "มาม่า" ? 6 : 0) + extras;
}
function updateDialog() {
  const protein = riceProteins.find(item => item.name === dialog.querySelector('select[name="protein"]')?.value);
  if (protein) {
    dialog.querySelector('[data-size-price="normal"]').textContent = money(protein.price);
    dialog.querySelector('[data-size-price="special"]').textContent = money(protein.specialPrice);
  }
  dialog.querySelector("#dialog-quantity").textContent = dialogQuantity;
  dialog.querySelector("#dialog-unit-price").textContent = money(dialogPrice());
  dialog.querySelector("#dialog-total").textContent = money(dialogPrice() * dialogQuantity);
}

function showDialogError(message) {
  const error = dialog.querySelector("#dialog-error");
  error.textContent = message;
  error.hidden = !message;
}

function handleClick(event) {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.nav) { navigate(button.dataset.nav); return; }
  if (button.dataset.category) {
    category = button.dataset.category;
    renderMenu();
    const selected = document.querySelector(".category.active");
    selected?.focus({ preventScroll: true });
    selected?.scrollIntoView({ block: "nearest", inline: "nearest" });
    return;
  }
  if (button.dataset.add) { showItem(button.dataset.add); return; }
  if (pendingOrder() && (button.dataset.remove !== undefined || button.dataset.quantity !== undefined || button.dataset.action === "add-to-cart")) {
    notice("กรุณาส่งออเดอร์เดิมอีกครั้งก่อนแก้ไขตะกร้า"); return;
  }
  if (button.dataset.remove !== undefined) { cart.splice(Number(button.dataset.remove), 1); saveCart(); render(); return; }
  if (button.dataset.quantity !== undefined) {
    const index = Number(button.dataset.quantity);
    if (liveMode && Number(button.dataset.delta) > 0 && cart[index].quantity >= 99) {
      notice("อาหารแต่ละรายการมีได้ไม่เกิน 99 ชิ้น"); return;
    }
    cart[index].quantity += Number(button.dataset.delta);
    if (cart[index].quantity <= 0) cart.splice(index, 1);
    saveCart(); render(); return;
  }
  switch (button.dataset.action) {
    case "close-dialog": dialog.close(); break;
    case "dialog-minus": dialogQuantity = Math.max(1, dialogQuantity - 1); showDialogError(""); updateDialog(); break;
    case "dialog-plus":
      if (liveMode && dialogQuantity >= 99) { showDialogError("อาหารแต่ละรายการมีได้ไม่เกิน 99 ชิ้น"); break; }
      dialogQuantity++; showDialogError(""); updateDialog(); break;
    case "add-to-cart": {
      const options = [
        dialog.querySelector('input[name="size"]:checked')?.value,
        dialog.querySelector('select[name="noodle"]')?.value,
        dialog.querySelector('select[name="broth"]')?.value,
        dialog.querySelector('select[name="protein"]')?.value,
        dialog.querySelector('select[name="spice"]')?.value,
        ...[...dialog.querySelectorAll('input[name="extra"]:checked')].map(item => item.value),
        currentItem.type === "noodle" || currentItem.type === "recommended-noodle" ? "ไข่ลาวาฟรี 1 ฟอง" : null,
      ].filter(Boolean);
      const unitPrice = dialogPrice();
      const existing = cart.find(item => item.id === currentItem.id && JSON.stringify(item.options) === JSON.stringify(options));
      if (liveMode && existing && existing.quantity + dialogQuantity > 99) {
        showDialogError("รวมกับในตะกร้าแล้ว อาหารรายการนี้มีได้ไม่เกิน 99 ชิ้น"); break;
      }
      if (liveMode && !existing && cart.length >= 50) {
        showDialogError("หนึ่งออเดอร์มีได้ไม่เกิน 50 รายการ กรุณาลบรายการในตะกร้าก่อน"); break;
      }
      if (existing) existing.quantity += dialogQuantity;
      else cart.push({ id: currentItem.id, name: currentItem.name, image: currentItem.image, unitPrice, options, quantity: dialogQuantity });
      saveCart(); updateChrome(); dialog.close(); notice("เพิ่มเมนูลงตะกร้าแล้ว"); break;
    }
    case "checkout": if (cart.length && table && !hasUnavailableItems() && !cartLimitError() && (!liveMode || (liveConfigReady && validTableToken))) navigate("checkout"); break;
    case "refresh-orders": refreshLiveOrders(); break;
    case "pay":
      if (!cart.length || !table || hasUnavailableItems()) break;
      if (liveMode) { submitLiveOrder(); break; }
      orders.unshift({ id: Date.now().toString().slice(-6), table, items: cart, total: cartTotal(), createdAt: Date.now() });
      saveOrders(); cart = []; saveCart(); navigate("orders"); break;
  }
}

document.addEventListener("click", event => {
  if (storageError) return;
  try { handleClick(event); }
  catch (error) { if (!(error instanceof StorageError)) throw error; }
});

document.addEventListener("input", event => {
  if (event.target.id === "search") { search = event.target.value; foodCards(); }
  if (["size", "noodle", "protein", "extra"].includes(event.target.name)) { showDialogError(""); updateDialog(); }
});

document.addEventListener("submit", event => {
  if (event.target.id !== "table-form") return;
  event.preventDefault();
  if (storageError) return;
  try {
    const value = event.target.elements.table.value;
    if (!validTable(value)) { notice("กรุณาระบุหมายเลขโต๊ะ 1–999"); return; }
    const unassignedCart = cart;
    table = value;
    if (liveMode && read(pendingKey(), null, validPending)) {
      table = "";
      notice("โต๊ะนี้มีออเดอร์ที่ยังยืนยันผลไม่ได้ กรุณาติดต่อพนักงานก่อนสั่งซ้ำ");
      return;
    }
    const storedCart = read(cartKey(), [], validItems);
    cart = [...storedCart, ...unassignedCart];
    saveCart();
    removeStored("lamoon-cart-unassigned");
    orders = read(ordersKey(), [], validOrders);
    liveOrders = [];
    const url = new URL(location.href);
    url.searchParams.set("table", table);
    history.replaceState(null, "", url);
    render(); notice(`เลือกโต๊ะ ${table} แล้ว`);
  } catch (error) {
    if (!(error instanceof StorageError)) throw error;
  }
});

document.querySelectorAll(".brand, .mobile-brand").forEach(link => link.addEventListener("click", event => { event.preventDefault(); navigate("menu"); }));
setInterval(() => { if (!storageError && screen === "orders") { if (liveMode) refreshLiveOrders(); else if (orders.length) renderOrders(); } }, 5000);
render();
