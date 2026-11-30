import { mostrarProductos } from "./listaProductos.js";

let idProductoAEliminar = null;

function eliminarProducto(id) {

    // * Se recuperan los productos de localStorage
    const productos = JSON.parse(localStorage.getItem("productos")) || [];
    let producto = null;

    for (let i = 0; i < productos.length; i++) {
        if (String(productos[i].id) === String(id)) {
            producto = productos[i];
            break;
        }
    }

    if (producto === null) {
        mostrarMensaje("No se encontró el producto.");
        return;
    }

    idProductoAEliminar = producto.id;

    document.getElementById("nombreProductoEliminar").textContent = producto.nombre;

    let modal = new bootstrap.Modal(document.getElementById("modalEliminar"));
    modal.show();
}


function confirmarEliminar() {

    if (idProductoAEliminar === null) {
        mostrarMensaje("No hay producto seleccionado.");
        return;
    }

    // * Recuperamos los productos de localStorage
    let productos = JSON.parse(localStorage.getItem("productos")) || [];

    let posicion = -1;
    for (let i = 0; i < productos.length; i++) {
        if (String(productos[i].id) === String(idProductoAEliminar)) {
            posicion = i;
            break;
        }
    }

    if (posicion === -1) {
        mostrarMensaje("El producto no existe o ya fue eliminado.");
        return;
    }

    productos.splice(posicion, 1);
    localStorage.setItem("productos", JSON.stringify(productos));

    let modalElemento = document.getElementById("modalEliminar");
    let modal = bootstrap.Modal.getInstance(modalElemento);
    if (modal) {
        modal.hide();
    }

    mostrarMensaje("Producto eliminado exitosamente");

    idProductoAEliminar = null;

    mostrarProductos();
}


function mostrarMensaje(mensaje) {
    alert(mensaje);
}


document.addEventListener("DOMContentLoaded", function () {

    let botonConfirmar = document.getElementById("btnConfirmarEliminar");
    if (botonConfirmar !== null) {
        botonConfirmar.addEventListener("click", confirmarEliminar);
    }

    let tabla = document.getElementById("cuerpo-tabla");
    if (tabla !== null) {
        tabla.addEventListener("click", function (evento) {

            const botonEliminar = evento.target.closest(".btn-eliminar");
            if (!botonEliminar) return;

            const fila = botonEliminar.closest("tr");
            let id = botonEliminar.dataset.id || fila?.dataset.id;

            if (!id || id === "undefined" || id === "null") {
                mostrarMensaje("Este producto no tiene un ID válido para eliminar.");
                return;
            }

            eliminarProducto(id);
        });
    }
});