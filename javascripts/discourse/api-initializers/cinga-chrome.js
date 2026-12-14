import { apiInitializer } from "discourse/lib/api";

// Cinga üst barı ve alt bilgisinin davranışı. Görünüm common/header.html ve body_tag.html'de,
// stil common/common.scss'te. Burada yalnız: dil (metin + adres), aydınlık/karanlık mod ve yıl.
// Discourse'un kendi işlevlerine (giriş, bildirim, editör, yönlendirme) dokunulmaz.
const STORAGE_KEY = "cinga-academy-theme";

// Adresler cinga.com.tr'nin sayfa yollarıdır (Cinga_Admin web/src/lib/site-paths.ts)
const HREFS = {
  tr: {
    home: "https://cinga.com.tr/",
    blog: "https://cinga.com.tr/blog",
    packages: "https://cinga.com.tr/paketler",
    privacy: "https://cinga.com.tr/gizlilik",
    kvkk: "https://cinga.com.tr/kvkk",
    terms: "https://cinga.com.tr/kosullar",
    cookies: "https://cinga.com.tr/cerez",
  },
  en: {
    home: "https://cinga.com.tr/en",
    blog: "https://cinga.com.tr/en/blog",
    packages: "https://cinga.com.tr/en/packages",
    privacy: "https://cinga.com.tr/en/privacy",
    kvkk: "https://cinga.com.tr/en/data-protection",
    terms: "https://cinga.com.tr/en/terms",
    cookies: "https://cinga.com.tr/en/cookies",
  },
};

const LABELS = {
  tr: {
    academy: "Akademi",
    home: "Cinga ana sayfa",
    blog: "Blog",
    packages: "Paketler",
    privacy: "Gizlilik Politikası",
    kvkk: "KVKK Aydınlatma Metni",
    terms: "Kullanım Koşulları",
    cookies: "Çerez Politikası",
    rights: "Tüm hakları saklıdır.",
    langName: "English",
    langAria: "Switch to English",
    langTarget: "en",
    toDark: "Karanlık mod",
    toLight: "Aydınlık mod",
  },
  en: {
    academy: "Academy",
    home: "Cinga home",
    blog: "Blog",
    packages: "Packages",
    privacy: "Privacy Policy",
    kvkk: "Data Protection Notice (KVKK)",
    terms: "Terms of Use",
    cookies: "Cookie Policy",
    rights: "All rights reserved.",
    langName: "Türkçe",
    langAria: "Türkçe'ye geç",
    langTarget: "tr",
    toDark: "Dark mode",
    toLight: "Light mode",
  },
};

function currentLang() {
  return (document.documentElement.lang || "tr").toLowerCase().startsWith("en")
    ? "en"
    : "tr";
}

function isDark() {
  const root = document.documentElement;
  if (root.classList.contains("cinga-dark")) {
    return true;
  }
  if (root.classList.contains("cinga-light")) {
    return false;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyText() {
  const lang = currentLang();
  const labels = LABELS[lang];

  document.querySelectorAll("[data-cinga-href]").forEach((el) => {
    el.setAttribute("href", HREFS[lang][el.dataset.cingaHref]);
  });
  document.querySelectorAll("[data-cinga-label]").forEach((el) => {
    el.textContent = labels[el.dataset.cingaLabel];
  });

  const switcher = document.getElementById("cinga-lang");
  if (switcher) {
    // Discourse'un `tl` parametresi (set_locale_from_param + set_locale_from_cookie açıkken)
    switcher.setAttribute(
      "href",
      `${location.pathname}?tl=${labels.langTarget}`
    );
    switcher.setAttribute("hreflang", labels.langTarget);
    switcher.setAttribute("aria-label", labels.langAria);
    const name = switcher.querySelector("span");
    if (name) {
      name.textContent = labels.langName;
    }
  }

  const mode = document.getElementById("cinga-mode");
  if (mode) {
    mode.setAttribute("aria-label", isDark() ? labels.toLight : labels.toDark);
  }

  const year = document.getElementById("cinga-year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }
}

export default apiInitializer((api) => {
  applyText();
  api.onPageChange(applyText);

  document.addEventListener("click", (event) => {
    const button = event.target.closest("#cinga-mode");
    if (!button) {
      return;
    }
    const next = isDark() ? "light" : "dark";
    const root = document.documentElement;
    root.classList.remove("cinga-light", "cinga-dark");
    root.classList.add(`cinga-${next}`);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Depolama kapalıysa seçim yalnız bu sayfa için geçerli kalır
    }
    applyText();
  });
});
