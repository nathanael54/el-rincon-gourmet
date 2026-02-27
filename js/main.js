// ========================================
// EL RINCÓN GOURMET - JAVASCRIPT PRINCIPAL
// ========================================

// Carrito de compras
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ========================================
// INICIALIZACIÓN
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    initMenuCategories();
    initMobileMenu();
    initContactForm();
    initPropinaButtons();
    initTipoPedido();
    initMetodoPago();
});

// ========================================
// CARRITO DE COMPRAS
// ========================================

// Agregar item al carrito
function addToCart(name, price, description) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            description: description,
            quantity: 1,
            image: getProductImage(name)
        });
    }
    
    saveCart();
    updateCartCount();
    showNotification(`${name} agregado al carrito`);
}

// Obtener imagen del producto
function getProductImage(name) {
    const images = {
        'Bruschetta Clásica': 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=200',
        'Carpaccio de Res': 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=200',
        'Camarones al Ajillo': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=200',
        'Filete a la Parrilla': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=200',
        'Salmón Fresco': 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=200',
        'Pasta Carbonara': 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=200',
        'Tiramisú': 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=200',
        'Cheesecake': 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=200',
        'Chocolate Lava': 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=200',
        'Limonada Natural': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=200',
        'Vino Tinto': 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200',
        'Café Espresso': 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=200'
    };
    return images[name] || 'https://via.placeholder.com/200';
}

// Guardar carrito en localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Actualizar contador del carrito
function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    const cartTotalBadge = document.getElementById('cartTotalBadge');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    if (cartTotalBadge) {
        cartTotalBadge.textContent = `$${total.toFixed(2)}`;
    }
}

// Mostrar notificación
function showNotification(message) {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Estilos
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, var(--color-secondary) 0%, var(--color-secondary-light) 100%);
        color: var(--color-primary-dark);
        padding: 15px 25px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// MENÚ CATEGORÍAS
// ========================================
function initMenuCategories() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remover active de todos los botones
            categoryBtns.forEach(b => b.classList.remove('active'));
            // Agregar active al botón clickeado
            this.classList.add('active');
            
            const category = this.dataset.category;
            
            // Mostrar/ocultar items
            menuItems.forEach(item => {
                if (item.dataset.category === category) {
                    item.style.display = 'block';
                    item.style.animation = 'fadeIn 0.3s ease';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// ========================================
// MENÚ MÓVIL
// ========================================
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.querySelector('.nav');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            nav.classList.toggle('active');
            const icon = this.querySelector('i');
            if (nav.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}

// ========================================
// FORMULARIO DE CONTACTO
// ========================================
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const successMessage = document.getElementById('successMessage');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Simular envío
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            
            // Guardar en localStorage para el admin
            const messages = JSON.parse(localStorage.getItem('messages')) || [];
            messages.push({
                ...data,
                date: new Date().toISOString(),
                id: Date.now()
            });
            localStorage.setItem('messages', JSON.stringify(messages));
            
            // Mostrar mensaje de éxito
            contactForm.style.display = 'none';
            successMessage.style.display = 'block';
            
            // Reset después de 5 segundos
            setTimeout(() => {
                contactForm.reset();
                contactForm.style.display = 'block';
                successMessage.style.display = 'none';
            }, 5000);
        });
    }
}

// ========================================
// BOTONES DE PROPINA
// ========================================
function initPropinaButtons() {
    const propinaBtns = document.querySelectorAll('.propina-btn');
    
    propinaBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            propinaBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const propinaPercent = parseInt(this.dataset.propina);
            updateCartTotals(propinaPercent);
        });
    });
}

// ========================================
// TIPO DE PEDIDO
// ========================================
function initTipoPedido() {
    const tipoInputs = document.querySelectorAll('input[name="tipoPedido"]');
    const direccionSection = document.getElementById('direccionSection');
    
    tipoInputs.forEach(input => {
        input.addEventListener('change', function() {
            if (direccionSection) {
                if (this.value === 'delivery') {
                    direccionSection.style.display = 'block';
                    document.getElementById('direccion').required = true;
                } else {
                    direccionSection.style.display = 'none';
                    document.getElementById('direccion').required = false;
                }
            }
        });
    });
}

// ========================================
// MÉTODO DE PAGO
// ========================================
function initMetodoPago() {
    const metodoInputs = document.querySelectorAll('input[name="metodoPago"]');
    const tarjetaSection = document.getElementById('tarjetaSection');
    
    metodoInputs.forEach(input => {
        input.addEventListener('change', function() {
            if (tarjetaSection) {
                if (this.value === 'tarjeta') {
                    tarjetaSection.style.display = 'block';
                } else {
                    tarjetaSection.style.display = 'none';
                }
            }
        });
    });
}

// ========================================
// CARRITO - RENDERIZAR ITEMS
// ========================================
function renderCartItems() {
    const itemsList = document.getElementById('itemsList');
    const carritoVacio = document.getElementById('carritoVacio');
    const carritoContent = document.getElementById('carritoContent');
    
    if (!itemsList) return;
    
    if (cart.length === 0) {
        if (carritoVacio) carritoVacio.style.display = 'block';
        if (carritoContent) carritoContent.style.display = 'none';
        return;
    }
    
    if (carritoVacio) carritoVacio.style.display = 'none';
    if (carritoContent) carritoContent.style.display = 'block';
    
    itemsList.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <span class="cart-item-price">$${item.price.toFixed(2)}</span>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-control">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    updateCartTotals();
}

// Actualizar cantidad
function updateQuantity(index, change) {
    cart[index].quantity += change;
    
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    
    saveCart();
    updateCartCount();
    renderCartItems();
}

// Eliminar del carrito
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartCount();
    renderCartItems();
}

// Vaciar carrito
function vaciarCarrito() {
    if (confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
        cart = [];
        saveCart();
        updateCartCount();
        renderCartItems();
    }
}

// Actualizar totales
function updateCartTotals(propinaPercent = 10) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itbis = subtotal * 0.18;
    const propina = subtotal * (propinaPercent / 100);
    const total = subtotal + itbis + propina;
    
    const subtotalEl = document.getElementById('subtotal');
    const itbisEl = document.getElementById('itbis');
    const propinaEl = document.getElementById('propina');
    const totalEl = document.getElementById('total');
    const pagoTotalEl = document.getElementById('pagoTotal');
    
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (itbisEl) itbisEl.textContent = `$${itbis.toFixed(2)}`;
    if (propinaEl) propinaEl.textContent = `$${propina.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    if (pagoTotalEl) pagoTotalEl.textContent = `$${total.toFixed(2)}`;
}

// ========================================
// MODAL DE PAGO
// ========================================
function procederPago() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    
    const modal = document.getElementById('modalPago');
    if (modal) {
        modal.classList.add('active');
        updateCartTotals();
    }
}

function cerrarModalPago() {
    const modal = document.getElementById('modalPago');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Formulario de pago
const formPago = document.getElementById('formPago');
if (formPago) {
    formPago.addEventListener('submit', function(e) {
        e.preventDefault();
        procesarPago();
    });
}

function procesarPago() {
    const formData = new FormData(formPago);
    const data = Object.fromEntries(formData);
    
    // Calcular totales
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itbis = subtotal * 0.18;
    const propinaActiva = document.querySelector('.propina-btn.active');
    const propinaPercent = propinaActiva ? parseInt(propinaActiva.dataset.propina) : 10;
    const propina = subtotal * (propinaPercent / 100);
    const total = subtotal + itbis + propina;
    
    // Crear factura
    const factura = {
        id: 'FAC-' + Date.now(),
        ncf: 'B01000000' + Math.floor(Math.random() * 1000000),
        cliente: data.nombrePago,
        telefono: data.telefonoPago,
        email: data.emailPago,
        tipoPedido: data.tipoPedido,
        direccion: data.direccion || 'N/A',
        metodoPago: data.metodoPago,
        items: [...cart],
        subtotal: subtotal,
        itbis: itbis,
        propina: propina,
        total: total,
        fecha: new Date().toISOString(),
        estado: 'Completado'
    };
    
    // Guardar factura
    const facturas = JSON.parse(localStorage.getItem('facturas')) || [];
    facturas.push(factura);
    localStorage.setItem('facturas', JSON.stringify(facturas));
    
    // Actualizar estadísticas
    updateStats(factura);
    
    // Vaciar carrito
    cart = [];
    saveCart();
    updateCartCount();
    
    // Cerrar modal de pago
    cerrarModalPago();
    
    // Mostrar confirmación
    mostrarConfirmacion(factura);
}

function updateStats(factura) {
    const today = new Date().toDateString();
    const stats = JSON.parse(localStorage.getItem('stats')) || {
        ventasHoy: 0,
        pedidosHoy: 0,
        clientesNuevos: [],
        ultimaActualizacion: today
    };
    
    // Reset si es un nuevo día
    if (stats.ultimaActualizacion !== today) {
        stats.ventasHoy = 0;
        stats.pedidosHoy = 0;
        stats.clientesNuevos = [];
        stats.ultimaActualizacion = today;
    }
    
    stats.ventasHoy += factura.total;
    stats.pedidosHoy += 1;
    
    if (!stats.clientesNuevos.includes(factura.email)) {
        stats.clientesNuevos.push(factura.email);
    }
    
    localStorage.setItem('stats', JSON.stringify(stats));
}

function mostrarConfirmacion(factura) {
    const modal = document.getElementById('modalConfirmacion');
    const facturaInfo = document.getElementById('facturaInfo');
    
    if (facturaInfo) {
        facturaInfo.innerHTML = `
            <p><strong>Factura #:</strong> ${factura.id}</p>
            <p><strong>NCF:</strong> ${factura.ncf}</p>
            <p><strong>Cliente:</strong> ${factura.cliente}</p>
            <p><strong>Total:</strong> $${factura.total.toFixed(2)}</p>
            <p><strong>Fecha:</strong> ${new Date(factura.fecha).toLocaleString()}</p>
        `;
    }
    
    if (modal) {
        modal.classList.add('active');
    }
    
    // Guardar factura actual para descarga
    localStorage.setItem('facturaActual', JSON.stringify(factura));
}

function descargarFactura() {
    const factura = JSON.parse(localStorage.getItem('facturaActual'));
    if (!factura) return;
    
    // Crear contenido de la factura
    const contenido = generarFacturaTexto(factura);
    
    // Crear blob y descargar
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Factura_${factura.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function generarFacturaTexto(factura) {
    let itemsTexto = factura.items.map(item => 
        `${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');
    
    return `
================================
    EL RINCÓN GOURMET
================================
Factura #: ${factura.id}
NCF: ${factura.ncf}
Fecha: ${new Date(factura.fecha).toLocaleString()}

CLIENTE:
${factura.cliente}
Tel: ${factura.telefono}
Email: ${factura.email}

TIPO DE PEDIDO: ${factura.tipoPedido.toUpperCase()}
${factura.tipoPedido === 'delivery' ? `Dirección: ${factura.direccion}` : ''}

--------------------------------
ITEMS:
--------------------------------
${itemsTexto}

--------------------------------
SUBTOTAL: $${factura.subtotal.toFixed(2)}
ITBIS (18%): $${factura.itbis.toFixed(2)}
PROPINA: $${factura.propina.toFixed(2)}
--------------------------------
TOTAL: $${factura.total.toFixed(2)}
--------------------------------

Método de Pago: ${factura.metodoPago.toUpperCase()}
Estado: ${factura.estado}

================================
¡Gracias por su preferencia!
Sabor que se disfruta en cada rincón
================================
    `;
}

// ========================================
// ANIMACIONES CSS
// ========================================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
