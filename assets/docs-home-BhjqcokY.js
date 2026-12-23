import{w as g,u,L as t}from"./chunk-LFPYN7LY-o6t8P87n.js";import{j as e}from"./index-DqgIL_Rv.js";import{A as v}from"./app-bar-CFq7KVuX.js";import{S as b}from"./scalar-icon-BvjbwYrw.js";import{c as w,a as s,d as i}from"./base-path-DH9_2hlC.js";import{g as m}from"./layout.shared-B4X8HE_d.js";import{l as d}from"./locales-BVXpNTJX.js";const j=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],p=w("arrow-right",j);function R({location:n}){const o=d(n.pathname)==="es"?h:f;return[{title:o.metaTitle},{name:"description",content:o.metaDescription}]}const A=()=>[{rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"}],f={metaTitle:"Documentation · Lamassu IoT",metaDescription:"Official documentation for the Lamassu IoT platform.",heroTitle:["Lamassu IoT platform ","documentation",""],heroDescription:"Manage your devices’ PKI and digital identities: certificate authorities, keys, EST enrollment and validation, all from one platform.",startHere:"Start here",apiReference:"API reference",scriptComment1:"# 1. Find your primary interface IP",scriptComment2:"# 2. Deploy Lamassu with that IP",scriptReady:"# → cluster ready",scriptUp:"Lamassu available at https://lamassu.mypki",exploreTitle:"Explore the documentation",viewDocs:"View documentation",ctaTitle:"See something that could improve?",ctaDescription:"The documentation is open source: propose changes or report an issue directly on GitHub.",ctaGithub:"View on GitHub",sections:[{title:"Lamassu IoT platform",description:"Getting started, concepts and guides for managing keys, CAs, certificates and devices."},{title:"Deployment and operation",description:"Choose between Kubernetes, AWS Marketplace or SaaS and prepare your environment."}],navLinks:["Platform","Deployment","API reference"],footerTagline:"Open PKI for every connected device.",footerPrinciple:"Open source. Open standards.",footerDocs:"Documentation",footerProject:"Lamassu",footerWebsite:"Website",footerSource:"Source code"},h={metaTitle:"Documentación · Lamassu IoT",metaDescription:"Documentación oficial de la plataforma Lamassu IoT.",heroTitle:["","Documentación"," de la plataforma Lamassu IoT"],heroDescription:"Gestiona la PKI y las identidades digitales de tus dispositivos: autoridades de certificación, claves, enrolamiento EST y validación, todo desde una única plataforma.",startHere:"Empieza aquí",apiReference:"Referencia de API",scriptComment1:"# 1. Encuentra la IP de tu interfaz principal",scriptComment2:"# 2. Despliega Lamassu con esa IP",scriptReady:"# → clúster listo",scriptUp:"Lamassu disponible en https://lamassu.mypki",exploreTitle:"Explora la documentación",viewDocs:"Ver documentación",ctaTitle:"¿Ves algo que se puede mejorar?",ctaDescription:"La documentación es de código abierto: propone cambios o reporta un problema directamente en GitHub.",ctaGithub:"Ver en GitHub",sections:[{title:"Plataforma Lamassu IoT",description:"Primeros pasos, conceptos y guías para gestionar claves, CAs, certificados y dispositivos."},{title:"Despliegue y operación",description:"Elige entre Kubernetes, AWS Marketplace o SaaS y prepara tu entorno."}],navLinks:["Plataforma","Despliegue","Referencia de API"],footerTagline:"Una PKI abierta para cada dispositivo conectado.",footerPrinciple:"Código abierto. Estándares abiertos.",footerDocs:"Documentación",footerProject:"Lamassu",footerWebsite:"Sitio web",footerSource:"Código fuente"},k="https://www.lamassu.io/",y=`https://github.com/${m.user}/${m.repo}`,N=[{icon:s("images/lamassu.svg")},{icon:s("images/kubernetes-white.svg")}],r={en:[i("platform/overview"),i("deployment/overview")],es:[i("es/platform/overview"),i("es/deployment/overview")]},H=g(function(){const{pathname:c}=u(),o=d(c),a=o==="es"?h:f;return e.jsxs("div",{className:"lm-root flex min-h-dvh flex-col",children:[e.jsx(v,{}),e.jsx("style",{children:L}),e.jsxs("main",{className:"lm-home",children:[e.jsx("section",{className:"lm-panel lm-hero",children:e.jsxs("div",{className:"lm-hero-inner",children:[e.jsxs("div",{className:"lm-hero-copy",children:[e.jsxs("h1",{children:[a.heroTitle[0],e.jsx("span",{className:"lm-mark",children:a.heroTitle[1]}),a.heroTitle[2]]}),e.jsx("p",{className:"lm-lead",children:a.heroDescription}),e.jsxs("div",{className:"lm-actions",children:[e.jsx(t,{to:r[o][0],className:"lm-btn lm-btn--white",children:a.startHere}),e.jsx(t,{to:i("api-reference/ca"),className:"lm-btn lm-btn--outline",children:a.apiReference})]})]}),e.jsxs("div",{className:"lm-console",children:[e.jsxs("div",{className:"lm-console-head",children:[e.jsx("span",{className:"lm-console-dot"}),e.jsx("span",{className:"lm-console-dot"}),e.jsx("span",{className:"lm-console-dot"}),e.jsx("span",{className:"lm-console-caption",children:"lamassu · lamassu-fast-lane.sh"})]}),e.jsxs("div",{className:"lm-console-body",children:[e.jsx("div",{className:"lm-c-comment",children:a.scriptComment1}),e.jsxs("div",{children:[e.jsx("span",{className:"lm-c-prompt",children:"$"})," ",e.jsx("span",{className:"lm-c-cmd",children:"ip a"})]}),e.jsx("div",{className:"lm-c-out",children:"2: eth0: ... inet 192.168.1.101/24 ..."}),e.jsx("div",{className:"lm-c-comment lm-c-gap",children:a.scriptComment2}),e.jsxs("div",{className:"lm-c-wrap",children:[e.jsx("span",{className:"lm-c-prompt",children:"$"})," ",e.jsx("span",{className:"lm-c-cmd",children:"curl"})," -fsSL"," ",e.jsx("span",{className:"lm-c-str",children:'"https://raw.githubusercontent.com/lamassuiot/lamassu-helm/refs/heads/main/scripts/lamassu-fast-lane.sh"'})," ","| ",e.jsx("span",{className:"lm-c-cmd",children:"bash"})," -s -- \\"]}),e.jsxs("div",{className:"lm-c-indent",children:[e.jsx("span",{className:"lm-c-flag",children:"-n"})," \\"]}),e.jsxs("div",{className:"lm-c-indent",children:[e.jsx("span",{className:"lm-c-flag",children:"--domain"})," lamassu.mypki \\"]}),e.jsxs("div",{className:"lm-c-indent",children:[e.jsx("span",{className:"lm-c-flag",children:"--sample-data"})," \\"]}),e.jsxs("div",{className:"lm-c-indent",children:[e.jsx("span",{className:"lm-c-flag",children:"-ip"})," 192.168.1.101"]}),e.jsx("div",{className:"lm-c-comment lm-c-gap",children:a.scriptReady}),e.jsxs("div",{className:"lm-c-ok",children:["✓ ",a.scriptUp,e.jsx("span",{className:"lm-c-cursor"})]})]})]})]})}),e.jsxs("section",{className:"lm-section",children:[e.jsx("h2",{children:a.exploreTitle}),e.jsxs("div",{className:"lm-waves",children:[N.map((x,l)=>e.jsxs(t,{to:r[o][l],className:`lm-wave lm-wave--${T[l]}`,children:[e.jsx("img",{src:x.icon,alt:"","aria-hidden":!0,className:"lm-wave-mark"}),e.jsx("span",{className:"lm-wave-label",children:a.navLinks[l]}),e.jsx("h3",{children:a.sections[l].title}),e.jsx("p",{children:a.sections[l].description}),e.jsxs("span",{className:"lm-wave-cta",children:[a.viewDocs,e.jsx(p,{className:"size-3.5"})]})]},r[o][l])),e.jsxs(t,{to:i("api-reference/ca"),className:"lm-wave lm-wave--api",children:[e.jsx("span",{className:"lm-wave-mark lm-wave-mark--svg","aria-hidden":!0,children:e.jsx(b,{})}),e.jsx("span",{className:"lm-wave-label",children:a.navLinks[2]}),e.jsx("h3",{children:a.apiReference}),e.jsx("p",{children:o==="es"?"Explora de forma interactiva los endpoints REST de Lamassu IoT.":"Explore the REST endpoints of Lamassu IoT interactively."}),e.jsxs("span",{className:"lm-wave-cta",children:[a.viewDocs,e.jsx(p,{className:"size-3.5"})]})]})]})]}),e.jsxs("section",{className:"lm-panel lm-finale",children:[e.jsx("h2",{children:a.ctaTitle}),e.jsx("p",{children:a.ctaDescription}),e.jsx("a",{href:y,className:"lm-btn lm-btn--white",children:a.ctaGithub})]})]}),e.jsx("footer",{className:"lm-footer",children:e.jsxs("div",{className:"lm-footer-inner",children:[e.jsxs("div",{className:"lm-footer-main",children:[e.jsxs("div",{children:[e.jsx("img",{src:s("images/lamassu-full-white.svg"),width:"216",height:"39",alt:"Lamassu IoT"}),e.jsx("p",{className:"lm-footer-tagline",children:a.footerTagline}),e.jsx("p",{className:"lm-footer-principle",children:a.footerPrinciple})]}),e.jsxs("nav",{"aria-label":a.footerDocs,children:[e.jsx("h2",{children:a.footerDocs}),e.jsx(t,{to:r[o][0],children:a.navLinks[0]}),e.jsx(t,{to:r[o][1],children:a.navLinks[1]}),e.jsx(t,{to:i("api-reference/ca"),children:a.navLinks[2]})]}),e.jsxs("nav",{"aria-label":a.footerProject,children:[e.jsx("h2",{children:a.footerProject}),e.jsx("a",{href:k,children:a.footerWebsite}),e.jsx("a",{href:"https://github.com/lamassuiot",children:a.footerSource})]})]}),e.jsxs("p",{className:"lm-footer-bottom",children:["© ",new Date().getFullYear()," Lamassu IoT."]})]})})]})}),T=["reg","pqc"],L=`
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
`;export{H as default,A as links,R as meta};
