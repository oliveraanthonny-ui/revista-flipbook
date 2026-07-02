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
const btnThumbs = document.getElementById("btnThumbs");
const thumbTray = document.getElementById("thumbTray");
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

  updateThumbHighlight(current);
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
   4. MINIATURAS DE NAVEGACIÓN
   Se generan automáticamente a partir de las páginas del HTML:
   número + primera etiqueta encontrada como rótulo.
   ------------------------------------------------------------ */

/** Construye la bandeja de miniaturas una sola vez. */
function buildThumbnails() {
  document.querySelectorAll("#flipbook .page").forEach((page, i) => {
    // Rótulo: primer .label de la página (autor, sección, etc.)
    const firstLabel = page.querySelector(".label");
    const caption = firstLabel ? firstLabel.textContent.trim() : "Página";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thumb";
    btn.dataset.page = i;
    btn.innerHTML =
      `<span class="thumb__num">${String(i + 1).padStart(2, "0")}</span>` +
      `<span>${caption}</span>`;

    btn.addEventListener("click", () => pageFlip.turnToPage(i));
    thumbTray.appendChild(btn);
  });
}
buildThumbnails();

/** Resalta la miniatura de la página actual. */
function updateThumbHighlight(currentIndex) {
  thumbTray.querySelectorAll(".thumb").forEach((t) => {
    t.classList.toggle("is-current", Number(t.dataset.page) === currentIndex);
  });
}

/* Mostrar / ocultar la bandeja */
btnThumbs.addEventListener("click", () => {
  const visible = !thumbTray.hidden;
  thumbTray.hidden = visible;
  btnThumbs.classList.toggle("is-active", !visible);

  // Desplaza la miniatura activa a la vista al abrir
  if (!visible) {
    const current = thumbTray.querySelector(".thumb.is-current");
    if (current) current.scrollIntoView({ inline: "center", block: "nearest" });
  }
});

/* ------------------------------------------------------------
   5. PANTALLA COMPLETA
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
   6. AJUSTE AL CAMBIAR TAMAÑO DE VENTANA
   StPageFlip recalcula solo con size:"stretch"; este update()
   cubre giros de pantalla en móvil.
   ------------------------------------------------------------ */
window.addEventListener("orientationchange", () => {
  setTimeout(() => pageFlip.update(), 300);
});
