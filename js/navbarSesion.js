import { usuarioActual, cerrarSesion } from "./sesion.js";

// * Elementos del navbar
const navSaludo = document.querySelector("#navSaludo");
const btnLoginNav = document.querySelector("#btnLoginNav");
const btnRegistroNav = document.querySelector("#btnRegistroNav");
const btnLogoutNav = document.querySelector("#btnLogoutNav");

// * Consulta la sesión actual
const usuario = usuarioActual();

// * Verifica si existe una sesión activa
if (usuario) {

    // * Mostrar saludo
    if (navSaludo) {
        navSaludo.textContent = `¡Hola! 💚`;
        navSaludo.classList.remove("d-none");
    }

    // * Ocultar botones de visitante
    btnLoginNav?.classList.add("d-none");
    btnRegistroNav?.classList.add("d-none");

    // * Mostrar botón de cerrar sesión
    if (btnLogoutNav) {
        btnLogoutNav.classList.remove(
            "d-none",
            "btn-outline-light"
        );

        btnLogoutNav.classList.add("btn-eliminar", "btn-sm");
    }

} else {

    // * Estado de visitante
    navSaludo?.classList.add("d-none");
    btnLogoutNav?.classList.add("d-none");

    btnLoginNav?.classList.remove("d-none");
    btnRegistroNav?.classList.remove("d-none");
}

// * Evento para cerrar sesión
btnLogoutNav?.addEventListener("click", () => {

    cerrarSesion();

    // * Actualizar el navbar
    window.location.reload();

});