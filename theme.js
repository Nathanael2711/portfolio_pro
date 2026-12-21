const themeStorageKey = "portfolio-theme";
const themeToggle = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem(themeStorageKey);
const initialTheme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";

function setTheme(theme) {
  const isLight = theme === "light";

  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Activer le mode sombre" : "Activer le mode clair");
  themeToggle.title = isLight ? "Activer le mode sombre" : "Activer le mode clair";
  themeToggle.textContent = isLight ? "☾" : "☼";
}

setTheme(initialTheme);

themeToggle.addEventListener("click", function () {
  const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  setTheme(nextTheme);
  localStorage.setItem(themeStorageKey, nextTheme);
});
