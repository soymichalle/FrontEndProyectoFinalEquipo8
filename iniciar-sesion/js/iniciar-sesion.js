// * Se importan las librerias requeridas
import { notificarError, notificarExito, solicitarCorreoRecuperacion, solicitarNuevaContrasena } from "../../js/alertas.js";
import { pedir } from "../../js/api.js";
import { guardarToken, usuarioActual } from "../../js/sesion.js";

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

    try {

        // * Evitar múltiples solicitudes
        btnIniciarSesion.disabled = true;

        // * Consumir endpoint de autenticación
        const respuesta = await pedir("/api/auth/login", {
            metodo: "POST",
            cuerpo: {
                correoElectronico: correo,
                contrasena: clave
            },
            incluirToken: false
        });

        // * Validar respuesta del backend
        if (!respuesta?.token) {
            throw new Error("El servidor no devolvió un token válido.");
        }

        // * Guardar JWT
        guardarToken(respuesta.token);

        // * Guardar preferencia de correo
        if (recordar.checked) {
            localStorage.setItem("correoRecordado", correo);
        } else {
            localStorage.removeItem("correoRecordado");
        }

        // * Notificar inicio de sesión exitoso
        notificarExito("¡Inicio de sesión exitoso!");

        // * Redireccionar según permisos
        setTimeout(() => {
            window.location.href = paginaSiguiente();
        }, 1800);

    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        notificarError(
            error.message || "No fue posible iniciar sesión."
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