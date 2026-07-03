/* ---------------------------------------------------------
   ร้านเนื้อสด — ข้อมูลสินค้า
--------------------------------------------------------- */

const ICONS = {
  pork: `<ellipse cx="20" cy="18" rx="7" ry="6"/><ellipse cx="44" cy="18" rx="7" ry="6"/><circle cx="32" cy="34" r="20"/><rect x="24" y="34" width="16" height="10" rx="4"/><circle cx="27" cy="39" r="1.6" fill="currentColor" stroke="none"/><circle cx="37" cy="39" r="1.6" fill="currentColor" stroke="none"/>`,
  beef: `<path d="M10 20 C 16 10, 22 12, 22 20"/><path d="M54 20 C 48 10, 42 12, 42 20"/><ellipse cx="18" cy="26" rx="6" ry="7"/><ellipse cx="46" cy="26" rx="6" ry="7"/><circle cx="32" cy="36" r="18"/>`,
  chicken: `<path d="M26 12 L30 20 L22 20 Z"/><path d="M34 10 L38 19 L30 19 Z"/><path d="M42 12 L46 20 L38 20 Z"/><circle cx="32" cy="34" r="16"/><path d="M46 34 L56 30 L46 40 Z"/>`,
  duck: `<circle cx="28" cy="30" r="16"/><path d="M40 30 C 52 28, 54 34, 40 36 Z"/><path d="M14 18 C 20 8, 28 10, 26 16"/>`,
  goat: `<path d="M12 16 C 10 26, 16 30, 22 26"/><path d="M52 16 C 54 26, 48 30, 42 26"/><circle cx="32" cy="34" r="17"/><path d="M28 48 L32 56 L36 48 Z"/>`,
};

function iconSvg(catId, size) {
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">${ICONS[catId]}</svg>`;
}

const CATEGORIES = [
  {
    id: "pork", name: "หมู", tagline: "เลี้ยงในฟาร์มปิด นุ่มทุกชิ้น", accent: "#B4553F",
    cuts: [
      ["สันคอหมู", 180], ["สันนอกหมู", 220], ["สันในหมู", 250], ["สามชั้นหมู", 200],
      ["ซี่โครงหมู", 190], ["ขาหน้าหมู", 150], ["ขาหลังหมู", 160], ["เนื้อแดงล้วน", 210],
      ["มันแข็งหมู", 90], ["ตับหมู", 120],
    ],
  },
  {
    id: "beef", name: "เนื้อวัว", tagline: "วัวขุนไทย คัดเกรดพรีเมียม", accent: "#7C2430",
    cuts: [
      ["สันคอวัว", 260], ["สันนอกวัว", 340], ["สันในวัว", 420], ["ริบอายวัว", 480],
      ["พื้นท้องวัว", 260], ["สะโพกวัว", 280], ["น่องวัว", 220], ["เอ็นวัว", 180],
      ["ตับวัว", 150], ["ลิ้นวัว", 260],
    ],
  },
  {
    id: "chicken", name: "ไก่", tagline: "ไก่สดส่งตรงทุกเช้า ไม่ผ่านช่องแช่แข็ง", accent: "#C6892F",
    cuts: [
      ["อกไก่", 80], ["สะโพกไก่", 75], ["น่องไก่", 78], ["ปีกไก่", 90],
      ["เนื้อสันในไก่", 110], ["ตับไก่", 60], ["กระเพาะไก่", 70], ["คอไก่", 45],
      ["ตีนไก่", 65], ["หนังไก่", 40],
    ],
  },
  {
    id: "duck", name: "เป็ด", tagline: "เป็ดเนื้อแน่น มันน้อย", accent: "#4B5C43",
    cuts: [
      ["อกเป็ด", 140], ["สะโพกเป็ด", 130], ["ปีกเป็ด", 110], ["ตับเป็ด", 160],
      ["คอเป็ด", 60], ["ตีนเป็ด", 70], ["หนังเป็ด", 55], ["เนื้อเป็ดสับ", 120],
      ["เลือดเป็ด", 40], ["ไส้เป็ด", 65],
    ],
  },
  {
    id: "goat", name: "แพะ", tagline: "แพะขุนกลิ่นอ่อน เนื้อนุ่ม", accent: "#6B4A2B",
    cuts: [
      ["สันคอแพะ", 320], ["สันนอกแพะ", 380], ["สันในแพะ", 420], ["ซี่โครงแพะ", 350],
      ["ขาแพะ", 300], ["เนื้อสับแพะ", 330], ["ตับแพะ", 180], ["ไตแพะ", 170],
      ["หัวใจแพะ", 170], ["สะโพกแพะ", 340],
    ],
  },
].map((cat) => ({
  ...cat,
  cuts: cat.cuts.map(([name, price], i) => ({
    id: `${cat.id}-${i}`,
    categoryId: cat.id,
    categoryName: cat.name,
    name,
    price,
    unit: cat.id === "duck" && name === "เลือดเป็ด" ? "บาท / ถุง" : "บาท / กก.",
  })),
}));

const STEPS = [
  { key: "preparing", label: "กำลังจัดเตรียมสินค้า" },
  { key: "shipping", label: "กำลังจัดส่ง" },
  { key: "delivered", label: "จัดส่งสำเร็จ" },
];

const fmt = (n) => n.toLocaleString("th-TH");

/* ---------------------------------------------------------
   สถานะแอป
--------------------------------------------------------- */

const state = {
  view: "home",
  user: null, // { name, username }
  loginStage: {}, // per-render transient (username/password/error)
  categoryId: null,
  cart: [], // { id, categoryId, categoryName, name, price, unit, qty }
  orders: [], // { id, date, items, total, payment, address, comment, status }
  orderCounter: 1001,
  cartCheckoutStage: {}, // per-render transient (payment/address/comment/error/placed)
};

/* ---------------------------------------------------------
   Cart helpers
--------------------------------------------------------- */

function addToCart(cat, cut) {
  const found = state.cart.find((c) => c.id === cut.id);
  if (found) {
    found.qty += 1;
  } else {
    state.cart.push({ ...cut, qty: 1 });
  }
  render();
}

function decFromCart(id) {
  const item = state.cart.find((c) => c.id === id);
  if (!item) return;
  item.qty -= 1;
  if (item.qty <= 0) {
    state.cart = state.cart.filter((c) => c.id !== id);
  }
  render();
}

function cartCount() {
  return state.cart.reduce((s, i) => s + i.qty, 0);
}

/* ---------------------------------------------------------
   Order helpers
--------------------------------------------------------- */

function placeOrder(payment, address, comment, total) {
  const id = state.orderCounter++;
  const date = new Date().toLocaleString("th-TH", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
  state.orders.unshift({
    id, date, items: state.cart, total, payment, address, comment, status: "preparing",
  });
  state.cart = [];
}

function cancelOrder(id) {
  const o = state.orders.find((o) => o.id === id);
  if (o) o.status = "cancelled";
  render();
}

function advanceOrder(id) {
  const o = state.orders.find((o) => o.id === id);
  if (!o) return;
  const idx = STEPS.findIndex((s) => s.key === o.status);
  const next = STEPS[Math.min(idx + 1, STEPS.length - 1)];
  o.status = next.key;
  render();
}

/* ---------------------------------------------------------
   Auth
--------------------------------------------------------- */

function login(username, password) {
  const clean = username.trim();
  if (!clean || !password.trim()) {
    state.loginStage.error = "กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบ";
    render();
    return;
  }
  const displayName = clean.includes("@") ? clean.split("@")[0] : clean;
  state.user = {
    name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
    username: clean,
  };
  state.loginStage = {};
  state.view = "home";
  render();
}

function fillDemoLogin() {
  state.loginStage.username = "somchai";
  state.loginStage.password = "123456";
  render();
}

function logout() {
  state.user = null;
  state.loginStage = {};
  state.view = "login";
  render();
}

/* ---------------------------------------------------------
   Navigation
--------------------------------------------------------- */

function goHome() { state.view = "home"; render(); }
function openCategory(catId) { state.view = "category"; state.categoryId = catId; render(); }
function goCart() { state.view = "cart"; state.cartCheckoutStage = {}; render(); }
function goOrders() { state.view = "orders"; render(); }
function goProfile() { state.view = "profile"; render(); }

/* ---------------------------------------------------------
   Renderers
--------------------------------------------------------- */

function renderHome() {
  return `
    <div class="view">
      <section class="hero">
        <div class="hero-tag">ตลาดสดออนไลน์ · เปิดทุกวัน 06:00–20:00</div>
        <h1 class="hero-title">เนื้อสดคัดทุกชิ้น<br />ส่งถึงมือภายในวันนี้</h1>
        <p class="hero-sub">เลือกหมวดเนื้อที่ต้องการ แต่ละหมวดมีให้เลือก 10 ส่วน ตัดสดใหม่ทุกเช้า</p>
      </section>

      <h2 class="section-label">หมวดเนื้อสด</h2>
      <div class="category-grid">
        ${CATEGORIES.map((cat) => `
          <button class="category-card" style="--accent:${cat.accent}" data-open-cat="${cat.id}">
            <div class="category-icon">${iconSvg(cat.id, 34)}</div>
            <div class="category-info">
              <div class="category-name">${cat.name}</div>
              <div class="category-tagline">${cat.tagline}</div>
            </div>
            <div class="category-count">10 ส่วน</div>
          </button>
        `).join("")}
      </div>
    </div>
  `;
}

function renderCategory() {
  const cat = CATEGORIES.find((c) => c.id === state.categoryId);
  if (!cat) return renderHome();
  const qtyOf = (id) => state.cart.find((c) => c.id === id)?.qty || 0;

  return `
    <div class="view">
      <div class="page-head">
        <button class="back-btn" id="backBtn" aria-label="ย้อนกลับ">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <div class="page-head-icon" style="--accent:${cat.accent}">${iconSvg(cat.id, 24)}</div>
        <div>
          <div class="page-title">${cat.name}</div>
          <div class="page-sub">${cat.tagline}</div>
        </div>
      </div>

      <div class="cut-list">
        ${cat.cuts.map((cut) => {
          const qty = qtyOf(cut.id);
          return `
            <div class="cut-row">
              <div class="cut-info">
                <div class="cut-name">${cut.name}</div>
                <div class="cut-price">${fmt(cut.price)} <span>${cut.unit}</span></div>
              </div>
              ${qty === 0
                ? `<button class="add-btn" data-add="${cut.id}">เพิ่ม</button>`
                : `<div class="stepper">
                     <button class="step-btn" data-dec="${cut.id}">−</button>
                     <span class="step-val">${qty}</span>
                     <button class="step-btn" data-add="${cut.id}">+</button>
                   </div>`}
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderCart() {
  const stage = state.cartCheckoutStage;

  if (stage.placed) {
    return `
      <div class="view">
        <div class="confirm-box">
          <div class="confirm-icon">✓</div>
          <div class="confirm-title">สั่งซื้อสำเร็จแล้ว</div>
          <div class="confirm-sub">ร้านกำลังจัดเตรียมสินค้าของคุณ ติดตามสถานะได้ที่หน้าประวัติการสั่งซื้อ</div>
          <button class="primary-btn" id="goOrdersBtn">ไปที่ประวัติการสั่งซื้อ</button>
        </div>
      </div>
    `;
  }

  if (state.cart.length === 0) {
    return `
      <div class="view">
        <div class="empty-box">
          <div class="empty-emoji">🧺</div>
          <div class="empty-title">ตะกร้ายังว่างอยู่</div>
          <div class="empty-sub">เลือกเนื้อสดจากหมวดต่าง ๆ เพื่อเริ่มสั่งซื้อ</div>
        </div>
      </div>
    `;
  }

  const groups = {};
  state.cart.forEach((item) => {
    if (!groups[item.categoryId]) groups[item.categoryId] = { name: item.categoryName, items: [] };
    groups[item.categoryId].items.push(item);
  });
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);

  const payment = stage.payment || "cash";
  const address = stage.address || "";
  const comment = stage.comment || "";
  const error = stage.error || "";

  return `
    <div class="view">
      <div class="page-head simple"><div class="page-title">ตะกร้าสินค้า</div></div>

      <div class="cart-groups">
        ${Object.values(groups).map((group) => `
          <div class="cart-group">
            <div class="cart-group-label"><span>${group.name}</span><i></i></div>
            ${group.items.map((item) => `
              <div class="cart-row">
                <div class="cart-row-info">
                  <div class="cart-row-name">${item.name}</div>
                  <div class="cart-row-price">${fmt(item.price)} ${item.unit}</div>
                </div>
                <div class="stepper">
                  <button class="step-btn" data-dec="${item.id}">−</button>
                  <span class="step-val">${item.qty}</span>
                  <button class="step-btn" data-add="${item.id}">+</button>
                </div>
                <div class="cart-row-subtotal">${fmt(item.price * item.qty)} บาท</div>
              </div>
            `).join("")}
          </div>
        `).join("")}
      </div>

      <div class="cart-total-row"><span>ยอดรวมสินค้า</span><strong>${fmt(total)} บาท</strong></div>

      <div class="checkout-card">
        <div class="checkout-label">วิธีชำระเงิน</div>
        <div class="payment-options">
          <button class="pay-opt ${payment === "cash" ? "active" : ""}" data-pay="cash"><span class="pay-icon">💵</span>เงินสด</button>
          <button class="pay-opt ${payment === "transfer" ? "active" : ""}" data-pay="transfer"><span class="pay-icon">🏦</span>เงินโอน</button>
        </div>

        <div class="checkout-label">ที่อยู่จัดส่ง</div>
        <textarea class="field" id="addressField" rows="3" placeholder="บ้านเลขที่ ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์">${address}</textarea>

        <div class="checkout-label">คอมเมนต์เพิ่มเติม (ถ้ามี)</div>
        <textarea class="field" id="commentField" rows="2" placeholder="เช่น ตัดชิ้นเล็กพิเศษ, โทรก่อนส่ง, ฝากไว้ที่ป้อมยาม">${comment}</textarea>

        ${error ? `<div class="field-error">${error}</div>` : ""}

        <button class="primary-btn wide" id="submitOrderBtn">ยืนยันสั่งซื้อ · ${fmt(total)} บาท</button>
      </div>
    </div>
  `;
}

function renderOrders() {
  if (state.orders.length === 0) {
    return `
      <div class="view">
        <div class="page-head simple"><div class="page-title">ประวัติการสั่งซื้อ</div></div>
        <div class="empty-box">
          <div class="empty-emoji">📦</div>
          <div class="empty-title">ยังไม่มีคำสั่งซื้อ</div>
          <div class="empty-sub">เมื่อคุณสั่งซื้อสินค้า รายการจะแสดงที่นี่</div>
          <button class="primary-btn" id="goHomeBtn">เลือกซื้อเนื้อสด</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="view">
      <div class="page-head simple"><div class="page-title">ประวัติการสั่งซื้อ</div></div>
      <div class="order-list">
        ${state.orders.map((order) => {
          const stepIndex = STEPS.findIndex((s) => s.key === order.status);
          const isCancelled = order.status === "cancelled";
          const canCancel = !isCancelled && stepIndex === 0;

          const stepperHtml = isCancelled
            ? `<div class="cancelled-tag">ยกเลิกคำสั่งซื้อแล้ว</div>`
            : `<div class="order-stepper">
                ${STEPS.map((s, i) => `
                  <div class="order-step ${i <= stepIndex ? "done" : ""}">
                    <div class="order-step-dot">${i < stepIndex ? "✓" : i + 1}</div>
                    <div class="order-step-label">${s.label}</div>
                  </div>
                  ${i < STEPS.length - 1 ? `<div class="order-step-line ${i < stepIndex ? "done" : ""}"></div>` : ""}
                `).join("")}
              </div>`;

          return `
            <div class="order-card">
              <div class="order-head">
                <div>
                  <div class="order-id">คำสั่งซื้อ #${order.id}</div>
                  <div class="order-date">${order.date}</div>
                </div>
                <div class="order-total">${fmt(order.total)} บาท</div>
              </div>

              <div class="order-items">
                ${order.items.map((it) => `<div class="order-item-line">${it.name} × ${it.qty}</div>`).join("")}
              </div>

              <div class="order-meta">
                <span>${order.payment === "cash" ? "ชำระเงินสด" : "ชำระโดยการโอน"}</span>
                <span class="dot">·</span>
                <span>${order.address}</span>
              </div>
              ${order.comment ? `<div class="order-comment">“${order.comment}”</div>` : ""}

              ${stepperHtml}

              <div class="order-actions">
                ${!isCancelled ? `
                  <button class="cancel-btn" ${!canCancel ? "disabled" : ""} data-cancel="${order.id}"
                    title="${!canCancel ? "เมื่อเข้าสู่ขั้นตอนจัดส่งแล้วไม่สามารถยกเลิกได้" : ""}">
                    ${canCancel ? "ยกเลิกคำสั่งซื้อ" : "ไม่สามารถยกเลิกได้"}
                  </button>` : "<span></span>"}
                ${!isCancelled && stepIndex < STEPS.length - 1
                  ? `<button class="demo-btn" data-advance="${order.id}">(ทดสอบ) ไปขั้นตอนถัดไป →</button>`
                  : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderLogin() {
  const stage = state.loginStage;
  const username = stage.username || "";
  const password = stage.password || "";
  const error = stage.error || "";

  return `
    <div class="login-view">
      <div class="login-logo"><span class="brand-mark">เนื้อ</span>ร้านเนื้อสด</div>
      <div class="login-subtitle">เข้าสู่ระบบเพื่อเลือกซื้อเนื้อสดคุณภาพ</div>

      <div class="login-card">
        <div class="login-field-label">ชื่อผู้ใช้ หรือ อีเมล</div>
        <input class="login-input" id="loginUsername" type="text" placeholder="เช่น somchai หรือ somchai@email.com" value="${username}" />

        <div class="login-field-label">รหัสผ่าน</div>
        <input class="login-input" id="loginPassword" type="password" placeholder="กรอกรหัสผ่าน" value="${password}" />

        ${error ? `<div class="login-error">${error}</div>` : ""}

        <button class="primary-btn wide" id="loginSubmitBtn" style="margin-top:14px;">เข้าสู่ระบบ</button>
        <button class="login-demo" id="loginDemoBtn">ใช้บัญชีตัวอย่างเพื่อทดลอง</button>
      </div>

      <div class="login-footnote">เมนูสาธิต · ไม่ต้องสมัครสมาชิกจริง กรอกข้อมูลใดก็ได้เพื่อเข้าใช้งาน</div>
    </div>
  `;
}

function renderProfile() {
  const user = state.user;
  const initials = user ? user.name.slice(0, 1).toUpperCase() : "?";
  const orderCount = state.orders.length;
  const cancelledCount = state.orders.filter((o) => o.status === "cancelled").length;

  return `
    <div class="view">
      <div class="page-head simple"><div class="page-title">โปรไฟล์</div></div>

      <div class="profile-header">
        <div class="profile-avatar">${initials}</div>
        <div>
          <div class="profile-name">${user.name}</div>
          <div class="profile-username">${user.username}</div>
        </div>
      </div>

      <div class="profile-stats">
        <div class="profile-stat">
          <div class="profile-stat-value">${orderCount}</div>
          <div class="profile-stat-label">คำสั่งซื้อทั้งหมด</div>
        </div>
        <div class="profile-stat">
          <div class="profile-stat-value">${cancelledCount}</div>
          <div class="profile-stat-label">ยกเลิกแล้ว</div>
        </div>
      </div>

      <div class="profile-menu">
        <div class="profile-menu-item"><span>ประวัติการสั่งซื้อ</span><span>›</span></div>
        <div class="profile-menu-item"><span>ที่อยู่จัดส่ง</span><span>›</span></div>
      </div>

      <button class="logout-btn" id="logoutBtn">ออกจากระบบ</button>
    </div>
  `;
}

/* ---------------------------------------------------------
   Master render + event binding
--------------------------------------------------------- */

function render() {
  const topbar = document.querySelector(".topbar");
  const bottomNav = document.querySelector(".bottom-nav");
  const content = document.getElementById("content");

  if (!state.user) {
    topbar.classList.add("hidden");
    bottomNav.classList.add("hidden");
    content.innerHTML = renderLogin();
    bindLoginEvents();
    return;
  }

  topbar.classList.remove("hidden");
  bottomNav.classList.remove("hidden");

  if (state.view === "home") content.innerHTML = renderHome();
  else if (state.view === "category") content.innerHTML = renderCategory();
  else if (state.view === "cart") content.innerHTML = renderCart();
  else if (state.view === "orders") content.innerHTML = renderOrders();
  else if (state.view === "profile") content.innerHTML = renderProfile();

  // top bar cart badge
  const count = cartCount();
  const badge = document.getElementById("cartBadge");
  badge.textContent = count;
  badge.hidden = count === 0;

  // bottom nav label + active state
  document.getElementById("navCartLabel").textContent = count > 0 ? `ตะกร้า (${count})` : "ตะกร้า";
  ["home", "cart", "orders", "profile"].forEach((v) => {
    document.getElementById("nav" + v[0].toUpperCase() + v.slice(1)).classList.toggle("active", state.view === v);
  });

  bindContentEvents();
}

function bindContentEvents() {
  const content = document.getElementById("content");

  content.querySelectorAll("[data-open-cat]").forEach((el) =>
    el.addEventListener("click", () => openCategory(el.dataset.openCat))
  );

  content.querySelectorAll("[data-add]").forEach((el) =>
    el.addEventListener("click", () => {
      const cutId = el.dataset.add;
      const cat = CATEGORIES.find((c) => c.id === cutId.split("-")[0]);
      const cut = cat.cuts.find((c) => c.id === cutId);
      addToCart(cat, cut);
    })
  );

  content.querySelectorAll("[data-dec]").forEach((el) =>
    el.addEventListener("click", () => decFromCart(el.dataset.dec))
  );

  const backBtn = document.getElementById("backBtn");
  if (backBtn) backBtn.addEventListener("click", goHome);

  const goOrdersBtn = document.getElementById("goOrdersBtn");
  if (goOrdersBtn) goOrdersBtn.addEventListener("click", goOrders);

  const goHomeBtn = document.getElementById("goHomeBtn");
  if (goHomeBtn) goHomeBtn.addEventListener("click", goHome);

  // cart / checkout
  content.querySelectorAll("[data-pay]").forEach((el) =>
    el.addEventListener("click", () => {
      state.cartCheckoutStage.payment = el.dataset.pay;
      render();
    })
  );

  const addressField = document.getElementById("addressField");
  if (addressField) {
    addressField.addEventListener("input", (e) => {
      state.cartCheckoutStage.address = e.target.value;
    });
  }
  const commentField = document.getElementById("commentField");
  if (commentField) {
    commentField.addEventListener("input", (e) => {
      state.cartCheckoutStage.comment = e.target.value;
    });
  }

  const submitOrderBtn = document.getElementById("submitOrderBtn");
  if (submitOrderBtn) {
    submitOrderBtn.addEventListener("click", () => {
      const stage = state.cartCheckoutStage;
      const address = (stage.address || "").trim();
      if (!address) {
        stage.error = "กรุณากรอกที่อยู่จัดส่ง";
        render();
        return;
      }
      const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
      placeOrder(stage.payment || "cash", address, stage.comment || "", total);
      state.cartCheckoutStage = { placed: true };
      render();
    });
  }

  // orders
  content.querySelectorAll("[data-cancel]").forEach((el) =>
    el.addEventListener("click", () => {
      if (el.disabled) return;
      cancelOrder(Number(el.dataset.cancel));
    })
  );
  content.querySelectorAll("[data-advance]").forEach((el) =>
    el.addEventListener("click", () => advanceOrder(Number(el.dataset.advance)))
  );

  // profile
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
}

function bindLoginEvents() {
  const content = document.getElementById("content");
  const usernameField = document.getElementById("loginUsername");
  const passwordField = document.getElementById("loginPassword");

  usernameField.addEventListener("input", (e) => { state.loginStage.username = e.target.value; });
  passwordField.addEventListener("input", (e) => { state.loginStage.password = e.target.value; });

  passwordField.addEventListener("keydown", (e) => {
    if (e.key === "Enter") doLogin();
  });

  document.getElementById("loginSubmitBtn").addEventListener("click", doLogin);
  document.getElementById("loginDemoBtn").addEventListener("click", fillDemoLogin);

  function doLogin() {
    login(state.loginStage.username || "", state.loginStage.password || "");
  }
}

/* ---------------------------------------------------------
   Init
--------------------------------------------------------- */

document.getElementById("brandBtn").addEventListener("click", goHome);
document.getElementById("cartIconBtn").addEventListener("click", goCart);
document.getElementById("navHome").addEventListener("click", goHome);
document.getElementById("navCart").addEventListener("click", goCart);
document.getElementById("navOrders").addEventListener("click", goOrders);
document.getElementById("navProfile").addEventListener("click", goProfile);

render();
