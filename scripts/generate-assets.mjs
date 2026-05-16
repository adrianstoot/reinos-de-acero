import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = (...parts) => join(root, "public", "assets", ...parts);

const cards = [
  { id: "archer", name: "Arquero", cost: 3, kind: "archer", accent: "#3474c6", icon: "bow" },
  { id: "lancer", name: "Lancero", cost: 2, kind: "lancer", accent: "#3c78b8", icon: "spear" },
  { id: "cavalry", name: "Caballeria", cost: 4, kind: "cavalry", accent: "#315f9a", icon: "horse" },
  { id: "mage", name: "Mago", cost: 5, kind: "mage", accent: "#7f50d7", icon: "staff" },
  { id: "guard", name: "Guardia", cost: 3, kind: "guard", accent: "#4f6d86", icon: "sword" },
  { id: "arrows", name: "Flechas", cost: 3, kind: "arrows", accent: "#607d9a", icon: "arrows" },
  { id: "lightning", name: "Rayo", cost: 5, kind: "lightning", accent: "#8662ff", icon: "bolt" },
  { id: "fireball", name: "Fuego", cost: 4, kind: "fireball", accent: "#c65a24", icon: "flame" },
];

const unitIds = ["archer", "lancer", "cavalry", "mage", "guard"];

function ensure(path) {
  mkdirSync(path, { recursive: true });
}

function svg(body, width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".35"/>
    </filter>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f1eee3"/>
      <stop offset=".5" stop-color="#8c9399"/>
      <stop offset="1" stop-color="#30343b"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff0a5"/>
      <stop offset=".52" stop-color="#b88731"/>
      <stop offset="1" stop-color="#5f3b16"/>
    </linearGradient>
    <linearGradient id="violet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffc2ff"/>
      <stop offset=".45" stop-color="#a31ee7"/>
      <stop offset="1" stop-color="#451168"/>
    </linearGradient>
  </defs>
  ${body}
</svg>`;
}

function portrait(kind, accent) {
  const common = `
    <ellipse cx="256" cy="394" rx="116" ry="138" fill="#14181d" opacity=".18"/>
    <path d="M120 632 C170 560 340 560 392 632 L368 676 L144 676 Z" fill="${accent}" opacity=".9"/>
    <circle cx="256" cy="232" r="54" fill="#d5b08d"/>
    <path d="M188 276 C218 328 294 328 324 276 L350 478 C316 520 196 520 162 478 Z" fill="#2b3440"/>
    <path d="M196 262 C210 172 304 172 320 262 C288 238 228 238 196 262 Z" fill="url(#steel)"/>
    <path d="M210 258 C230 274 280 274 302 258 L296 292 C268 312 244 312 216 292 Z" fill="#1c2028"/>
  `;
  if (kind === "archer") {
    return `${common}<path d="M126 180 C70 310 74 478 140 596" fill="none" stroke="#5d351d" stroke-width="18"/><path d="M128 188 C174 320 178 466 142 594" fill="none" stroke="#b8793d" stroke-width="6"/><path d="M164 398 L386 286" stroke="#e6e8df" stroke-width="8"/><path d="M374 276 L410 274 L390 306 Z" fill="#d8dce4"/><path d="M206 360 L314 306" stroke="#68401d" stroke-width="14" stroke-linecap="round"/>`;
  }
  if (kind === "lancer") {
    return `${common}<path d="M132 610 L388 112" stroke="#6b4828" stroke-width="20" stroke-linecap="round"/><path d="M386 112 L420 62 L424 132 Z" fill="url(#steel)"/><path d="M164 356 L258 300 L352 356 L318 484 L198 484 Z" fill="${accent}" stroke="#c9d8ec" stroke-width="10"/><path d="M256 318 L256 464" stroke="#dfe8f1" stroke-width="10"/>`;
  }
  if (kind === "cavalry") {
    return `<ellipse cx="256" cy="430" rx="146" ry="176" fill="#14181d" opacity=".18"/>
    <path d="M188 238 C196 124 326 112 346 240 C394 320 374 508 300 618 C278 658 230 658 208 616 C132 494 120 322 188 238 Z" fill="#5b3a25"/>
    <path d="M210 112 C246 62 310 74 338 122 C300 112 246 112 210 112 Z" fill="#2c201a"/>
    <path d="M194 322 C230 276 306 274 344 322 L326 504 C292 536 220 536 188 504 Z" fill="${accent}" stroke="#d7c28a" stroke-width="10"/>
    <circle cx="264" cy="262" r="42" fill="#d5b08d"/>
    <path d="M216 254 C234 178 304 178 322 254 C288 232 250 232 216 254 Z" fill="url(#steel)"/>
    <path d="M360 236 L452 92" stroke="#d8dce4" stroke-width="12" stroke-linecap="round"/>
    <path d="M452 92 L480 62 L474 106 Z" fill="url(#steel)"/>`;
  }
  if (kind === "mage") {
    return `${common}<path d="M172 318 C218 274 294 274 342 318 L384 646 L128 646 Z" fill="#243354"/><path d="M188 330 C232 416 282 416 326 330 L360 626 L154 626 Z" fill="${accent}" opacity=".55"/><path d="M366 112 L392 620" stroke="#5c3d25" stroke-width="18" stroke-linecap="round"/><circle cx="362" cy="112" r="36" fill="url(#violet)"/><path d="M362 54 L384 112 L362 170 L340 112 Z" fill="#d5beff" opacity=".8"/><path d="M164 420 C120 438 96 480 82 548" stroke="#ad74ff" stroke-width="16" stroke-linecap="round"/>`;
  }
  if (kind === "guard") {
    return `${common}<path d="M152 348 L250 292 L348 348 L318 506 L182 506 Z" fill="${accent}" stroke="#dfe8f1" stroke-width="12"/><path d="M250 320 L250 486" stroke="#f3f7ff" stroke-width="9"/><path d="M336 326 L420 220" stroke="#d8dce4" stroke-width="16" stroke-linecap="round"/><path d="M420 220 L446 180 L448 238 Z" fill="url(#steel)"/>`;
  }
  if (kind === "arrows") {
    return `<rect x="96" y="96" width="320" height="520" rx="50" fill="#172334"/><path d="M120 560 C190 340 292 228 420 132" stroke="#dfe8f1" stroke-width="12"/><path d="M176 590 C226 350 306 250 446 174" stroke="#bad9ff" stroke-width="12"/><path d="M84 506 C184 300 284 176 394 90" stroke="#aeb8c4" stroke-width="12"/><g fill="#d58a48"><path d="M410 122 L468 92 L438 152 Z"/><path d="M436 166 L492 134 L468 196 Z"/><path d="M382 82 L438 50 L412 112 Z"/></g>`;
  }
  if (kind === "lightning") {
    return `<rect x="92" y="86" width="328" height="536" rx="54" fill="#17172f"/><path d="M300 70 L172 338 L270 322 L214 690 L390 268 L284 292 Z" fill="#cdb8ff"/><path d="M306 86 L198 320 L296 300 L236 620 L366 276 L262 298 Z" fill="#6ee8ff"/><circle cx="258" cy="372" r="164" fill="#7854ff" opacity=".18"/>`;
  }
  return `<rect x="96" y="96" width="320" height="520" rx="50" fill="#2b180e"/><path d="M256 654 C130 536 174 430 226 356 C258 310 238 236 284 154 C292 264 410 310 394 442 C382 548 322 610 256 654 Z" fill="#ffcb61"/><path d="M258 626 C190 534 224 466 272 402 C300 364 294 302 324 238 C354 338 398 382 374 474 C352 554 312 600 258 626 Z" fill="#ef5b24"/><path d="M246 570 C222 514 252 482 282 438 C298 496 324 522 286 584 Z" fill="#ffe29a"/>`;
}

function cardSvg(card) {
  return svg(`
  <rect x="36" y="30" width="440" height="708" rx="38" fill="#171615" filter="url(#soft)"/>
  <rect x="52" y="46" width="408" height="676" rx="28" fill="#493522"/>
  <rect x="72" y="72" width="368" height="544" rx="24" fill="#d9c596"/>
  <clipPath id="artClip"><rect x="78" y="80" width="356" height="508" rx="22"/></clipPath>
  <g clip-path="url(#artClip)">
    <rect x="78" y="80" width="356" height="508" fill="#d7c9a6"/>
    <path d="M78 80 L434 80 L434 588 L78 588 Z" fill="url(#sky)" opacity="0"/>
    <circle cx="386" cy="112" r="142" fill="${card.accent}" opacity=".13"/>
    <path d="M78 500 C176 418 324 436 434 508 L434 588 L78 588 Z" fill="#8c9b7b" opacity=".45"/>
    ${portrait(card.kind, card.accent)}
  </g>
  <rect x="64" y="622" width="384" height="70" rx="12" fill="#d8c498" stroke="#6a4b2b" stroke-width="8"/>
  <text x="256" y="670" text-anchor="middle" font-family="Georgia, serif" font-size="39" font-weight="700" fill="#2b2117">${card.name}</text>
  <path d="M50 48 L102 26 L154 48 L132 104 L72 104 Z" fill="url(#violet)" stroke="#f6d9ff" stroke-width="8"/>
  <text x="102" y="89" text-anchor="middle" font-family="Arial, sans-serif" font-size="54" font-weight="900" fill="#fff">${card.cost}</text>
  <path d="M228 704 L284 704 L300 738 L212 738 Z" fill="${card.accent}" stroke="#b8c7d8" stroke-width="6"/>
  ${smallIcon(card.icon, 256, 721, 0.55)}
  <rect x="40" y="34" width="432" height="700" rx="36" fill="none" stroke="#c7b072" stroke-width="10"/>
  <rect x="56" y="50" width="400" height="668" rx="28" fill="none" stroke="#22262c" stroke-width="8"/>
  `, 512, 768);
}

function smallIcon(icon, cx, cy, scale = 1) {
  const g = (body) => `<g transform="translate(${cx} ${cy}) scale(${scale})">${body}</g>`;
  if (icon === "bow") return g(`<path d="M-34 -36 C-68 0 -60 42 -22 58" fill="none" stroke="#edf4ff" stroke-width="8"/><path d="M-28 -24 L42 30" stroke="#edf4ff" stroke-width="8"/><path d="M42 30 L24 8 L18 42 Z" fill="#edf4ff"/>`);
  if (icon === "spear") return g(`<path d="M-42 48 L34 -46" stroke="#edf4ff" stroke-width="9"/><path d="M34 -46 L58 -78 L60 -28 Z" fill="#edf4ff"/>`);
  if (icon === "horse") return g(`<path d="M-48 32 C-30 -36 42 -42 56 20 C30 10 0 20 -20 58 Z" fill="#edf4ff"/>`);
  if (icon === "staff") return g(`<path d="M-20 62 L24 -56" stroke="#edf4ff" stroke-width="9"/><circle cx="28" cy="-66" r="20" fill="#dcbcff"/>`);
  if (icon === "sword") return g(`<path d="M-38 52 L34 -54" stroke="#edf4ff" stroke-width="10"/><path d="M34 -54 L56 -82 L56 -36 Z" fill="#edf4ff"/><path d="M-34 10 L10 42" stroke="#edf4ff" stroke-width="8"/>`);
  if (icon === "arrows") return g(`<path d="M-58 42 L48 -42 M-34 54 L64 -20 M-66 8 L22 -62" stroke="#edf4ff" stroke-width="8"/><path d="M48 -42 L72 -58 L60 -30 M64 -20 L88 -36 L76 -8 M22 -62 L46 -78 L34 -50" fill="none" stroke="#edf4ff" stroke-width="8"/>`);
  if (icon === "bolt") return g(`<path d="M20 -72 L-36 8 L12 2 L-18 78 L56 -28 L8 -18 Z" fill="#dcbcff"/>`);
  return g(`<path d="M0 72 C-56 18 -24 -28 4 -62 C10 -16 56 4 42 42 C34 62 16 72 0 72 Z" fill="#ffe29a"/>`);
}

function unitSprite(kind) {
  const cloth = kind === "mage" ? "#6b4ed6" : kind === "guard" ? "#5a7288" : "#2e66ad";
  const body = [];
  body.push(`<ellipse cx="80" cy="118" rx="28" ry="18" fill="#000" opacity=".16"/>`);
  if (kind === "cavalry") {
    body.push(`<path d="M62 128 C42 100 42 62 62 36 C76 20 98 22 110 40 C130 70 120 106 98 132 Z" fill="#5b3a25" stroke="#221812" stroke-width="5"/>`);
    body.push(`<path d="M60 54 L48 26 M106 52 L124 26" stroke="#4a2d1a" stroke-width="7" stroke-linecap="round"/>`);
    body.push(`<path d="M64 82 C74 68 96 68 106 82 L100 116 C90 124 76 124 66 116 Z" fill="${cloth}" stroke="#d7c28a" stroke-width="5"/>`);
    body.push(`<circle cx="84" cy="64" r="13" fill="#cda786"/><path d="M68 62 C74 38 96 38 102 62 C90 54 80 54 68 62 Z" fill="url(#steel)"/>`);
    body.push(`<path d="M103 62 L144 18" stroke="#dfe5ec" stroke-width="5" stroke-linecap="round"/><path d="M144 18 L158 4 L154 26 Z" fill="url(#steel)"/>`);
    return svg(body.join(""), 180, 180);
  }
  body.push(`<path d="M52 54 C62 36 98 36 108 54 L118 122 C100 142 60 142 42 122 Z" fill="${cloth}" stroke="#1c2430" stroke-width="5"/>`);
  body.push(`<path d="M58 68 C70 58 90 58 102 68 L98 112 C90 124 70 124 62 112 Z" fill="#303a45"/>`);
  body.push(`<circle cx="80" cy="44" r="16" fill="#cda786"/>`);
  body.push(`<path d="M58 44 C62 16 98 16 102 44 C88 34 72 34 58 44 Z" fill="url(#steel)"/>`);
  if (kind === "archer") {
    body.push(`<path d="M34 36 C10 78 18 118 44 142" fill="none" stroke="#7b4d27" stroke-width="7"/><path d="M42 50 L122 14" stroke="#e9edf0" stroke-width="4"/><path d="M122 14 L140 10 L130 28 Z" fill="#e9edf0"/>`);
  } else if (kind === "lancer") {
    body.push(`<path d="M68 132 L118 8" stroke="#6e4723" stroke-width="7" stroke-linecap="round"/><path d="M118 8 L136 -12 L138 20 Z" fill="url(#steel)"/>`);
    body.push(`<path d="M38 76 L72 58 L104 78 L92 116 L50 116 Z" fill="#314f82" stroke="#dfe8f1" stroke-width="4"/>`);
  } else if (kind === "mage") {
    body.push(`<path d="M112 132 L132 14" stroke="#5c3d25" stroke-width="6" stroke-linecap="round"/><circle cx="132" cy="14" r="13" fill="url(#violet)"/>`);
    body.push(`<path d="M42 78 C28 88 22 104 18 128" stroke="#a970ff" stroke-width="7" stroke-linecap="round"/>`);
  } else {
    body.push(`<path d="M100 88 L138 30" stroke="#dfe8f1" stroke-width="6" stroke-linecap="round"/><path d="M138 30 L152 10 L154 40 Z" fill="url(#steel)"/>`);
    body.push(`<path d="M38 78 L74 58 L104 80 L92 118 L50 118 Z" fill="#5d7081" stroke="#dfe8f1" stroke-width="4"/>`);
  }
  return svg(body.join(""), 160, 160);
}

function unitFrameSvg(kind, state, frame) {
  const cavalry = kind === "cavalry";
  const width = cavalry ? 220 : 160;
  const height = cavalry ? 180 : 160;
  const center = cavalry ? { x: 110, y: 102 } : { x: 80, y: 88 };
  const cloth =
    kind === "mage" ? "#5b3eb8" : kind === "guard" ? "#566f83" : kind === "lancer" ? "#2f6db7" : "#2c5f9f";
  const metal = "#cbd5de";
  const leather = "#6b4225";
  const skin = "#c9a07d";
  const stride = state === "walk" ? Math.sin((frame / 4) * Math.PI * 2) : 0;
  const attack = state === "attack" ? frame / 3 : 0;
  const death = state === "death" ? frame / 3 : 0;
  const spawn = state === "spawn" ? 1 - frame / 2 : 0;
  const hit = state === "hit" ? 1 : 0;
  const bodyTilt = stride * 3 - attack * 6 + death * 66;
  const alpha = state === "death" ? 1 - death * 0.55 : 1;
  const yLift = state === "spawn" ? -spawn * 28 : stride * 3;
  const weaponPush = attack * (kind === "archer" || kind === "mage" ? 18 : 32);
  const flash = hit ? `<path d="M18 18 L52 24 L38 52 L68 64 L36 86 L48 122 L18 104 L8 70 Z" fill="#fff4d8" opacity=".55"/>` : "";

  const infantry = () => `
    <ellipse cx="${center.x}" cy="${height - 23}" rx="38" ry="14" fill="#000" opacity=".2"/>
    <g transform="translate(${center.x} ${center.y + yLift}) rotate(${bodyTilt})" opacity="${alpha}">
      <path d="M-34 12 C-25 -28 25 -28 34 12 L42 52 C22 76 -22 76 -42 52 Z" fill="#202834" stroke="#111820" stroke-width="5"/>
      <path d="M-28 4 C-12 -12 12 -12 28 4 L23 48 C8 60 -8 60 -23 48 Z" fill="${cloth}" stroke="#b5c7d7" stroke-width="4"/>
      <circle cx="0" cy="-30" r="17" fill="${skin}"/>
      <path d="M-24 -32 C-18 -61 18 -61 24 -32 C8 -43 -8 -43 -24 -32 Z" fill="${metal}" stroke="#38414a" stroke-width="4"/>
      <path d="M-24 -18 C-8 -9 8 -9 24 -18 L20 -2 C8 6 -8 6 -20 -2 Z" fill="#151a22" opacity=".95"/>
      <path d="M-21 56 L-34 88" stroke="#27313d" stroke-width="10" stroke-linecap="round"/>
      <path d="M21 56 L34 88" stroke="#27313d" stroke-width="10" stroke-linecap="round"/>
      <path d="M-34 88 L-48 94 M34 88 L48 94" stroke="#2c211b" stroke-width="8" stroke-linecap="round"/>
      ${kind === "archer" ? archerRig(weaponPush, attack) : ""}
      ${kind === "lancer" ? lancerRig(weaponPush) : ""}
      ${kind === "mage" ? mageRig(weaponPush, attack) : ""}
      ${kind === "guard" ? guardRig(weaponPush) : ""}
    </g>
    ${flash}`;

  const horseStride = state === "walk" ? Math.sin((frame / 4) * Math.PI * 2) * 5 : 0;
  const horse = () => `
    <ellipse cx="110" cy="154" rx="64" ry="18" fill="#000" opacity=".22"/>
    <g transform="translate(110 ${96 + yLift}) rotate(${bodyTilt * 0.65})" opacity="${alpha}">
      <path d="M-54 38 C-68 -16 -38 -64 2 -68 C46 -70 74 -20 56 38 C42 76 -34 78 -54 38 Z" fill="#5a3824" stroke="#24170f" stroke-width="6"/>
      <path d="M-20 -66 C6 -106 44 -86 48 -44 C18 -58 0 -58 -20 -66 Z" fill="#3b2417"/>
      <path d="M-50 58 L-70 102 M-18 64 L-24 108 M26 64 L36 108 M56 50 L76 92" stroke="#4a2c1a" stroke-width="10" stroke-linecap="round"/>
      <path d="M-38 4 C-12 -22 20 -22 44 4 L36 46 C16 62 -16 62 -38 46 Z" fill="${cloth}" stroke="#d7c28a" stroke-width="5"/>
      <circle cx="2" cy="-28" r="15" fill="${skin}"/>
      <path d="M-20 -28 C-14 -54 20 -54 26 -28 C10 -38 -6 -38 -20 -28 Z" fill="${metal}" stroke="#39404a" stroke-width="4"/>
      <path d="M34 -14 L${82 + weaponPush} -78" stroke="${metal}" stroke-width="7" stroke-linecap="round"/>
      <path d="M${82 + weaponPush} -78 L${104 + weaponPush} -106 L${102 + weaponPush} -58 Z" fill="${metal}"/>
      <path d="M-58 74 L-74 ${100 + horseStride} M56 70 L78 ${96 - horseStride}" stroke="#2f1d12" stroke-width="7" stroke-linecap="round"/>
    </g>
    ${flash}`;

  return svg(cavalry ? horse() : infantry(), width, height);

  function archerRig(push, pull) {
    return `
      <path d="M-42 -6 C-76 26 -72 82 -36 112" fill="none" stroke="${leather}" stroke-width="8"/>
      <path d="M-42 -2 C-28 32 -27 76 -38 110" fill="none" stroke="#e8e2d2" stroke-width="3"/>
      <path d="M-24 20 L${54 + push} ${-18 + pull * 18}" stroke="#f5f2e8" stroke-width="4" stroke-linecap="round"/>
      <path d="M${54 + push} ${-18 + pull * 18} L${76 + push} ${-24 + pull * 18} L${62 + push} ${-2 + pull * 18} Z" fill="#f5f2e8"/>
      <path d="M-20 18 L28 ${-6 + pull * 22}" stroke="${leather}" stroke-width="8" stroke-linecap="round"/>
    `;
  }

  function lancerRig(push) {
    return `
      <path d="M-14 60 L${58 + push} -72" stroke="${leather}" stroke-width="9" stroke-linecap="round"/>
      <path d="M${58 + push} -72 L${84 + push} -108 L${86 + push} -52 Z" fill="${metal}"/>
      <path d="M-50 8 L-10 -14 L32 10 L18 56 L-32 56 Z" fill="#336bb0" stroke="#dfe8f1" stroke-width="5"/>
    `;
  }

  function mageRig(push, power) {
    return `
      <path d="M36 66 L${56 + push} -72" stroke="#5c3921" stroke-width="8" stroke-linecap="round"/>
      <circle cx="${56 + push}" cy="-72" r="${14 + power * 8}" fill="#b986ff" opacity=".85"/>
      <circle cx="${56 + push}" cy="-72" r="${25 + power * 20}" fill="none" stroke="#d9c4ff" stroke-width="4" opacity="${0.35 + power * 0.45}"/>
      <path d="M-42 18 C-62 34 -68 58 -72 84" stroke="#9d70ff" stroke-width="8" stroke-linecap="round"/>
    `;
  }

  function guardRig(push) {
    return `
      <path d="M24 16 L${60 + push} -56" stroke="${metal}" stroke-width="8" stroke-linecap="round"/>
      <path d="M${60 + push} -56 L${80 + push} -84 L${80 + push} -34 Z" fill="${metal}"/>
      <path d="M-50 8 L-12 -14 L28 10 L16 60 L-32 60 Z" fill="#637889" stroke="#dfe8f1" stroke-width="5"/>
    `;
  }
}

function spellIcon(card) {
  return svg(`
  <rect x="18" y="18" width="220" height="220" rx="34" fill="#1a2028"/>
  <rect x="28" y="28" width="200" height="200" rx="26" fill="#26313c" stroke="#b98d52" stroke-width="8"/>
  <circle cx="128" cy="128" r="82" fill="${card.accent}" opacity=".16"/>
  ${smallIcon(card.icon, 128, 128, 1.18)}
  `, 256, 256);
}

function uiAsset(name) {
  if (name === "hud-tray") {
    return svg(`
      <rect x="8" y="8" width="1008" height="356" rx="34" fill="#151514" filter="url(#soft)"/>
      <rect x="24" y="24" width="976" height="324" rx="26" fill="#22201d" stroke="#b8875b" stroke-width="12"/>
      <rect x="46" y="44" width="932" height="280" rx="20" fill="#111820" opacity=".92"/>
      <path d="M56 50 H966" stroke="#4a3322" stroke-width="8" opacity=".85"/>
      <path d="M64 328 H958" stroke="#06080a" stroke-width="10" opacity=".72"/>
      <path d="M34 26 C160 78 848 78 982 26" fill="none" stroke="#73502f" stroke-width="5" opacity=".42"/>
    `, 1024, 376);
  }

  if (name === "card-slot") {
    return svg(`
      <rect x="8" y="8" width="200" height="284" rx="22" fill="#0b1015" opacity=".9"/>
      <rect x="18" y="18" width="180" height="264" rx="18" fill="#1d2023" stroke="#cdb66e" stroke-width="8"/>
      <rect x="30" y="30" width="156" height="240" rx="14" fill="#07090c" opacity=".62"/>
    `, 216, 300);
  }

  if (name === "next-slot") {
    return svg(`
      <rect x="8" y="8" width="168" height="260" rx="18" fill="#0a0e13" opacity=".92"/>
      <rect x="18" y="18" width="148" height="240" rx="16" fill="#171b20" stroke="#7f6c52" stroke-width="7"/>
      <path d="M42 236 H142" stroke="#d7dfeb" stroke-width="10" stroke-linecap="round" opacity=".75"/>
    `, 184, 276);
  }

  if (name === "elixir-frame") {
    return svg(`
      <rect x="6" y="10" width="742" height="58" rx="25" fill="#080a0f"/>
      <rect x="12" y="16" width="730" height="46" rx="22" fill="#161920" stroke="#4b3c57" stroke-width="8"/>
      <path d="M30 20 H724" stroke="#514758" stroke-width="4" opacity=".8"/>
    `, 754, 78);
  }

  return svg(`<circle cx="128" cy="128" r="98" fill="none" stroke="#7effb2" stroke-width="12"/><circle cx="128" cy="128" r="58" fill="#7effb2" opacity=".16"/>`, 256, 256);
}

function fxFrame(type, frame) {
  const t = frame / 5;
  if (type === "impact") {
    const rays = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 10;
      const r1 = 18 + t * 18;
      const r2 = 54 + t * 70;
      const x1 = 128 + Math.cos(a) * r1;
      const y1 = 128 + Math.sin(a) * r1;
      const x2 = 128 + Math.cos(a) * r2;
      const y2 = 128 + Math.sin(a) * r2;
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#ffe0a1" stroke-width="${8 - t * 4}" stroke-linecap="round" opacity="${1 - t * 0.8}"/>`;
    }).join("");
    return svg(`<circle cx="128" cy="128" r="${28 + t * 86}" fill="#ffb84f" opacity="${0.24 * (1 - t)}"/>${rays}<circle cx="128" cy="128" r="${18 + t * 24}" fill="#fff7d1" opacity="${0.85 * (1 - t)}"/>`, 256, 256);
  }

  if (type === "spawn") {
    return svg(`<ellipse cx="128" cy="144" rx="${34 + t * 86}" ry="${16 + t * 22}" fill="#71b7ff" opacity="${0.28 * (1 - t)}"/><ellipse cx="128" cy="144" rx="${54 + t * 104}" ry="${24 + t * 32}" fill="none" stroke="#b5e4ff" stroke-width="${8 - t * 4}" opacity="${0.8 * (1 - t)}"/><path d="M128 ${144 - t * 100} L128 144" stroke="#e5f6ff" stroke-width="${9 - t * 5}" opacity="${0.7 * (1 - t)}"/>`, 256, 256);
  }

  if (type === "death") {
    const puffs = Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 8;
      const r = 18 + t * 72;
      const x = 128 + Math.cos(a) * r;
      const y = 148 + Math.sin(a) * r * 0.45;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${18 + t * 18}" fill="#9a8f77" opacity="${0.42 * (1 - t)}"/>`;
    }).join("");
    return svg(`<ellipse cx="128" cy="164" rx="${58 + t * 90}" ry="${18 + t * 32}" fill="#31281d" opacity="${0.22 * (1 - t)}"/>${puffs}`, 256, 256);
  }

  if (type === "victory") {
    const bits = Array.from({ length: 16 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 16;
      const r = 20 + t * 118;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r;
      const color = i % 3 === 0 ? "#ffd86a" : i % 3 === 1 ? "#5fb6ff" : "#ff70d8";
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="12" height="24" rx="2" fill="${color}" opacity="${1 - t * 0.45}" transform="rotate(${i * 27 + t * 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }).join("");
    return svg(`<circle cx="128" cy="128" r="${30 + t * 110}" fill="none" stroke="#ffe28a" stroke-width="${10 - t * 6}" opacity="${0.8 * (1 - t)}"/>${bits}`, 256, 256);
  }

  if (type === "lightning") {
    return svg(`<circle cx="128" cy="156" r="${34 + t * 84}" fill="#7d65ff" opacity="${0.14 * (1 - t)}"/><path d="M150 4 L78 126 L132 116 L92 252 L188 92 L130 104 Z" fill="#d9ccff" opacity="${1 - t * 0.28}"/><path d="M116 20 L58 138 L106 126 L72 240" fill="none" stroke="#75eeff" stroke-width="${10 - t * 4}" opacity="${0.88 * (1 - t * 0.3)}"/>`, 256, 256);
  }

  if (type === "fireball") {
    return svg(`<circle cx="128" cy="128" r="${38 + t * 96}" fill="#ff6b23" opacity="${0.22 * (1 - t)}"/><path d="M128 226 C52 154 82 94 126 36 C132 90 206 100 190 166 C182 202 156 218 128 226 Z" fill="#ffcb61" opacity="${1 - t * 0.3}"/><path d="M130 204 C90 154 116 118 146 76 C158 126 184 148 162 188 Z" fill="#ff5a1f" opacity="${0.96 - t * 0.3}"/>`, 256, 256);
  }

  return svg(`<g opacity="${1 - t * 0.5}"><path d="M36 ${210 - t * 120} L190 ${56 + t * 42}" stroke="#e7dfc8" stroke-width="8"/><path d="M76 ${220 - t * 110} L224 ${84 + t * 48}" stroke="#e7dfc8" stroke-width="8"/><path d="M6 ${186 - t * 90} L154 ${42 + t * 56}" stroke="#e7dfc8" stroke-width="8"/></g>`, 256, 256);
}

function bannerSvg(kind) {
  const victory = kind === "victory";
  const fill = victory ? "#203f7c" : "#692b2b";
  const text = victory ? "VICTORIA" : "DERROTA";
  return svg(`
    <path d="M46 32 H722 L682 140 L722 248 H46 L86 140 Z" fill="${fill}" stroke="#d7b66e" stroke-width="14" filter="url(#soft)"/>
    <path d="M92 64 H676" stroke="#ffffff" stroke-width="5" opacity=".22"/>
    <text x="384" y="166" text-anchor="middle" font-family="Georgia, serif" font-size="82" font-weight="900" fill="#fff2c1" stroke="#24150d" stroke-width="8">${text}</text>
  `, 768, 280);
}

function tower(kind, team) {
  const blue = team === "blue";
  const accent = blue ? "#2769bc" : "#9b2e2e";
  const roof = blue ? "#224f9a" : "#9b2c24";
  const w = kind === "king" ? 260 : 210;
  const h = kind === "king" ? 300 : 240;
  return svg(`
  <ellipse cx="${w / 2}" cy="${h - 30}" rx="${w * 0.36}" ry="${h * 0.11}" fill="#000" opacity=".22"/>
  <path d="M${w * 0.22} ${h * 0.32} L${w * 0.78} ${h * 0.32} L${w * 0.86} ${h * 0.82} L${w * 0.14} ${h * 0.82} Z" fill="#9b9690" stroke="#393735" stroke-width="8"/>
  <path d="M${w * 0.18} ${h * 0.32} L${w * 0.5} ${h * 0.1} L${w * 0.82} ${h * 0.32} Z" fill="${roof}" stroke="#5a271c" stroke-width="8"/>
  <rect x="${w * 0.38}" y="${h * 0.55}" width="${w * 0.24}" height="${h * 0.28}" rx="10" fill="#2a1b12"/>
  <path d="M${w * 0.36} ${h * 0.38} L${w * 0.64} ${h * 0.38} L${w * 0.6} ${h * 0.6} L${w * 0.4} ${h * 0.6} Z" fill="${accent}" stroke="#d6c38a" stroke-width="5"/>
  <circle cx="${w * 0.5}" cy="${h * 0.42}" r="${w * 0.08}" fill="url(#gold)"/>
  `, w, h);
}

ensure(out("cards"));
ensure(out("sprites"));
ensure(out("ui"));
ensure(out("fx"));
ensure(out("environment"));

for (const card of cards) {
  writeFileSync(out("cards", `card_${card.id}_full.svg`), cardSvg(card), "utf8");
  if (["arrows", "lightning", "fireball"].includes(card.id)) {
    writeFileSync(out("fx", `spell_${card.id}_icon.svg`), spellIcon(card), "utf8");
  }
}

for (const id of unitIds) {
  writeFileSync(out("sprites", `unit_${id}_up.svg`), unitSprite(id), "utf8");
  for (const [state, frames] of [
    ["idle", 2],
    ["walk", 4],
    ["attack", 4],
    ["hit", 1],
    ["death", 4],
    ["spawn", 3],
  ]) {
    for (let frame = 0; frame < frames; frame += 1) {
      writeFileSync(out("sprites", `unit_${id}_${state}_${frame}.svg`), unitFrameSvg(id, state, frame), "utf8");
    }
  }
}

writeFileSync(out("environment", "tower_king_blue.svg"), tower("king", "blue"), "utf8");
writeFileSync(out("environment", "tower_king_red.svg"), tower("king", "red"), "utf8");
writeFileSync(out("environment", "tower_side_blue.svg"), tower("side", "blue"), "utf8");
writeFileSync(out("environment", "tower_side_red.svg"), tower("side", "red"), "utf8");
writeFileSync(out("ui", "elixir_orb.svg"), svg(`<path d="M128 230 C48 162 74 96 128 24 C182 96 208 162 128 230 Z" fill="url(#violet)" stroke="#ffd8ff" stroke-width="12"/><path d="M98 88 C126 54 152 74 166 112" fill="none" stroke="#fff" stroke-width="13" opacity=".42" stroke-linecap="round"/>`, 256, 256), "utf8");
writeFileSync(out("ui", "hud_tray.svg"), uiAsset("hud-tray"), "utf8");
writeFileSync(out("ui", "card_slot.svg"), uiAsset("card-slot"), "utf8");
writeFileSync(out("ui", "next_slot.svg"), uiAsset("next-slot"), "utf8");
writeFileSync(out("ui", "elixir_frame.svg"), uiAsset("elixir-frame"), "utf8");
writeFileSync(out("ui", "deploy_ring.svg"), uiAsset("deploy-ring"), "utf8");
writeFileSync(out("ui", "banner_victory.svg"), bannerSvg("victory"), "utf8");
writeFileSync(out("ui", "banner_defeat.svg"), bannerSvg("defeat"), "utf8");

for (const type of ["impact", "spawn", "death", "victory", "lightning", "fireball", "arrows"]) {
  for (let frame = 0; frame < 6; frame += 1) {
    writeFileSync(out("fx", `fx_${type}_${frame}.svg`), fxFrame(type, frame), "utf8");
  }
}

console.log(`Generated ${cards.length} cards, ${unitIds.length} unit sprite sets, spell icons, tower overlays, UI assets, and FX frames.`);
