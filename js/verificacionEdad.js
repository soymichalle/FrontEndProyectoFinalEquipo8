// ==========================================
// VERIFICACIÓN DE EDAD - BORONVINO
// ==========================================

const CLAVE_MAYOR_EDAD = "boronvino_mayor_edad_confirmado";

function bloquearScrollPagina(bloquear) {
    document.body.style.overflow = bloquear ? "hidden" : "";
}

document.addEventListener("DOMContentLoaded", () => {
    const overlay = document.getElementById("bv-edad-overlay");
    const btnMayor = document.getElementById("btn-soy-mayor");
    const btnMenor = document.getElementById("btn-soy-menor");
    const avisoMenor = document.getElementById("bv-edad-aviso");

    if (!overlay || !btnMayor || !btnMenor) return;

    const yaConfirmado = sessionStorage.getItem(CLAVE_MAYOR_EDAD) === "true";

    // Mostrar la advertencia apenas abra la página si aún no ha confirmado
    if (!yaConfirmado) {
        overlay.hidden = false;
        bloquearScrollPagina(true);
    }

    btnMayor.addEventListener("click", () => {
        sessionStorage.setItem(CLAVE_MAYOR_EDAD, "true");
        overlay.hidden = true;
        bloquearScrollPagina(false);
    });

    btnMenor.addEventListener("click", () => {
        if (avisoMenor) {
            avisoMenor.hidden = false;
        }
        btnMayor.disabled = true;
    });
});
