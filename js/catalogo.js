// Se importan los métodos necesarios
import { notificarExito, notificarError } from "./alertas.js";
import { agregarProducto } from "../carrito/js/carrito.js";
import { renderizarCarritoLateral, abrirCarritoLateral } from "./carritoVistaLateral.js";

const VINOS_BASE = [
    { id: 1, nombre: "Cabernet Sauvignon Reserva", categoria: "Vino Tinto", proveedor: "Viñedo La Unión", precio: 65000, imagen: "./assets/imagenes/catalogo-10vinos/1-png.jpg" },
    { id: 2, nombre: "Malbec del Valle", categoria: "Vino Tinto", proveedor: "Bodega El Cerrito", precio: 58000, imagen: "./assets/imagenes/catalogo-10vinos/2-jpng.jpg" },
    { id: 3, nombre: "Merlot Clásico", categoria: "Vino Tinto", proveedor: "Hacienda Santa Elena", precio: 54000, imagen: "./assets/imagenes/catalogo-10vinos/3-png.jpg" },
    { id: 4, nombre: "Syrah Crianza", categoria: "Vino Tinto", proveedor: "Viñedo Ginebra", precio: 72000, imagen: "./assets/imagenes/catalogo-10vinos/4-png.jpg" },
    { id: 5, nombre: "Carménère Selección", categoria: "Vino Tinto", proveedor: "Bodega Roldanillo", precio: 69000, imagen: "./assets/imagenes/catalogo-10vinos/5-png.jpg" },
    { id: 6, nombre: "Pinot Noir Finca", categoria: "Vino Tinto", proveedor: "Viñedo La Unión", precio: 78000, imagen: "./assets/imagenes/catalogo-10vinos/6-png.jpg" },
    { id: 7, nombre: "Chardonnay Roble", categoria: "Vino Blanco", proveedor: "Bodega El Cerrito", precio: 52000, imagen: "./assets/imagenes/catalogo-10vinos/7-png.jpg" },
    { id: 8, nombre: "Sauvignon Blanc Fresco", categoria: "Vino Blanco", proveedor: "Hacienda Santa Elena", precio: 49000, imagen: "./assets/imagenes/catalogo-10vinos/8-png.jpg" },
    { id: 9, nombre: "Rosé de Verano", categoria: "Vino Rosado", proveedor: "Viñedo Ginebra", precio: 55000, imagen: "./assets/imagenes/catalogo-10vinos/9-png.jpg" },
    { id: 10, nombre: "Gran Reserva Edición", categoria: "Gran Reserva", proveedor: "Bodega Roldanillo", precio: 95000, imagen: "./assets/imagenes/catalogo-10vinos/10-png.jpg" }
];

// Esperar a que cargue la página
document.addEventListener("DOMContentLoaded", function () {

    const contenedor = document.getElementById("catalogo-productos");
    const inputBuscar = document.getElementById("input-buscar");
    const btnBuscar = document.getElementById("btn-buscar");
    const selectOrdenar = document.getElementById("select-ordenar");

    // Elementos de filtros
    const filtroPrecio = document.getElementById("filtro-precio");
    const precioSeleccionado = document.getElementById("precio-seleccionado");
    const contenedorProveedores = document.getElementById("contenedor-proveedores");
    const btnLimpiar = document.getElementById("btn-limpiar-filtros");

    // 1. Obtener los productos guardados o inicializar con los 10 vinos base
    function cargarProductos() {

        const guardados = localStorage.getItem("productos");

        if (guardados) {

            try {

                const parsed = JSON.parse(guardados);

                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed;
                }

            } catch {
                // Si hay JSON inválido, se restaura VINOS_BASE
            }

        }

        localStorage.setItem("productos", JSON.stringify(VINOS_BASE));
        return VINOS_BASE;
    }

    // 2. Mostrar y filtrar los productos
    function obtenerProveedores() {

        const productos = cargarProductos();

        return [...new Set(
            productos.map(producto => producto.proveedor)
        )].filter(proveedor =>
            typeof proveedor === "string" && proveedor.trim() !== ""
        );
    }

    function mostrarProveedores() {

        if (!contenedorProveedores) return;

        const proveedores = obtenerProveedores();

        contenedorProveedores.innerHTML = "";

        proveedores.forEach((proveedor, index) => {

            const div = document.createElement("div");
            div.classList.add("form-check");

            const input = document.createElement("input");

            input.type = "checkbox";
            input.classList.add("form-check-input", "filtro-proveedor");
            input.id = `proveedor-${index}`;
            input.value = proveedor;

            const label = document.createElement("label");

            label.classList.add("form-check-label");
            label.htmlFor = input.id;
            label.textContent = proveedor;

            div.appendChild(input);
            div.appendChild(label);

            contenedorProveedores.appendChild(div);

        });
    }

    function obtenerCategoriasSeleccionadas() {

        return [...document.querySelectorAll(
            'input[name="categoria"]:checked'
        )].map(input => input.value);

    }

    function obtenerProveedoresSeleccionados() {

        return [...document.querySelectorAll(
            ".filtro-proveedor:checked"
        )].map(input => input.value);

    }

    function normalizarTexto(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }

    function coincideCategoria(categoriaProducto, categoriasSeleccionadas) {

        if (categoriasSeleccionadas.length === 0) {
            return true;
        }

        const categoria = normalizarTexto(categoriaProducto);

        const categoriasConocidas = [
            "tradicional",
            "tinto",
            "blanco",
            "rosado",
            "espumoso"
        ];

        return categoriasSeleccionadas.some(filtro => {

            const seleccion = normalizarTexto(filtro);

            if (seleccion === "otros") {
                return !categoriasConocidas.some(tipo =>
                    categoria.includes(tipo)
                );
            }

            return categoria.includes(seleccion.replace(/s$/, ""));

        });
    }

    function aplicarFiltros() {

        const productos = cargarProductos();

        const categorias = obtenerCategoriasSeleccionadas();
        const proveedores = obtenerProveedoresSeleccionados();

        const precioMaximo = filtroPrecio
            ? Number(filtroPrecio.value)
            : Infinity;

        const productosFiltrados = productos.filter(producto => {

            const coincideCategoria = coincideCategoriaProducto(producto, categorias);

            const coincideProveedor =
                proveedores.length === 0 ||
                proveedores.includes(producto.proveedor);

            const coincidePrecio =
                Number(producto.precio) <= precioMaximo;

            return coincideCategoria &&
                coincideProveedor &&
                coincidePrecio;

        });

        mostrarProductos(productosFiltrados);

    }

    // Función auxiliar para evaluar categoría
    function coincideCategoriaProducto(producto, categorias) {

        return coincideCategoria(producto.categoria, categorias);

    }

    function mostrarProductos(productosFiltrados = null) {

        if (!contenedor) return;

        // Si recibe productos filtrados, utiliza esa lista.
        // Si no, carga todos los productos.
        let lista = [...(productosFiltrados ?? cargarProductos())];

        const texto = inputBuscar
            ? inputBuscar.value.toLowerCase().trim()
            : "";

        const orden = selectOrdenar
            ? selectOrdenar.value
            : "recientes";

        // BUSCADOR
        if (texto !== "") {

            lista = lista.filter(function (vino) {

                const nombreOk = vino.nombre &&
                    vino.nombre.toLowerCase().includes(texto);

                const categoriaOk = vino.categoria &&
                    vino.categoria.toLowerCase().includes(texto);

                return nombreOk || categoriaOk;

            });

        }

        // ORDENAMIENTO
        if (orden === "menor") {

            lista.sort((a, b) =>
                Number(a.precio) - Number(b.precio)
            );

        } else if (orden === "mayor") {

            lista.sort((a, b) =>
                Number(b.precio) - Number(a.precio)
            );

        } else if (orden === "recientes") {

            lista.reverse();

        }

        // LIMPIAR TARJETAS ANTERIORES
        const dinamicosPrevios = contenedor.querySelectorAll(".producto-dinamico");

        dinamicosPrevios.forEach(card => card.remove());

        const mensajeAnterior = contenedor.querySelector(".mensaje-sin-resultados");

        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        // MENSAJE SI NO HAY RESULTADOS
        if (lista.length === 0) {

            const mensaje = document.createElement("div");

            mensaje.className = "col-12 text-center py-5 mensaje-sin-resultados";

            mensaje.textContent = "No encontramos vinos con los filtros seleccionados.";

            contenedor.appendChild(mensaje);

            return;

        }

        // GENERAR TARJETAS
        lista.forEach(function (vino, idx) {

            const imgPorDefecto =
                `./assets/imagenes/catalogo-10vinos/${(idx % 10) + 1 === 2 ? "2-jpng.jpg" : `${(idx % 10) + 1}-png.jpg`}`;

            const rutaImagen = vino.imagen || imgPorDefecto;

            const col = document.createElement("div");

            col.className = "col-12 col-md-6 col-lg-4 producto-dinamico";

            col.innerHTML = `
                <div class="card h-100 card-vino border-0 shadow-sm overflow-hidden">

                    <img
                        src="${rutaImagen}"
                        onerror="this.onerror=null; this.src='./assets/imagenes/catalogo-10vinos/1-png.jpg';"
                        class="card-img-top"
                        alt="${vino.nombre}"
                        style="height: 220px; object-fit: cover;"
                    >

                    <div class="card-body d-flex flex-column">

                        <span class="badge bg-secondary mb-2 align-self-start">
                            ${vino.categoria}
                        </span>

                        <h4 class="card-title text-capitalize">
                            ${vino.nombre}
                        </h4>

                        <p class="card-text small">
                            Proveedor: ${vino.proveedor}
                        </p>

                        <div class="mt-auto d-flex justify-content-between align-items-center pt-2">

                            <span class="fw-bold fs-5">
                                $${Number(vino.precio).toLocaleString("es-CO")}
                            </span>

                            <button
                                type="button"
                                class="btn btn-terracota btn-sm"
                                data-id="${vino.id}">
                                Agregar al carrito
                            </button>

                        </div>

                    </div>
                </div>
            `;

            contenedor.appendChild(col);

        });
    }

    if (inputBuscar) {
        inputBuscar.addEventListener("input", aplicarFiltros);
    }

    if (btnBuscar) {
        btnBuscar.addEventListener("click", aplicarFiltros);
    }

    if (selectOrdenar) {
        selectOrdenar.addEventListener("change", aplicarFiltros);
    }

    // Categorías
    document.querySelectorAll('input[name="categoria"]').forEach(input => {

        input.addEventListener("change", aplicarFiltros);

    });

    // Precio
    if (filtroPrecio) {

        filtroPrecio.addEventListener("input", () => {

            if (precioSeleccionado) {

                precioSeleccionado.textContent =
                    `$ ${Number(filtroPrecio.value).toLocaleString("es-CO")}`;

            }

            aplicarFiltros();

        });

    }

    // Proveedores
    if (contenedorProveedores) {
        contenedorProveedores.addEventListener("change", aplicarFiltros);
    }

    // Limpiar filtros
    if (btnLimpiar) {

        btnLimpiar.addEventListener("click", () => {

            document.querySelectorAll(
                'input[name="categoria"], .filtro-proveedor'
            ).forEach(input => {

                input.checked = false;

            });

            if (filtroPrecio) {

                filtroPrecio.value = filtroPrecio.max;

                if (precioSeleccionado) {

                    precioSeleccionado.textContent =
                        `$ ${Number(filtroPrecio.max).toLocaleString("es-CO")}`;

                }

            }

            if (inputBuscar) {
                inputBuscar.value = "";
            }

            aplicarFiltros();

        });
    }

    if (contenedor) {

        contenedor.addEventListener("click", (event) => {

            const boton = event.target.closest("[data-id]");

            if (!boton) return;

            const id = boton.dataset.id;

            const producto = cargarProductos().find(
                vino => String(vino.id) === id
            );

            if (producto) {

                agregarProducto(producto);

                renderizarCarritoLateral();

                abrirCarritoLateral();

            } else {

                notificarError("No se encontró el producto");

            }
        });
    }

    // Ejecutar al cargar la vista
    mostrarProveedores();
    aplicarFiltros();

});