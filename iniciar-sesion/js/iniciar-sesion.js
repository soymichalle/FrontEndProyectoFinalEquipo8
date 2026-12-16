// * Se importan las librerias requeridas
import { notificarError, notificarExito, solicitarCorreoRecuperacion, solicitarNuevaContrasena } from "../../js/alertas.js";
import { pedir, ErrorApi } from "../../js/api.js";
import { guardarToken, usuarioActual, cerrarSesion } from "../../js/sesion.js";

// * Se definen variables
const email = document.querySelector("#login-email");
const contrasena = document.querySelector("#login-contraseña");
const btnIniciarSesion = document.querySelector("#btn-login");
const recordar = document.querySelector("#recordarme");
const enlaceRecuperar = document.querySelector("#enlace-recuperar-contrasena");

const btnOjo = document.getElementById('boton-ojo');
const icono = btnOjo.querySelector('i');
const formularioLogin = document.querySelector("#formulario-login");

// * Evento para mostrar u ocultar contraseña
btnOjo.addEventListener('click', () => {

    const estaOculta = contrasena.type === 'password';

    // * Cambia el tipo de input
    contrasena.type = estaOculta ? 'text' : 'password';

    // * Cambia el ícono del ojo
    icono.classList.toggle('fa-eye');
    icono.classList.toggle('fa-eye-slash');

});

// * Evento para recuperar contraseña
enlaceRecuperar.addEventListener("click", async (e) => {

    e.preventDefault();

    try {

        // * Se solicita correo electrónico
        const resultadoCorreo = await solicitarCorreoRecuperacion();

        if (!resultadoCorreo.isConfirmed) return;

        const correo = resultadoCorreo.value.trim().toLowerCase();

        // * Se valida correo
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!regexEmail.test(correo)) {
            notificarError("El correo electrónico no tiene un formato válido.");
            return;
        }

        // * C solicita nueva contraseña
        const resultadoContrasena = await solicitarNuevaContrasena();

        if (!resultadoContrasena.isConfirmed) return;

        // * Se actualiza contraseña en PostgreSQL mediante el backend
        await pedir("/api/auth/cambiar-contrasena", {
            metodo: "PUT",
            cuerpo: {
                correoElectronico: correo,
                nuevaContrasena: resultadoContrasena.value
            }
        });

        notificarExito("¡Contraseña actualizada correctamente!");

        email.value = correo;
        contrasena.value = "";

    } catch (error) {

        console.error("Error al actualizar contraseña:", error);

        notificarError(
            error.message || "No se pudo actualizar la contraseña."
        );

    }

});

// * Evento para iniciar sesión

// * Evento para iniciar sesión
formularioLogin.addEventListener("submit", async (e) => {

    e.preventDefault();

    // * Obtener y normalizar los datos
    const correo = email.value.trim().toLowerCase();
    const clave = contrasena.value;

    // * Validar campos vacíos
    if (!correo || !clave.trim()) {
        notificarError(
            "Oh-uh! No has digitado todos los campos. Por favor, valida."
        );
        return;
    }

    // * Validar formato del correo
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regexEmail.test(correo)) {
        notificarError("El correo electrónico no tiene un formato válido.");
        return;
    }

    // * Evitar múltiples solicitudes
    btnIniciarSesion.disabled = true;

    try {

        // * Solicitar autenticación al backend
        const respuesta = await pedir("/api/auth/login", {
            metodo: "POST",
            cuerpo: {
                correoElectronico: correo,
                contrasena: clave
            },
            incluirToken: false
        });

        // * Validar existencia del token
        if (!respuesta?.token) {
            throw new Error("La respuesta no contiene un token válido.");
        }

        // * Guardar token de sesión
        guardarToken(respuesta.token);

        // * Obtener información del usuario
        const usuario = usuarioActual();

        if (!usuario) {
            cerrarSesion();
            throw new Error("No fue posible validar la sesión.");
        }

        // * Recordar correo si está seleccionado
        if (recordar.checked) {
            localStorage.setItem("correo_recordado", correo);
        } else {
            localStorage.removeItem("correo_recordado");
        }

        // * Notificar inicio exitoso
        notificarExito("¡Inicio de sesión exitoso!");

        // * Redireccionar según permisos
        setTimeout(() => {
            window.location.href = paginaSiguiente();
        }, 1500);

    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        if (error instanceof ErrorApi) {

            if (error.status === 401) {
                notificarError("Usuario o contraseña inválidos.");
                return;
            }

            if (error.status === 0) {
                notificarError("No fue posible conectar con el servidor.");
                return;
            }

            if (error.status >= 500) {
                notificarError(
                    "Tenemos problemas en el servidor. Inténtalo más tarde."
                );
                return;
            }

            notificarError(error.message);
            return;
        }

        notificarError(
            "Ocurrió un error inesperado al iniciar sesión."
        );

    } finally {

        btnIniciarSesion.disabled = false;

    }

});

function paginaSiguiente() {
    const volver = new URLSearchParams(location.search).get('volver');
    if (volver && /^[a-z-]+\.html$/.test(volver)) return volver;
    const permisos = usuarioActual().permisos;
    if (permisos === 'ADMIN') return '../admin/index.html';
    return '../index.html';
}