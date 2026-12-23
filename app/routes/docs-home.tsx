import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import { AppBar } from "@/components/app-bar";
import { ScalarIcon } from "@/components/scalar-icon";
import { asset } from "@/lib/asset";
import { docsPath } from "@/lib/base-path";
import { gitConfig } from "@/lib/layout.shared";
import { type Locale, localeFromPath } from "@/lib/locales";
import type { Route } from "./+types/docs-home";

export function meta({ location }: Route.MetaArgs) {
  const locale = localeFromPath(location.pathname);
  const t = locale === "es" ? ES_COPY : EN_COPY;
  return [
    { title: t.metaTitle },
    { name: "description", content: t.metaDescription },
  ];
}

export const links: Route.LinksFunction = () => [
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap",
  },
];

type Copy = {
  metaTitle: string;
  metaDescription: string;
  /** Text around the gradient-highlighted words: [before, highlighted, after]. */
  heroTitle: [string, string, string];
  heroDescription: string;
  startHere: string;
  apiReference: string;
  scriptComment1: string;
  scriptComment2: string;
  scriptReady: string;
  scriptUp: string;
  exploreTitle: string;
  viewDocs: string;
  capabilitiesTitle: string;
  capabilitiesDescription: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaGithub: string;
  sections: { title: string; description: string }[];
  capabilities: { title: string; description: string }[];
  navLinks: string[];
  footerTagline: string;
  footerPrinciple: string;
  footerDocs: string;
  footerProject: string;
  footerWebsite: string;
  footerSource: string;
};

const EN_COPY: Copy = {
  metaTitle: "Documentation · Lamassu IoT",
  metaDescription: "Official documentation for the Lamassu IoT platform.",
  heroTitle: ["Lamassu IoT platform ", "documentation", ""],
  heroDescription:
    "Manage your devices’ PKI and digital identities: certificate authorities, keys, EST enrollment and validation, all from one platform.",
  startHere: "Start here",
  apiReference: "API reference",
  scriptComment1: "# 1. Find your primary interface IP",
  scriptComment2: "# 2. Deploy Lamassu with that IP",
  scriptReady: "# → cluster ready",
  scriptUp: "Lamassu available at https://lamassu.mypki",
  exploreTitle: "Explore the documentation",
  viewDocs: "View documentation",
  capabilitiesTitle: "Core capabilities",
  capabilitiesDescription:
    "Everything needed to build and operate your fleet’s digital identity.",
  ctaTitle: "See something that could improve?",
  ctaDescription:
    "The documentation is open source: propose changes or report an issue directly on GitHub.",
  ctaGithub: "View on GitHub",
  sections: [
    {
      title: "Lamassu IoT platform",
      description:
        "Getting started, concepts and guides for managing keys, CAs, certificates and devices.",
    },
    {
      title: "Deployment and operation",
      description:
        "Choose between Kubernetes, AWS Marketplace or SaaS and prepare your environment.",
    },
  ],
  capabilities: [
    {
      title: "Trust hierarchy",
      description:
        "Root and intermediate authorities, self-managed or imported.",
    },
    {
      title: "Key management",
      description:
        "Software, PKCS#11 HSM or cloud KMS, without coupling to one.",
    },
    {
      title: "Issuance and validation",
      description: "Issue from console or CSR; validate with OCSP and CRL.",
    },
    {
      title: "Device enrollment",
      description: "Automatic EST for fleets, without touching each device.",
    },
  ],
  navLinks: ["Platform", "Deployment", "API reference"],
  footerTagline: "Open PKI for every connected device.",
  footerPrinciple: "Open source. Open standards.",
  footerDocs: "Documentation",
  footerProject: "Lamassu",
  footerWebsite: "Website",
  footerSource: "Source code",
};

const ES_COPY: Copy = {
  metaTitle: "Documentación · Lamassu IoT",
  metaDescription: "Documentación oficial de la plataforma Lamassu IoT.",
  heroTitle: ["", "Documentación", " de la plataforma Lamassu IoT"],
  heroDescription:
    "Gestiona la PKI y las identidades digitales de tus dispositivos: autoridades de certificación, claves, enrolamiento EST y validación, todo desde una única plataforma.",
  startHere: "Empieza aquí",
  apiReference: "Referencia de API",
  scriptComment1: "# 1. Encuentra la IP de tu interfaz principal",
  scriptComment2: "# 2. Despliega Lamassu con esa IP",
  scriptReady: "# → clúster listo",
  scriptUp: "Lamassu disponible en https://lamassu.mypki",
  exploreTitle: "Explora la documentación",
  viewDocs: "Ver documentación",
  capabilitiesTitle: "Capacidades principales",
  capabilitiesDescription:
    "Todo lo necesario para construir y operar la identidad digital de tu flota de dispositivos.",
  ctaTitle: "¿Ves algo que se puede mejorar?",
  ctaDescription:
    "La documentación es de código abierto: propone cambios o reporta un problema directamente en GitHub.",
  ctaGithub: "Ver en GitHub",
  sections: [
    {
      title: "Plataforma Lamassu IoT",
      description:
        "Primeros pasos, conceptos y guías para gestionar claves, CAs, certificados y dispositivos.",
    },
    {
      title: "Despliegue y operación",
      description:
        "Elige entre Kubernetes, AWS Marketplace o SaaS y prepara tu entorno.",
    },
  ],
  capabilities: [
    {
      title: "Jerarquía de confianza",
      description: "Autoridades raíz e intermedias, propias o importadas.",
    },
    {
      title: "Gestión de claves",
      description: "Software, HSM PKCS#11 o KMS cloud, sin acoplarte a uno.",
    },
    {
      title: "Emisión y validación",
      description: "Emite desde consola o CSR; valida con OCSP y CRL.",
    },
    {
      title: "Enrolamiento de dispositivos",
      description: "EST automático para flotas, sin tocar cada dispositivo.",
    },
  ],
  navLinks: ["Plataforma", "Despliegue", "Referencia de API"],
  footerTagline: "Una PKI abierta para cada dispositivo conectado.",
  footerPrinciple: "Código abierto. Estándares abiertos.",
  footerDocs: "Documentación",
  footerProject: "Lamassu",
  footerWebsite: "Sitio web",
  footerSource: "Código fuente",
};

const SITE_URL = "https://www.lamassu.io/";
const repoUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

const sections = [
  { icon: asset("images/lamassu.svg") },
  { icon: asset("images/kubernetes-white.svg") },
];

const sectionHrefs: Record<Locale, string[]> = {
  en: [docsPath("platform/overview"), docsPath("deployment/overview")],
  es: [docsPath("es/platform/overview"), docsPath("es/deployment/overview")],
};

export default function DocsHome() {
  const { pathname } = useLocation();
  const locale: Locale = localeFromPath(pathname);
  const t = locale === "es" ? ES_COPY : EN_COPY;

  return (
    <div className="lm-root flex min-h-dvh flex-col">
      <AppBar />
      <style>{HOME_CSS}</style>
      <main className="lm-home">
        {/* Hero */}
        <section className="lm-panel lm-hero">
          <div className="lm-hero-inner">
            <div className="lm-hero-copy">
              <h1>
                {t.heroTitle[0]}
                <span className="lm-mark">{t.heroTitle[1]}</span>
                {t.heroTitle[2]}
              </h1>
              <p className="lm-lead">{t.heroDescription}</p>
              <div className="lm-actions">
                <Link
                  to={sectionHrefs[locale][0]}
                  className="lm-btn lm-btn--white"
                >
                  {t.startHere}
                </Link>
                <Link
                  to={docsPath("api-reference/ca")}
                  className="lm-btn lm-btn--outline"
                >
                  {t.apiReference}
                </Link>
              </div>
            </div>

            <div className="lm-console">
              <div className="lm-console-head">
                <span className="lm-console-dot" />
                <span className="lm-console-dot" />
                <span className="lm-console-dot" />
                <span className="lm-console-caption">
                  lamassu · lamassu-fast-lane.sh
                </span>
              </div>
              <div className="lm-console-body">
                <div className="lm-c-comment">{t.scriptComment1}</div>
                <div>
                  <span className="lm-c-prompt">$</span>{" "}
                  <span className="lm-c-cmd">ip a</span>
                </div>
                <div className="lm-c-out">
                  2: eth0: ... inet 192.168.1.101/24 ...
                </div>
                <div className="lm-c-comment lm-c-gap">{t.scriptComment2}</div>
                <div className="lm-c-wrap">
                  <span className="lm-c-prompt">$</span>{" "}
                  <span className="lm-c-cmd">curl</span> -fsSL{" "}
                  <span className="lm-c-str">
                    "https://raw.githubusercontent.com/lamassuiot/lamassu-helm/refs/heads/main/scripts/lamassu-fast-lane.sh"
                  </span>{" "}
                  | <span className="lm-c-cmd">bash</span> -s -- \
                </div>
                <div className="lm-c-indent">
                  <span className="lm-c-flag">-n</span> \
                </div>
                <div className="lm-c-indent">
                  <span className="lm-c-flag">--domain</span> lamassu.mypki \
                </div>
                <div className="lm-c-indent">
                  <span className="lm-c-flag">--sample-data</span> \
                </div>
                <div className="lm-c-indent">
                  <span className="lm-c-flag">-ip</span> 192.168.1.101
                </div>
                <div className="lm-c-comment lm-c-gap">{t.scriptReady}</div>
                <div className="lm-c-ok">
                  ✓ {t.scriptUp}
                  <span className="lm-c-cursor" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Explore */}
        <section className="lm-section">
          <h2>{t.exploreTitle}</h2>
          <div className="lm-waves">
            {sections.map((section, index) => (
              <Link
                key={sectionHrefs[locale][index]}
                to={sectionHrefs[locale][index]}
                className={`lm-wave lm-wave--${WAVE_TONES[index]}`}
              >
                <img
                  src={section.icon}
                  alt=""
                  aria-hidden
                  className="lm-wave-mark"
                />
                <span className="lm-wave-label">{t.navLinks[index]}</span>
                <h3>{t.sections[index].title}</h3>
                <p>{t.sections[index].description}</p>
                <span className="lm-wave-cta">
                  {t.viewDocs}
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            ))}
            <Link
              to={docsPath("api-reference/ca")}
              className="lm-wave lm-wave--api"
            >
              <span className="lm-wave-mark lm-wave-mark--svg" aria-hidden>
                <ScalarIcon />
              </span>
              <span className="lm-wave-label">{t.navLinks[2]}</span>
              <h3>{t.apiReference}</h3>
              <p>
                {locale === "es"
                  ? "Explora de forma interactiva los endpoints REST de Lamassu IoT."
                  : "Explore the REST endpoints of Lamassu IoT interactively."}
              </p>
              <span className="lm-wave-cta">
                {t.viewDocs}
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          </div>
        </section>

        {/* CTA */}
        <section className="lm-panel lm-finale">
          <h2>{t.ctaTitle}</h2>
          <p>{t.ctaDescription}</p>
          <a href={repoUrl} className="lm-btn lm-btn--white">
            {t.ctaGithub}
          </a>
        </section>
      </main>

      <footer className="lm-footer">
        <div className="lm-footer-inner">
          <div className="lm-footer-main">
            <div>
              <img
                src={asset("images/lamassu-full-white.svg")}
                width="216"
                height="39"
                alt="Lamassu IoT"
              />
              <p className="lm-footer-tagline">{t.footerTagline}</p>
              <p className="lm-footer-principle">{t.footerPrinciple}</p>
            </div>
            <nav aria-label={t.footerDocs}>
              <h2>{t.footerDocs}</h2>
              <Link to={sectionHrefs[locale][0]}>{t.navLinks[0]}</Link>
              <Link to={sectionHrefs[locale][1]}>{t.navLinks[1]}</Link>
              <Link to={docsPath("api-reference/ca")}>{t.navLinks[2]}</Link>
            </nav>
            <nav aria-label={t.footerProject}>
              <h2>{t.footerProject}</h2>
              <a href={SITE_URL}>{t.footerWebsite}</a>
              <a href="https://github.com/lamassuiot">{t.footerSource}</a>
            </nav>
          </div>
          <p className="lm-footer-bottom">
            © {new Date().getFullYear()} Lamassu IoT.
          </p>
        </div>
      </footer>
    </div>
  );
}

const WAVE_TONES = ["reg", "pqc"];

const HOME_CSS = `
/* Values mirror the landing's design tokens (landing repo:
   src/styles/landing-tokens.css). Keep both in sync. */
.lm-root {
  --lm-bg: #ffffff;
  --lm-surface: #ffffff;
  --lm-surface-soft: #f5f7fc;
  --lm-border: #e2e7f1;
  --lm-title: #0d1424;
  --lm-text: #3d4a63;
  --lm-muted: #66738f;
  --lm-accent: #405fff;
  --lm-grad: linear-gradient(120deg, #5a1ff0 0%, #4d41f6 30%, #3d78f6 64%, #4ac2f5 100%);
  --lm-grad-mark: linear-gradient(95deg, #00e5ff 0%, #7dfbd8 40%, #fffbd1 75%, #ffffff 100%);
  --lm-width: min(1640px, calc(100% - clamp(48px, 6vw, 160px)));
  /* The shared top bar reads the docs theme; retint it for this page only. */
  --color-fd-background: var(--lm-bg);
  --color-fd-foreground: var(--lm-title);
  --color-fd-border: var(--lm-border);
  --color-fd-muted-foreground: var(--lm-muted);
  background: var(--lm-bg);
  color: var(--lm-text);
  font-family: 'Manrope', sans-serif;
}
.dark .lm-root {
  --lm-bg: #09111f;
  --lm-surface: #0f1829;
  --lm-surface-soft: #142036;
  --lm-border: #223250;
  --lm-title: #edf3ff;
  --lm-text: #bcc9df;
  --lm-muted: #8fa1c3;
  --lm-accent: #7e9cff;
}
.lm-root #nd-subnav { color: var(--lm-title); }
.lm-root #nd-subnav [data-header-body] { border-bottom-color: transparent; }
.lm-home { flex: 1; overflow-x: clip; }

/* Gradient panels: hero and closing call to action */
.lm-panel {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin: 0 10px;
  border-radius: 22px;
  background: var(--lm-grad);
  color: #ffffff;
}
.lm-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(circle, rgba(255,255,255,.55) 1px, transparent 1.4px) 0 0 / 12px 12px;
  opacity: 0.35;
  mask-image: radial-gradient(80% 70% at 50% 20%, #000 0%, transparent 100%);
}

/* Hero and card spacing follow the viewport height so that, on desktop, the
   three cards are fully visible without scrolling. */
.lm-hero { padding: clamp(28px, 5vh, 72px) 0; }
.lm-hero-inner {
  width: var(--lm-width);
  margin-inline: auto;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 56px;
  align-items: center;
}
.lm-hero-copy { display: grid; gap: 20px; }
.lm-hero h1 {
  margin: 0;
  font-size: clamp(38px, 4vw, 58px);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.042em;
  text-wrap: balance;
}
.lm-mark {
  color: transparent;
  background: var(--lm-grad-mark);
  -webkit-background-clip: text;
  background-clip: text;
}
.lm-lead {
  margin: 0;
  max-width: 56ch;
  color: rgba(255, 255, 255, 0.9);
  font-size: clamp(17px, 1.6vw, 19px);
  line-height: 1.6;
  text-wrap: pretty;
}
.lm-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.lm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: 6px;
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color .15s ease, background-color .15s ease;
}
.lm-btn::before { content: '›' / ''; font-size: 18px; line-height: 1; opacity: 0.7; }
.lm-btn--white { background: #ffffff; color: #2335c9; }
.lm-btn--white:hover { background: #eef2ff; }
.lm-btn--outline { border-color: rgba(255,255,255,.5); background: rgba(255,255,255,.06); color: #ffffff; }
.lm-btn--outline:hover { border-color: #ffffff; background: rgba(255,255,255,.12); }
.lm-panel a:focus-visible { outline: 2px solid #ffffff; outline-offset: 4px; }
.lm-wave:focus-visible { outline: 2px solid var(--lm-accent); outline-offset: 4px; }

.lm-console {
  border: 1px solid var(--lm-border);
  border-radius: 12px;
  background: var(--lm-surface);
  overflow: hidden;
  box-shadow: 0 24px 60px -28px rgba(4, 10, 30, 0.55);
}
.lm-console-head {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--lm-border);
  background: var(--lm-surface-soft);
}
.lm-console-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--lm-border); }
.lm-console-caption {
  margin-left: 8px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--lm-muted);
}
.lm-console-body {
  padding: 20px 20px 22px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--lm-title);
  overflow-x: auto;
}
.lm-c-comment { color: var(--lm-muted); }
.lm-c-gap { margin-top: 10px; }
.lm-c-prompt { color: var(--lm-accent); font-weight: 700; }
.lm-c-cmd { color: var(--lm-accent); }
.lm-c-str { color: #0e7490; word-break: break-all; }
.dark .lm-c-str { color: #6fd3ff; }
.lm-c-flag { color: #7c3aed; }
.dark .lm-c-flag { color: #b7a4ff; }
.lm-c-out { padding-left: 16px; color: var(--lm-muted); }
.lm-c-indent { padding-left: 24px; }
.lm-c-ok { display: flex; align-items: center; gap: 8px; color: #15803d; font-weight: 600; }
.dark .lm-c-ok { color: #4ade80; }
.lm-c-cursor {
  display: inline-block;
  width: 7px;
  height: 14px;
  background: currentColor;
  animation: lm-blink 1.1s steps(1) infinite;
}
@keyframes lm-blink { 50% { opacity: 0; } }

/* Open canvas between the panels */
.lm-section {
  width: var(--lm-width);
  margin-inline: auto;
  padding: clamp(24px, 4vh, 64px) 0 96px;
}
.lm-section h2 {
  margin: 0;
  color: var(--lm-title);
  font-size: clamp(30px, 2.8vw, 40px);
  font-weight: 500;
  line-height: 1.12;
  letter-spacing: -0.045em;
  text-align: center;
  text-wrap: balance;
}

.lm-waves {
  margin-top: clamp(20px, 3vh, 40px);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.lm-wave {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 32px;
  border-radius: 20px;
  border: 1px solid transparent;
  text-decoration: none;
  transition: transform .2s ease, box-shadow .2s ease;
}
.lm-wave:hover { transform: translateY(-3px); }
.lm-wave--reg { background: linear-gradient(150deg, #0c1e3d, #123055 55%, #0e2748); border-color: #4ac2f538; }
.lm-wave--reg:hover { box-shadow: 0 22px 48px #145aa047; }
.lm-wave--pqc { background: linear-gradient(150deg, #150d33, #241570 55%, #1a1060); border-color: #7e9cff42; }
.lm-wave--pqc:hover { box-shadow: 0 22px 48px #5a3cdc4d; }
.lm-wave--api { background: linear-gradient(150deg, #0a2230, #0f3a47 55%, #0b2c38); border-color: #4af5a833; }
.lm-wave--api:hover { box-shadow: 0 22px 48px #13a07a40; }
.lm-wave-mark {
  position: absolute;
  top: 22px;
  right: 22px;
  width: 72px;
  height: 72px;
  object-fit: contain;
  opacity: 0.85;
  filter: brightness(0) invert(1);
}
.lm-wave-mark--svg { display: grid; place-items: center; color: #4af5a8; opacity: 0.35; filter: none; }
.lm-wave-mark--svg svg { width: 60px !important; height: 60px !important; }
.lm-wave-label {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.lm-wave--reg .lm-wave-label { color: #6fd3ff; }
.lm-wave--pqc .lm-wave-label { color: #b7a4ff; }
.lm-wave--api .lm-wave-label { color: #7ff0c0; }
.lm-wave h3 { margin: 0; color: #f3f7ff; font-size: 23px; font-weight: 700; letter-spacing: -0.01em; }
.lm-wave p { margin: 0; color: #c3d0e8; font-size: 15px; line-height: 1.6; }
.lm-wave-cta {
  margin-top: auto;
  padding-top: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #f3f7ff;
  font-size: 14px;
  font-weight: 700;
}
.lm-wave-cta svg { transition: transform .2s ease; }
.lm-wave:hover .lm-wave-cta svg { transform: translateX(3px); }


.lm-finale { padding: 80px 24px; text-align: center; }
.lm-finale h2 {
  max-width: 22ch;
  margin: 0 auto;
  font-size: clamp(30px, 4vw, 52px);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.04em;
  text-wrap: balance;
}
.lm-finale p { max-width: 54ch; margin: 20px auto 28px; font-size: 18px; line-height: 1.6; text-wrap: pretty; }

.lm-footer { margin-top: 10px; background: #060914; color: #a4adbe; font-size: 14px; }
.lm-footer-inner { width: var(--lm-width); margin-inline: auto; padding-top: 72px; }
.lm-footer-main { display: grid; grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1fr)); gap: 48px; }
.lm-footer p { margin: 0; }
.lm-footer .lm-footer-tagline { max-width: 26ch; margin-top: 24px; color: #e2e6ef; font-size: 18px; line-height: 1.55; }
.lm-footer .lm-footer-principle { margin-top: 18px; font-size: 13px; }
.lm-footer nav { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
.lm-footer h2 { margin: 5px 0 8px; color: #e2e6ef; font-size: 14px; font-weight: 600; }
.lm-footer a { color: inherit; text-decoration: none; text-underline-offset: 4px; transition: color .15s ease; }
.lm-footer a:hover { color: #ffffff; text-decoration: underline; }
.lm-footer a:focus-visible { outline: 2px solid #7e9cff; outline-offset: 6px; border-radius: 2px; }
.lm-footer .lm-footer-bottom { margin-top: 64px; padding-block: 26px; border-top: 1px solid #223250; font-size: 13px; }

/* Keep the mark above the title line once cards get narrow */
@media (max-width: 1380px) {
  .lm-wave-mark { top: 16px; width: 46px; height: 46px; }
  .lm-wave-mark--svg svg { width: 38px !important; height: 38px !important; }
}
/* Laptop-height windows: tighten the hero so the cards still fit */
@media (min-width: 1101px) and (max-height: 880px) {
  .lm-hero { padding: 4.4vh 0; }
  .lm-hero-copy { gap: 16px; }
  .lm-hero h1 { font-size: clamp(38px, 3.6vw, 50px); }
  .lm-lead { font-size: 16px; }
  .lm-console-head { padding-block: 9px; }
  .lm-console-body { padding: 12px 18px 14px; font-size: 11.5px; line-height: 1.55; }
  .lm-c-gap { margin-top: 6px; }
  .lm-section { padding-top: 24px; }
  .lm-section h2 { font-size: 28px; }
  .lm-waves { margin-top: 16px; }
  .lm-wave { padding: 20px 26px; gap: 6px; }
  .lm-wave-mark { top: 14px; }
}
@media (max-width: 1100px) {
  .lm-hero-inner { grid-template-columns: minmax(0, 1fr); gap: 40px; }
  .lm-waves { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 640px) {
  .lm-root { --lm-width: calc(100% - 32px); }
  .lm-hero-inner { width: calc(100% - 40px); }
  .lm-hero { padding-block: 40px; }
  .lm-section { padding: 48px 0 72px; }
  .lm-finale { padding-block: 64px; }
  .lm-footer-inner { padding-top: 48px; }
  .lm-footer-main { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px 24px; }
  .lm-footer-main > div { grid-column: 1 / -1; }
  .lm-footer .lm-footer-bottom { margin-top: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .lm-c-cursor { animation: none; }
  .lm-wave, .lm-wave-cta svg { transition: none; }
}
`;
