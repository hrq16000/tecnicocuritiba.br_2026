/**
 * Lê o texto renderizável de toda a página, inclusive seções puladas pelo
 * content-visibility:auto (otimização abaixo da dobra). Não inclui conteúdo
 * realmente oculto: innerText continua respeitando display/visibility.
 * A alteração de estilo é temporária e exclusiva do navegador da auditoria.
 * Função autocontida para page.evaluate do Playwright.
 */
export function readRenderedMainText() {
  const root = document.querySelector("main") || document.body;
  if (!root) return "";
  const candidates = [root, ...root.querySelectorAll(".cv-section")];
  const deferred = candidates
    .filter((el) => getComputedStyle(el).contentVisibility === "auto")
    .map((el) => ({
      el,
      value: el.style.getPropertyValue("content-visibility"),
      priority: el.style.getPropertyPriority("content-visibility"),
    }));
  try {
    for (const { el } of deferred) el.style.setProperty("content-visibility", "visible", "important");
    return root.innerText || "";
  } finally {
    for (const { el, value, priority } of deferred) {
      if (value) el.style.setProperty("content-visibility", value, priority);
      else el.style.removeProperty("content-visibility");
    }
  }
}
