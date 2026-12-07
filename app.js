const products = [
  { id: "f06", name: "F06 Smart Glasses Open Ear Bluetooth Sunglasses for Men Women", subtitle: "Bluetooth 5.3 · Touch control · UV filtered lenses", price: 249, currency: "ZAR", category: "Accessories", badge: "", image: "assets/f06-glasses.jpg" },
  { id: "a9", name: "Airpods A9 Pro Anc Touch Screen Display Earbuds - White", subtitle: "Active noise cancellation · Touch screen · 360° surround sound", price: 279, currency: "ZAR", category: "Audio", badge: "New", image: "assets/a9-earbuds.webp" },
  { id: "t900", name: "T900 Ultra Big Smart Watch", subtitle: "2.0-inch HD display · Fitness tracking · Bluetooth calling", price: 229, currency: "ZAR", category: "Phones", badge: "New", image: "assets/t900-watch-white.webp" },
  { id: "selfie-stick", name: "Bluetooth Selfie Stick Tripod with Wireless Remote – Extendable 1m Phone Stand", subtitle: "3-in-1 selfie stick and tripod · Bluetooth remote · Adjustable fill light", price: 89, currency: "ZAR", category: "Accessories", badge: "New", image: "assets/selfie-stick-main.jpg" },
  { id: "g96", name: "G96 4k Smart Tv Stick Android 14 Atv Os Top Set Box Allwinner H313 2gb16gb 2.4g/5g Wifi Bluetooth", subtitle: "Android 14 · Allwinner H313 · 4K · 2GB RAM + 16GB storage", price: 649, currency: "ZAR", category: "TV sticks", badge: "New", image: "assets/g96-tv-stick-main.jpg" },
  { id: "gts1767", name: "Charging Solar Panel & Greatnice Wireless Speaker Gts-1767 Mp3 With Charging Solar Panel & Flash Light", subtitle: "Portable wireless audio · Solar charging · Flashlight · USB and TF playback", price: 199, currency: "ZAR", category: "Audio", badge: "New", image: "assets/gts-1767-speaker.webp" },
  { id: "d21", name: "D21 Smartwatch with Earbuds & 2 Straps", subtitle: "Smartwatch and earbuds bundle · Bluetooth 5.3 · IPS screen", price: 379, currency: "ZAR", category: "Phones", badge: "New", image: "assets/d21-watch-set-promo.png" },
  { id: "m88", name: "M88 Plus In-ear Bluetooth Handsfree Earphones with Charging Case Black", subtitle: "Bluetooth 5.2 · LED charging case · Waterproof earbuds", price: 149, currency: "ZAR", category: "Audio", badge: "New", image: "assets/m88-earbuds-main.jpg" },
  { id: "magnetic-cable", name: "Magnetic 3 in 1 Luminous Type-c Fast 2M Charging Cable Data Cord for Apple/Android Mobile Phone", subtitle: "2 metre magnetic cable · 3A fast charging · Type-C, Micro-USB and Apple connectors", price: 79, currency: "ZAR", category: "Accessories", badge: "New", image: "assets/magnetic-cable-main.png" },
  { id: "phone", name: "Nova X Smartphone", subtitle: "6.7″ OLED · 256GB · Pro camera", price: 899, category: "Phones", badge: "New", image: "assets/smartphone.svg" },
  { id: "watch", name: "Active S Smartwatch", subtitle: "Health tracking · GPS · Water resistant", price: 329, category: "Phones", badge: "", image: "assets/smartwatch.svg" },
  { id: "speaker", name: "Studio Mini Speaker", subtitle: "Portable Bluetooth · Deep, clear sound", price: 129, category: "Audio", badge: "", image: "assets/speaker.svg" },
  { id: "tablet", name: "Canvas Pro Tablet", subtitle: "11″ display · 128GB · All-day battery", price: 599, category: "Computers", badge: "Staff pick", image: "assets/tablet.svg" },
  { id: "camera", name: "Snap Compact Camera", subtitle: "24MP sensor · 4K video · Wi-Fi", price: 749, category: "Accessories", badge: "", image: "assets/camera.svg" },
  { id: "keyboard", name: "KeyType Wireless Keyboard", subtitle: "Low-profile keys · Multi-device pairing", price: 89, category: "Accessories", badge: "Great value", image: "assets/keyboard.svg" }
];

let deliveryMethod = "pudo";
let pudoLockers = [];
let selectedLocker = null;
let selectedPudoRate = null;
let lockerLoadState = "loading";
let rateRequest = 0;

const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const searchPanel = document.querySelector(".search-panel");
const emptyState = document.querySelector(".empty-state");
const cart = new Map();
let activeCategory = "All";
let query = "";
let toastTimer;

const money = (amount, currency = "USD") => currency === "ZAR" ? `R${amount.toFixed(2)}` : `$${amount.toFixed(2)}`;

const heroShowcase = document.querySelector(".hero-showcase");
const heroImages = [...heroShowcase.querySelectorAll(".hero-image")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let heroIndex = 0;
let heroTimer;

function renderHeroShowcase() {
  const currentImage = heroImages.find((image) => image.classList.contains("is-current"));
  const nextImage = heroImages[heroIndex];
  if (currentImage && currentImage !== nextImage) {
    currentImage.classList.remove("is-current");
    currentImage.classList.add("is-leaving");
  }
  nextImage.classList.add("is-current");
}

heroImages.forEach((image) => {
  image.addEventListener("transitionend", (event) => {
    if (event.propertyName === "transform") image.classList.remove("is-leaving");
  });
});

function updateHeroMotion() {
  clearInterval(heroTimer);
  if (reducedMotion.matches) {
    heroImages.forEach((image) => image.classList.remove("is-leaving"));
  }
  if (!reducedMotion.matches) {
    heroTimer = setInterval(() => {
      if (!heroShowcase.getClientRects().length) return;
      heroIndex = (heroIndex + 1) % heroImages.length;
      renderHeroShowcase();
    }, 4000);
  }
}
renderHeroShowcase();
reducedMotion.addEventListener("change", updateHeroMotion);
updateHeroMotion();

function visibleProducts() {
  const sort = document.querySelector("#sort-products").value;
  let result = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const haystack = `${product.name} ${product.subtitle} ${product.category}`.toLowerCase();
    return matchesCategory && haystack.includes(query);
  });
  if (sort === "price-low" || sort === "price-high") {
    result = [...result].sort((a, b) =>
      (a.currency || "USD").localeCompare(b.currency || "USD") ||
      (sort === "price-low" ? a.price - b.price : b.price - a.price)
    );
  }
  return result;
}

function renderProducts() {
  const result = visibleProducts();
  grid.innerHTML = result.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        ${["f06", "a9", "t900", "selfie-stick", "g96", "gts1767", "d21", "m88", "magnetic-cable"].includes(product.id) ? `<a href="#product-${product.id}" aria-label="View ${product.name}"><img class="product-image contain-image" src="${product.image}" alt="${product.name}" loading="lazy" /></a>` : `<img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" />`}
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        ${["f06", "a9", "t900", "selfie-stick", "g96", "gts1767", "d21", "m88", "magnetic-cable"].includes(product.id) ? `<a class="quick-add" href="#product-${product.id}" aria-label="View ${product.name} details">View details&nbsp;&nbsp; →</a>` : `<button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to cart">Add to cart&nbsp;&nbsp; +</button>`}
      </div>
      <div class="product-info">
        <div class="product-meta"><h3 class="product-name">${["f06", "a9", "t900", "selfie-stick", "g96", "gts1767", "d21", "m88", "magnetic-cable"].includes(product.id) ? `<a href="#product-${product.id}">${product.name}</a>` : product.name}</h3><span class="product-price">${money(product.price, product.currency)}</span></div>
        <p class="product-subtitle">${product.subtitle}</p>
      </div>
    </article>`).join("");
  emptyState.hidden = result.length > 0;
}

function cartQuantity() {
  return [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
}

const lockerSearch = document.querySelector("#locker-search");
const lockerResults = document.querySelector("#locker-results");
const lockerSelection = document.querySelector("#locker-selection");
const pudoRates = document.querySelector("#pudo-rates");
const randMoney = (amount) => new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR" }).format(amount);

function lockerText(locker) {
  return `${locker.name || ""} ${locker.address || ""} ${locker.place?.town || ""} ${locker.place?.postalCode || ""}`.toLowerCase();
}

function showLockerResults() {
  if (lockerLoadState !== "ready") return;
  const term = lockerSearch.value.trim().toLowerCase();
  lockerResults.replaceChildren();
  if (term.length < 2) {
    lockerResults.textContent = "Enter at least 2 letters to search lockers.";
    return;
  }
  const matches = pudoLockers.filter((locker) => lockerText(locker).includes(term)).slice(0, 12);
  if (!matches.length) {
    lockerResults.textContent = "No lockers found for that town or suburb.";
    return;
  }
  matches.forEach((locker) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "locker-result";
    const title = document.createElement("strong");
    title.textContent = locker.name || "PUDO locker";
    const address = document.createElement("span");
    address.textContent = `${locker.address || ""}${locker.place?.town ? ` · ${locker.place.town}` : ""}`;
    const hours = document.createElement("small");
    const todayHours = Array.isArray(locker.openinghours) ? locker.openinghours[0] : null;
    hours.textContent = todayHours ? `Hours vary · example ${todayHours.open_time}–${todayHours.close_time}` : `Locker code ${locker.code}`;
    button.append(title, address, hours);
    button.addEventListener("click", () => chooseLocker(locker));
    lockerResults.append(button);
  });
}

async function loadPudoLockers() {
  if (location.hostname.endsWith(".github.io")) {
    lockerLoadState = "unavailable";
    lockerResults.textContent = "PUDO locker search is unavailable on this demo. It requires a PHP host and courier configuration.";
    return;
  }
  lockerResults.textContent = "Loading PUDO lockers…";
  try {
    const response = await fetch("api/pudo.php?resource=lockers");
    if (!response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("PUDO locker search requires a configured PHP server.");
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load PUDO lockers.");
    pudoLockers = Array.isArray(data) ? data : (data.lockers || data.data);
    if (!Array.isArray(pudoLockers)) throw new Error("PUDO returned an unexpected locker list.");
    pudoLockers = pudoLockers.filter((locker) => locker && typeof locker === "object" && locker.code);
    lockerLoadState = "ready";
    lockerResults.textContent = "Enter a town or suburb to find a locker.";
    if (lockerSearch.value.trim().length >= 2) showLockerResults();
  } catch (error) {
    lockerLoadState = "unavailable";
    lockerResults.textContent = error.message || "PUDO lockers could not be loaded. Please try again later.";
  }
}

async function chooseLocker(locker) {
  const request = ++rateRequest;
  selectedLocker = locker;
  selectedPudoRate = null;
  document.querySelector(".shipping-row").hidden = true;
  lockerSelection.textContent = `Selected: ${locker.name} — ${locker.address}`;
  pudoRates.textContent = "Loading current parcel size prices…";
  try {
    const response = await fetch("api/pudo.php?resource=rates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ terminalId: locker.code })
    });
    const data = await response.json();
    if (request !== rateRequest) return;
    if (!response.ok) throw new Error(data.error || "Could not get PUDO prices.");
    const rates = Array.isArray(data) ? data : data.rates;
    if (!Array.isArray(rates)) throw new Error("PUDO returned an unexpected rate list.");
    renderPudoRates(rates);
  } catch (error) {
    if (request !== rateRequest) return;
    pudoRates.textContent = error.message || "PUDO prices are unavailable right now.";
  }
}

function renderPudoRates(rates) {
  pudoRates.replaceChildren();
  const lockerRates = rates.filter((rate) => rate && String(rate.service_level?.code || "").startsWith("D2L") && rate.rate !== null && rate.rate !== "" && Number.isFinite(Number(rate.rate)) && Number(rate.rate) >= 0);
  if (!lockerRates.length) {
    pudoRates.textContent = "No parcel sizes are available for this locker right now.";
    return;
  }
  const heading = document.createElement("strong");
  heading.className = "rates-heading";
  heading.textContent = "Choose parcel size";
  pudoRates.append(heading);
  lockerRates.forEach((rate) => {
    const level = rate.service_level || {};
    const amount = Number(rate.rate);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pudo-rate";
    const size = document.createElement("strong");
    size.textContent = level.box_type_name || level.name || level.code;
    const details = document.createElement("span");
    const dimensions = level.dimensions;
    details.textContent = dimensions ? `${dimensions.length} × ${dimensions.width} × ${dimensions.height} cm · up to ${dimensions.weight} kg` : (level.description || level.code);
    const price = document.createElement("b");
    price.textContent = randMoney(amount);
    button.append(size, details, price);
    button.addEventListener("click", () => {
      selectedPudoRate = rate;
      pudoRates.querySelectorAll(".pudo-rate").forEach((item) => item.classList.toggle("is-selected", item === button));
      document.querySelector("#shipping-price").textContent = randMoney(amount);
      document.querySelector(".shipping-row").hidden = deliveryMethod !== "pudo";
    });
    pudoRates.append(button);
  });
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
        <strong>${product.name}</strong><span>${money(product.price, product.currency)}</span>
        <div class="quantity-control" aria-label="${product.name} quantity">
          <button data-quantity="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
          <span>${count}</span>
          <button data-quantity="${product.id}" data-change="1" aria-label="Add one ${product.name}">+</button>
        </div>
      </div>
      <span class="cart-item-price">${money(product.price * count, product.currency)}</span>
    </article>`).join("");
  document.querySelector(".cart-empty").hidden = items.length > 0;
  document.querySelector(".cart-summary").hidden = items.length === 0;
  const totals = new Map();
  items.forEach(({ product, quantity: count }) => {
    const currency = product.currency || "USD";
    totals.set(currency, (totals.get(currency) || 0) + product.price * count);
  });
  document.querySelector(".cart-subtotal").textContent = [...totals].map(([currency, total]) => `${currency}: ${money(total, currency)}`).join(" · ");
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
lockerSearch.addEventListener("input", showLockerResults);
loadPudoLockers();
document.querySelectorAll('input[name="deliveryMethod"]').forEach((radio) => radio.addEventListener("change", () => {
  deliveryMethod = radio.value;
  document.querySelector("#pudo-picker").hidden = deliveryMethod !== "pudo";
  document.querySelector(".shipping-row").hidden = deliveryMethod !== "pudo" || !selectedPudoRate;
}));

document.querySelector(".checkout-button").addEventListener("click", () => {
  if (deliveryMethod === "pudo" && !selectedLocker) {
    lockerSearch.focus();
    showToast(lockerLoadState === "ready" ? "Search for and choose a PUDO locker." : "PUDO locker search is unavailable.");
    return;
  }
  if (deliveryMethod === "pudo" && !selectedPudoRate) {
    showToast("Choose a parcel size and delivery price first.");
    return;
  }
  try {
    if (deliveryMethod === "pudo") {
      localStorage.setItem("novatech-pudo-checkout", JSON.stringify({
        lockerCode: selectedLocker.code,
        lockerName: selectedLocker.name,
        lockerAddress: selectedLocker.address,
        serviceLevelCode: selectedPudoRate.service_level.code,
        serviceLevelName: selectedPudoRate.service_level.name,
        shippingPriceZar: Number(selectedPudoRate.rate)
      }));
    } else {
      localStorage.removeItem("novatech-pudo-checkout");
    }
  } catch (error) {
    showToast("Could not save your delivery selection on this device.");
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
  if (productDetailPages.some((page) => page.id === location.hash.slice(1))) {
    location.hash = "#shop";
    renderPage();
  }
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

const productDetailPages = [...document.querySelectorAll(".product-detail")];
const storefrontSections = [...document.querySelectorAll("main > section:not(.product-detail)")];
function renderPage() {
  const activeProductPage = location.hash.slice(1);
  const showingProduct = productDetailPages.some((page) => page.id === activeProductPage);
  productDetailPages.forEach((page) => { page.hidden = page.id !== activeProductPage; });
  storefrontSections.forEach((section) => { section.hidden = showingProduct; });
  if (showingProduct) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", renderPage);
document.querySelector("#f06-add").addEventListener("click", () => {
  addToCart("f06");
  openCart();
});
document.querySelector("#a9-add").addEventListener("click", () => {
  addToCart("a9");
  openCart();
});
document.querySelector("#t900-add").addEventListener("click", () => {
  addToCart("t900");
  openCart();
});
document.querySelector("#selfie-stick-add").addEventListener("click", () => {
  addToCart("selfie-stick");
  openCart();
});
document.querySelector("#g96-add").addEventListener("click", () => {
  addToCart("g96");
  openCart();
});
document.querySelector("#gts1767-add").addEventListener("click", () => {
  addToCart("gts1767");
  openCart();
});
document.querySelector("#d21-add").addEventListener("click", () => {
  addToCart("d21");
  openCart();
});
document.querySelector("#m88-add").addEventListener("click", () => {
  addToCart("m88");
  openCart();
});
document.querySelector("#magnetic-cable-add").addEventListener("click", () => {
  addToCart("magnetic-cable");
  openCart();
});
document.querySelectorAll(".f06-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#f06-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".f06-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".a9-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#a9-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".a9-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".t900-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#t900-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".t900-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".selfie-stick-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#selfie-stick-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".selfie-stick-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".g96-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#g96-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".g96-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".gts1767-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#gts1767-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".gts1767-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".d21-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#d21-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".d21-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".m88-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#m88-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".m88-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});
document.querySelectorAll(".magnetic-cable-thumbnail").forEach((button) => {
  button.addEventListener("click", () => {
    const image = document.querySelector("#magnetic-cable-main-image");
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    document.querySelectorAll(".magnetic-cable-thumbnail").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  });
});

renderProducts();
renderCart();
renderPage();
