const PRODUCTS = [
  {
    id: "cafe-bourbon",
    name: "Café Bourbon",
    category: "cafes",
    price: 25,
    image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=520&q=80",
    description: "Café intenso y aromático de la casa. Tueste medio-oscuro con notas a chocolate amargo y nuez tostada."
  },
  {
    id: "flat-white",
    name: "Flat White Herencia",
    category: "cafes",
    price: 32,
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=520&q=80",
    description: "Doble shot de espresso ristretto con leche micro-espumada, textura sedosa y perfil dulce natural."
  },
  {
    id: "latte-clasico",
    name: "Latte Macchiato Clásico",
    category: "cafes",
    price: 30,
    image: "https://i.pinimg.com/1200x/c3/41/c9/c341c9711576ff79b316de129baea4f1.jpg",
    description: "Leche texturizada manchada con un shot de espresso denso. Servido en vaso alto tradicional."
  },
  {
    id: "espresso-doble",
    name: "Espresso Doble",
    category: "cafes",
    price: 20,
    image: "https://images.unsplash.com/photo-1522992319-0365e5f11656?auto=format&fit=crop&w=520&q=80",
    description: "La esencia pura de nuestro grano insignia. Extracción concentrada de 60ml con crema espesa y persistente."
  },
  {
    id: "croissant-mantequilla",
    name: "Croissant de Mantequilla",
    category: "desayunos",
    price: 18,
    image: "https://i.pinimg.com/736x/2d/7f/d9/2d7fd9ea299d16f0d7b56f2e395ef925.jpg",
    description: "Clásico francés elaborado con mantequilla normanda. Capas finas, crujiente por fuera y alveolado por dentro."
  },
  {
    id: "tostada-aguacate",
    name: "Tostada de Aguacate",
    category: "desayunos",
    price: 45,
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=520&q=80",
    description: "Pan de masa madre tostado, aguacate triturado con lima, aceite de oliva virgen extra y microbrotes."
  },
  {
    id: "limonada-romero",
    name: "Limonada de Romero",
    category: "bebidas",
    price: 24,
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=520&q=80",
    description: "Limonada natural con romero fresco, servida fría y ligeramente gasificada."
  },
  {
    id: "tarta-limon",
    name: "Tarta Rústica de Limón",
    category: "postres",
    price: 28,
    image: "https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=520&q=80",
    description: "Base quebrada, crema de limón brillante y merengue tostado al momento."
  },
  {
    id: "caja-trufas",
    name: "Caja Degustación de Trufas",
    category: "especialidades",
    price: 96,
    image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=520&q=80",
    description: "Selección de trufas artesanales con cacao, café, almendra y licor suave."
  }
];

const STORAGE_CART = "bourboneria_cart";
const STORAGE_ORDER = "bourboneria_last_order";
const STORAGE_ORDERS = "bourboneria_orders";
const STORAGE_PROFILE = "bourboneria_profile";

const STORAGE_VERSION = "bourboneria_version";
const CURRENT_VERSION = "2";

function initializeStorage() {
  const savedVersion = localStorage.getItem(STORAGE_VERSION);

  if (savedVersion !== CURRENT_VERSION) {
    localStorage.removeItem(STORAGE_ORDERS);
    localStorage.removeItem(STORAGE_ORDER);
    localStorage.removeItem(STORAGE_CART);

    localStorage.setItem(STORAGE_VERSION, CURRENT_VERSION);
  }
}

const DEFAULT_PROFILE = {
  name: "",
  email: "",
  phone: ""
};

const OLD_DEFAULT_PROFILE = {
  name: "María González",
  email: "maria.artesana@email.com",
  phone: "+34 600 123 456"
};

function money(value) {
  return `Bs. ${Number(value).toFixed(2)}`;
}

function getCart() {
  return JSON.parse(localStorage.getItem(STORAGE_CART) || "[]");
}

function getOrders() {
  return JSON.parse(localStorage.getItem(STORAGE_ORDERS) || "[]");
}

function getProfile() {
  const saved = localStorage.getItem(STORAGE_PROFILE);
  if (!saved) return DEFAULT_PROFILE;
  const profile = JSON.parse(saved);
  const isOldDefault = profile.name === OLD_DEFAULT_PROFILE.name
    && profile.email === OLD_DEFAULT_PROFILE.email
    && profile.phone === OLD_DEFAULT_PROFILE.phone;
  return isOldDefault ? DEFAULT_PROFILE : { ...DEFAULT_PROFILE, ...profile };
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
  renderCart();
}

function findProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}

function addToCart(id, qty = 1) {
  const product = findProduct(id);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id, qty });
  }
  saveCart(cart);
  showToast(`${product.name} añadido al carrito`);
}

function changeQty(id, delta) {
  const cart = getCart()
    .map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item)
    .filter((item) => item.qty > 0);
  saveCart(cart);
}

function cartTotals(cart) {
  const subtotal = cart.reduce((sum, item) => {
    const product = findProduct(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const service = subtotal > 0 ? 5 : 0;
  return { subtotal, service, total: subtotal + service };
}

function renderCart() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  $(".cart-count").text(count);

  if ($("[data-cart-section]").length) {
    renderCartSection(cart);
  }
}

function renderCartSection(cart) {
  const totals = cartTotals(cart);
  const rows = cart.map((item) => {
    const product = findProduct(item.id);
    if (!product) return "";
    return `
      <div class="cart-receipt-row">
        <img src="${product.image}" alt="${product.name}">
        <div>
          <strong>${product.name}</strong>
          <small>${money(product.price)} c/u</small>
          <div class="qty">
            <button class="js-qty" data-id="${item.id}" data-delta="-1" type="button">−</button>
            <span>${item.qty}</span>
            <button class="js-qty" data-id="${item.id}" data-delta="1" type="button">+</button>
          </div>
        </div>
        <strong>${money(product.price * item.qty)}</strong>
      </div>
    `;
  }).join("");

  $("[data-cart-section]").html(cart.length ? `
    ${rows}
    <div class="receipt-totals">
      <div class="receipt-total"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div>
      <div class="receipt-total"><span>Servicio</span><strong>${money(totals.service)}</strong></div>
      <div class="receipt-total final"><span>Total</span><strong>${money(totals.total)}</strong></div>
    </div>
    <div class="cart-page-actions">
      <button class="btn primary js-checkout" type="button">Confirmar Pedido</button>
      <a class="btn outline" href="menu.html">Volver al Menú</a>
    </div>
  ` : `
    <div class="empty-cart">
      <h3>Tu carrito está vacío</h3>
      <p>Agrega cafés, desayunos o postres desde el menú para preparar tu pedido.</p>
      <a class="btn primary" href="menu.html">Ir al Menú</a>
    </div>
  `);
}

function renderFooter() {
  $(".site-footer").html(`
    <div class="footer-grid new-footer-grid">
      <section>
        <h3>Contacto</h3>
        <p><i class="fa-solid fa-envelope"></i> hola@labourboneria.com</p>
        <p><i class="fa-solid fa-phone"></i> 74756239</p>
      </section>
      <section>
        <h3>Ubicación</h3>
        <p>Calle Salamanca</p>
        <p>Centro de Cochabamba</p>
        <div class="footer-icons"><i class="fa-solid fa-earth-americas"></i><i class="fa-solid fa-location-dot"></i></div>
      </section>
      <section>
        <h3>Síguenos</h3>
        <div class="footer-icons"><i class="fa-brands fa-facebook"></i><i class="fa-brands fa-instagram"></i><i class="fa-brands fa-tiktok"></i></div>
        <p class="since">Desde 2017</p>
      </section>
    </div>
    <p class="copyright">© 2026 Ale Garcia Tendencias web</p>
  `);
}

function renderMenu(filter = "cafes") {
  const menuItems = PRODUCTS.filter((product) => product.category === filter);

  const template = (product) => `
    <article class="menu-item" data-category="${product.category}">
      <img src="${product.image}" alt="${product.name}">
      <div>
        <div class="product-title"><h3>${product.name}</h3><span class="menu-price">${money(product.price)}</span></div>
        <p>${product.description}</p>
        <button class="btn primary js-add" data-id="${product.id}" type="button">+ Agregar</button>
      </div>
    </article>
  `;

  $("[data-menu-list]").html(menuItems.map(template).join(""));
  $(".menu-section:first .section-line h2").text(sectionTitle(filter));
}

function sectionTitle(filter) {
  return {
    cafes: "Cafés de Especialidad",
    bebidas: "Bebidas Artesanales",
    desayunos: "Desayunos & Horneados",
    postres: "Postres de Autor",
    especialidades: "Especialidades de la Casa"
  }[filter] || "Nuestro Menú";
}

function checkout() {
  const cart = getCart();
  if (!cart.length) return;
  const totals = cartTotals(cart);
  const profile = getProfile();
  const order = {
    number: `#${String(Date.now()).slice(-5)}`,
    status: "pendiente",
    customer: {
      name: profile.name || "Cliente sin nombre",
      email: profile.email || "Sin correo",
      phone: profile.phone || "Sin teléfono"
    },
    items: cart,
    totals,
    createdAt: new Date().toISOString()
  };
  const orders = [order, ...getOrders()].slice(0, 12);
  localStorage.setItem(STORAGE_ORDER, JSON.stringify(order));
  localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
  localStorage.removeItem(STORAGE_CART);
  // Redirigir al panel de control para que el administrador vea el nuevo pedido
  window.location.href = "admin.html";
}

function renderOrder() {
  const saved = JSON.parse(localStorage.getItem(STORAGE_ORDER) || "null");
  const order = saved || {
    number: "#00000",
    items: [],
    totals: { subtotal: 0, service: 0, total: 0 }
  };
  const totals = order.totals || cartTotals(order.items);

  $("[data-order-number]").text(order.number);
  $("[data-order-detail]").html(order.items.map((item) => {
    const product = findProduct(item.id);
    if (!product) return "";
    return `
      <div class="receipt-row">
        <strong>${item.qty}x ${product.name}</strong>
        <span>${money(product.price * item.qty)}</span>
      </div>
    `;
  }).join("") || `<p>No hay un pedido confirmado todavía.</p>`);

  $("[data-order-totals]").html(`
    <div class="receipt-total"><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div>
    <div class="receipt-total"><span>Servicio</span><strong>${money(totals.service)}</strong></div>
    <div class="receipt-total final"><span>Total</span><strong>${money(totals.total)}</strong></div>
  `);
}

function reorder() {
  saveCart([
    { id: "croissant-mantequilla", qty: 2 },
    { id: "flat-white", qty: 1 },
    { id: "tarta-limon", qty: 1 }
  ]);
  showToast("Pedido habitual cargado al carrito");
  window.setTimeout(() => {
    window.location.href = "carrito.html";
  }, 650);
}

function renderProfile() {
  const profile = getProfile();
  $("[data-account-title]").text(profile.name ? `El Rincón de ${profile.name.split(" ")[0]}` : "Mi Cuenta");
  $("[data-profile-form] [name='name']").val(profile.name);
  $("[data-profile-form] [name='email']").val(profile.email);
  $("[data-profile-form] [name='phone']").val(profile.phone);
}

function saveProfile() {
  const profile = {
    name: $("[data-profile-form] [name='name']").val().trim(),
    email: $("[data-profile-form] [name='email']").val().trim(),
    phone: $("[data-profile-form] [name='phone']").val().trim()
  };
  localStorage.setItem(STORAGE_PROFILE, JSON.stringify(profile));
  renderProfile();
  renderAccountOrders();
  showToast("Datos personales actualizados");
}

function renderAccountOrders() {
  const profile = getProfile();

  if (!hasProfileDetails(profile)) {
    renderEmptyAccountOrders();
    return;
  }

  // Mostrar únicamente pedidos realizados realmente desde el carrito
  const orders = getOrders()
    .filter((order) => orderMatchesProfile(order, profile))
    .slice(0, 4);

  if (!orders.length) {
    renderEmptyAccountOrders();
    return;
  }

  $("[data-account-orders]").html(
    orders.map((order, index) => {

      const date = new Date(order.createdAt).toLocaleDateString("es-BO", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });

      const lines = order.items.map((item) => {
        const product = findProduct(item.id);

        return product
          ? `<li>${item.qty}x ${product.name}</li>`
          : "";
      }).join("");

      let statusText = "Pendiente";
      let statusClass = "red";

      if (order.status === "preparacion") {
        statusText = "En preparación";
        statusClass = "green";
      }

      if (order.status === "listo") {
        statusText = "Listo para recoger";
        statusClass = "tan";
      }

      if (order.status === "entregado") {
        statusText = "Entregado";
        statusClass = "green";
      }

      return `
        <article class="history-card ${index === 0 ? "active" : ""}">
          <div>
            <p>Pedido N° ${order.number.replace("#", "")}</p>

            <strong>${date}</strong>

            <p>
              ${order.customer?.name || profile.name || "Cliente sin nombre"}
            </p>

            <ul>
              ${lines}
            </ul>
          </div>

          <div>
            <span class="tag ${statusClass}">
              ${statusText}
            </span>

            <p>Total del Pedido</p>

            <strong>
              ${money(order.totals.total)}
            </strong>

            <button
              class="btn primary js-reorder"
              type="button"
            >
              Pedir Nuevamente
            </button>
          </div>
        </article>
      `;

    }).join("")
  );
}

function hasProfileDetails(profile) {
  return Boolean(`${profile.name}${profile.email}${profile.phone}`.trim());
}

function orderMatchesProfile(order, profile) {
  const customer = order.customer || {};
  return [customer.name === profile.name, customer.email === profile.email, customer.phone === profile.phone]
    .some(Boolean);
}

function renderEmptyAccountOrders() {
  $("[data-account-orders]").html(`
    <article class="history-card active">
      <div>
        <p>Sin pedidos todavía</p>

        <strong>
          Aún no has realizado ningún pedido
        </strong>

        <ul>
          <li>
            Cuando confirmes un pedido desde el carrito,
            aparecerá aquí automáticamente.
          </li>
        </ul>
      </div>

      <div>
        <span class="tag tan">
          Vacío
        </span>

        <p>Total del Pedido</p>

        <strong>
          Bs. 0.00
        </strong>

        <a class="btn primary" href="menu.html">
          Ir al Menú
        </a>
      </div>
    </article>
  `);
}



function renderCurrentDate() {
  const date = new Date().toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  $("[data-current-date]").text(date);
}

function renderAdminDashboard() {
  const orders = getOrders();

  const today = new Date().toDateString();

  const countStatus = (status) => {
    return orders.filter((order) => order.status === status).length;
  };

  // Calcula todas las ventas realizadas durante el día
  const sales = orders
    .filter((order) => {
      return new Date(order.createdAt).toDateString() === today;
    })
    .reduce((sum, order) => {
      return sum + Number(order.totals?.total || 0);
    }, 0);

  // Actualizar números del panel
  $("[data-admin-pending]").text(countStatus("pendiente"));
  $("[data-admin-preparing]").text(countStatus("preparacion"));
  $("[data-admin-ready]").text(countStatus("listo"));
  $("[data-admin-sales]").text(money(sales));

  // Mostrar pedidos
  if (!orders.length) {
    $("[data-admin-orders]").html(`
      <article class="admin-order empty-admin">
        <h3>No hay pedidos todavía</h3>
        <p>
          Cuando un cliente confirme un pedido desde el menú,
          aparecerá aquí automáticamente.
        </p>
        <div>
          <a class="btn primary" href="menu.html">Crear Pedido</a>
        </div>
      </article>
    `);

    return;
  }

  $("[data-admin-orders]").html(
    orders.slice(0, 10).map((order) => {

      const lines = order.items.map((item) => {
        const product = findProduct(item.id);

        return product
          ? `<p>${item.qty}x ${product.name}</p>`
          : "";
      }).join("");

      return `
        <article class="admin-order">

          <span class="tag ${adminTagClass(order.status)}">
            ${adminStatusLabel(order.status)}
          </span>

          <strong>${money(order.totals.total)}</strong>

          <h3>Orden ${order.number}</h3>

          <p>${order.customer?.name || "Cliente sin nombre"}</p>

          <small>
            ${order.customer?.email || "Sin correo"}
            ·
            ${order.customer?.phone || "Sin teléfono"}
          </small>

          <hr>

          ${lines}

          <div>
            ${adminAction(order)}
          </div>

        </article>
      `;

    }).join("")
  );
}

function adminTagClass(status) {
  return { pendiente: "red", preparacion: "green", listo: "tan", entregado: "tan" }[status] || "tan";
}

function adminStatusLabel(status) {
  return {
    pendiente: "Pendiente",
    preparacion: "En Preparación",
    listo: "Listo Para Recoger",
    entregado: "Entregado"
  }[status] || "Pendiente";
}

function adminAction(order) {
  if (order.status === "pendiente") {
    return `<button class="btn primary js-next-status" data-order="${order.number}" type="button">Preparar</button>`;
  }
  if (order.status === "preparacion") {
    return `<button class="btn primary js-next-status" data-order="${order.number}" type="button">Marcar Listo</button>`;
  }
  if (order.status === "listo") {
    return `<button class="btn outline js-next-status" data-order="${order.number}" type="button">Marcar Entregado</button>`;
  }
  return `<button class="btn outline" type="button" disabled>Entregado</button>`;
}

function advanceOrderStatus(number) {
  const flow = { pendiente: "preparacion", preparacion: "listo", listo: "entregado" };
  const orders = getOrders().map((order) => {
    if (order.number !== number) return order;
    return { ...order, status: flow[order.status] || order.status };
  });
  localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
  renderAdminDashboard();
  showToast("Estado de orden actualizado");
}

function showToast(message) {
  const toast = $(".toast");
  toast.text(message).addClass("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.removeClass("show"), 2400);
}

$(function () {
  initializeStorage();
  renderFooter();
  renderCart();

  if ($("body").data("page") === "menu") {
    renderMenu("cafes");
  }

  if ($("body").data("page") === "pedido") {
    renderOrder();
    renderCart();
  }

  if ($("body").data("page") === "carrito") {
    renderCart();
  }

  if ($("body").data("page") === "cuenta") {
    renderProfile();
    renderAccountOrders();
  }

  if ($("body").data("page") === "admin") {
    renderCurrentDate();
    renderAdminDashboard();
  }

  $(document).on("click", ".js-add", function () {
    addToCart($(this).data("id"));
  });

  $(document).on("click", ".js-qty", function () {
    changeQty($(this).data("id"), Number($(this).data("delta")));
  });

  $(document).on("click", ".js-checkout", checkout);

  $(document).on("click", ".tab", function () {
    $(".tab").removeClass("active");
    $(this).addClass("active");
    renderMenu($(this).data("filter"));
  });

  $(document).on("click", ".js-reorder", reorder);

  $(document).on("submit", "[data-profile-form]", function (event) {
    event.preventDefault();
    saveProfile();
  });

  $(document).on("click", ".js-clear-profile", function () {
    localStorage.setItem(STORAGE_PROFILE, JSON.stringify({ name: "", email: "", phone: "" }));
    renderProfile();
    renderAccountOrders();
    showToast("Datos personales limpiados");
  });

  $(document).on("click", ".js-next-status", function () {
    advanceOrderStatus($(this).data("order"));
  });
});
