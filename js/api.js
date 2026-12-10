import { API_URL } from './config.js';
import { leerToken, cerrarSesion } from './sesion.js';

// * Error personalizado para las respuestas de la API
export class ErrorApi extends Error {
    constructor(status, mensaje, campos = {}) {
        super(mensaje);
        this.name = 'ErrorApi';
        this.status = status;
        this.campos = campos;
    }
}

// * Función centralizada para consumir el backend
export async function pedir(ruta, { metodo = 'GET', cuerpo, incluirToken = true } = {}) {

    const encabezados = { Accept: "application/json" };

    if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json';

    const token = incluirToken ? leerToken() : null;

    if (token) encabezados['Authorization'] = `Bearer ${token}`;

    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, {
            method: metodo,
            headers: encabezados,
            body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined
        });
    } catch {
        throw new ErrorApi(0, 'No se pudo hablar con la API. Puede estar apagada, despertando en Render (tarda hasta un minuto) o bloqueando este sitio por CORS. Abre la consola con F12 para ver cuál es.');
    }

    const tipoContenido = respuesta.headers.get("content-type") || "";

    let datos = null;

    if (respuesta.status !== 204) {
        if (tipoContenido.includes("application/json")) {
            datos = await respuesta.json().catch(() => null);
        } else {
            datos = await respuesta.text().catch(() => null);
        }
    }

    if (respuesta.ok) {
        return datos;
    }

    if (respuesta.status === 401 && token) {
        cerrarSesion();
        throw new ErrorApi(401, 'Tu sesión venció. Vuelve a ingresar.');
    }
    if (respuesta.status === 403) {
        throw new ErrorApi(403, datos?.mensaje || "No tienes permisos para realizar esta operación." );
    }
     if (respuesta.status === 404) {
        throw new ErrorApi(
            404,
            datos?.mensaje || "No se encontró el recurso solicitado."
        );
    }
    
    throw new ErrorApi( respuesta.status, datos?.mensaje || datos?.message || `Error del servidor (${respuesta.status}).`, datos?.campos || {});
}
