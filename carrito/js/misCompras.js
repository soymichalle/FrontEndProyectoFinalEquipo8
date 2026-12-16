// ==========================================
// MÓDULO MIS COMPRAS - BORONVINO
// ==========================================

const CLAVE_HISTORIAL_COMPRAS = "boronvino_mis_compras";
const ID_MODAL_COMPRAS = "modal-mis-compras";

// ------------------------------------------
// 1. PERSISTENCIA EN LOCALSTORAGE
// ------------------------------------------
export function obtenerCompras() {
    try {
        const datos = localStorage.getItem(CLAVE_HISTORIAL_COMPRAS);
        if (!datos) return [];

        const parsed = JSON.parse(datos);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        // Si el JSON está corrupto, devolvemos arreglo vacío para no romper la vista
        return [];
    }
}

export function guardarCompraEnHistorial(productosComprados, totalCompra) {
    if (!Array.isArray(productosComprados) || productosComprados.length === 0) {
        return;
    }

    const historialActual = obtenerCompras();

    const nuevaOrden = {
        idOrden: `BV-${Date.now()}`,
        fecha: new Date().toLocaleString("es-CO", {
            dateStyle: "medium",
            timeStyle: "short"
        }),
        total: Number(totalCompra) || 0,
        items: productosComprados.map((producto) => ({
            id: producto.id,
            nombre: producto.nombre || "Vino BoronVino",
            categoria: producto.categoria || "",
            precio: Number(producto.precio) || 0,
            cantidad: Number(producto.cantidad) || 1,
            imagen: producto.imagen || ""
        }))
    };

    // Ponemos la compra más reciente primero
    historialActual.unshift(nuevaOrden);
    localStorage.setItem(CLAVE_HISTORIAL_COMPRAS, JSON.stringify(historialActual));
}

// ------------------------------------------
// 2. CREACIÓN Y RENDERIZADO DEL MODAL
// ------------------------------------------
function asegurarModalMisCompras() {
    let modal = document.getElementById(ID_MODAL_COMPRAS);
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = ID_MODAL_COMPRAS;
    modal.className = "modal fade";
    modal.tabIndex = -1;
    modal.setAttribute("aria-labelledby", "tituloModalMisCompras");
    modal.setAttribute("aria-hidden", "true");

    modal.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title fw-bold" id="tituloModalMisCompras">
                        Mis compras
                    </h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                </div>
                <div class="modal-body" id="contenido-mis-compras">
                    <!-- Aquí se pintan las compras realizadas -->
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    return modal;
}

function formatearMoneda(valor) {
    return `$ ${Number(valor || 0).toLocaleString("es-CO")}`;
}

export function renderizarMisCompras() {
    const contenedor = document.getElementById("contenido-mis-compras");
    if (!contenedor) return;

    const compras = obtenerCompras();

    if (compras.length === 0) {
        contenedor.innerHTML = `
        <div class="text-center py-5">
            <i class="bi bi-bag-x fs-1 texto-terracota mb-3"></i>

            <h5 class="fw-bold texto-vino">Aún no tienes compras registradas.</h5>
            <small class="text-muted">Cuando finalices un pedido, aparecerá aquí con sus productos.</small>

            <p class="text-muted mb-0">
                ¡Intenta empezar una y descubre nuestros vinos!
            </p>
        </div>
    `;
        return;
    }

    contenedor.innerHTML = compras.map((orden) => {
        const filasProductos = orden.items.map((item) => `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                <div>
                    <div class="fw-semibold text-capitalize">${item.nombre}</div>
                    <small class="text-muted">Cantidad: ${item.cantidad} · Unitario: ${formatearMoneda(item.precio)}</small>
                </div>
                <span class="fw-semibold">${formatearMoneda(item.precio * item.cantidad)}</span>
            </li>
        `).join("");

        return `
            <div class="card mb-3 shadow-sm">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <div>
                        <span class="fw-bold">Orden ${orden.idOrden}</span>
                        <div class="small text-muted">${orden.fecha}</div>
                    </div>
                    <span class="fw-bold fs-6">${formatearMoneda(orden.total)}</span>
                </div>
                <ul class="list-group list-group-flush">
                    ${filasProductos}
                </ul>
            </div>
        `;
    }).join("");
}

export function abrirModalMisCompras() {
    const modalEl = asegurarModalMisCompras();
    renderizarMisCompras();

    // Si Bootstrap está cargado globalmente, usamos su instancia de Modal
    if (window.bootstrap && window.bootstrap.Modal) {
        const instancia = window.bootstrap.Modal.getOrCreateInstance(modalEl);
        instancia.show();
    } else {
        // Fallback simple si en alguna página no está el JS de Bootstrap Modal
        modalEl.classList.add("show");
        modalEl.style.display = "block";
    }
}

// ------------------------------------------
// 3. CONEXIÓN DE BOTONES "MIS COMPRAS"
// ------------------------------------------
export function inicializarBotonesMisCompras() {
    document.addEventListener("click", (event) => {
        const boton = event.target.closest('[data-accion="mis-compras"], #btn-mis-compras');
        if (!boton) return;

        event.preventDefault();
        abrirModalMisCompras();
    });
}
