// * LOGICA PARA PINTAR CARRITO Y RESUMEN EN CARRITO.HTML

// * Se importan los modulos nefcesarios
import { usuarioActual } from "../../js/sesion.js";
import { obtenerCarrito, calcularSubtotal, calcularTotal, eliminarProducto, vaciarCarrito, aumentarCantidad, disminuirCantidad, guardarCarrito, formatearPrecio } from "./carrito.js";
import { renderizarCarritoLateral } from "../../js/carritoVistaLateral.js";
import { notificarExito } from "../../js/alertas.js";
// Importa la función para guardar la compra en el historial
import { guardarCompraEnHistorial } from "./misCompras.js";


const btnPagar = document.getElementById("btn-pagar");
const modalElemento = document.getElementById("modalConfirmarPedido");
const modalPedido = new bootstrap.Modal(modalElemento);
const btnVaciar = document.getElementById("btn-vaciar-carrito");
const contenedor = document.getElementById("carrito-productos");

// * Función para generarl el carrito con lo que hay en localstorage
function renderizarCarrito() {

    // * Se recupera el carrito
    const carrito = obtenerCarrito();

    // * Se selecciona el contenedor
    const contenedor = document.getElementById("carrito-productos");

    const btnVaciar = document.getElementById("btn-vaciar-carrito");

    // * Se limpia el HTML
    contenedor.innerHTML = "";

    // * Se muestra el botón únicamente si hay productos
    btnVaciar.hidden = carrito.length === 0;


    // * Se valida si el carrito está vacío
    if (carrito.length === 0) {
        contenedor.innerHTML = `<p class="fs-4 fw-medium">Tu carrito está vacío.</p>`;
        return;
    }

    // * Se recorren los productos
    carrito.forEach(producto => {

        contenedor.innerHTML += `
                        <div class="mb-3">
                            <h5 class="mb-1">${producto.nombre}</h5>
                            <p class="mb-2">${producto.proveedor}</p>
                            <p class="mb-2">Precio: $${formatearPrecio(producto.precio)}</p>
                        <div class="d-flex gap-2 align-items-center">
                            <span>Cantidad:</span>

                            <div class="btn-group btn-group-sm" role="group">
                                <button type="button" class="btn btn-outline-light btn-restar-item" data-id="${producto.id}">-</button>
                                <span class="px-2 d-flex align-items-center fw-bold">${producto.cantidad}</span>
                                <button type="button" class="btn btn-outline-light btn-sumar-item" data-id="${producto.id}">+</button>
                            </div>
                            
                            <button type="button" class="btn-eliminar" data-id="${producto.id}" title="Eliminar producto" aria-label="Eliminar producto">
                                <i class="fa-solid fa-trash"></i>
                                <span>Eliminar</span>
                            </button>
                        </div>
                    </div>`;

    });
}

// * Función para generar el resumen
function renderizarResumen() {

    // * Se recuperan los elementos del HTML
    const subtotalHTML = document.getElementById("resumen-subtotal");
    const envioHTML = document.getElementById("resumen-envio");
    const totalHTML = document.getElementById("resumen-total");

    // * Se recupera el carrito
    const carrito = obtenerCarrito();

    // * Se calculan los valores
    const subtotales = calcularSubtotal();
    const subtotal = subtotales.reduce((acumulado, valor) => {
        return acumulado + valor;
    }, 0);

    // * Se define el envío
    const envio = carrito.length > 0 ? 10000 : 0;

    // * Se calcula el total
    const total = calcularTotal() + envio;

    // * Se actualiza el HTML
    subtotalHTML.textContent = `$${formatearPrecio(subtotal)}`;
    envioHTML.textContent = `$${formatearPrecio(envio)}`;
    totalHTML.textContent = `$${formatearPrecio(total)}`;

}

// * Se ejecuta al cargar la página
// * Función para actualizar carrito y resumen
function actualizarVista() {
    renderizarCarrito();
    renderizarResumen();
}

// * Evento para eliminar productos
contenedor.addEventListener("click", async (event) => {

    // * Se identifica el botón presionao y el id
    const boton = event.target.closest("button");

    if (!boton) return;

    const idProducto = boton.dataset.id;

    // * Eliminar producto
    if (boton.classList.contains("btn-eliminar")) {

        const eliminado = await eliminarProducto(idProducto);

        if (eliminado) {
            actualizarVista();
        }

        return;
    }

    // * Sumar cantidad
    if (boton.classList.contains("btn-sumar-item")) {

        const carrito = obtenerCarrito();

        const producto = carrito.find(
            item => String(item.id) === String(idProducto)
        );

        if (producto) {

            if (!producto.stock) {
                producto.cantidad++;
                guardarCarrito(carrito);

            } else if (aumentarCantidad(producto)) {
                guardarCarrito(carrito);
            }

            actualizarVista();
            renderizarCarritoLateral();
        }

        return;
    }

    // * Restar cantidad
    if (boton.classList.contains("btn-restar-item")) {

        const carrito = obtenerCarrito();

        const producto = carrito.find(
            item => String(item.id) === String(idProducto)
        );

        if (producto && disminuirCantidad(producto)) {

            guardarCarrito(carrito);

            actualizarVista();
            renderizarCarritoLateral();
        }

        return;
    }

});

// * Evento para vaciar el carrito

btnVaciar.addEventListener("click", async () => {

    // * Se vacía el carrito
    const vaciado = await vaciarCarrito();

    // * Se actualiza la vista si se confirmó
    if (vaciado) {
        actualizarVista();
        renderizarCarritoLateral();
    }

});

btnPagar.addEventListener("click", async () => {

    const carrito = obtenerCarrito();

    // * Se evita pedidos vacíos
    if (carrito.length === 0) return;

    // * Se verifica si existe una sesión activa
    const sesionActiva = usuarioActual();

    // * Si no hay usuario autenticado, se solicita iniciar sesión o registrarse
    if (!sesionActiva) {

        const resultado = await Swal.fire({
            title: "¡Un momento!",
            text: "Para continuar con tu pedido necesitas iniciar sesión o crear una cuenta.",
            icon: "info",
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: "Iniciar sesión",
            denyButtonText: "Registrarme",
            cancelButtonText: "Ahora no",
            confirmButtonColor: "#8B3A3A",
            denyButtonColor: "#6B705C"
        });

        if (resultado.isConfirmed) {
            window.location.href = "../iniciar-sesion/iniciar-sesion.html";
        } else if (resultado.isDenied) {
            window.location.href = "../registro/registro.html";
        }

        return;
    }

    // * Si está autenticado, continúa el proceso normal

    // * aqui cantidad total de unidades
    const cantidadProductos = carrito.reduce(
        (total, producto) => total + producto.cantidad,
        0
    );

    // * Se calcula total
    const envio = 10000;
    const total = calcularTotal() + envio;

    document.getElementById("modal-cantidad-productos")
        .textContent = cantidadProductos;

    document.getElementById("modal-total")
        .textContent = `$${formatearPrecio(total)}`;

    modalPedido.show();

});

// * Evento para confirmar pedido
document.getElementById("btn-confirmar-pedido")
    .addEventListener("click", async () => {

        // ! Por ahora no se procesa ningún pago.
        // ! Solo se confirma la recepción de la solicitud.

        // * Se obtienen los productos y el total actual antes de vaciar el carrito
        const carritoActual = obtenerCarrito();
        const envio = carritoActual.length > 0 ? 10000 : 0;
        const totalCompra = calcularTotal() + envio;

        // * Se guarda el pedido en el historial de "Mis compras"
        guardarCompraEnHistorial(carritoActual, totalCompra);
        
        guardarCarrito([]);

        actualizarVista();
        renderizarCarritoLateral();

        modalPedido.hide();

        // * Mostrar mensaje de confirmación
        notificarExito(
            "¡Pedido recibido! Hemos recibido tu solicitud. Próximamente se coordinarán los detalles del pago y la entrega."
        );

    });

// * Se ejecutan las funciones al cargar la página
actualizarVista();