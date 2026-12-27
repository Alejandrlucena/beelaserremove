/* =========================================================
   BEE LÁSER REMOVE — carga diferida de la escultura 3D
   En dispositivos modestos o con ahorro de datos se queda
   la versión estática (sin descargar Three.js).
   ========================================================= */

const nav = navigator;
const lowEnd =
  nav.connection?.saveData === true ||
  /(^|-)2g$/.test(nav.connection?.effectiveType || "") ||
  (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) ||
  (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2);

if (!lowEnd && document.querySelector("#hero-canvas")) {
  const load = () => import("./hero3d.js").catch(() => {});
  // Primero el texto y la maquetación; después la escultura.
  if ("requestIdleCallback" in window) {
    requestIdleCallback(load, { timeout: 900 });
  } else {
    setTimeout(load, 200);
  }
}
