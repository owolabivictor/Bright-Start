const productsGrid = document.getElementById("products-grid");
const productSearch = document.getElementById("product-search");
const tryAgainBtn = document.querySelector(".try-again-btn");
const productsLoading = document.getElementById("products-loading");
const cartNumber = document.querySelector(".cart-number");
const sheet = document.getElementById("product-sheet");
const sheetOverlay = document.getElementById("sheet-overlay");
const sheetBody = document.getElementById("sheet-body");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

let allProducts = [];

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartNumber() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartNumber.textContent = total;
}

const priceFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});
// Get the products from database and call function to display it
async function loadProducts(search = "") {
  try {
    showSkeletons();
    const response = await fetch("../data.json");

    if (!response.ok) {
      throw new Error(`Unable to load products: ${response.status}`);
    }

    const products = await response.json();
    allProducts = products;

    if (search.trim() !== "") {
      const term = search.trim().toLowerCase();

      const filteredProducts = products.filter(
        (product) =>
          product.name.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term),
      );

      filteredProducts.length === 0
        ? showEmptyState(
            "No products found",
            `There are no products for "${search}"`,
          )
        : null;

      renderProducts(filteredProducts);
      return;
    }

    products.length === 0
      ? showEmptyState(
          "No products found",
          "There are no products available right now.",
        )
      : hideEmptyState();

    renderProducts(products);
  } catch (error) {
    productsGrid.innerHTML = "";
    document.getElementById("product-error").style.display = "flex";
    console.error(error);
  }
}

//Display products to page
function renderProducts(products) {
  productsGrid.innerHTML = "";

  products.forEach((product) => {
    const article = document.createElement("article");
    article.className = "product-card";
    article.id = `product-${product.id}`;

    article.innerHTML = `
      <img class="product-image" src="${product.image}" alt="${product.name}">
      
      <div class="product-details">
        <p class="product-category">${product.category}</p>
        <h2 class="product-name">${product.name}</h2>
        <p class="product-description">${product.description}</p>
        <p class="product-price">${priceFormatter.format(product.price)}</p>
        <button class="product-order-button" type="button" data-id="${product.id}">Add to Cart</button>
      </div>
    `;

    productsGrid.appendChild(article);
  });
}

productsGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".product-order-button[data-id]");
  if (!button || !productsGrid.contains(button)) {
    return;
  }

  addToCart(Number(button.dataset.id), button);
});

//Add to cart functionality
function addToCart(id, button) {
  const item = cart.find((item) => item.id === id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({ id: id, quantity: 1 });
  }

  saveCart();
  updateCartNumber();
  showAdded(button);
}

// Show added to cart animation
function showAdded(button) {
  clearTimeout(button.resetTimer);

  button.innerHTML = '<span class="added-check">✓</span> Added';
  button.classList.add("added");

  button.resetTimer = setTimeout(() => {
    button.textContent = "Add to Cart";
    button.classList.remove("added");
  }, 1200);
}

//Show placeholder cards while products load
function showSkeletons(count = 6) {
  productsGrid.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const card = document.createElement("article");
    card.className = "product-card product-skeleton";

    card.innerHTML = `
      <div class="product-image"></div>
      <div class="product-details">
        <span class="skeleton-block skeleton-category"></span>
        <span class="skeleton-block skeleton-title"></span>
        <span class="skeleton-block skeleton-line"></span>
        <span class="skeleton-block skeleton-line-short"></span>
        <span class="skeleton-block skeleton-price"></span>
        <span class="skeleton-block skeleton-button"></span>
      </div>
    `;

    productsGrid.appendChild(card);
  }
}

loadProducts();
updateCartNumber();

//Handle product search
productSearch.addEventListener("input", () => {
  hideEmptyState();
  loadProducts(productSearch.value);
});

//Reload products
tryAgainBtn.addEventListener("click", () => {
  loadProducts();
  document.getElementById("product-error").style.display = "none";
});

// Show EmptyState
function showEmptyState(h2, p) {
  const emptyProduct = document.getElementById("empty-product");
  emptyProduct.style.display = "flex";
  const heading = emptyProduct.querySelector("h2");
  const sub = emptyProduct.querySelector("p");
  heading.textContent = h2;
  sub.textContent = p;
}

// Hide EmptyState
function hideEmptyState() {
  const emptyProduct = document.getElementById("empty-product");
  emptyProduct.style.display = "none";
}

//View Product details
function openSheet(product) {
  sheetBody.innerHTML = `
    <img class="sheet-image" src="${product.image}" alt="${product.name}">
    <div class="sheet-details">
      <p class="sheet-category">${product.category}</p>
      <h2 class="sheet-name">${product.name}</h2>
      <p class="sheet-price">${priceFormatter.format(product.price)}</p>
      
      <p class="sheet-description">${product.description}</p>
      
      <div class="sheet-bar">
        <button class="product-order-button sheet-add" onclick="addToCart(${product.id}, this)">Add to Cart</button>
        <button type="button" class="sheet-close" id="sheet-close" onclick="closeSheet()">
          Close
        </button>
      </div>
    </div>
  `;

  sheet.classList.add("open");
  sheetOverlay.classList.add("open");
  document.body.classList.add("no-scroll");
}

// Close product details
function closeSheet() {
  sheet.classList.remove("open");
  sheetOverlay.classList.remove("open");
  document.body.classList.remove("no-scroll");
}

// Detect product clicked
productsGrid.addEventListener("click", (event) => {
  if (event.target.closest(".product-order-button")) return;

  const card = event.target.closest(".product-card");
  if (!card || card.classList.contains("product-skeleton")) return;

  const id = Number(card.id.replace("product-", ""));
  const product = allProducts.find((p) => p.id === id);

  if (product) openSheet(product);
});

sheetOverlay.addEventListener("click", closeSheet);
