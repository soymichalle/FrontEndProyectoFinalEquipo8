import { usuarioActual } from "./sesion.js";

// Función para proteger la ruta
export function protegerRuta({ rolesPermitidos = [], rutaLogin, rutaNoAutorizado }) {

    // Se consulta usuario autenticado
    const usuario = usuarioActual();

    // Si no existe sesión, redirigir al login
    if (!usuario) {

        window.location.replace(rutaLogin);

        return false;
    }

    // Se verifica permisos
    if ( rolesPermitidos.length > 0 && !rolesPermitidos.includes(usuario.permisos) ) {

        window.location.replace(rutaNoAutorizado);
        return false;
    }

    // Se da acceso
    return true;
}