// input.js — mouse clicks (data-action delegation) and keyboard shortcuts.
export function bindInput(root, dispatch) {
  root.addEventListener("click", (event) => {
    const el = event.target.closest("[data-action]");
    if (!el || el.disabled) return;
    dispatch(el.dataset.action, el.dataset, event);
  });
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key >= "1" && key <= "9") dispatch("hotkey-card", { index: String(Number(key) - 1) }, event);
    else if (key === "e" || key === "enter") dispatch("end-turn", {}, event);
    else if (key === "g") dispatch("gust", {}, event);
    else if (key === "m") dispatch("toggle-map", {}, event);
    else if (key === "q" || key === "tab") { event.preventDefault(); dispatch("cycle-target", {}, event); }
    else if (key === "escape") dispatch("close-map", {}, event);
  });
}
export function fitStage(stage) {
  const fit = () => {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    stage.style.transform = `scale(${scale})`;
  };
  window.addEventListener("resize", fit);
  fit();
}
