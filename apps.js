// ======================= app.js (Código para el Carrito) =======================

/** Utilidad: formatea a moneda MXN */
function toMXN(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

// ----------------------------------------------------
// LÓGICA DEL CARRITO DE COMPRAS
// ----------------------------------------------------
let carrito = [];

const contadorCarrito = document.getElementById('contador-carrito');
const productosCarritoDiv = document.getElementById('productos-carrito');
const carritoTotalSpan = document.getElementById('carrito-total');
const carritoVacioMsg = document.getElementById('carrito-vacio-msg');
const btnPagarCarrito = document.getElementById('btnPagarCarrito');

/**
 * Actualiza la interfaz del carrito (modal, contador y total)
 */
function actualizarCarritoUI() {
    productosCarritoDiv.innerHTML = ''; // Limpiar el contenido anterior

    if (carrito.length === 0) {
        carritoVacioMsg.style.display = 'block';
        btnPagarCarrito.disabled = true;
        contadorCarrito.innerText = '0';
        carritoTotalSpan.innerText = toMXN(0);
        return;
    }

    carritoVacioMsg.style.display = 'none';
    btnPagarCarrito.disabled = false;

    let totalGlobal = 0;

    carrito.forEach((producto, index) => {
        const subtotal = producto.precio * producto.cantidad;
        totalGlobal += subtotal;

        const itemHTML = `
            <div class="list-group-item d-flex align-items-center justify-content-between p-3 mb-2 rounded border" data-id="${index}">
                <div class="d-flex align-items-center">
                    <img src="${producto.img}" alt="${producto.nombre}" style="width: 50px; height: 50px; object-fit: cover;" class="rounded me-3">
                    <div>
                        <h6 class="mb-0 fw-bold">${producto.nombre}</h6>
                        <small class="text-muted">Precio: ${toMXN(producto.precio)} x ${producto.cantidad}</small>
                    </div>
                </div>
                <div class="d-flex align-items-center">
                    <span class="fw-bold me-3">${toMXN(subtotal)}</span>
                    <button class="btn btn-danger btn-sm eliminar-item" data-index="${index}" aria-label="Eliminar producto">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
        productosCarritoDiv.innerHTML += itemHTML;
    });

    // Actualizar contador y total
    const totalProductos = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    contadorCarrito.innerText = totalProductos;
    carritoTotalSpan.innerText = toMXN(totalGlobal);

    // Re-asignar eventos de eliminar
    document.querySelectorAll('.eliminar-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = e.currentTarget.dataset.index;
            eliminarDelCarrito(Number(index));
        });
    });
}

/**
 * Añade un producto al carrito
 * @param {string} nombre - Nombre del producto
 * @param {number} precio - Precio del producto
 * @param {string} img - Ruta de la imagen
 */
function agregarAlCarrito(nombre, precio, img) {
    const productoExistente = carrito.find(p => p.nombre === nombre);

    if (productoExistente) {
        productoExistente.cantidad += 1; // Si ya existe, solo aumenta la cantidad
    } else {
        carrito.push({ nombre, precio, img, cantidad: 1 }); // Si no, lo agrega
    }

    actualizarCarritoUI();
    alert(`"${nombre}" añadido al carrito.`);
}

/**
 * Elimina un producto del carrito por índice
 * @param {number} index - Índice del producto en el array 'carrito'
 */
function eliminarDelCarrito(index) {
    if (confirm(`¿Estás seguro de que quieres eliminar "${carrito[index].nombre}" del carrito?`)) {
        carrito.splice(index, 1);
        actualizarCarritoUI();
    }
}

// ----------------------------------------------------
// EVENT LISTENERS
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {

    // 1. Asignar eventos a los botones "Añadir al carrito"
    document.querySelectorAll('.btn-add-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const nombre = e.currentTarget.dataset.productoNombre;
            const precio = Number(e.currentTarget.dataset.precio);
            const img = e.currentTarget.dataset.img;
            agregarAlCarrito(nombre, precio, img);
        });
    });

    // 2. Asignar evento al botón "Vaciar Carrito"
    document.getElementById('btnVaciarCarrito').addEventListener('click', () => {
        if (carrito.length > 0 && confirm('¿Estás seguro de que deseas vaciar todo el carrito?')) {
            carrito = [];
            actualizarCarritoUI();
        }
    });

    // 3. Simular el botón de pago
    btnPagarCarrito.addEventListener('click', () => {
        alert('¡Pago simulado! Gracias por tu compra.');
        // Opcionalmente, vacía el carrito después del pago simulado
        // carrito = [];
        // actualizarCarritoUI();
        // Cierra el modal:
        // const modal = bootstrap.Modal.getInstance(document.getElementById('modalCarrito'));
        // modal.hide();
    });

    // 4. Asegurarse de que el carrito se inicialice al cargar
    actualizarCarritoUI();


    // ======================================
    // CÓDIGO ORIGINAL DEL PEDIDO (Maqueta)
    // ======================================
    const form = document.getElementById('formPedido');
    const outNombre = document.getElementById('outNombre');
    const outLista  = document.getElementById('outLista');
    const outTotal  = document.getElementById('outTotal');
    const btnConfirmar = document.getElementById('btnConfirmar');
    const confirmNombre = document.getElementById('confirmNombre');
    
    // Función original para obtener precio (mantenida por si la usas en el futuro)
    function getPrecioFromDataset(el) {
        const raw = el?.dataset?.precio;
        return raw ? Number(raw) : 0;
    }


    form?.addEventListener('submit', (e) => {
      e.preventDefault(); // Evita recargar la página

      // 1) Leemos campos base
      const nombre = document.getElementById('nombreCliente').value.trim();
      const selModelo = document.getElementById('selModelo');
      const selTalla  = document.getElementById('selTalla');
      const selColor  = document.getElementById('selColor');
      const cantidad  = Number(document.getElementById('inpCantidad').value || 0);

      // Validación mínima:
      if (!nombre || !selModelo.value || !selTalla.value || !selColor.value || cantidad < 1) {
        alert('Completa nombre, modelo, talla, color y cantidad (mínimo 1).');
        return;
      }

      // 2) Precios base
      const optModelo = selModelo.options[selModelo.selectedIndex];
      const precioModelo = getPrecioFromDataset(optModelo);  // Usa la función utilitaria
      let total = precioModelo * cantidad;

      // 3) Extras / personalización
      const chkNombreNumero = document.getElementById('chkNombreNumero');
      const chkParcheLiga   = document.getElementById('chkParcheLiga');

      const extrasSeleccionados = [];
      if (chkNombreNumero.checked) {
        total += getPrecioFromDataset(chkNombreNumero) * cantidad; 
        extrasSeleccionados.push('Nombre / Número');
      }
      if (chkParcheLiga.checked) {
        total += getPrecioFromDataset(chkParcheLiga) * cantidad;
        extrasSeleccionados.push('Agujetas con pin metálico');
      }

      // Aquí podrías añadir un producto basado en el formulario a tu carrito global si lo deseas
      // Por ahora, solo dejaremos la lógica de validación y cálculo de tu maqueta original.

    });
});