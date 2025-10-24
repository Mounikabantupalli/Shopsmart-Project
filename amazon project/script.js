const productContainer = document.getElementById("productContainer");
const categoryLinks = document.querySelectorAll(".lists li");
const cartBtn = document.getElementById("cartBtn");
const cartModal = document.getElementById("cartModal");
const closeCart = document.getElementById("closeCart");
const cartItemsContainer = document.getElementById("cartItems");
const totalPriceElement = document.getElementById("totalPrice");
const cartCount = document.getElementById("cartCount");
const searchBar = document.getElementById("searchBar"); // Get the search bar element

let cart = [];
let allProducts = [];

// Fetch products from FakeStoreAPI
async function fetchProducts() {
  const res = await fetch("https://fakestoreapi.com/products");
  const data = await res.json();
  allProducts = data;
  renderProducts(allProducts);
}

fetchProducts();

// Render products dynamically
function renderProducts(products) {
  productContainer.innerHTML = "";
  
  products.forEach(product => {
    const div = document.createElement("div");
    div.classList.add("product-card");
    div.innerHTML = `
      <img src="${product.image}" alt="${product.title}">
      <h3>${product.title.slice(0, 40)}...</h3>
      <p class="price">₹${(product.price * 80).toFixed(2)}</p>
      <button class="add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
    `;
    productContainer.appendChild(div);
  });
}

// Filter by category
categoryLinks.forEach(link => {
  link.addEventListener("click", () => {
    categoryLinks.forEach(l => l.classList.remove("active"));
    link.classList.add("active");

    const category = link.dataset.category;
    if (category === "all") {
      renderProducts(allProducts);
    } else {
      const filtered = allProducts.filter(p => p.category === category);
      renderProducts(filtered);
    }
    searchBar.value = ""; // Clear search bar when category changes
  });
});

// Add to cart
function addToCart(id) {
  const product = allProducts.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  updateCart();
}

// Update cart display
function updateCart() {
  cartItemsContainer.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    const price = item.price * 80;
    total += price * item.quantity;

    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <img src="${item.image}">
      <p>${item.title.slice(0, 25)}...</p>
      <div>
        <button class="quantity-btn" onclick="changeQuantity(${item.id}, 'decrease')">-</button>
        <span>${item.quantity}</span>
        <button class="quantity-btn" onclick="changeQuantity(${item.id}, 'increase')">+</button>
      </div>
      <p>₹${(price * item.quantity).toFixed(2)}</p>
    `;
    cartItemsContainer.appendChild(div);
  });

  totalPriceElement.textContent = total.toFixed(2);
  cartCount.textContent = cart.length;
}

// Quantity control
function changeQuantity(id, type) {
  const item = cart.find(p => p.id === id);
  if (type === "increase") item.quantity++;
  else if (type === "decrease" && item.quantity > 1) item.quantity--;
  updateCart();
}

// Open & Close Cart
cartBtn.onclick = () => (cartModal.style.display = "flex");
document.getElementById("closeCart").onclick = () => (cartModal.style.display = "none");
window.onclick = (e) => {
  if (e.target === cartModal) cartModal.style.display = "none";
};

// Search functionality
searchBar.addEventListener("keyup", () => {
  const searchTerm = searchBar.value.toLowerCase();
  const activeCategory = document.querySelector(".lists li.active").dataset.category;

  let productsToFilter = allProducts;

  // If a category is active and not 'all', filter by category first
  if (activeCategory !== "all") {
    productsToFilter = allProducts.filter(p => p.category === activeCategory);
  }

  const filteredProducts = productsToFilter.filter(product =>
    product.title.toLowerCase().includes(searchTerm)
  );
  renderProducts(filteredProducts);
});