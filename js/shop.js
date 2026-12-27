const productsGrid = document.getElementById("products-grid");
const productSearch = document.getElementById("product-search");
const tryAgainBtn = document.querySelector(".try-again-btn");
const productsLoading = document.getElementById("products-loading");

// Get the products from database and call function to display it
async function loadProducts(search = "") {
  try {
    showSkeletons();
    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error(`Unable to load products: ${response.status}`);
    }

    const products = await response.json();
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
  const priceFormatter = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  });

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
        <a class="product-order-button" href="https://wa.me/234XXXXXXXXXX?text=${encodeURIComponent(
          `Hello, I would like to order ${product.name}.`,
        )}" target="_blank" rel="noopener">Order on WhatsApp</a>
      </div>
    `;

    productsGrid.appendChild(article);
  });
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

//Handle product search
productSearch.addEventListener("input", () => {
  hideEmptyState();
  loadProducts(productSearch.value);
});

//Reload products
tryAgainBtn.addEventListener("click", () => {
  showSkeletons();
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
