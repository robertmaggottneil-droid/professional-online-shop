const products = [
  { id: "laptop", name: "AeroBook 14 Laptop", subtitle: "14″ display · 16GB memory · 512GB SSD", price: 999, category: "Computers", badge: "Bestseller", image: "assets/laptop.svg" },
  { id: "headphones", name: "Pulse Wireless Headphones", subtitle: "Active noise cancelling · 40-hour battery", price: 249, category: "Audio", badge: "Top rated", image: "assets/headphones.svg" },
  { id: "phone", name: "Nova X Smartphone", subtitle: "6.7″ OLED · 256GB · Pro camera", price: 899, category: "Phones", badge: "New", image: "assets/smartphone.svg" },
  { id: "watch", name: "Active S Smartwatch", subtitle: "Health tracking · GPS · Water resistant", price: 329, category: "Phones", badge: "", image: "assets/smartwatch.svg" },
  { id: "speaker", name: "Studio Mini Speaker", subtitle: "Portable Bluetooth · Deep, clear sound", price: 129, category: "Audio", badge: "", image: "assets/speaker.svg" },
  { id: "tablet", name: "Canvas Pro Tablet", subtitle: "11″ display · 128GB · All-day battery", price: 599, category: "Computers", badge: "Staff pick", image: "assets/tablet.svg" },
  { id: "camera", name: "Snap Compact Camera", subtitle: "24MP sensor · 4K video · Wi-Fi", price: 749, category: "Accessories", badge: "", image: "assets/camera.svg" },
  { id: "keyboard", name: "KeyType Wireless Keyboard", subtitle: "Low-profile keys · Multi-device pairing", price: 89, category: "Accessories", badge: "Great value", image: "assets/keyboard.svg" }
];

// Sample data; replace with the courier's locker list (terminal_id, name, address).
const lockers = [
  { terminal_id: "PUDO-001", name: "Central Station Locker", address: "12 Main Street" },
  { terminal_id: "PUDO-002", name: "Riverside Mall Locker", address: "88 River Road" },
  { terminal_id: "PUDO-003", name: "Northgate Locker", address: "5 Northgate Avenue" }
];
let deliveryMethod = "pudo";
let selectedLockerId = "";

const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const searchPanel = document.querySelector(".search-panel");
const emptyState = document.querySelector(".empty-state");
const cart = new Map();
let activeCategory = "All";
let query = "";
let toastTimer;

const money = (amount) => `$${amount.toFixed(2)}`;

function visibleProducts() {
  const sort = document.querySelector("#sort-products").value;
  let result = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const haystack = `${product.name} ${product.subtitle} ${product.category}`.toLowerCase();
    return matchesCategory && haystack.includes(query);
  });
  if (sort === "price-low") result = [...result].sort((a, b) => a.price - b.price);
  if (sort === "price-high") result = [...result].sort((a, b) => b.price - a.price);
  return result;
}

function renderProducts() {
  const result = visibleProducts();
  grid.innerHTML = result.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to cart">Add to cart&nbsp;&nbsp; +</button>
      </div>
      <div class="product-info">
        <div class="product-meta"><h3 class="product-name">${product.name}</h3><span class="product-price">${money(product.price)}</span></div>
        <p class="product-subtitle">${product.subtitle}</p>
      </div>
    </article>`).join("");
  emptyState.hidden = result.length > 0;
}

function cartQuantity() {
  return [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
}

function renderCart() {
  const items = [...cart.values()];
  const quantity = cartQuantity();
  document.querySelector(".cart-count").textContent = quantity;
  document.querySelector(".drawer-count").textContent = `(${quantity})`;
  document.querySelector(".cart-items").innerHTML = items.map(({ product, quantity: count }) => `
    <article class="cart-item">
      <img src="${product.image}" alt="" />
      <div class="cart-item-info">
        <strong>${product.name}</strong><span>${money(product.price)}</span>
        <div class="quantity-control" aria-label="${product.name} quantity">
          <button data-quantity="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
          <span>${count}</span>
          <button data-quantity="${product.id}" data-change="1" aria-label="Add one ${product.name}">+</button>
        </div>
      </div>
      <span class="cart-item-price">${money(product.price * count)}</span>
    </article>`).join("");
  document.querySelector(".cart-empty").hidden = items.length > 0;
  document.querySelector(".cart-summary").hidden = items.length === 0;
  document.querySelector(".cart-subtotal").textContent = money(items.reduce((sum, item) => sum + item.product.price * item.quantity, 0));
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function openCart() {
  document.querySelector(".cart-drawer").classList.add("is-open");
  document.querySelector(".cart-drawer").setAttribute("aria-hidden", "false");
  document.querySelector(".drawer-backdrop").hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector(".drawer-close").focus();
}

function closeCart() {
  document.querySelector(".cart-drawer").classList.remove("is-open");
  document.querySelector(".cart-drawer").setAttribute("aria-hidden", "true");
  document.querySelector(".drawer-backdrop").hidden = true;
  document.body.classList.remove("drawer-open");
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const current = cart.get(id);
  cart.set(id, { product, quantity: (current?.quantity ?? 0) + 1 });
  renderCart();
  showToast(`${product.name} added to your cart`);
}

document.querySelector(".filter-list").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  activeCategory = chip.dataset.category;
  document.querySelectorAll(".filter-chip").forEach((item) => item.classList.toggle("is-active", item === chip));
  renderProducts();
});

document.querySelector("#sort-products").addEventListener("change", renderProducts);
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});
document.querySelector(".cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const current = cart.get(button.dataset.quantity);
  if (!current) return;
  const quantity = current.quantity + Number(button.dataset.change);
  if (quantity <= 0) cart.delete(button.dataset.quantity);
  else cart.set(button.dataset.quantity, { ...current, quantity });
  renderCart();
});

document.querySelector(".cart-toggle").addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
document.querySelector(".drawer-backdrop").addEventListener("click", closeCart);
document.querySelectorAll(".continue-shopping").forEach((button) => button.addEventListener("click", closeCart));
const lockerSelect = document.querySelector("#locker-select");
lockerSelect.insertAdjacentHTML("beforeend", lockers.map((locker) => `<option value="${locker.terminal_id}">${locker.name} — ${locker.address}</option>`).join(""));
lockerSelect.addEventListener("change", (event) => { selectedLockerId = event.target.value; });
document.querySelectorAll('input[name="deliveryMethod"]').forEach((radio) => radio.addEventListener("change", () => {
  deliveryMethod = radio.value;
  lockerSelect.hidden = deliveryMethod !== "pudo";
}));

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (deliveryMethod === "pudo" && !selectedLockerId) {
    lockerSelect.focus();
    showToast("Please choose a PUDO locker.");
    return;
  }
  showToast("Checkout is not connected yet. Your bag is saved for this visit.");
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    document.querySelector(".main-nav").classList.remove("is-open");
    document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  }
});

document.querySelector(".search-toggle").addEventListener("click", () => {
  searchPanel.hidden = false;
  searchInput.focus();
  searchPanel.scrollIntoView({ behavior: "smooth", block: "center" });
});
document.querySelector(".search-close").addEventListener("click", () => {
  searchInput.value = "";
  query = "";
  searchPanel.hidden = true;
  renderProducts();
});
searchInput.addEventListener("input", () => {
  query = searchInput.value.trim().toLowerCase();
  renderProducts();
});
document.querySelectorAll("[data-nav-category]").forEach((link) => link.addEventListener("click", () => {
  const category = link.dataset.navCategory;
  activeCategory = category;
  document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.toggle("is-active", chip.dataset.category === category));
  renderProducts();
  document.querySelector(".main-nav").classList.remove("is-open");
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
}));
document.querySelector(".menu-toggle").addEventListener("click", (event) => {
  const nav = document.querySelector(".main-nav");
  const isOpen = nav.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});
document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const feedback = document.querySelector(".newsletter-feedback");
  feedback.textContent = "Thanks for signing up. Watch your inbox for your welcome offer.";
  event.currentTarget.reset();
});

renderProducts();
renderCart();
