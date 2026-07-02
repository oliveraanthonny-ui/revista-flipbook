/* ============================================================
   MARGEN — Revista digital flipbook
   Lógica de navegación con StPageFlip (page-flip)
   Docs: https://github.com/Nodlik/StPageFlip
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   1. INICIALIZACIÓN DEL LIBRO
   ------------------------------------------------------------ */

// Proporción de página tipo revista (≈ 3:4). Los valores min/max
// permiten que StPageFlip escale entre móvil y escritorio.
const pageFlip = new St.PageFlip(document.getElementById("flipbook"), {
  width: 550,               // ancho base de UNA página
  height: 733,              // alto base de UNA página
  size: "stretch",          // se adapta al contenedor
  minWidth: 300,
  maxWidth: 640,
  minHeight: 400,
  maxHeight: 860,

  showCover: true,          // portada y contraportada solas (tapa)
  usePortrait: true,        // en pantallas angostas: una sola página
  maxShadowOpacity: 0.45,   // sombra del pliegue al pasar página
  mobileScrollSupport: false, // evita conflicto arrastre/scroll en móvil
  flippingTime: 800         // duración de la animación (ms)
});

// Carga todas las páginas declaradas en el HTML
pageFlip.loadFromHTML(document.querySelectorAll(".page"));

/* ------------------------------------------------------------
   2. CONTROLES: ANTERIOR / SIGUIENTE / INDICADOR
   ------------------------------------------------------------ */

const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const pageIndicator = document.getElementById("pageIndicator");
const totalPages = pageFlip.getPageCount();

btnPrev.addEventListener("click", () => pageFlip.flipPrev());
btnNext.addEventListener("click", () => pageFlip.flipNext());

/** Actualiza el indicador "PÁG. 01 / 14" y el estado de los botones. */
function updateIndicator() {
  const current = pageFlip.getCurrentPageIndex(); // índice base 0
  const num = String(current + 1).padStart(2, "0");
  const total = String(totalPages).padStart(2, "0");
  pageIndicator.textContent = `PÁG. ${num} / ${total}`;

  btnPrev.disabled = current === 0;
  btnNext.disabled = current >= totalPages - 1;
}

// El evento "flip" se dispara cada vez que cambia la página
pageFlip.on("flip", updateIndicator);
updateIndicator(); // estado inicial

/* Navegación con teclado (escritorio) */
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") pageFlip.flipPrev();
  if (e.key === "ArrowRight") pageFlip.flipNext();
});

/* ------------------------------------------------------------
   3. ÍNDICE INTERACTIVO
   Cada <li class="toc__item" data-goto="N"> salta a la página N
   (índice base 0). REEMPLAZAR los data-goto si cambia el orden.
   ------------------------------------------------------------ */

document.querySelectorAll(".toc__item").forEach((item) => {
  item.addEventListener("click", () => {
    const target = parseInt(item.dataset.goto, 10);
    if (!Number.isNaN(target)) pageFlip.turnToPage(target);
  });
});

/* ------------------------------------------------------------
   4. PANTALLA COMPLETA
   ------------------------------------------------------------ */

const btnFullscreen = document.getElementById("btnFullscreen");

btnFullscreen.addEventListener("click", () => {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    // webkitRequestFullscreen como respaldo para Safari antiguo
    const root = document.documentElement;
    (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  }
});

document.addEventListener("fullscreenchange", () => {
  btnFullscreen.classList.toggle("is-active", !!document.fullscreenElement);
});

/* ------------------------------------------------------------
   5. AJUSTE AL CAMBIAR TAMAÑO DE VENTANA
   StPageFlip recalcula solo con size:"stretch"; este update()
   cubre giros de pantalla en móvil.
   ------------------------------------------------------------ */
window.addEventListener("orientationchange", () => {
  setTimeout(() => pageFlip.update(), 300);
});
