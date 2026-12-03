/* ============================================================
   BK TRADERS - script.js
   ------------------------------------------------------------
   Sections:
     1. BUSINESS CONFIG  -> edit business name, WhatsApp number,
                            phone & email here.
     2. PRODUCTS          -> edit product names, packaging, images
                            and PRICES here.
     3. Cart logic        -> add / remove / qty / localStorage
     4. Rendering         -> product cards + cart drawer
     5. WhatsApp order    -> validate + build message + open wa.me
     6. UI wiring         -> menus, drawer, links, toasts
   ============================================================ */

/* ============================================================
   1. BUSINESS CONFIG  (EDIT THIS SECTION)
   ------------------------------------------------------------
   whatsappNumber : Full international number, digits only,
                    no "+", spaces or hyphens.
                    Kenya numbers start with 254 followed by the
                    9-digit number (drop the leading 0).
                    Example: 0712 345 678 -> 254712345678
   ============================================================ */
const BUSINESS_CONFIG = {
  name: "BK Traders",
  tagline: "Your Trusted Wholesale Supply Partner",
  whatsappNumber: "254776861547",   // <-- replace with your real number
  phoneDisplay: "+254 721716378",  // <-- shown on the website
  email: "kipkosgeib1@gmail.com",     // <-- replace with your real email
  location: "Kenya",
};

/* ============================================================
   2. PRODUCTS  (EDIT THIS SECTION)
   ------------------------------------------------------------
   Each product has:
     id        : unique key (used by the cart, do not change)
     name      : product name
     desc      : short description (size)
     pack      : packaging text
     image     : path inside assets/images
     price     : wholesale price in KES.
                 Set to 0 (zero) while the price is not yet decided.
                 The site will display "Price on request" and the
                 cart total will show "To be confirmed" until you
                 enter a real number here.
                 Example: price: 150
   ============================================================ */
const PRODUCTS = [
  {
    id: "sunlight-soap-30g",
    name: "Sunlight Soap",
    desc: "Sunlight 30g",
    pack: "1 Dozen",
    image: "assets/images/sunlight-soap.jpg",
    price: 110, // TODO: enter actual wholesale price in KES (e.g. 150)
  },
  {
    id: "chebut-tea-50g",
    name: "Chebut Tea",
    desc: "Chebut Tea 50g",
    pack: "1 Packet",
    image: "assets/images/chebut-tea-50g.jpg",
    price: 17, // TODO: enter actual wholesale price in KES
  },
  {
    id: "chebut-tea-100g",
    name: "Chebut Tea",
    desc: "Chebut Tea 100g",
    pack: "1 Packet",
    image: "assets/images/chebut-tea-100g.jpg",
    price: 35, // TODO: enter actual wholesale price in KES
  },
  {
    id: "mbogo-tea-25g",
    name: "Mbogo Tea",
    desc: "Mbogo Tea 25g",
    pack: "1 Dozen",
    image: "assets/images/mbogo-tea-25g.png",
    price: 90, // TODO: enter actual wholesale price in KES
  },
  {
    id: "sossi-brown-35g",
    name: "Sossi Brown",
    desc: "Sossi Brown 35g",
    pack: "1 Dozen",
    image: "assets/images/sossi-brown-35g.jpg",
    price: 240, // TODO: enter actual wholesale price in KES
  },
];

/* ============================================================
   3. CART STATE & PERSISTENCE (localStorage)
   ============================================================ */
const STORAGE_KEY = "bktraders_cart_v1";

/** Cart is an array of { id: string, qty: number } */
let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    // basic validation
    if (!Array.isArray(data)) return [];
    return data
      .filter((i) => i && typeof i.id === "string" && PRODUCTS.some((p) => p.id === i.id))
      .map((i) => ({ id: i.id, qty: Number.isFinite(i.qty) && i.qty > 0 ? Math.floor(i.qty) : 1 }));
  } catch (e) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {
    /* localStorage may be unavailable (private mode) - ignore */
  }
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

/** Total number of individual units (for the cart badge). */
function cartItemCount() {
  return cart.reduce((n, i) => n + i.qty, 0);
}

/** True if any item in the cart has no price set yet. */
function hasUnsetPrices() {
  return cart.some((i) => (getProduct(i.id)?.price || 0) <= 0);
}

/** Sum of (price * qty) across the cart. */
function cartTotal() {
  return cart.reduce((sum, i) => {
    const p = getProduct(i.id);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
}

/* ---------- Price helpers ---------- */
function formatPrice(price) {
  if (!price || price <= 0) return "Price on request";
  return "KES " + Number(price).toLocaleString("en-KE");
}
function formatLine(price, qty) {
  if (!price || price <= 0) return "TBC";
  return "KES " + Number(price * qty).toLocaleString("en-KE");
}

/* ---------- Cart mutations ---------- */
function addToCart(id) {
  const existing = cart.find((i) => i.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  renderCart();
  updateCartBadge();
  const p = getProduct(id);
  showToast(p ? `${p.name} added to cart` : "Added to cart");
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta); // minimum 1
  saveCart();
  renderCart();
  updateCartBadge();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
  updateCartBadge();
}

function clearCart(silent) {
  cart = [];
  saveCart();
  renderCart();
  updateCartBadge();
  if (!silent) showToast("Cart cleared");
}

/* ============================================================
   4. RENDERING
   ============================================================ */

/** Build the product grid. */
function renderProducts() {
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map((p) => {
    const priceTbc = !p.price || p.price <= 0;
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-media">
          <span class="product-badge">${escapeHtml(p.pack)}</span>
          <img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name + " - " + p.desc)}" loading="lazy" />
        </div>
        <div class="product-body">
          <h3 class="product-name">${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.desc)}</p>
          <span class="product-pack">Packaging: ${escapeHtml(p.pack)}</span>
          <div class="product-price ${priceTbc ? "tbc" : ""}">
            ${formatPrice(p.price)}
            ${priceTbc ? "" : '<span class="unit">per ' + escapeHtml(p.pack.toLowerCase()) + "</span>"}
          </div>
          <button class="btn-add" data-add="${p.id}" aria-label="Add ${escapeAttr(p.name)} to cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add to Cart
          </button>
        </div>
      </article>`;
  }).join("");

  // Attach add-to-cart listeners
  grid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = btn.getAttribute("data-add");
      addToCart(id);
      // quick "added" feedback
      btn.classList.add("added");
      const label = btn;
      const original = label.innerHTML;
      label.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Added';
      clearTimeout(btn._t);
      btn._t = setTimeout(() => {
        btn.classList.remove("added");
        label.innerHTML = original;
      }, 1200);
    });
  });
}

/** Update the small badge in the nav. */
function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const count = cartItemCount();
  badge.textContent = String(count);
  badge.classList.toggle("is-zero", count === 0);
}

/** Render the inside of the cart drawer. */
function renderCart() {
  const itemsWrap = document.getElementById("cart-items");
  const emptyWrap = document.getElementById("cart-empty");
  const formWrap = document.getElementById("cart-form");
  const footWrap = document.getElementById("drawer-foot");
  const sumCount = document.getElementById("summary-count");
  const sumTotal = document.getElementById("summary-total");
  const priceNote = document.getElementById("price-note");
  if (!itemsWrap) return;

  const isEmpty = cart.length === 0;

  // toggle visibility
  emptyWrap.hidden = !isEmpty;
  itemsWrap.hidden = isEmpty;
  formWrap.hidden = isEmpty;
  footWrap.hidden = isEmpty;

  if (isEmpty) {
    itemsWrap.innerHTML = "";
    return;
  }

  // build item rows
  itemsWrap.innerHTML = cart
    .map((item) => {
      const p = getProduct(item.id);
      if (!p) return "";
      const lineTbc = !p.price || p.price <= 0;
      return `
        <div class="cart-item" data-id="${p.id}">
          <div class="ci-thumb">
            <img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" />
          </div>
          <div class="ci-info">
            <span class="ci-name">${escapeHtml(p.name)} <span style="color:var(--muted);font-weight:400">(${escapeHtml(p.desc)})</span></span>
            <span class="ci-pack">${escapeHtml(p.pack)}</span>
            <div class="ci-bottom">
              <div class="qty-stepper" role="group" aria-label="Quantity">
                <button data-qty-down="${p.id}" aria-label="Decrease quantity">&minus;</button>
                <span class="qty-val">${item.qty}</span>
                <button data-qty-up="${p.id}" aria-label="Increase quantity">&plus;</button>
              </div>
              <span class="ci-lineprice ${lineTbc ? "tbc" : ""}">${formatLine(p.price, item.qty)}</span>
            </div>
            <button class="ci-remove" data-remove="${p.id}" aria-label="Remove ${escapeAttr(p.name)} from cart">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
              Remove
            </button>
          </div>
        </div>`;
    })
    .join("");

  // summary
  const total = cartTotal();
  const unset = hasUnsetPrices();
  if (sumCount) sumCount.textContent = String(cartItemCount());
  if (sumTotal) {
    sumTotal.textContent = unset ? "To be confirmed" : "KES " + total.toLocaleString("en-KE");
    sumTotal.classList.toggle("tbc", unset);
  }
  if (priceNote) priceNote.hidden = !unset;

  // wire up item controls (delegate via direct binding on re-render)
  itemsWrap.querySelectorAll("[data-qty-up]").forEach((b) =>
    b.addEventListener("click", () => changeQty(b.getAttribute("data-qty-up"), 1))
  );
  itemsWrap.querySelectorAll("[data-qty-down]").forEach((b) =>
    b.addEventListener("click", () => changeQty(b.getAttribute("data-qty-down"), -1))
  );
  itemsWrap.querySelectorAll("[data-remove]").forEach((b) =>
    b.addEventListener("click", () => removeFromCart(b.getAttribute("data-remove")))
  );
}

/* ============================================================
   5. WHATSAPP ORDER
   ============================================================ */
const WA_GENERAL_MSG = `Hello ${BUSINESS_CONFIG.name}, I would like to place a wholesale order. Please assist.`;

/** Build the wa.me URL for a general chat (used by nav/contact/floating buttons). */
function buildGeneralWhatsAppUrl() {
  return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(WA_GENERAL_MSG)}`;
}

/** Build the full order WhatsApp message and return the wa.me URL. */
function buildOrderWhatsAppUrl(customer) {
  const lines = [];
  lines.push(`*${BUSINESS_CONFIG.name.toUpperCase()} - WHOLESALE ORDER*`);
  lines.push("------------------------------");
  lines.push(`Customer: ${customer.name}`);
  lines.push(`Phone: ${customer.phone}`);
  lines.push(`Location: ${customer.location}`);
  lines.push("------------------------------");
  lines.push("*Order Items:*");

  cart.forEach((item, idx) => {
    const p = getProduct(item.id);
    if (!p) return;
    const unit = p.price > 0 ? "KES " + Number(p.price).toLocaleString("en-KE") : "TBC";
    const line = p.price > 0 ? "KES " + Number(p.price * item.qty).toLocaleString("en-KE") : "TBC";
    lines.push(
      `${idx + 1}. ${p.name} (${p.desc}) - ${p.pack}\n   Qty: ${item.qty} x ${unit} = ${line}`
    );
  });

  lines.push("------------------------------");
  const total = cartTotal();
  const unset = hasUnsetPrices();
  lines.push(`*Total: ${unset ? "To be confirmed with " + BUSINESS_CONFIG.name : "KES " + total.toLocaleString("en-KE")}*`);

  if (customer.notes && customer.notes.trim()) {
    lines.push("------------------------------");
    lines.push(`Instructions: ${customer.notes.trim()}`);
  }

  lines.push("------------------------------");
  lines.push("Order sent via " + BUSINESS_CONFIG.name + " website.");

  const message = lines.join("\n");
  return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ---------- Validation ---------- */
function validateCustomer() {
  const fields = [
    { id: "cust-name", key: "name", label: "Shop / Customer Name" },
    { id: "cust-phone", key: "phone", label: "Phone Number" },
    { id: "cust-location", key: "location", label: "Delivery Location" },
  ];
  const customer = {};
  let firstInvalid = null;

  fields.forEach((f) => {
    const input = document.getElementById(f.id);
    const errEl = document.getElementById("err-" + (f.id === "cust-name" ? "name" : f.id === "cust-phone" ? "phone" : "location"));
    const val = (input?.value || "").trim();
    input?.classList.remove("invalid");
    if (errEl) errEl.textContent = "";

    if (!val) {
      input?.classList.add("invalid");
      if (errEl) errEl.textContent = `${f.label} is required.`;
      if (!firstInvalid) firstInvalid = input;
    } else if (f.key === "phone" && !/^[0-9+\-\s()]{7,}$/.test(val)) {
      input?.classList.add("invalid");
      if (errEl) errEl.textContent = "Please enter a valid phone number.";
      if (!firstInvalid) firstInvalid = input;
    } else {
      customer[f.key] = val;
    }
  });

  // notes (optional)
  const notesEl = document.getElementById("cust-notes");
  if (notesEl) customer.notes = notesEl.value;

  return { ok: !firstInvalid, customer, firstInvalid };
}

/** Handler for the "Place Order via WhatsApp" button. */
function placeOrder() {
  if (cart.length === 0) {
    showToast("Your cart is empty.", true);
    return;
  }
  const { ok, customer, firstInvalid } = validateCustomer();
  if (!ok) {
    showToast("Please fill in all required details.", true);
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  // Build and open WhatsApp - NOTE: the order is only actually
  // sent once the customer presses "Send" inside WhatsApp.
  const url = buildOrderWhatsAppUrl(customer);
  window.open(url, "_blank", "noopener,noreferrer");
  showToast("Opening WhatsApp... press Send to confirm your order.");
}

/* ============================================================
   6. UI WIRING
   ============================================================ */

/** Open / close the cart drawer. */
function openCart() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("drawer-overlay");
  if (!drawer || !overlay) return;
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  overlay.hidden = false;
  // force reflow then show for transition
  requestAnimationFrame(() => overlay.classList.add("show"));
  document.body.classList.add("no-scroll");
}
function closeCart() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("drawer-overlay");
  if (!drawer || !overlay) return;
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  overlay.classList.remove("show");
  document.body.classList.remove("no-scroll");
  // hide overlay after transition
  setTimeout(() => {
    if (!drawer.classList.contains("open")) overlay.hidden = true;
  }, 250);
}

/** Mobile menu toggle. */
function toggleMobileMenu(force) {
  const menu = document.getElementById("mobile-menu");
  const btn = document.getElementById("menu-toggle");
  if (!menu || !btn) return;
  const open = force === undefined ? !menu.classList.contains("open") : force;
  menu.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
}

/** Lightweight toast. */
let toastTimer = null;
function showToast(message, isError) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.toggle("error", !!isError);
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => (toast.hidden = true), 250);
  }, 2600);
}

/** Wire all general WhatsApp links to the configured number. */
function wireWhatsAppLinks() {
  const ids = ["hero-whatsapp-btn", "contact-whatsapp-btn", "footer-whatsapp-btn", "wa-float"];
  const url = buildGeneralWhatsAppUrl();
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.setAttribute("href", url);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });

  // Display business contact info on the page
  const phoneEls = [document.getElementById("contact-phone"), document.getElementById("footer-phone")];
  phoneEls.forEach((el) => el && (el.textContent = BUSINESS_CONFIG.phoneDisplay));
  const emailEls = [document.getElementById("contact-email"), document.getElementById("footer-email")];
  emailEls.forEach((el) => el && (el.textContent = BUSINESS_CONFIG.email));
}

/* ---------- Tiny HTML escapers (prevent broken markup) ---------- */
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}
function escapeAttr(s) {
  return escapeHtml(s);
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  updateCartBadge();
  wireWhatsAppLinks();

  // Cart open / close
  document.getElementById("cart-open-btn")?.addEventListener("click", openCart);
  document.getElementById("cart-close-btn")?.addEventListener("click", closeCart);
  document.getElementById("drawer-overlay")?.addEventListener("click", closeCart);

  // Clear cart
  document.getElementById("clear-cart-btn")?.addEventListener("click", () => {
    if (cart.length === 0) return;
    if (confirm("Clear all items from your cart?")) clearCart();
  });

  // Place order
  document.getElementById("place-order-btn")?.addEventListener("click", placeOrder);

  // Mobile menu
  document.getElementById("menu-toggle")?.addEventListener("click", () => toggleMobileMenu());
  document.querySelectorAll(".mobile-menu a").forEach((a) =>
    a.addEventListener("click", () => toggleMobileMenu(false))
  );

  // Close drawer / menu on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCart();
      toggleMobileMenu(false);
    }
  });

  // Clear field error as the user types
  ["cust-name", "cust-phone", "cust-location"].forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener("input", () => {
      input.classList.remove("invalid");
      const errId = "err-" + id.replace("cust-", "");
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = "";
    });
  });
});
