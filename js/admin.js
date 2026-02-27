// ========================================
// EL RINCÓN GOURMET - PANEL DE ADMINISTRACIÓN
// ========================================

// Variables globales
let facturas = [];
let stats = {};
let ventasChart = null;
let productosChart = null;

// ========================================
// INICIALIZACIÓN
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initCharts();
    renderDashboard();
    renderVentas();
    renderFacturas();
    renderProductos();
});

// ========================================
// CARGAR DATOS
// ========================================
function loadData() {
    facturas = JSON.parse(localStorage.getItem('facturas')) || [];
    stats = JSON.parse(localStorage.getItem('stats')) || {
        ventasHoy: 0,
        pedidosHoy: 0,
        clientesNuevos: [],
        ultimaActualizacion: new Date().toDateString()
    };
}

// ========================================
// NAVEGACIÓN ENTRE SECCIONES
// ========================================
function showSection(section) {
    // Ocultar todas las secciones
    document.querySelectorAll('.admin-section').forEach(s => {
        s.classList.remove('active');
    });
    
    // Remover active de todos los links
    document.querySelectorAll('.sidebar-nav a').forEach(a => {
        a.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    document.getElementById(section + 'Section').classList.add('active');
    
    // Activar link
    document.querySelector(`.sidebar-nav a[onclick="showSection('${section}')"]`).classList.add('active');
    
    // Actualizar título
    const titles = {
        'dashboard': 'Dashboard',
        'ventas': 'Todas las Ventas',
        'facturas': 'Facturas Emitidas',
        'productos': 'Gestión de Productos',
        'reportes': 'Reportes'
    };
    document.getElementById('pageTitle').textContent = titles[section];
    
    // Recargar datos
    if (section === 'ventas') renderVentas();
    if (section === 'facturas') renderFacturas();
    if (section === 'productos') renderProductos();
}

// ========================================
// DASHBOARD
// ========================================
function renderDashboard() {
    // Actualizar estadísticas
    document.getElementById('ventasHoy').textContent = `$${stats.ventasHoy.toFixed(2)}`;
    document.getElementById('pedidosHoy').textContent = stats.pedidosHoy;
    document.getElementById('clientesNuevos').textContent = stats.clientesNuevos.length;
    
    // Renderizar pedidos recientes
    renderPedidosRecientes();
    
    // Actualizar gráficos
    updateCharts();
}

function renderPedidosRecientes() {
    const tbody = document.getElementById('pedidosRecientes');
    if (!tbody) return;
    
    const pedidosRecientes = facturas.slice(-5).reverse();
    
    if (pedidosRecientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay pedidos recientes</td></tr>';
        return;
    }
    
    tbody.innerHTML = pedidosRecientes.map(factura => `
        <tr>
            <td>${factura.id}</td>
            <td>${factura.cliente}</td>
            <td>${new Date(factura.fecha).toLocaleDateString()}</td>
            <td>$${factura.total.toFixed(2)}</td>
            <td><span class="status-badge ${factura.estado.toLowerCase()}">${factura.estado}</span></td>
            <td>
                <div class="table-actions">
                    <button onclick="verFactura('${factura.id}')" title="Ver factura">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="imprimirFacturaAdmin('${factura.id}')" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ========================================
// GRÁFICOS
// ========================================
function initCharts() {
    // Gráfico de ventas
    const ventasCtx = document.getElementById('ventasChart');
    if (ventasCtx) {
        ventasChart = new Chart(ventasCtx, {
            type: 'line',
            data: {
                labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
                datasets: [{
                    label: 'Ventas ($)',
                    data: generarDatosVentasSemana(),
                    borderColor: '#DAA520',
                    backgroundColor: 'rgba(218, 165, 32, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Gráfico de productos más vendidos
    const productosCtx = document.getElementById('productosChart');
    if (productosCtx) {
        const productosVendidos = calcularProductosMasVendidos();
        
        productosChart = new Chart(productosCtx, {
            type: 'doughnut',
            data: {
                labels: productosVendidos.map(p => p.name),
                datasets: [{
                    data: productosVendidos.map(p => p.cantidad),
                    backgroundColor: [
                        '#DAA520',
                        '#8B4513',
                        '#FF6B35',
                        '#F4D03F',
                        '#A0522D'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

function updateCharts() {
    if (ventasChart) {
        ventasChart.data.datasets[0].data = generarDatosVentasSemana();
        ventasChart.update();
    }
    
    if (productosChart) {
        const productosVendidos = calcularProductosMasVendidos();
        productosChart.data.labels = productosVendidos.map(p => p.name);
        productosChart.data.datasets[0].data = productosVendidos.map(p => p.cantidad);
        productosChart.update();
    }
}

function generarDatosVentasSemana() {
    // Agrupar ventas por día de la semana
    const dias = [0, 0, 0, 0, 0, 0, 0]; // Lun-Dom
    
    facturas.forEach(factura => {
        const fecha = new Date(factura.fecha);
        const dia = fecha.getDay();
        const diaIndex = dia === 0 ? 6 : dia - 1; // Convertir a Lun-Dom
        dias[diaIndex] += factura.total;
    });
    
    return dias;
}

function calcularProductosMasVendidos() {
    const productos = {};
    
    facturas.forEach(factura => {
        factura.items.forEach(item => {
            if (productos[item.name]) {
                productos[item.name] += item.quantity;
            } else {
                productos[item.name] = item.quantity;
            }
        });
    });
    
    return Object.entries(productos)
        .map(([name, cantidad]) => ({ name, cantidad }))
        .sort((a, b) => b.cantidad - a.cantidad)
        .slice(0, 5);
}

// ========================================
// VENTAS
// ========================================
function renderVentas() {
    const tbody = document.getElementById('todasVentas');
    if (!tbody) return;
    
    if (facturas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No hay ventas registradas</td></tr>';
        return;
    }
    
    tbody.innerHTML = facturas.slice().reverse().map(factura => `
        <tr>
            <td>${factura.id}</td>
            <td>${factura.cliente}</td>
            <td>${factura.telefono}</td>
            <td>${new Date(factura.fecha).toLocaleString()}</td>
            <td>${factura.tipoPedido}</td>
            <td>$${factura.subtotal.toFixed(2)}</td>
            <td>$${factura.itbis.toFixed(2)}</td>
            <td>$${factura.total.toFixed(2)}</td>
            <td><span class="status-badge ${factura.estado.toLowerCase()}">${factura.estado}</span></td>
            <td>
                <div class="table-actions">
                    <button onclick="verFactura('${factura.id}')" title="Ver factura">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="imprimirFacturaAdmin('${factura.id}')" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function filtrarVentas() {
    const fechaDesde = document.getElementById('fechaDesde').value;
    const fechaHasta = document.getElementById('fechaHasta').value;
    
    if (!fechaDesde || !fechaHasta) {
        alert('Por favor selecciona ambas fechas');
        return;
    }
    
    const desde = new Date(fechaDesde);
    const hasta = new Date(fechaHasta);
    hasta.setHours(23, 59, 59);
    
    const facturasFiltradas = facturas.filter(f => {
        const fecha = new Date(f.fecha);
        return fecha >= desde && fecha <= hasta;
    });
    
    const tbody = document.getElementById('todasVentas');
    if (facturasFiltradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No hay ventas en el rango seleccionado</td></tr>';
        return;
    }
    
    tbody.innerHTML = facturasFiltradas.slice().reverse().map(factura => `
        <tr>
            <td>${factura.id}</td>
            <td>${factura.cliente}</td>
            <td>${factura.telefono}</td>
            <td>${new Date(factura.fecha).toLocaleString()}</td>
            <td>${factura.tipoPedido}</td>
            <td>$${factura.subtotal.toFixed(2)}</td>
            <td>$${factura.itbis.toFixed(2)}</td>
            <td>$${factura.total.toFixed(2)}</td>
            <td><span class="status-badge ${factura.estado.toLowerCase()}">${factura.estado}</span></td>
            <td>
                <div class="table-actions">
                    <button onclick="verFactura('${factura.id}')" title="Ver factura">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="imprimirFacturaAdmin('${factura.id}')" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ========================================
// FACTURAS
// ========================================
function renderFacturas() {
    const tbody = document.getElementById('tablaFacturas');
    if (!tbody) return;
    
    if (facturas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No hay facturas emitidas</td></tr>';
        return;
    }
    
    tbody.innerHTML = facturas.slice().reverse().map(factura => `
        <tr>
            <td>${factura.ncf}</td>
            <td>${factura.cliente}</td>
            <td>${new Date(factura.fecha).toLocaleDateString()}</td>
            <td>$${factura.total.toFixed(2)}</td>
            <td><span class="status-badge ${factura.estado.toLowerCase()}">${factura.estado}</span></td>
            <td>
                <div class="table-actions">
                    <button onclick="verFactura('${factura.id}')" title="Ver factura">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="imprimirFacturaAdmin('${factura.id}')" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                    <button onclick="descargarFacturaPDF('${factura.id}')" title="Descargar PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function buscarFactura() {
    const busqueda = document.getElementById('buscarFactura').value.toLowerCase();
    
    if (!busqueda) {
        renderFacturas();
        return;
    }
    
    const facturasFiltradas = facturas.filter(f => 
        f.id.toLowerCase().includes(busqueda) ||
        f.ncf.toLowerCase().includes(busqueda) ||
        f.cliente.toLowerCase().includes(busqueda)
    );
    
    const tbody = document.getElementById('tablaFacturas');
    if (facturasFiltradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No se encontraron facturas</td></tr>';
        return;
    }
    
    tbody.innerHTML = facturasFiltradas.slice().reverse().map(factura => `
        <tr>
            <td>${factura.ncf}</td>
            <td>${factura.cliente}</td>
            <td>${new Date(factura.fecha).toLocaleDateString()}</td>
            <td>$${factura.total.toFixed(2)}</td>
            <td><span class="status-badge ${factura.estado.toLowerCase()}">${factura.estado}</span></td>
            <td>
                <div class="table-actions">
                    <button onclick="verFactura('${factura.id}')" title="Ver factura">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="imprimirFacturaAdmin('${factura.id}')" title="Imprimir">
                        <i class="fas fa-print"></i>
                    </button>
                    <button onclick="descargarFacturaPDF('${factura.id}')" title="Descargar PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ========================================
// PRODUCTOS
// ========================================
const productos = [
    { id: 1, nombre: 'Bruschetta Clásica', categoria: 'Entradas', precio: 8.99, stock: 50, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=100' },
    { id: 2, nombre: 'Carpaccio de Res', categoria: 'Entradas', precio: 12.99, stock: 30, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=100' },
    { id: 3, nombre: 'Camarones al Ajillo', categoria: 'Entradas', precio: 14.99, stock: 25, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100' },
    { id: 4, nombre: 'Filete a la Parrilla', categoria: 'Platos Principales', precio: 28.99, stock: 20, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=100' },
    { id: 5, nombre: 'Salmón Fresco', categoria: 'Platos Principales', precio: 24.99, stock: 15, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=100' },
    { id: 6, nombre: 'Pasta Carbonara', categoria: 'Platos Principales', precio: 18.99, stock: 40, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=100' },
    { id: 7, nombre: 'Tiramisú', categoria: 'Postres', precio: 7.99, stock: 35, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=100' },
    { id: 8, nombre: 'Cheesecake', categoria: 'Postres', precio: 8.99, stock: 30, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=100' },
    { id: 9, nombre: 'Chocolate Lava', categoria: 'Postres', precio: 9.99, stock: 25, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=100' },
    { id: 10, nombre: 'Limonada Natural', categoria: 'Bebidas', precio: 4.99, stock: 100, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=100' },
    { id: 11, nombre: 'Vino Tinto', categoria: 'Bebidas', precio: 8.99, stock: 50, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=100' },
    { id: 12, nombre: 'Café Espresso', categoria: 'Bebidas', precio: 3.99, stock: 80, estado: 'Activo', imagen: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=100' }
];

function renderProductos() {
    const tbody = document.getElementById('tablaProductos');
    if (!tbody) return;
    
    tbody.innerHTML = productos.map(producto => `
        <tr>
            <td><img src="${producto.imagen}" alt="${producto.nombre}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
            <td>${producto.nombre}</td>
            <td>${producto.categoria}</td>
            <td>$${producto.precio.toFixed(2)}</td>
            <td>${producto.stock}</td>
            <td><span class="status-badge ${producto.estado.toLowerCase() === 'activo' ? 'completado' : 'cancelado'}">${producto.estado}</span></td>
            <td>
                <div class="table-actions">
                    <button onclick="editarProducto(${producto.id})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="eliminarProducto(${producto.id})" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function agregarProducto() {
    alert('Función para agregar producto - En desarrollo');
}

function editarProducto(id) {
    alert('Editar producto ' + id + ' - En desarrollo');
}

function eliminarProducto(id) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
        alert('Producto eliminado - En desarrollo');
    }
}

// ========================================
// VER FACTURA
// ========================================
function verFactura(id) {
    const factura = facturas.find(f => f.id === id);
    if (!factura) return;
    
    const modal = document.getElementById('modalFactura');
    const preview = document.getElementById('facturaPreview');
    
    if (preview) {
        preview.innerHTML = generarFacturaHTML(factura);
    }
    
    if (modal) {
        modal.classList.add('active');
    }
    
    localStorage.setItem('facturaActual', JSON.stringify(factura));
}

function generarFacturaHTML(factura) {
    const itemsHTML = factura.items.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
    `).join('');
    
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="color: #8B4513; margin-bottom: 5px;">EL RINCÓN GOURMET</h2>
                <p style="color: #666;">Sabor que se disfruta en cada rincón</p>
                <p style="color: #666;">Calle Principal #123, Villa Mella</p>
                <p style="color: #666;">Tel: (809) 555-1234</p>
            </div>
            
            <div style="border: 2px solid #DAA520; padding: 20px; margin-bottom: 20px;">
                <h3 style="color: #8B4513; margin-bottom: 15px; text-align: center;">FACTURA</h3>
                <p><strong>Factura #:</strong> ${factura.id}</p>
                <p><strong>NCF:</strong> ${factura.ncf}</p>
                <p><strong>Fecha:</strong> ${new Date(factura.fecha).toLocaleString()}</p>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4 style="color: #8B4513; margin-bottom: 10px;">CLIENTE:</h4>
                <p><strong>Nombre:</strong> ${factura.cliente}</p>
                <p><strong>Teléfono:</strong> ${factura.telefono}</p>
                <p><strong>Email:</strong> ${factura.email}</p>
                <p><strong>Tipo de Pedido:</strong> ${factura.tipoPedido.toUpperCase()}</p>
                ${factura.tipoPedido === 'delivery' ? `<p><strong>Dirección:</strong> ${factura.direccion}</p>` : ''}
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <thead>
                    <tr style="background-color: #8B4513; color: white;">
                        <th style="padding: 10px; text-align: left;">Producto</th>
                        <th style="padding: 10px; text-align: center;">Cant.</th>
                        <th style="padding: 10px; text-align: right;">Precio</th>
                        <th style="padding: 10px; text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHTML}
                </tbody>
            </table>
            
            <div style="border-top: 2px solid #DAA520; padding-top: 15px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>Subtotal:</span>
                    <span>$${factura.subtotal.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>ITBIS (18%):</span>
                    <span>$${factura.itbis.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span>Propina:</span>
                    <span>$${factura.propina.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 1.2em; font-weight: bold; color: #8B4513; margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd;">
                    <span>TOTAL:</span>
                    <span>$${factura.total.toFixed(2)}</span>
                </div>
            </div>
            
            <div style="margin-top: 30px; text-align: center; color: #666;">
                <p><strong>Método de Pago:</strong> ${factura.metodoPago.toUpperCase()}</p>
                <p><strong>Estado:</strong> ${factura.estado}</p>
                <p style="margin-top: 20px;">¡Gracias por su preferencia!</p>
            </div>
        </div>
    `;
}

function cerrarModalFactura() {
    const modal = document.getElementById('modalFactura');
    if (modal) {
        modal.classList.remove('active');
    }
}

function imprimirFactura() {
    const preview = document.getElementById('facturaPreview');
    if (!preview) return;
    
    const ventana = window.open('', '_blank');
    ventana.document.write(`
        <html>
        <head>
            <title>Factura - El Rincón Gourmet</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                @media print { body { padding: 0; } }
            </style>
        </head>
        <body>
            ${preview.innerHTML}
        </body>
        </html>
    `);
    ventana.document.close();
    ventana.print();
}

function imprimirFacturaAdmin(id) {
    verFactura(id);
    setTimeout(() => {
        imprimirFactura();
    }, 500);
}

function descargarFacturaPDF(id) {
    const factura = facturas.find(f => f.id === id);
    if (!factura) return;
    
    // Crear contenido de texto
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
// EXPORTAR A EXCEL/CSV
// ========================================
function exportarExcel() {
    if (facturas.length === 0) {
        alert('No hay facturas para exportar');
        return;
    }
    
    // Crear datos para Excel
    const datos = facturas.map(f => ({
        'Factura #': f.id,
        'NCF': f.ncf,
        'Cliente': f.cliente,
        'Teléfono': f.telefono,
        'Email': f.email,
        'Fecha': new Date(f.fecha).toLocaleString(),
        'Tipo de Pedido': f.tipoPedido,
        'Dirección': f.direccion || 'N/A',
        'Método de Pago': f.metodoPago,
        'Subtotal': f.subtotal.toFixed(2),
        'ITBIS (18%)': f.itbis.toFixed(2),
        'Propina': f.propina.toFixed(2),
        'Total': f.total.toFixed(2),
        'Estado': f.estado
    }));
    
    // Crear CSV
    const csv = convertirACSV(datos);
    
    // Descargar
    descargarArchivo(csv, 'ventas_rincon_gourmet.csv', 'text/csv');
}

function exportarCSV() {
    exportarExcel();
}

function convertirACSV(datos) {
    if (datos.length === 0) return '';
    
    const headers = Object.keys(datos[0]);
    const csvContent = [
        headers.join(','),
        ...datos.map(row => 
            headers.map(header => {
                const value = row[header];
                // Escapar comillas y envolver en comillas si contiene comas
                const escaped = String(value).replace(/"/g, '""');
                return escaped.includes(',') ? `"${escaped}"` : escaped;
            }).join(',')
        )
    ].join('\n');
    
    return '\uFEFF' + csvContent; // BOM para Excel
}

function descargarArchivo(contenido, nombreArchivo, tipo) {
    const blob = new Blob([contenido], { type: tipo + ';charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ========================================
// GENERAR REPORTES
// ========================================
function generarReporte(tipo) {
    let datos = [];
    let nombreArchivo = '';
    
    const hoy = new Date();
    
    switch(tipo) {
        case 'diario':
            const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
            datos = facturas.filter(f => new Date(f.fecha) >= inicioDia);
            nombreArchivo = `reporte_diario_${hoy.toISOString().split('T')[0]}.csv`;
            break;
            
        case 'semanal':
            const inicioSemana = new Date(hoy);
            inicioSemana.setDate(hoy.getDate() - hoy.getDay());
            datos = facturas.filter(f => new Date(f.fecha) >= inicioSemana);
            nombreArchivo = `reporte_semanal_${hoy.toISOString().split('T')[0]}.csv`;
            break;
            
        case 'mensual':
            const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
            datos = facturas.filter(f => new Date(f.fecha) >= inicioMes);
            nombreArchivo = `reporte_mensual_${hoy.toISOString().split('T')[0]}.csv`;
            break;
            
        case 'personalizado':
            const desde = prompt('Ingrese fecha de inicio (YYYY-MM-DD):');
            const hasta = prompt('Ingrese fecha de fin (YYYY-MM-DD):');
            
            if (!desde || !hasta) return;
            
            const fechaDesde = new Date(desde);
            const fechaHasta = new Date(hasta);
            fechaHasta.setHours(23, 59, 59);
            
            datos = facturas.filter(f => {
                const fecha = new Date(f.fecha);
                return fecha >= fechaDesde && fecha <= fechaHasta;
            });
            nombreArchivo = `reporte_${desde}_${hasta}.csv`;
            break;
    }
    
    if (datos.length === 0) {
        alert('No hay datos para el período seleccionado');
        return;
    }
    
    // Calcular resumen
    const totalVentas = datos.reduce((sum, f) => sum + f.total, 0);
    const totalITBIS = datos.reduce((sum, f) => sum + f.itbis, 0);
    const totalPropina = datos.reduce((sum, f) => sum + f.propina, 0);
    
    // Crear datos para exportar
    const datosExportar = datos.map(f => ({
        'Factura #': f.id,
        'NCF': f.ncf,
        'Cliente': f.cliente,
        'Fecha': new Date(f.fecha).toLocaleString(),
        'Tipo': f.tipoPedido,
        'Subtotal': f.subtotal.toFixed(2),
        'ITBIS': f.itbis.toFixed(2),
        'Propina': f.propina.toFixed(2),
        'Total': f.total.toFixed(2),
        'Estado': f.estado
    }));
    
    // Agregar fila de totales
    datosExportar.push({
        'Factura #': 'TOTALES',
        'NCF': '',
        'Cliente': '',
        'Fecha': '',
        'Tipo': '',
        'Subtotal': datos.reduce((sum, f) => sum + f.subtotal, 0).toFixed(2),
        'ITBIS': totalITBIS.toFixed(2),
        'Propina': totalPropina.toFixed(2),
        'Total': totalVentas.toFixed(2),
        'Estado': ''
    });
    
    const csv = convertirACSV(datosExportar);
    descargarArchivo(csv, nombreArchivo, 'text/csv');
    
    alert(`Reporte generado exitosamente\nTotal de ventas: $${totalVentas.toFixed(2)}\nTotal de pedidos: ${datos.length}`);
}
