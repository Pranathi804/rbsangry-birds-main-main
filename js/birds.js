// Superpowered Bird Roster & Custom Canvas Renderer
window.BIRD_ORDER = [
  "red",
  "yellow",
  "blue",
  "black",
  "matilda",
  "terence",
  "hal",
  "bubbles",
  "stella",
  "nova"
];

window.BIRD_META = {
  red: {
    id: "red",
    name: "Red",
    title: "Crimson Fury",
    powerName: "Sonic Shockwave",
    radius: 19,
    density: 0.0042,
    color: "#ef4444",
    belly: "#fecaca",
    accent: "#fca5a5",
    unlockLevel: 1,
    unlockText: "Starter Bird",
    strongAgainst: "All-rounder & light towers",
    description: "Tap mid-air to unleash an expanding crimson shockwave ring that blasts blocks and topples towers.",
    hint: "Red: Tap mid-air or Space for Sonic Shockwave!"
  },
  yellow: {
    id: "yellow",
    name: "Chuck",
    title: "Volt Dash",
    powerName: "Hyper Lightning Dash",
    radius: 18,
    density: 0.0038,
    color: "#facc15",
    belly: "#fef9c3",
    accent: "#fde047",
    unlockLevel: 1,
    unlockText: "Starter Bird",
    strongAgainst: "Wood (2.6x) & distant targets",
    description: "Tap mid-air to rocket forward at supersonic speed with golden lightning trails, shredding wooden walls.",
    hint: "Chuck: Tap mid-air or Space for Hyper Lightning Dash!"
  },
  blue: {
    id: "blue",
    name: "The Blues",
    title: "Tri-Frost",
    powerName: "Cryo Tri-Split",
    radius: 14,
    density: 0.0035,
    color: "#38bdf8",
    belly: "#e0f2fe",
    accent: "#7dd3fc",
    unlockLevel: 1,
    unlockText: "Starter Bird",
    strongAgainst: "Ice & Crystal (2.8x)",
    description: "Tap mid-air to split into 3 icy birds in a spread formation with frost blasts that shatter ice & crystal.",
    hint: "The Blues: Tap mid-air or Space for Cryo Tri-Split!"
  },
  black: {
    id: "black",
    name: "Bomb",
    title: "Blast Core",
    powerName: "Mega Detonation",
    radius: 23,
    density: 0.0052,
    color: "#1e293b",
    belly: "#64748b",
    accent: "#f97316",
    unlockLevel: 4,
    unlockText: "Unlocks at Stage 1-4",
    strongAgainst: "Stone, Steel & Boss Armor",
    description: "Tap mid-air (or wait 1.1s after impact) to detonate a colossal fireball that obliterates heavy stone bunkers.",
    hint: "Bomb: Tap mid-air or Space to DETONATE!"
  },
  matilda: {
    id: "matilda",
    name: "Matilda",
    title: "Sky Bomber",
    powerName: "Plasma Egg Airstrike",
    radius: 21,
    density: 0.0044,
    color: "#fefce8",
    belly: "#fde68a",
    accent: "#fb7185",
    unlockLevel: 7,
    unlockText: "Unlocks at Stage 2 (Lv 7)",
    strongAgainst: "Roofed bunkers & grouped pigs",
    description: "Tap mid-air to drop an explosive Plasma Egg straight down while rocketing upward for a double strike.",
    hint: "Matilda: Tap mid-air or Space to drop Plasma Egg!"
  },
  terence: {
    id: "terence",
    name: "Terence",
    title: "Titan Crusher",
    powerName: "Meteor Ground Slam",
    radius: 29,
    density: 0.0072,
    color: "#991b1b",
    belly: "#fca5a5",
    accent: "#f97316",
    unlockLevel: 13,
    unlockText: "Unlocks at Stage 3 (Lv 13)",
    strongAgainst: "Heavy Fortresses & Bosses",
    description: "A colossal powerhouse. Tap mid-air to slam straight down like a flaming meteor, triggering a seismic quake!",
    hint: "Terence: Tap mid-air or Space for Meteor Slam!"
  },
  hal: {
    id: "hal",
    name: "Hal",
    title: "Aero Boomerang",
    powerName: "Vortex Boomerang",
    radius: 19,
    density: 0.0041,
    color: "#10b981",
    belly: "#d1fae5",
    accent: "#34d399",
    unlockLevel: 19,
    unlockText: "Unlocks at Stage 4 (Lv 19)",
    strongAgainst: "Rear shields & shielded towers",
    description: "Fly past a fortress and tap mid-air to spin backward in a high-speed wind vortex, attacking from behind!",
    hint: "Hal: Fly past target, then Tap/Space for Vortex Boomerang!"
  },
  bubbles: {
    id: "bubbles",
    name: "Bubbles",
    title: "Solar Flare",
    powerName: "Supernova Inflate",
    radius: 16,
    density: 0.0038,
    color: "#f97316",
    belly: "#fed7aa",
    accent: "#fde047",
    unlockLevel: 25,
    unlockText: "Unlocks at Stage 5 (Lv 25)",
    strongAgainst: "Tightly packed interiors",
    description: "Tap mid-air (or inside a structure) to swell 4x in size with blazing solar force, flinging blocks outward!",
    hint: "Bubbles: Tap mid-air or Space to Supernova Inflate!"
  },
  stella: {
    id: "stella",
    name: "Stella",
    title: "Gravity Prism",
    powerName: "Anti-Gravity Bubbles",
    radius: 18,
    density: 0.0039,
    color: "#ec4899",
    belly: "#fbcfe8",
    accent: "#f472b6",
    unlockLevel: 31,
    unlockText: "Unlocks at Stage 6 (Lv 31)",
    strongAgainst: "Dense multi-story towers",
    description: "Tap mid-air to trap nearby blocks and pigs in floating pink energy bubbles that lift up and slam back down!",
    hint: "Stella: Tap mid-air or Space for Anti-Gravity Bubbles!"
  },
  nova: {
    id: "nova",
    name: "Nova",
    title: "Cosmic Phoenix",
    powerName: "Singularity & Lightning",
    radius: 21,
    density: 0.0046,
    color: "#8b5cf6",
    belly: "#ddd6fe",
    accent: "#22d3ee",
    unlockLevel: 37,
    unlockText: "Unlocks at Stage 7 (Lv 37)",
    strongAgainst: "Bosses, Steel & Cosmic Forts",
    description: "Tap mid-air to summon a cosmic Black Hole that pulls enemies inward, zaps them with lightning, and explodes!",
    hint: "Nova: Tap mid-air or Space for Singularity Vortex!"
  }
};

window.drawBirdSprite = function drawBirdSprite(ctx, x, y, angle, type, r, options = {}) {
  const meta = window.BIRD_META[type] || window.BIRD_META.red;
  const powered = !!options.powered;
  const time = options.time || 0;

  ctx.save();
  ctx.translate(x, y);

  // Superpower aura glow
  if (powered) {
    const pulse = 1 + Math.sin(time * 0.015) * 0.14;
    const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9 * pulse);
    aura.addColorStop(0, "rgba(255,255,255,0.65)");
    aura.addColorStop(0.5, meta.accent + "99");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(angle);

  // Tail feathers
  ctx.strokeStyle = type === "nova" ? "#22d3ee" : "#0f172a";
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-r + 2, -1);
  ctx.lineTo(-r - r * 0.48, -r * 0.34);
  ctx.moveTo(-r + 2, 1);
  ctx.lineTo(-r - r * 0.55, 1);
  ctx.moveTo(-r + 2, 3);
  ctx.lineTo(-r - r * 0.44, r * 0.34);
  ctx.stroke();

  // Top crest feathers for certain birds
  if (type === "red" || type === "terence" || type === "stella" || type === "nova") {
    ctx.fillStyle = type === "nova" ? "#22d3ee" : meta.color;
    ctx.beginPath();
    ctx.ellipse(-r * 0.15, -r * 1.05, r * 0.34, r * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(r * 0.05, -r * 1.15, r * 0.28, r * 0.14, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Body silhouette
  if (type === "yellow") {
    // Triangular Chuck
    ctx.fillStyle = meta.color;
    ctx.strokeStyle = "#854d0e";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.24);
    ctx.lineTo(r * 1.12, r * 0.86);
    ctx.lineTo(-r * 1.12, r * 0.86);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lightning bolt cheek stripe
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, r * 0.1);
    ctx.lineTo(0, r * 0.3);
    ctx.lineTo(-r * 0.15, r * 0.55);
    ctx.lineTo(-r * 0.38, r * 0.35);
    ctx.closePath();
    ctx.fill();
  } else if (type === "matilda") {
    // Egg-shaped Matilda
    ctx.fillStyle = meta.color;
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.92, r * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rosy cheeks
    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.arc(-r * 0.3, r * 0.18, r * 0.2, 0, Math.PI * 2);
    ctx.arc(r * 0.65, r * 0.18, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === "hal") {
    // Sleek green Hal
    ctx.fillStyle = meta.color;
    ctx.strokeStyle = "#065f46";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.05, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = meta.belly;
    ctx.beginPath();
    ctx.arc(0, r * 0.42, r * 0.52, 0, Math.PI);
    ctx.fill();
  } else {
    // Round silhouette (Red, Blues, Bomb, Terence, Bubbles, Stella, Nova)
    ctx.fillStyle = meta.color;
    const strokeMap = {
      red: "#7f1d1d",
      blue: "#0369a1",
      black: "#020617",
      terence: "#450a0a",
      bubbles: "#9a3412",
      stella: "#9d174d",
      nova: "#4c1d95"
    };
    ctx.strokeStyle = strokeMap[type] || "#1e293b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly highlight
    ctx.fillStyle = meta.belly;
    ctx.beginPath();
    ctx.arc(r * 0.08, r * 0.44, r * 0.5, 0, Math.PI);
    ctx.fill();
  }

  // Special head gear / details
  if (type === "black") {
    ctx.strokeStyle = "#a8a29e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.2, -r * 1.35, r * 0.45, -r * 1.42);
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(r * 0.48, -r * 1.44, Math.max(2.5, r * 0.16), 0, Math.PI * 2);
    ctx.fill();
  } else if (type === "nova") {
    // Glowing cosmic ring halo
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.1, r * 1.28, r * 0.35, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === "bubbles") {
    // Cute dark eye patches
    ctx.fillStyle = "#7c2d12";
    ctx.beginPath();
    ctx.arc(r * 0.25, -r * 0.14, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes
  const eyeScale = type === "terence" ? 0.85 : 1;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(r * 0.22, -r * 0.16, r * 0.25 * eyeScale, 0, Math.PI * 2);
  ctx.arc(r * 0.58, -r * 0.16, r * 0.22 * eyeScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = type === "nova" ? "#06b6d4" : "#0f172a";
  ctx.beginPath();
  ctx.arc(r * 0.27, -r * 0.16, r * 0.11 * eyeScale, 0, Math.PI * 2);
  ctx.arc(r * 0.62, -r * 0.16, r * 0.1 * eyeScale, 0, Math.PI * 2);
  ctx.fill();

  // Angry / expressive brows
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = Math.max(2, r * 0.13);
  ctx.beginPath();
  if (type === "stella" || type === "matilda") {
    ctx.moveTo(0, -r * 0.42);
    ctx.lineTo(r * 0.34, -r * 0.34);
    ctx.moveTo(r * 0.46, -r * 0.34);
    ctx.lineTo(r * 0.78, -r * 0.42);
  } else {
    ctx.moveTo(-r * 0.02, -r * 0.42);
    ctx.lineTo(r * 0.4, -r * 0.25);
    ctx.lineTo(r * 0.78, -r * 0.42);
  }
  ctx.stroke();

  // Beak (Hal has a massive curved toucan boomerang beak!)
  if (type === "hal") {
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.45, -r * 0.1);
    ctx.quadraticCurveTo(r * 1.75, -r * 0.05, r * 1.55, r * 0.48);
    ctx.lineTo(r * 0.45, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(r * 0.42, r * 0.04);
    ctx.lineTo(r * 1.24, r * 0.2);
    ctx.lineTo(r * 0.42, r * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
};

window.createBirdPortraitCanvas = function createBirdPortraitCanvas(type, size = 34) {
  const c = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = size * dpr;
  c.height = size * dpr;
  c.style.width = `${size}px`;
  c.style.height = `${size}px`;
  const pctx = c.getContext("2d");
  pctx.scale(dpr, dpr);
  const r = size * 0.34;
  window.drawBirdSprite(pctx, size * 0.46, size * 0.54, 0, type, r);
  return c;
};
