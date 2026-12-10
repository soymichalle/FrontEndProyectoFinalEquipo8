import { notificarExito, notificarError } from "../../js/alertas.js";
import { pedir } from "../../js/api.js";
import { guardarToken } from "../../js/sesion.js";

// * Hacemos llamada del ID del form de registro
const FORMULARIO = document.getElementById('formulario-registro');
const nombreInput = document.getElementById('registro-nombre');
const emailInput = document.getElementById('registro-email');
const telefonoInput = document.getElementById('registro-telefono');
const passwordInput = document.getElementById('registro-contraseña');
const confirmPasswordInput = document.getElementById('registro-confirmar-contraseña');
const submitBtn = document.getElementById('btn-registrar');
const mensajeEstado = document.getElementById('passwordError');

const botonOjo = document.getElementById('boton-ojo');
const iconoOjo = botonOjo.querySelector('i');

// Para indicativo pais
const iti = window.intlTelInput(telefonoInput, {
    initialCountry: "co",
    separateDialCode: true,
    loadUtils: () => import(
        "https://cdn.jsdelivr.net/npm/intl-tel-input@29.5.11/dist/js/utils.js"
    )
});

// * Funcion para mostrar u ocultar contraseña
botonOjo.addEventListener('click', () => {
    const estaOculta = passwordInput.type === 'password';
    passwordInput.type = estaOculta ? 'text' : 'password';

    // Para mostrar cuando se oprima el ojo
    iconoOjo.classList.toggle('fa-eye', estaOculta);
    iconoOjo.classList.toggle('fa-eye-slash', !estaOculta);
});

// * Mensaje de validacion
function setEstadoMensaje(texto, tipo = '') {
    mensajeEstado.textContent = texto;
    mensajeEstado.classList.remove('error', 'success');
    if (tipo) mensajeEstado.classList.add(tipo);
}

// Funcion para validaciones del formulario
function validateForm() {
    const username = nombreInput.value.trim();
    const emailForm = emailInput.value.trim().toLowerCase();
    const telefonoForm = telefonoInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    let isValid = true;

    if (password === '' && confirmPassword === '') {
        setEstadoMensaje('');
    } else if (password.length < 8) {
        setEstadoMensaje('La contraseña debe tener al menos 8 caracteres.', 'error');
        isValid = false;
    } else if (password !== confirmPassword) {
        setEstadoMensaje('Las contraseñas no coinciden.', 'error');
        isValid = false;
    } else {
        setEstadoMensaje('Las contraseñas coinciden.', 'success');
    }

    if (!username || !password || !confirmPassword || !emailForm || !telefonoForm) {
        isValid = false;
    } else if (password !== confirmar) {

        setEstadoMensaje(
            "Las contraseñas no coinciden.",
            "error"
        );

        isValid = false;

    } else {

        setEstadoMensaje("Las contraseñas coinciden.", "success");

    }

    // * Validar campos obligatorios
    if (!nombre || !correo || !telefono || !password || !confirmar) {
        isValid = false;
    }

    // * Validar correo
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (correo && !emailValid.test(correo)) {
        setEstadoMensaje("Ingresa un correo electrónico válido.", "error");
        isValid = false;
    }

    // * Validar teléfono de 10 dígitos
    const soloNumeros = telefono.replace(/\D/g, "");

    if (telefono && soloNumeros.length !== 10) {
        setEstadoMensaje("El teléfono debe tener 10 dígitos.", "error");
        isValid = false;
    }

    submitBtn.classList.toggle("enabled", isValid);
    submitBtn.disabled = !isValid;

    return isValid;
}

// * Validación en tiempo real
FORMULARIO.addEventListener('input', validateForm);

// Evita que el formulario se envíe por defecto | al hacer "enter" se trasladaría al siguiente campo vacío
FORMULARIO.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA') {
        event.preventDefault();
        const campos = Array.from(
            FORMULARIO.querySelectorAll('input:not([type="hidden"]):not([disabled]), select, textarea')
        );
        const indice = campos.indexOf(event.target);
        if (indice >= 0 && indice < campos.length - 1) {
            campos[indice + 1].focus();
        }
    }
});

// Función para recuperar los usuarios guardados en localStorage
function obtenerUsuarios() {
    try {
        return JSON.parse(localStorage.getItem('usuarios')) || [];
    } catch {
        return [];
    }
}

// * Evento para registrar usuario e iniciar sesión automáticamente
FORMULARIO.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) {
        notificarError('Completa todos los campos correctamente.');
        return;
    }

    const nombre = nombreInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const telefono = iti.getNumber() || telefonoInput.value.trim();
    const password = passwordInput.value;

    const usuarios = obtenerUsuarios();
    const existeCorreo = usuarios.some((usuario) => usuario.email === email);

    try {

        // * Evitar múltiples registros
        submitBtn.disabled = true;
        submitBtn.textContent = "Registrando...";

        // * 1. Registrar usuario en PostgreSQL
        await pedir("/api/auth/registro", {
            metodo: "POST",
            cuerpo: {
                nombre: nombre,
                correoElectronico: correo,
                numeroTelefono: telefono,
                contrasena: password
            }
        });

        // * 2. Iniciar sesión automáticamente
        submitBtn.textContent = "Iniciando sesión...";

    try {

            const respuestaLogin = await pedir("/api/auth/login", {
                metodo: "POST",
                cuerpo: {
                    correoElectronico: correo,
                    contrasena: password
                }
            });

            // * Validar token recibido
            if (!respuestaLogin?.token) {
                throw new Error(
                    "No se recibió el token de autenticación."
                );
            }

            // * 3. Guardar JWT
            guardarToken(respuestaLogin.token);

            // * 4. Confirmar registro e inicio de sesión
            notificarExito(
                "¡Bienvenido a BoronVino! Tu cuenta está lista."
            );

            // * 5. Redireccionar al inicio
            setTimeout(() => {
                window.location.href = "../index.html";
            }, 1200);

        } catch (errorLogin) {

            console.error("Registro exitoso, pero falló el inicio de sesión:", errorLogin);

            notificarError("Tu cuenta fue creada, pero no pudimos iniciar sesión. Ingresa con tus credenciales.");

            // * Redireccionar al login
            setTimeout(() => {
                window.location.href = "../iniciar-sesion/index.html";
            }, 2000);

        }
    } catch (error) {

        console.error("Error en el registro:", error);

        notificarError(
            error.message || "No fue posible completar el registro."
        );

        submitBtn.disabled = false;
        submitBtn.textContent = "Registrarse";

    }
});