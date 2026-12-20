const products = [
  {
    id: "berry-cake",
    name: "Berry cloud cake",
    category: "cakes",
    description: "Vanilla sponge, fresh berries and a soft cloud of cream.",
    price: 2000,
    unit: "1 kg cake",
    flavors: ["Vanilla", "Chocolate", "Red velvet", "Strawberry", "Black forest", "Butterscotch"],
    emoji: "🍰",
    tag: "Bestseller",
    image: "images/berry-cloud-cake.jpg"
  },
  {
    id: "chocolate-cake",
    name: "Chocolate daydream",
    category: "cakes",
    description: "Deep cocoa layers with a smooth, silky chocolate finish.",
    price: 2000,
    unit: "1 kg cake",
    flavors: ["Chocolate", "Vanilla", "Red velvet", "Strawberry", "Black forest", "Butterscotch"],
    emoji: "🎂",
    tag: "A little fancy",
    image: "images/chocolate-daydream.jpg"
  },
  {
    id: "butter-biscuits",
    name: "Butter-kissed biscuits",
    category: "biscuits",
    description: "A six-piece box with crisp golden edges and a soft, buttery middle.",
    price: 500,
    unit: "box of 6",
    flavors: ["Butter", "Chocolate chip", "Coconut", "Cardamom"],
    emoji: "🍪",
    tag: "Tea time",
    image: "images/butter-kissed-biscuits.jpg"
  },
  {
    id: "choc-chip",
    name: "Choc chip cookies",
    category: "biscuits",
    description: "Six chunky cookies packed with chocolate and freshly baked goodness.",
    price: 500,
    unit: "box of 6",
    flavors: ["Chocolate chip", "Double chocolate", "Butter", "Coconut"],
    emoji: "🍪",
    tag: "A favourite",
    image: "images/choc-chip-cookies.jpg"
  },
  {
    id: "sourdough",
    name: "Golden sourdough",
    category: "bread",
    description: "Slow fermented with a lovely crust and a tender middle.",
    price: 500,
    unit: "loaf",
    flavors: ["Classic sourdough", "Whole wheat", "Garlic herb"],
    emoji: "🥖",
    tag: "Fresh today",
    image: "images/golden-sourdough.jpg"
  },
  {
    id: "milk-bread",
    name: "Soft milk bread",
    category: "bread",
    description: "Pillowy-soft bread with a gentle sweetness, made to share.",
    price: 500,
    unit: "loaf",
    flavors: ["Milk bread", "Whole wheat", "Sweet cinnamon"],
    emoji: "🍞",
    tag: "Soft & lovely",
    image: "images/soft-milk-bread.jpg"
  },
  {
    id: "croissant",
    name: "Morning croissant",
    category: "pastries",
    description: "Flaky, buttery layers baked fresh for a lovely morning.",
    price: 200,
    unit: "pastry",
    flavors: ["Butter", "Chocolate", "Almond"],
    emoji: "🥐",
    tag: "Fresh today",
    image: "images/morning-croissant.jpg"
  },
  {
    id: "cinnamon-roll",
    name: "Cinnamon swirl",
    category: "pastries",
    description: "A soft swirl of cinnamon spice finished with a sweet glaze.",
    price: 200,
    unit: "pastry",
    flavors: ["Cinnamon", "Chocolate", "Vanilla"],
    emoji: "🧁",
    tag: "So cosy",
    image: "images/cinnamon-swirl.jpg"
  }
];

const STORE_WHATSAPP = "923011811067";
const defaultSettings = { name: "", device: "mobile", favorite: "cakes", theme: "classic" };
const allowedSettings = {
  device: ["mobile", "tablet", "desktop"],
  favorite: ["cakes", "biscuits", "bread", "pastries"],
  theme: ["classic", "white", "dark", "rose", "sage"]
};
let settings = { ...defaultSettings };
let cart = {};
let activeCategory = "all";
let noticeTimer;
let scrollFrame = 0;
let selectedProductId = null;

const $ = selector => document.querySelector(selector);
const getDialog = id => document.getElementById(id);

function showNotice(message) {
  const notice = $("#notice");
  notice.textContent = message;
  notice.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.classList.remove("show"), 2600);
}

function formatPrice(amount) {
  return "Rs " + new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(amount);
}

function validateSettings(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Settings must be an object.");
  }

  const next = { ...defaultSettings };
  if (typeof value.name === "string") next.name = value.name.trim().slice(0, 32);
  for (const key of ["device", "favorite", "theme"]) {
    if (value[key] !== undefined) {
      if (!allowedSettings[key].includes(value[key])) throw new Error("Invalid " + key + " setting.");
      next[key] = value[key];
    }
  }
  return next;
}

function readSavedSettings() {
  try {
    const saved = localStorage.getItem("zahraSweetStoreSettings");
    if (saved) settings = validateSettings(JSON.parse(saved));
  } catch (error) {
    console.warn("Could not load saved store settings.", error);
  }
}

function saveSettings(next) {
  try {
    localStorage.setItem("zahraSweetStoreSettings", JSON.stringify(next));
  } catch (error) {
    showNotice("Could not save settings in this browser.");
    console.error("Could not save store settings.", error);
    return false;
  }
  settings = next;
  updateProfile();
  return true;
}

function updateProfile() {
  $("#profileButton").textContent = settings.name ? `Hi, ${settings.name} · Profile` : "Hi, guest · Sign in";
  document.body.dataset.theme = settings.theme === "classic" ? "" : settings.theme;
  const isDark = settings.theme === "dark";
  $("#themeToggle").textContent = isDark ? "☀ White" : "◐ Dark";
  $("#themeToggle").setAttribute("aria-label", isDark ? "Switch to white theme" : "Switch to dark theme");
}

function fillSettingsForm() {
  $("#settingName").value = settings.name;
  $("#settingDevice").value = settings.device;
  $("#settingFavorite").value = settings.favorite;
  $("#settingTheme").value = settings.theme;
}

function getSettingsFromForm() {
  return validateSettings({
    name: $("#settingName").value,
    device: $("#settingDevice").value,
    favorite: $("#settingFavorite").value,
    theme: $("#settingTheme").value
  });
}

function fallbackImage(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#f8e9dc"/><stop offset="1" stop-color="#dfb9a2"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="300" r="205" fill="#fffaf4" fill-opacity=".72"/><text x="400" y="365" text-anchor="middle" font-size="190">${emoji}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function setImageFallback(image, emoji) {
  image.onerror = () => {
    if (image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = "true";
    image.src = fallbackImage(emoji);
  };
}

function observeReveals(root = document) {
  const elements = root.querySelectorAll(".reveal:not([data-observed])");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach(element => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

  elements.forEach(element => {
    element.dataset.observed = "true";
    observer.observe(element);
  });
}

function renderProducts() {
  const filtered = products.filter(product => activeCategory === "all" || product.category === activeCategory);
  $("#productGrid").innerHTML = filtered.map((product, index) => `
    <article class="product-card reveal" style="--reveal-delay:${Math.min(index, 3) * 70}ms">
      <button class="product-open" type="button" data-detail="${product.id}" aria-label="View details for ${product.name}">
        <div class="product-image">
          <span class="tag">${product.tag}</span>
          <img src="${product.image}" alt="${product.name}" loading="lazy" decoding="async">
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
        </div>
      </button>
      <div class="product-bottom">
        <div class="product-price-row">
          <span class="price-details"><strong class="price">${formatPrice(product.price)}</strong><small class="price-unit">per ${product.unit}</small></span>
          <button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to basket">+</button>
        </div>
        <button class="whatsapp-order-button" type="button" data-whatsapp-order="${product.id}">Order on WhatsApp <span aria-hidden="true">↗</span></button>
      </div>
    </article>`).join("");

  $("#productGrid").querySelectorAll(".product-image img").forEach(image => {
    const product = products.find(item => item.name === image.alt);
    setImageFallback(image, product.emoji);
  });
  observeReveals($("#productGrid"));
  enableCardTilt($("#productGrid"));
}

function enableCardTilt(root = document) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  root.querySelectorAll(".product-card, .promise-card").forEach(card => {
    if (card.dataset.tiltReady) return;
    card.dataset.tiltReady = "true";
    card.addEventListener("pointermove", event => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty("--tilt-y", `${(x - .5) * 8}deg`);
      card.style.setProperty("--tilt-x", `${(.5 - y) * 7}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  });
}

function showProductDetails(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  selectedProductId = product.id;
  $("#detailCategory").textContent = product.category + " · " + product.unit;
  $("#detailName").textContent = product.name;
  $("#detailDescription").textContent = product.description;
  $("#detailPrice").textContent = formatPrice(product.price);
  $("#detailUnit").textContent = "per " + product.unit;
  $("#detailFlavor").innerHTML = product.flavors.map(flavor => `<option value="${flavor}">${flavor}</option>`).join("");
  $("#detailQuantity").value = "1";
  const image = $("#detailImage");
  image.alt = product.name;
  image.src = product.image;
  image.dataset.fallbackApplied = "";
  setImageFallback(image, product.emoji);
  getDialog("productDialog").showModal();
}

function updateCart() {
  const entries = Object.entries(cart).map(([key, item]) => ({
    key,
    ...item,
    product: products.find(product => product.id === item.productId)
  })).filter(item => item.product);
  const count = entries.reduce((sum, item) => sum + item.quantity, 0);
  $("#cartCount").textContent = count;
  $("#cartItems").innerHTML = entries.length ? entries.map(item => `
    <div class="cart-row">
      <span class="cart-emoji" aria-hidden="true">${item.product.emoji}</span>
      <div class="cart-row-info"><strong>${item.product.name}</strong><small>${item.flavor} · ${formatPrice(item.product.price)} / ${item.product.unit}</small></div>
      <div class="quantity-controls">
        <button type="button" data-change="-1" data-key="${encodeURIComponent(item.key)}" aria-label="Remove one ${item.product.name}">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-change="1" data-key="${encodeURIComponent(item.key)}" aria-label="Add one ${item.product.name}">+</button>
      </div>
    </div>`).join("") : '<p class="login-message">Your basket is waiting for something delicious.</p>';
  const total = entries.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  $("#cartTotal").textContent = formatPrice(total);
  $("#checkoutTotal").textContent = formatPrice(total);
  $("#checkoutSummary").innerHTML = entries.length ? entries.map(item =>
    `<div><strong>${item.quantity} × ${item.product.name} (${item.flavor})</strong> · ${formatPrice(item.product.price * item.quantity)}</div>`
  ).join("") : "Your basket is empty.";
}

function addToCart(id, flavor, quantity = 1) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  const chosenFlavor = product.flavors.includes(flavor) ? flavor : product.flavors[0];
  const key = `${id}::${chosenFlavor}`;
  cart[key] = cart[key] || { productId: id, flavor: chosenFlavor, quantity: 0 };
  cart[key].quantity += quantity;
  updateCart();
  showNotice(`${quantity} × ${product.name} (${chosenFlavor}) added to your basket`);
}

function orderProductOnWhatsApp(product, flavor, quantity) {
  const message = [
    "Hello Zahra Sweet Store, I'd like to order:",
    `Item: ${product.name}`,
    `Flavour: ${flavor}`,
    `Quantity: ${quantity} × ${product.unit}`,
    `Price: ${formatPrice(product.price)} per ${product.unit}`,
    `Subtotal: ${formatPrice(product.price * quantity)}`,
    "",
    "Please confirm availability and delivery."
  ].join("\n");
  openWhatsApp(message);
  showNotice("WhatsApp opened with your order. Tap Send to message Zahra.");
}

function updateVisitCount() {
  const counter = $("#visitCount");
  try {
    const storedCount = localStorage.getItem("zahraSweetStoreVisits");
    const previousCount = storedCount === null ? 0 : Number(storedCount);
    if (!Number.isSafeInteger(previousCount) || previousCount < 0) {
      throw new Error("The saved visit count is invalid.");
    }
    const visitCount = previousCount + 1;
    localStorage.setItem("zahraSweetStoreVisits", String(visitCount));
    counter.textContent = `Visits on this device: ${visitCount}`;
  } catch (error) {
    counter.textContent = "Device visit count unavailable";
    console.error("Could not update the device-only visit counter.", error);
  }
}

function showCookieChoices() {
  $("#cookieBanner").hidden = false;
  $("#acceptCookies").focus();
}

function saveCookieChoice(choice) {
  try {
    localStorage.setItem("zahraSweetStoreCookieChoice", choice);
    $("#cookieBanner").hidden = true;
    showNotice(choice === "accepted" ? "Cookie choice saved: accepted." : "Cookie choice saved: optional cookies rejected.");
  } catch (error) {
    showNotice("Could not save your cookie choice in this browser.");
    console.error("Could not save cookie consent.", error);
  }
}

function updateScrollEffects() {
  scrollFrame = 0;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
  $("#scrollProgress").style.width = `${progress * 100}%`;
  const hero = $("#heroArt");
  if (hero) hero.style.setProperty("--hero-depth", `${Math.min(window.scrollY * .035, 28)}px`);
}

$("#categoryFilters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category-chip").forEach(chip => chip.classList.toggle("active", chip === button));
  renderProducts();
});

$("#productGrid").addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const product = products.find(item => item.id === addButton.dataset.add);
    if (product) addToCart(product.id, product.flavors[0]);
    return;
  }
  const whatsappButton = event.target.closest("[data-whatsapp-order]");
  if (whatsappButton) {
    const product = products.find(item => item.id === whatsappButton.dataset.whatsappOrder);
    if (product) orderProductOnWhatsApp(product, product.flavors[0], 1);
    return;
  }
  const productButton = event.target.closest("[data-detail]");
  if (productButton) showProductDetails(productButton.dataset.detail);
});

$("#detailAdd").addEventListener("click", () => {
  if (!selectedProductId) return;
  const quantity = Number.parseInt($("#detailQuantity").value, 10);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 12) {
    showNotice("Choose a quantity from 1 to 12.");
    return;
  }
  addToCart(selectedProductId, $("#detailFlavor").value, quantity);
  getDialog("productDialog").close();
});

$("#detailWhatsApp").addEventListener("click", () => {
  if (!selectedProductId) return;
  const quantity = Number.parseInt($("#detailQuantity").value, 10);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 12) {
    showNotice("Choose a quantity from 1 to 12.");
    return;
  }
  const product = products.find(item => item.id === selectedProductId);
  if (!product) return;
  orderProductOnWhatsApp(product, $("#detailFlavor").value, quantity);
});

$("#cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const key = decodeURIComponent(button.dataset.key);
  if (!cart[key]) return;
  cart[key].quantity += Number(button.dataset.change);
  if (cart[key].quantity <= 0) delete cart[key];
  updateCart();
});

$("#profileButton").addEventListener("click", () => {
  if (settings.name) {
    fillSettingsForm();
    getDialog("settingsDialog").showModal();
  } else {
    getDialog("loginDialog").showModal();
    $("#loginName").focus();
  }
});

$("#themeToggle").addEventListener("click", () => {
  const nextTheme = settings.theme === "dark" ? "white" : "dark";
  if (saveSettings({ ...settings, theme: nextTheme })) {
    $("#settingTheme").value = nextTheme;
    showNotice(`${nextTheme === "dark" ? "Dark" : "White"} theme enabled.`);
  }
});

$("#loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("#loginName").value.trim().slice(0, 32);
  if (!name) return;
  if (saveSettings({ ...settings, name })) {
    getDialog("loginDialog").close();
    showNotice(`Welcome to Zahra's, ${name}!`);
  }
});

$("#openSettingsFromLogin").addEventListener("click", () => {
  getDialog("loginDialog").close();
  fillSettingsForm();
  getDialog("settingsDialog").showModal();
});

$("#saveSettings").addEventListener("click", () => {
  try {
    const next = getSettingsFromForm();
    if (saveSettings(next)) {
      getDialog("settingsDialog").close();
      showNotice("Your store settings are saved.");
    }
  } catch (error) {
    showNotice(error.message);
  }
});

$("#openCart").addEventListener("click", () => {
  updateCart();
  getDialog("cartDialog").showModal();
});

$("#checkoutButton").addEventListener("click", () => {
  if (!Object.keys(cart).length) {
    showNotice("Add a treat to your basket before checkout.");
    return;
  }
  $("#checkoutName").value = settings.name;
  updateCart();
  getDialog("cartDialog").close();
  getDialog("checkoutDialog").showModal();
});

function openWhatsApp(message) {
  const link = document.createElement("a");
  link.href = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "whatsapp-launch";
  document.body.append(link);
  link.click();
  link.remove();
}

$("#checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!Object.keys(cart).length) {
    showNotice("Your basket is empty.");
    getDialog("checkoutDialog").close();
    return;
  }
  const lines = Object.values(cart).map(item => {
    const product = products.find(candidate => candidate.id === item.productId);
    return `${item.quantity} × ${product.name} (${item.flavor}) — ${formatPrice(item.quantity * product.price)}`;
  });
  const total = Object.values(cart).reduce((sum, item) => {
    const product = products.find(candidate => candidate.id === item.productId);
    return sum + product.price * item.quantity;
  }, 0);
  const message = [
    "Hello Zahra Sweet Store, I'd like to place an order.",
    `Name: ${$("#checkoutName").value.trim()}`,
    `Phone: ${$("#checkoutPhone").value.trim()}`,
    `Delivery address: ${$("#checkoutAddress").value.trim()}`,
    `Payment preference: ${$("#paymentMethod").value}`,
    "",
    "Order:",
    ...lines,
    `Total: ${formatPrice(total)}`,
    "",
    "Please confirm availability, delivery, and payment details."
  ].join("\n");
  openWhatsApp(message);
  showNotice("Opening WhatsApp with your order. Zahra will confirm payment details.");
});

$("#openCustomCake").addEventListener("click", () => {
  $("#customName").value = settings.name;
  getDialog("customCakeDialog").showModal();
});

$("#customSize").addEventListener("change", () => {
  $("#customEstimate").textContent = formatPrice(Number($("#customSize").value) * 2000);
});

let customPhotoUrl = null;
let selectedCakeReference = null;

$("#designReferences").addEventListener("click", event => {
  const button = event.target.closest("[data-reference]");
  if (!button) return;
  selectedCakeReference = {
    name: button.dataset.reference,
    image: button.dataset.image
  };
  if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
  customPhotoUrl = null;
  $("#customPhoto").value = "";
  document.querySelectorAll(".reference-select").forEach(reference => {
    reference.setAttribute("aria-pressed", String(reference === button));
  });
  const preview = $("#customPhotoPreview");
  preview.src = selectedCakeReference.image;
  preview.alt = selectedCakeReference.name + " cake design reference";
  preview.hidden = false;
  showNotice(`${selectedCakeReference.name} reference selected.`);
});

$("#customPhoto").addEventListener("change", event => {
  const file = event.target.files[0];
  const preview = $("#customPhotoPreview");
  selectedCakeReference = null;
  document.querySelectorAll(".reference-select").forEach(reference => reference.setAttribute("aria-pressed", "false"));
  if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
  customPhotoUrl = null;
  preview.hidden = true;
  preview.removeAttribute("src");
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    event.target.value = "";
    showNotice("Please choose an image file.");
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    event.target.value = "";
    showNotice("Please choose an image smaller than 5 MB.");
    return;
  }
  customPhotoUrl = URL.createObjectURL(file);
  preview.src = customPhotoUrl;
  preview.hidden = false;
});

$("#customCakeForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const size = Number($("#customSize").value);
  const file = $("#customPhoto").files[0];
  const message = [
    "Hello Zahra Sweet Store, I'd like a custom cake.",
    `Name: ${$("#customName").value.trim()}`,
    `Phone: ${$("#customPhone").value.trim()}`,
    `Flavour: ${$("#customFlavor").value}`,
    `Size: ${size} kg`,
    `Estimated starting price: ${formatPrice(size * 2000)}`,
    `Needed for: ${$("#customDate").value}`,
    `Design: ${$("#customDesign").value.trim()}`,
    file ? `Reference image selected: ${file.name} (I will attach this image in the WhatsApp chat.)` :
      selectedCakeReference ? `Reference design: ${selectedCakeReference.name} (${selectedCakeReference.image}). I will save this picture and attach it in the WhatsApp chat.` :
        "No reference image selected.",
    "",
    "Please confirm the final design, price, and delivery."
  ].join("\n");
  openWhatsApp(message);
  showNotice(file ? "WhatsApp opened. Attach your reference photo in the chat." : "Opening WhatsApp with your cake design request.");
});

$("#cookieSettings").addEventListener("click", showCookieChoices);
$("#acceptCookies").addEventListener("click", () => saveCookieChoice("accepted"));
$("#rejectCookies").addEventListener("click", () => saveCookieChoice("rejected"));

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => getDialog(button.dataset.close).close());
});

document.querySelectorAll("dialog").forEach(element => {
  element.addEventListener("click", event => {
    if (event.target === element) element.close();
  });
});

window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateScrollEffects);
}, { passive: true });

readSavedSettings();
updateProfile();
renderProducts();
updateCart();
updateVisitCount();
observeReveals();
enableCardTilt();
$("#year").textContent = new Date().getFullYear();
$("#customDate").min = new Date().toISOString().slice(0, 10);

try {
  const cookieChoice = localStorage.getItem("zahraSweetStoreCookieChoice");
  if (cookieChoice !== "accepted" && cookieChoice !== "rejected") showCookieChoices();
} catch (error) {
  showCookieChoices();
  console.error("Could not read the saved cookie choice.", error);
}
