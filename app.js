const products = [
  { id: "mug", name: "The Everyday Mug", subtitle: "Hand-thrown stoneware · Chalk", price: 32, category: "Home", badge: "Bestseller", image: "assets/mug.svg" },
  { id: "linen", name: "Linen Table Runner", subtitle: "European flax · Natural", price: 58, category: "Textiles", badge: "Small batch", image: "assets/linen.svg" },
  { id: "vase", name: "Sunday Bud Vase", subtitle: "Hand-glazed ceramic · Moss", price: 44, category: "Objects", badge: "", image: "assets/vase.svg" },
  { id: "candle", name: "Slow Morning Candle", subtitle: "Soy wax · Fig & cedar", price: 36, category: "Home", badge: "A favorite", image: "assets/candle.svg" },
  { id: "bowl", name: "Little Things Catchall", subtitle: "Solid oak · Natural finish", price: 48, category: "Objects", badge: "", image: "assets/bowl.svg" },
  { id: "throw", name: "The Sunday Throw", subtitle: "Recycled cotton · Oat", price: 86, category: "Textiles", badge: "Small batch", image: "assets/throw.svg" },
  { id: "tray", name: "Gather Round Tray", subtitle: "Hand-finished ash · Honey", price: 64, category: "Home", badge: "", image: "assets/tray.svg" },
  { id: "vessel", name: "Quiet Hours Vessel", subtitle: "Textured stoneware · Sand", price: 52, category: "Objects", badge: "New", image: "assets/vessel.svg" }
];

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
        <button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to bag">Add to bag&nbsp;&nbsp; +</button>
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
  showToast(`${product.name} added to your bag`);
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
document.querySelector(".checkout-button").addEventListener("click", () => {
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
  feedback.textContent = "Thanks for joining us. Watch your inbox for a little something.";
  event.currentTarget.reset();
});

renderProducts();
renderCart();
