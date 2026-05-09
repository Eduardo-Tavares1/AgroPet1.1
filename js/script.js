/* ===================================================
   AgroPet Vida – script.js
=================================================== */

const PHONE = '5551993969947';

/* ===================================================
   CARRINHO COM PERSISTÊNCIA (localStorage)
=================================================== */
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

/* ===================================================
   TABS DE CATEGORIAS
=================================================== */
document.querySelectorAll('.tab').forEach(function(tab) {
  tab.addEventListener('click', function() {
    document.querySelectorAll('.tab').forEach(function(t) { t.classList.remove('active'); });
    document.querySelectorAll('.product-grid').forEach(function(g) { g.classList.add('hidden'); });
    tab.classList.add('active');
    var cat = tab.dataset.cat;
    var grid = document.getElementById(cat);
    if (grid) grid.classList.remove('hidden');
  });
});

/* ===================================================
   SELETOR DE QUANTIDADE
=================================================== */
function changeQty(btn, delta) {
  var span = btn.parentElement.querySelector('span');
  var val = parseInt(span.textContent, 10) + delta;
  if (val < 1) val = 1;
  if (val > 99) val = 99;
  span.textContent = val;
}

/* ===================================================
   CARRINHO
=================================================== */
function toggleCart() {
  document.getElementById('cartDrawer').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function addToCart(btn) {
  btn.disabled = true;

  var card = btn.closest('.product-card');
  var id = card.dataset.id;
  var name = card.dataset.name;
  var price = parseFloat(card.dataset.price);
  var qty = parseInt(card.querySelector('.qty-ctrl span').textContent, 10);

  var existing = cart.find(function(i) { return i.id === id; });
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: id, name: name, price: price, qty: qty });
  }

  btn.textContent = '\u2713 Adicionado';
  btn.classList.add('added');

  setTimeout(function() {
    btn.textContent = 'Adicionar';
    btn.classList.remove('added');
    btn.disabled = false;
  }, 1200);

  saveCart();
  renderCart();
  updateCartCount();
  toggleCart();
}

function removeFromCart(id) {
  cart = cart.filter(function(i) { return i.id !== id; });
  saveCart();
  renderCart();
  updateCartCount();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  updateCartCount();
}

function renderCart() {
  var container = document.getElementById('cartItems');
  var footer = document.getElementById('cartFooter');
  var totalEl = document.getElementById('cartTotal');

  if (cart.length === 0) {
    container.innerHTML = '<p class="cart-empty">Seu carrinho est\u00e1 vazio.</p>';
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';

  var total = 0;
  var html = '';

  cart.forEach(function(item) {
    var sub = item.price * item.qty;
    total += sub;
    html += '<div class="cart-item">';
    html += '<div class="cart-item-info">';
    html += '<p class="cart-item-name">' + item.name + '</p>';
    html += '<p class="cart-item-qty">Qtd: ' + item.qty + '</p>';
    html += '</div>';
    html += '<span class="cart-item-price">' + formatBRL(sub) + '</span>';
    html += '<button class="cart-item-remove" onclick="removeFromCart(\'' + item.id + '\')">&#x2715;</button>';
    html += '</div>';
  });

  container.innerHTML = html;
  totalEl.textContent = formatBRL(total);
}

function updateCartCount() {
  var total = cart.reduce(function(acc, i) { return acc + i.qty; }, 0);
  document.getElementById('cartCount').textContent = total;
}

function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/* ===================================================
   WHATSAPP – CARRINHO
=================================================== */
function sendCartToWhatsApp() {
  if (cart.length === 0) return;

  var total = 0;
  var itens = '';

  cart.forEach(function(item) {
    var sub = item.price * item.qty;
    total += sub;
    itens += '- ' + item.name + ' (Qtd: ' + item.qty + ') — ' + formatBRL(sub) + '\n';
  });

  var msg = 'Olá! Gostaria de comprar os seguintes produtos:\n\n' + itens + '\nTotal: ' + formatBRL(total);

  window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg), '_blank');
}

/* ===================================================
   WHATSAPP – SERVICOS
=================================================== */
function whatsappService(servico) {
  var msg = 'Ola! Gostaria de agendar ' + servico + ' na AgroPet Vida. Poderia informar horarios disponíveis?';
  window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg), '_blank');
}

/* ===================================================
   WHATSAPP – AJUDA
=================================================== */
function whatsappHelp(tipo, mensagem) {
  window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(mensagem), '_blank');
}

/* ===================================================
   NAVBAR SCROLL
=================================================== */
window.addEventListener('scroll', function() {
  var navbar = document.querySelector('.navbar');
  navbar.style.borderBottomColor = window.scrollY > 30
    ? 'rgba(255,255,255,.1)'
    : 'rgba(255,255,255,.06)';
});

/* ===================================================
   SCROLL SUAVE
=================================================== */
document.querySelectorAll('a[href^="#"]').forEach(function(link) {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    var target = document.querySelector(link.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ===================================================
   ANIMACOES DE ENTRADA
=================================================== */
if ('IntersectionObserver' in window) {
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.product-card, .servico-card, .ajuda-card, .rede-card').forEach(function(el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity .5s ease, transform .5s ease';
    observer.observe(el);
  });
}

/* ===================================================
   INIT
=================================================== */
renderCart();
updateCartCount();