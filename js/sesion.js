const CLAVE = 'boronvino.token';

// * Funciones de sesion.js Boleteria

// * Funcion para guardar el token JWT
export function guardarToken(token) {
    sessionStorage.setItem(CLAVE, token);
}

// * Funcion para recuperar y validar token
export function leerToken() {
    const token = sessionStorage.getItem(CLAVE);
    if (!token) return null;
    const datos = leerDatos(token);
    if (!datos || datos.exp * 1000 <= Date.now()) {
        cerrarSesion();
        return null;
    }
    return token;
}

// * Funcion para obtener los datos del usuario actual desde el JWT
export function usuarioActual() {
    const token = leerToken();
    if (!token) return null;
    const datos = leerDatos(token);
    return { correo: datos.sub, permisos: datos.permisos };
}

// * Funcion para cerrar sesion eliminando token
export function cerrarSesion() {
    sessionStorage.removeItem(CLAVE);
}

// * Funcion para decodificar payload del JWT
function leerDatos(token) {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const bytes = Uint8Array.from(atob(base64), letra => letra.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return null;
    }
}
