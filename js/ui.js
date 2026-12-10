
import { usuarioActual, cerrarSesion } from "./sesion.js";

// * Nombres de los permisos de BoronVino
const NOMBRES_DE_ROL = {
    CLIENTE: "Cliente",
    ADMIN: "Administración"
};

// * Funcion para preparar encabezado y navegación
export function prepararEncabezado() {

    const usuario = usuarioActual();

    // * Se controla visibilidad según sesión y permisos
    document.querySelectorAll("[data-ver]").forEach(elemento => {

        const regla = elemento.dataset.ver.trim();
        let visible = true;

        if (regla === "sin-sesion") {

            visible = !usuario;

        } else if (regla === "con-sesion") {

            visible = Boolean(usuario);

        } else {

            const rolesPermitidos = regla
                .split(",")
                .map(rol => rol.trim());

            visible = Boolean(usuario) &&
                rolesPermitidos.includes(usuario.permisos);
        }

        elemento.hidden = !visible;

    });

    // * Se identifica página actual
    const pagina = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".menu a").forEach(enlace => {

        const destino = new URL(enlace.href, location.href).pathname
            .split("/")
            .pop();

        if (destino === pagina) {
            enlace.setAttribute("aria-current", "page");
        } else {
            enlace.removeAttribute("aria-current");
        }

    });

    // * Se muestra información del usuario
    const quien = document.querySelector("#quien");

    if (quien) {

        quien.replaceChildren();

        if (usuario) {

            const correo = document.createElement("span");
            correo.textContent = usuario.correo;

            const permisos = document.createElement("span");
            permisos.className = "permisos";
            permisos.textContent =
                NOMBRES_DE_ROL[usuario.permisos] ?? usuario.permisos;

            quien.append(correo, permisos);
        }
    }

    // * Cerrar sesión
    const btnSalir = document.querySelector("#salir");

    if (btnSalir) {

        btnSalir.onclick = (e) => {

            e.preventDefault();

            cerrarSesion();

            // * Se regresa al inicio de BoronVino
            const inicio = location.pathname.includes("/admin/")
                ? "../index.html"
                : "index.html";

            location.href = inicio;
        };
    }
}

// * Funcion para verificar permisos para acceder a una página
export function exigirRol(...roles) {

    const usuario = usuarioActual();

    // * Verificar sesión
    if (!usuario) {

        const volver = encodeURIComponent(
            location.pathname.split("/").pop()
        );

        location.href = `ingresar.html?volver=${volver}`;

        return false;
    }

    // * Verificar permisos
    if (roles.length && !roles.includes(usuario.permisos)) {

        const main = document.querySelector("main");

        if (main) {

            const seccion = document.createElement("section");
            seccion.className = "aviso-pagina";

            const titulo = document.createElement("h1");
            titulo.textContent = "Esta sección no está disponible para tu cuenta";

            const mensaje = document.createElement("p");
            mensaje.textContent =
                `Ingresaste como ${NOMBRES_DE_ROL[usuario.permisos] ?? usuario.permisos}. No tienes permisos para acceder a esta sección.`;

            const enlace = document.createElement("a");
            enlace.className = "boton";
            enlace.href = "../index.html";
            enlace.textContent = "Volver al inicio";

            seccion.append(titulo, mensaje, enlace);

            main.replaceChildren(seccion);
        }

        return false;
    }

    return true;
}

// * Se obtiene valores de un formulario
export function leerFormulario(formulario) {

    return Object.fromEntries(
        new FormData(formulario).entries()
    );

}

// * Se muestran errores individuales
export function mostrarErrores(formulario, errores) {

    limpiarErrores(formulario);

    Object.entries(errores).forEach(([campo, mensaje]) => {

        const entrada = formulario.elements[campo];
        const espacio = formulario.querySelector(`#error-${campo}`);

        if (entrada) {
            entrada.setAttribute("aria-invalid", "true");
        }

        if (espacio) {
            espacio.textContent = mensaje;
        }

    });

    const primero = formulario.querySelector('[aria-invalid="true"]');

    primero?.focus();

    return Object.keys(errores).length > 0;
}

// * Funcion para limpiar errores
export function limpiarErrores(formulario) {

    formulario.querySelectorAll("[aria-invalid]").forEach(elemento => {
        elemento.removeAttribute("aria-invalid");
    });

    formulario.querySelectorAll(".campo-error").forEach(elemento => {
        elemento.textContent = "";
    });

    const general = formulario.querySelector(".error-general");

    if (general) {
        general.textContent = "";
    }
}

// * Funcion para mostrar error general
export function mostrarErrorGeneral(formulario, mensaje) {

    const general = formulario.querySelector(".error-general");

    if (general) {
        general.textContent = mensaje;
    }

}

// * Funcion para mostrar notificaciones
export function avisar(mensaje, tipo = "exito") {

    const zona = document.querySelector("#avisos");

    if (!zona) return;

    const aviso = document.createElement("p");

    aviso.className = `aviso aviso-${tipo}`;
    aviso.textContent = mensaje;

    zona.append(aviso);

    setTimeout(() => aviso.remove(), 5000);
}

// * Funcion para ejecutar tareas mostrando estado de carga
export async function conCarga(boton, textoCargando, tarea) {

    const textoOriginal = boton.textContent;

    boton.disabled = true;
    boton.textContent = textoCargando;

    try {

        return await tarea();

    } finally {

        boton.disabled = false;
        boton.textContent = textoOriginal;

    }
}