// Language switching for the XTranslator landing page.
// Picks the visitor's language (saved choice, then browser languages, then English),
// fills every [data-i18n] element, and sets <html lang/dir> (Arabic is right-to-left).
(function () {
  "use strict";

  // App shortcuts shown on the page, in one place.
  const SHORTCUTS = { capture: "⌃⌥C", selection: "⌃⌥T" };
  const STORAGE_KEY = "xtranslator.lang";
  const strings = window.XT_STRINGS;
  const languages = window.XT_LANGUAGES;

  function escapeHTML(s) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Strings are plain text; only the {capture}/{selection} placeholders become <kbd>.
  function render(text) {
    return escapeHTML(text).replace(/\{(capture|selection)\}/g, (_, key) => `<kbd dir="ltr">${SHORTCUTS[key]}</kbd>`);
  }

  function pickLanguage() {
    // ?lang=xx in the URL wins, so a link can open the page in a given language.
    const param = new URLSearchParams(location.search).get("lang");
    if (param && strings[param]) return param;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && strings[saved]) return saved;
    for (const tag of navigator.languages || [navigator.language || "en"]) {
      const lower = tag.toLowerCase();
      if (lower.startsWith("zh")) return "zh";
      const base = lower.split("-")[0];
      if (strings[base]) return base;
    }
    return "en";
  }

  function apply(code) {
    const table = strings[code] || strings.en;
    const lookup = (key) => table[key] ?? strings.en[key] ?? "";
    document.documentElement.lang = languages[code].tag;
    document.documentElement.dir = languages[code].rtl ? "rtl" : "ltr";
    document.title = lookup("meta.title");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.innerHTML = render(lookup(el.dataset.i18n));
    });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      const [attr, key] = el.dataset.i18nAttr.split(":");
      el.setAttribute(attr, lookup(key));
    });
    document.getElementById("lang").value = code;
  }

  const select = document.getElementById("lang");
  for (const [code, info] of Object.entries(languages)) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = info.name;
    select.appendChild(option);
  }
  select.addEventListener("change", () => {
    localStorage.setItem(STORAGE_KEY, select.value);
    apply(select.value);
  });

  apply(pickLanguage());
})();
