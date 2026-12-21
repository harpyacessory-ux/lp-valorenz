import "./styles.css";
import "./hero.css";
import "./challenges.css";
import "./portraits.css";
import "./approach.css";
import "./solutions.css";
import "./process.css";
import "./founder.css";
import "./international.css";
import "./recommendations.css";
import "./faq.css";
import "./contact.css";

type AnalyticsEvent = Record<string, string | number | boolean>;
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as
  string | undefined;
const analyticsConfigured = /^G-[A-Z0-9]+$/.test(measurementId ?? "");
const consentKey = "valorenz-analytics-consent";
let analyticsStarted = false;
let consent: string | null = null;
try {
  consent = localStorage.getItem(consentKey);
} catch {
  /* Private browsing may disable storage. */
}

function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments);
}

function startAnalytics() {
  if (!analyticsConfigured || analyticsStarted || consent !== "granted") return;
  analyticsStarted = true;
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId!)}`;
  document.head.append(script);
}

function track(event: string, parameters: AnalyticsEvent = {}) {
  // Form values, phone numbers and e-mail addresses are never sent to analytics.
  document.dispatchEvent(
    new CustomEvent("valorenz:conversion", {
      detail: { event, ...parameters },
    }),
  );
  if (analyticsStarted && consent === "granted")
    gtag("event", event, parameters);
}

const banner = document.querySelector<HTMLElement>(".cookie-banner");
const preferences = document.querySelector<HTMLButtonElement>(
  ".privacy-preferences",
);
if (analyticsConfigured) {
  if (preferences) preferences.hidden = false;
  if (banner) banner.hidden = consent !== null;
  if (consent === "granted") startAnalytics();
}
document
  .querySelectorAll<HTMLButtonElement>("[data-consent]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      consent = button.dataset.consent ?? "denied";
      try {
        localStorage.setItem(consentKey, consent);
      } catch {
        /* Use session-only choice when storage is unavailable. */
      }
      if (banner) banner.hidden = true;
      if (consent === "granted") startAnalytics();
      else if (analyticsStarted) {
        gtag("consent", "update", { analytics_storage: "denied" });
        // Reload to stop the analytics runtime after a previously granted choice.
        const domains = [location.hostname, `.${location.hostname}`];
        const parts = location.hostname.split(".");
        if (parts.length > 2) domains.push(`.${parts.slice(-2).join(".")}`);
        for (const cookie of document.cookie.split(";")) {
          const name = cookie.split("=")[0].trim();
          if (!/^_ga(?:_|$)/.test(name)) continue;
          document.cookie = `${name}=;Max-Age=0;path=/`;
          domains.forEach((domain) => {
            document.cookie = `${name}=;Max-Age=0;path=/;domain=${domain}`;
          });
        }
        location.reload();
      }
    });
  });
preferences?.addEventListener("click", () => {
  if (banner) {
    banner.hidden = false;
    banner.querySelector<HTMLButtonElement>("button")?.focus();
  }
});

const toggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
const mobileNav = document.querySelector<HTMLElement>("#mobile-nav");
function closeMenu(restoreFocus = false) {
  if (!toggle || !mobileNav) return;
  mobileNav.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menu");
  if (restoreFocus) toggle.focus();
}
toggle?.addEventListener("click", () => {
  if (!mobileNav) return;
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  mobileNav.hidden = expanded;
  toggle.setAttribute("aria-expanded", String(!expanded));
  toggle.setAttribute("aria-label", expanded ? "Abrir menu" : "Fechar menu");
});
mobileNav
  ?.querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", () => closeMenu()));
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    toggle?.getAttribute("aria-expanded") === "true"
  )
    closeMenu(true);
});
document.addEventListener("click", (event) => {
  if (
    toggle?.getAttribute("aria-expanded") === "true" &&
    event.target instanceof Node &&
    !event.target.parentElement?.closest(".site-header")
  )
    closeMenu();
});
window.matchMedia("(min-width: 901px)").addEventListener("change", (event) => {
  if (event.matches) closeMenu();
});

document.querySelectorAll<HTMLAnchorElement>("[data-track]").forEach((link) => {
  link.addEventListener("click", () =>
    track(link.dataset.track!, {
      location: link.closest("footer") ? "footer" : "content",
    }),
  );
});
document
  .querySelectorAll<HTMLAnchorElement>('[href="#contato"]')
  .forEach((link) => {
    link.addEventListener("click", () => {
      const service = link.dataset.service;
      track("contact_cta_click", { service: service || "general" });
      const challenge =
        document.querySelector<HTMLTextAreaElement>("#challenge");
      if (service && challenge && !challenge.value.trim())
        challenge.value = `Gostaria de conversar sobre ${service.toLowerCase()}.`;
    });
  });

const form = document.querySelector<HTMLFormElement>("#contact-form");
const feedback = document.querySelector<HTMLElement>("#form-feedback");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const value = (key: string) => String(data.get(key) ?? "").trim();
  const message = [
    "Olá, Daniela! Gostaria de conversar com a Valorenz sobre meu negócio.",
    "",
    `Nome: ${value("name")}`,
    `Empresa: ${value("company")}`,
    value("role") ? `Cargo: ${value("role")}` : "",
    `E-mail: ${value("email")}`,
    value("phone") ? `WhatsApp: ${value("phone")}` : "",
    "",
    `Principal desafio: ${value("challenge")}`,
  ]
    .filter(
      (line, index, lines) =>
        line !== "" || (index > 0 && lines[index - 1] !== ""),
    )
    .join("\n");
  const url = `https://wa.me/5511910819952?text=${encodeURIComponent(message)}`;
  track("contact_form_whatsapp_open", { channel: "whatsapp" });
  window.open(url, "_blank", "noopener,noreferrer");
  if (feedback) {
    feedback.replaceChildren();
    feedback.append(
      "Mensagem preparada. Confirme o envio no WhatsApp. Se a janela não abriu, ",
    );
    const fallback = document.createElement("a");
    fallback.href = url;
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.textContent = "clique aqui para continuar";
    fallback.addEventListener("click", () =>
      track("whatsapp_click", { location: "form_fallback" }),
    );
    feedback.append(fallback, ".");
  }
});

document.querySelectorAll<HTMLElement>("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

const motionHero = document.querySelector<HTMLElement>(".hero-reference");
const motionToggle = document.querySelector<HTMLButtonElement>(
  ".hero-motion-toggle",
);
if (motionHero && motionToggle) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let pausedByVisitor = false;
  let heroInView = true;
  const syncMotion = () => {
    motionHero.dataset.motionPaused = String(
      pausedByVisitor ||
        reducedMotion.matches ||
        document.hidden ||
        !heroInView,
    );
    motionToggle.hidden = reducedMotion.matches;
    motionToggle.dataset.paused = String(pausedByVisitor);
    const label = motionToggle.querySelector("span");
    if (label)
      label.textContent = pausedByVisitor
        ? "Ativar animação"
        : "Pausar animação";
  };
  motionToggle.addEventListener("click", () => {
    pausedByVisitor = !pausedByVisitor;
    syncMotion();
  });
  reducedMotion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  if ("IntersectionObserver" in window) {
    const motionObserver = new IntersectionObserver(([entry]) => {
      heroInView = entry.isIntersecting;
      syncMotion();
    });
    motionObserver.observe(motionHero);
  }
  syncMotion();
}

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll("[data-reveal]")
    .forEach((el) => observer.observe(el));
}
