const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const mobileCartLink = document.querySelector(
  '.mobile-nav a[href="cart.html"]',
);
const itemsCount = document.getElementById("cart-items-count");
const summaryItemCount = document.getElementById("summary-item-count");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryTotal = document.getElementById("summary-total");
const checkoutButton = document.querySelector(".cart-checkout-button");

const DATA_URL = "/data.json";

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

const priceFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

let products = [];

function getCartLines() {
  return cart
    .map((entry) => {
      const product = products.find((product) => product.id === entry.id);
      return product ? { product, quantity: entry.quantity } : null;
    })
    .filter((line) => line !== null);
}

function renderCart() {
  const lines = getCartLines();
  cartList.innerHTML = "";
  cartEmpty.style.display = lines.length === 0 ? "flex" : "none";

  lines.forEach(({ product, quantity }) => {
    const row = document.createElement("article");
    row.className = "cart-item";

    row.innerHTML = `
      <img class="cart-item-image" src="${product.image}" alt="${product.name}">
      <div class="cart-item-info">
        <h3 class="cart-item-name">${product.name}</h3>
        <p class="cart-item-price">${priceFormatter.format(product.price)}</p>
        <div class="cart-item-controls">
          <div class="quantity-control">
            <button type="button" data-action="decrease" data-id="${product.id}">-</button>
            <span class="quantity-value">${quantity}</span>
            <button type="button" data-action="increase" data-id="${product.id}" ${quantity >= product.quantity ? "disabled" : ""}>+</button>
          </div>
          <button type="button" class="cart-item-remove" data-action="remove" data-id="${product.id}">Remove</button>
        </div>
      </div>
      <p class="cart-item-total">${priceFormatter.format(product.price * quantity)}</p>
    `;

    cartList.appendChild(row);
  });

  renderSummary(lines);
}

function renderSummary(lines) {
  const itemTotal = lines.reduce((sum, line) => sum + line.quantity, 0);
  const money = lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );

  itemsCount.textContent = `${itemTotal} ${itemTotal === 1 ? "item" : "items"}`;
  summaryItemCount.textContent = itemTotal;
  summarySubtotal.textContent = priceFormatter.format(money);
  summaryTotal.textContent = priceFormatter.format(money);
  checkoutButton.disabled = lines.length === 0;
}

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  const entry = cart.find((item) => item.id === id);
  const product = products.find((p) => p.id === id);

  if (action === "increase") {
    entry.quantity++;
  }
  if (action === "decrease") entry.quantity--;
  if (action === "remove") entry.quantity = 0;

  cart = cart.filter((item) => item.quantity > 0);

  saveCart();
  renderCart();
});

checkoutButton.addEventListener("click", () => {
  const lines = getCartLines();

  const itemLines = lines.map(
    ({ product, quantity }) =>
      `- ${quantity} x ${product.name} (${priceFormatter.format(product.price * quantity)})`,
  );

  const money = lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );

  const message = `Hello, I would like to order:\n\n${itemLines.join("\n")}\n\nTotal: ${priceFormatter.format(money)}`;

  window.open(
    `https://wa.me/234XXXXXXXXXX?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener",
  );
});

async function init() {
  cartEmpty.style.display = "none";
  showSkeletons();
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Unable to load products: ${response.status}`);
    }
    products = await response.json();
    renderCart();
  } catch (error) {
    cartList.innerHTML = "<p>Unable to load your cart. Please refresh.</p>";
    console.error(error);
  }
}

init();

function showSkeletons(count = 3) {
  cartList.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const row = document.createElement("article");
    row.className = "cart-item";

    row.innerHTML = `
      <div class="cart-item-image skeleton-block"></div>
      <div class="cart-item-info">
        <span class="skeleton-block skeleton-category"></span>
        <span class="skeleton-block skeleton-title"></span>
        <span class="skeleton-block skeleton-price"></span>
        <span class="skeleton-block skeleton-button"></span>
      </div>
      <span class="skeleton-block skeleton-total"></span>
    `;

    cartList.appendChild(row);
  }
}
