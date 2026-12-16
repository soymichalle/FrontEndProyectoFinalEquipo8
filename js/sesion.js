const CLAVE = 'boronvino.token';

// * Funciones de sesion.js Boleteria

// * Funcion para guardar el token JWT
export function guardarToken(token) {

    if (typeof token !== "string" || token.split(".").length !== 3) {
        throw new Error("El token recibido no tiene un formato válido.");
    }

    sessionStorage.setItem(CLAVE, token);
}

// * Funcion para recuperar y validar token
export function leerToken() {
    const token = sessionStorage.getItem(CLAVE);
    if (!token) return null;
    const datos = leerDatos(token);
    if (
        !datos ||
        typeof datos.sub !== "string" ||
        !datos.sub.trim() ||
        !["CLIENTE", "ADMIN"].includes(datos.permisos) ||
        typeof datos.exp !== "number" ||
        datos.exp * 1000 <= Date.now()
    ) {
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
        const partes = token.split(".");
        if (partes.length !== 3) return null;
        const base64 = partes[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const base64Completo = base64.padEnd(
            Math.ceil(base64.length / 4) * 4,
            "="
        );

        const bytes = Uint8Array.from(
            atob(base64Completo),
            letra => letra.charCodeAt(0)
        );

        const texto = new TextDecoder().decode(bytes);

        return JSON.parse(texto);

    } catch (error) 
    {
        console.error("Error al interpretar JWT:", error);

        return null;
    }
}
