(() => {
  "use strict";

  const { Engine, World, Bodies, Body, Events, Composite } = Matter;

  // Virtual world dimensions
  const WORLD_W = 2150;
  const WORLD_H = 760;
  const GROUND_Y = 640;
  const SLING_X = 270;
  const SLING_Y = 505;
  const MAX_PULL = 124;
  const LAUNCH_SPEED_SCALE = 0.21;
  const BIRD_FRICTION_AIR = 0.0014;
  const STORAGE_KEY = "rbs_angry_birds_super_v2";

  const MATERIAL_STATS = {
    wood: { hp: 75, density: 0.0018, restitution: 0.15, friction: 0.6, score: 500 },
    ice: { hp: 42, density: 0.0013, restitution: 0.2, friction: 0.35, score: 600 },
    stone: { hp: 148, density: 0.0034, restitution: 0.08, friction: 0.85, score: 850 },
    steel: { hp: 230, density: 0.0046, restitution: 0.06, friction: 0.88, score: 1300 },
    crystal: { hp: 88, density: 0.0022, restitution: 0.24, friction: 0.4, score: 950 },
    obsidian: { hp: 210, density: 0.0042, restitution: 0.08, friction: 0.9, score: 1200 },
    tnt: { hp: 22, density: 0.0016, restitution: 0.15, friction: 0.65, score: 1500 },
    cryo_bomb: { hp: 24, density: 0.0016, restitution: 0.15, friction: 0.6, score: 1700 },
    plasma_core: { hp: 26, density: 0.0017, restitution: 0.18, friction: 0.6, score: 2000 }
  };

  const PIG_STATS = {
    normal: { radius: 21, hp: 36, score: 5000 },
    helmet: { radius: 23, hp: 76, score: 6500 },
    king: { radius: 32, hp: 130, score: 12000 },
    boss: { radius: 40, hp: 250, score: 25000 }
  };

  // DOM References
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const screenTitle = document.getElementById("screen-title");
  const titleShowcase = document.getElementById("title-bird-showcase");
  const titleTotalStars = document.getElementById("title-total-stars");
  const titleBirdsUnlocked = document.getElementById("title-birds-unlocked");
  const btnTitlePlay = document.getElementById("btn-title-play");
  const btnTitleStages = document.getElementById("btn-title-stages");
  const btnTitleBirds = document.getElementById("btn-title-birds");

  const hudStage = document.getElementById("hud-stage");
  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudBest = document.getElementById("hud-best");
  const abilityHint = document.getElementById("ability-hint");
  const bossHud = document.getElementById("boss-hud");
  const bossHudName = document.getElementById("boss-hud-name");
  const bossHudAbility = document.getElementById("boss-hud-ability");
  const bossHpFill = document.getElementById("boss-hp-fill");
  const birdQueueEl = document.getElementById("bird-queue");
  const levelNamePill = document.getElementById("level-name-pill");

  const btnHome = document.getElementById("btn-home");
  const btnLevels = document.getElementById("btn-levels");
  const btnBirdsInfo = document.getElementById("btn-birds-info");
  const btnCamera = document.getElementById("btn-camera");
  const btnRestart = document.getElementById("btn-restart");
  const btnMusic = document.getElementById("btn-music");
  const btnSound = document.getElementById("btn-sound");

  const modalBriefing = document.getElementById("modal-briefing");
  const briefingStageTag = document.getElementById("briefing-stage-tag");
  const briefingTitle = document.getElementById("briefing-title");
  const briefingDesc = document.getElementById("briefing-desc");
  const briefingBossBadge = document.getElementById("briefing-boss-badge");
  const briefingEnvTip = document.getElementById("briefing-env-tip");
  const briefingBirdsList = document.getElementById("briefing-birds-list");
  const btnBriefingStages = document.getElementById("btn-briefing-stages");
  const btnStartBattle = document.getElementById("btn-start-battle");

  const modalBirds = document.getElementById("modal-birds");
  const btnCloseBirds = document.getElementById("btn-close-birds");
  const birdsSquadSection = document.getElementById("birds-squad-section");
  const birdsModalSquad = document.getElementById("birds-modal-squad");
  const birdsModalAll = document.getElementById("birds-modal-all");

  const modalLevels = document.getElementById("modal-levels");
  const btnCloseLevels = document.getElementById("btn-close-levels");
  const btnUnlockAll = document.getElementById("btn-unlock-all");
  const stagesStrip = document.getElementById("stages-strip");
  const stageBannerTitle = document.getElementById("stage-banner-title");
  const stageBannerSub = document.getElementById("stage-banner-sub");
  const stageBannerStars = document.getElementById("stage-banner-stars");
  const levelsGrid = document.getElementById("levels-grid");

  const modalResult = document.getElementById("modal-result");
  const resultBadge = document.getElementById("result-badge");
  const resultTitle = document.getElementById("result-title");
  const resultStars = document.getElementById("result-stars");
  const unlockBanner = document.getElementById("unlock-banner");
  const unlockBannerBody = document.getElementById("unlock-banner-body");
  const resultScore = document.getElementById("result-score");
  const resultBonus = document.getElementById("result-bonus");
  const resultTotal = document.getElementById("result-total");
  const resultBest = document.getElementById("result-best");
  const btnResultLevels = document.getElementById("btn-result-levels");
  const btnRetry = document.getElementById("btn-retry");
  const btnNext = document.getElementById("btn-next");

  // Persistence
  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        levels: raw.levels || {},
        maxUnlockedLevel: Math.max(1, raw.maxUnlockedLevel || 1),
        unlockAll: !!raw.unlockAll
      };
    } catch {
      return { levels: {}, maxUnlockedLevel: 1, unlockAll: false };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  function isLevelUnlocked(levelId) {
    const st = loadState();
    return st.unlockAll || levelId <= st.maxUnlockedLevel;
  }

  function isBirdUnlocked(birdType) {
    const st = loadState();
    if (st.unlockAll) return true;
    const meta = window.BIRD_META[birdType];
    return !meta || st.maxUnlockedLevel >= meta.unlockLevel;
  }

  function getTotalStars() {
    const st = loadState();
    return Object.values(st.levels).reduce((acc, item) => acc + (item.stars || 0), 0);
  }

  function getUnlockedBirdCount() {
    return window.BIRD_ORDER.filter((b) => isBirdUnlocked(b)).length;
  }

  // Runtime state
  let engine = null;
  let currentLevelIdx = 0;
  let selectedStageTab = 1;
  let currentTheme = window.STAGE_THEMES[0];
  let score = 0;
  let phase = "aiming"; // aiming | dragging | flying | resolving | ended
  let birdQueue = [];
  let activeBird = null;
  let activeBirdBodies = [];
  let specialProjectiles = []; // Matilda plasma eggs, etc.
  let pigs = [];
  let blocks = [];
  let interactiveElems = [];
  let movingPlatforms = [];
  let floatingBubbles = []; // Stella anti-gravity
  let singularities = []; // Nova black holes
  let lightningArcs = [];
  let particles = [];
  let debrisShards = [];
  let popups = [];
  let flightTrail = [];
  let clouds = [];
  let waitingBirdHitboxes = [];

  let pullPos = { x: SLING_X, y: SLING_Y };
  let slingSnapAnim = 0;
  let isDraggingSling = false;
  let isPanningCamera = false;
  let panStartScreenX = 0;
  let panStartCamX = 0;
  let manualCamOffset = 0;
  let peekTarget = false;

  // Cinematic 2D camera state
  const cam = {
    x: 420,
    y: GROUND_Y - 220,
    zoom: 1.0,
    impactUntil: 0,
    impactX: 1200,
    impactY: 480
  };

  let shakeTime = 0;
  let shakePower = 0;
  let flashAlpha = 0;
  let flashColor = "#ffffff";
  let timeScale = 1.0;
  let slowMoUntil = 0;

  let settleUntil = 0;
  let launchTime = 0;
  let lastTrailTime = 0;
  let bombFuseTimer = null;
  let abilityUsed = false;
  let levelEnded = false;
  let bossLastAttack = 0;
  let bossBody = null;

  let view = { scale: 1, offsetX: 0, offsetY: 0, width: 1280, height: 720, dpr: 1 };

  function initClouds() {
    clouds = [];
    for (let i = 0; i < 11; i++) {
      clouds.push({
        x: (i * 250 + Math.random() * 140) % (WORLD_W + 300),
        y: 65 + Math.random() * 185,
        scale: 0.65 + Math.random() * 0.85,
        speed: 7 + Math.random() * 12
      });
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    view.width = w;
    view.height = h;
    view.dpr = dpr;
    updateCameraTransform(16);
  }

  function updateCameraTransform(dt) {
    const baseScale = Math.max(0.55, Math.min(view.height / WORLD_H, view.width / 1280));
    const now = performance.now();

    let desiredZoom = 1.04;
    let targetWorldX = 760;
    let targetWorldY = GROUND_Y - 200;

    if (peekTarget) {
      desiredZoom = 0.96;
      targetWorldX = 1260;
      targetWorldY = GROUND_Y - 210;
    } else if (isPanningCamera || manualCamOffset !== 0) {
      desiredZoom = 1.0;
      targetWorldX = manualCamOffset;
      targetWorldY = GROUND_Y - 200;
    } else if (now < cam.impactUntil) {
      desiredZoom = 1.12;
      targetWorldX = cam.impactX;
      targetWorldY = Math.min(GROUND_Y - 160, Math.max(220, cam.impactY));
    } else if (phase === "flying" && activeBirdBodies.length > 0) {
      const lead = activeBirdBodies[0];
      desiredZoom = 0.78;
      targetWorldX = Math.max(660, Math.min(1480, lead.position.x + 170));
      targetWorldY = Math.min(GROUND_Y - 190, Math.max(240, lead.position.y + 40));
    } else if (phase === "dragging") {
      const pullRatio = Math.hypot(SLING_X - pullPos.x, SLING_Y - pullPos.y) / MAX_PULL;
      desiredZoom = 1.0 - pullRatio * 0.08;
      targetWorldX = 740 + pullRatio * 200;
      targetWorldY = GROUND_Y - 205;
    } else {
      // Aiming: clear detailed view of slingshot AND left side of target fortress
      desiredZoom = 1.02;
      targetWorldX = Math.min(820, (view.width / (baseScale * desiredZoom)) * 0.46);
      targetWorldY = GROUND_Y - 205;
    }

    const smooth = 1 - Math.exp(-0.0085 * dt);
    cam.zoom += (desiredZoom - cam.zoom) * smooth;
    cam.x += (targetWorldX - cam.x) * smooth;
    cam.y += (targetWorldY - cam.y) * smooth;

    const effScale = baseScale * cam.zoom;
    const visW = view.width / effScale;
    const visH = view.height / effScale;
    const minCenterX = visW * 0.5 - 40;
    const maxCenterX = Math.max(minCenterX, WORLD_W - visW * 0.5 + 80);

    const clampedX = Math.max(minCenterX, Math.min(maxCenterX, cam.x));
    const clampedY = Math.max(visH * 0.44, Math.min(GROUND_Y + 95 - visH * 0.5, cam.y));

    view.scale = effScale;
    view.offsetX = view.width * 0.5 - clampedX * effScale;
    view.offsetY = view.height * 0.54 - clampedY * effScale;
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - view.offsetX) / view.scale,
      y: (sy - view.offsetY) / view.scale
    };
  }

  function clearBombTimer() {
    if (bombFuseTimer) {
      clearTimeout(bombFuseTimer);
      bombFuseTimer = null;
    }
  }

  function triggerSlowMo(durationMs = 450, scale = 0.34) {
    timeScale = Math.min(timeScale, scale);
    slowMoUntil = Math.max(slowMoUntil, performance.now() + durationMs);
  }

  function triggerFlash(color = "#ffffff", alpha = 0.45) {
    flashColor = color;
    flashAlpha = Math.max(flashAlpha, alpha);
  }

  function focusImpact(x, y, durationMs = 1500) {
    cam.impactX = x;
    cam.impactY = y;
    cam.impactUntil = Math.max(cam.impactUntil, performance.now() + durationMs);
  }

  // ==================== LEVEL LOADING ====================

  function loadLevel(idx, showBriefing = true) {
    clearBombTimer();
    currentLevelIdx = idx;
    const level = window.GAME_LEVELS[idx];
    currentTheme = window.STAGE_THEMES[level.stage - 1] || window.STAGE_THEMES[0];
    selectedStageTab = level.stage;

    const st = loadState();
    const lvlProg = st.levels[level.id] || { best: 0, stars: 0 };

    score = 0;
    phase = "aiming";
    levelEnded = false;
    abilityUsed = false;
    peekTarget = false;
    manualCamOffset = 0;
    cam.impactUntil = 0;
    timeScale = 1.0;
    slowMoUntil = 0;
    bossBody = null;
    bossLastAttack = performance.now() + 2500;
    btnCamera.classList.remove("active");

    birdQueue = [...level.birds];
    activeBird = null;
    activeBirdBodies = [];
    specialProjectiles = [];
    pigs = [];
    blocks = [];
    interactiveElems = [];
    movingPlatforms = [];
    floatingBubbles = [];
    singularities = [];
    lightningArcs = [];
    particles = [];
    debrisShards = [];
    popups = [];
    flightTrail = [];
    pullPos = { x: SLING_X, y: SLING_Y };

    hudStage.textContent = level.stage;
    hudLevel.textContent = level.stageLevel;
    hudScore.textContent = "0";
    hudBest.textContent = lvlProg.best.toLocaleString();
    levelNamePill.textContent = `Stage ${level.stage}-${level.stageLevel}: ${level.name}`;

    modalResult.classList.add("hidden");
    modalLevels.classList.add("hidden");
    modalBirds.classList.add("hidden");

    // Boss HUD setup
    if (level.isBoss && level.bossConfig) {
      bossHud.classList.remove("hidden");
      abilityHint.classList.add("hidden");
      bossHudName.textContent = `👑 ${level.bossConfig.name}`;
      bossHudAbility.textContent = level.bossConfig.abilityName;
      bossHpFill.style.width = "100%";
    } else {
      bossHud.classList.add("hidden");
      abilityHint.classList.remove("hidden");
    }

    // Matter.js Engine
    engine = Engine.create({
      gravity: { x: 0, y: currentTheme.gravityY, scale: 0.001 },
      positionIterations: 10,
      velocityIterations: 8
    });

    const ground = Bodies.rectangle(WORLD_W * 0.5, GROUND_Y + 80, WORLD_W + 900, 160, {
      isStatic: true,
      friction: 0.9,
      restitution: 0.1,
      label: "ground"
    });
    const leftWall = Bodies.rectangle(-200, WORLD_H * 0.5, 100, WORLD_H * 3, {
      isStatic: true,
      label: "wall"
    });
    World.add(engine.world, [ground, leftWall]);

    // Blocks
    for (const def of level.blocks) {
      const mat = MATERIAL_STATS[def.material] || MATERIAL_STATS.wood;
      const cy = GROUND_Y - def.bottom - def.h * 0.5;
      const body = Bodies.rectangle(def.x, cy, def.w, def.h, {
        density: mat.density,
        restitution: mat.restitution,
        friction: mat.friction,
        frictionStatic: 0.8,
        label: "block"
      });
      body.gameData = {
        kind: "block",
        material: def.material,
        w: def.w,
        h: def.h,
        hp: mat.hp,
        maxHp: mat.hp,
        score: mat.score,
        destroyed: false,
        frozen: false
      };
      blocks.push(body);
      World.add(engine.world, body);
    }

    // Pigs & Boss
    for (const def of level.pigs) {
      const isBossPig = def.variant === "boss";
      const baseStats = PIG_STATS[def.variant] || PIG_STATS.normal;
      const radius = isBossPig && def.bossConfig ? def.bossConfig.radius : baseStats.radius;
      const hp = isBossPig && def.bossConfig ? def.bossConfig.hp : baseStats.hp;
      const cy = GROUND_Y - def.bottom - radius;

      const body = Bodies.circle(def.x, cy, radius, {
        density: isBossPig ? 0.0028 : 0.0018,
        restitution: 0.22,
        friction: 0.55,
        label: "pig"
      });
      body.gameData = {
        kind: "pig",
        variant: def.variant,
        bossConfig: def.bossConfig || null,
        radius,
        hp,
        maxHp: hp,
        score: baseStats.score,
        destroyed: false,
        shieldUntil: 0,
        blinkSeed: Math.random() * 10
      };
      pigs.push(body);
      if (isBossPig) bossBody = body;
      World.add(engine.world, body);
    }

    // Interactive elements
    for (const elem of level.interactive || []) {
      const copy = { ...elem, anim: 0, collected: false };
      if (elem.kind === "moving") {
        const mBody = Bodies.rectangle(elem.x, elem.y, elem.w, elem.h, {
          isStatic: true,
          friction: 0.7,
          restitution: 0.2,
          label: "moving_platform"
        });
        copy.body = mBody;
        copy.baseX = elem.x;
        copy.baseY = elem.y;
        copy.phase = 0;
        movingPlatforms.push(copy);
        World.add(engine.world, mBody);
      } else {
        interactiveElems.push(copy);
      }
    }

    settleUntil = performance.now() + 450;
    bindCollisionEvents();
    spawnNextBird();
    renderBirdQueue();

    if (screenTitle.classList.contains("hidden")) {
      window.SoundFX.playMusic(level.isBoss ? "boss" : currentTheme.musicKey);
    }

    if (showBriefing) {
      openBriefingModal(level);
    } else {
      modalBriefing.classList.add("hidden");
    }
  }

  function spawnNextBird() {
    clearBombTimer();
    activeBirdBodies = [];
    abilityUsed = false;

    if (birdQueue.length === 0) {
      activeBird = null;
      renderBirdQueue();
      return;
    }

    const type = birdQueue[0];
    const meta = window.BIRD_META[type];
    activeBird = { type, meta };
    pullPos = { x: SLING_X, y: SLING_Y };
    phase = "aiming";
    abilityHint.textContent = meta.hint;
    renderBirdQueue();
  }

  // ==================== BIRD SWITCHING WHILE AIMING ====================

  function selectBirdAtIndex(index) {
    if (phase !== "aiming" || index <= 0 || index >= birdQueue.length) return;
    const chosen = birdQueue.splice(index, 1)[0];
    birdQueue.unshift(chosen);
    activeBird = { type: chosen, meta: window.BIRD_META[chosen] };
    abilityHint.textContent = activeBird.meta.hint;
    window.SoundFX.birdSwap();
    spawnParticles(SLING_X, SLING_Y, activeBird.meta.color, 10, 4);
    renderBirdQueue();
  }

  function cycleBird(dir) {
    if (phase !== "aiming" || birdQueue.length <= 1) return;
    if (dir > 0) {
      const first = birdQueue.shift();
      birdQueue.push(first);
    } else {
      const last = birdQueue.pop();
      birdQueue.unshift(last);
    }
    const chosen = birdQueue[0];
    activeBird = { type: chosen, meta: window.BIRD_META[chosen] };
    abilityHint.textContent = activeBird.meta.hint;
    window.SoundFX.birdSwap();
    renderBirdQueue();
  }

  function renderBirdQueue() {
    birdQueueEl.innerHTML = "";
    const level = window.GAME_LEVELS[currentLevelIdx];
    if (birdQueue.length === 0) {
      const empty = document.createElement("span");
      empty.style.fontSize = "0.78rem";
      empty.style.color = "#94a3b8";
      empty.textContent = "No birds remaining";
      birdQueueEl.appendChild(empty);
      return;
    }

    birdQueue.forEach((type, index) => {
      const meta = window.BIRD_META[type];
      const isActive = index === 0 && (phase === "aiming" || phase === "dragging");
      const isRec = level && level.recommendedBird === type;
      const canSwitch = phase === "aiming" && index > 0;

      const chip = document.createElement("button");
      chip.type = "button";
      chip.className =
        "queue-chip" +
        (isActive ? " active" : "") +
        (isRec ? " recommended" : "") +
        (phase !== "aiming" && !isActive ? " disabled" : "");
      chip.title = canSwitch
        ? `Switch to ${meta.name} (${meta.powerName}) — Hotkey ${index + 1}`
        : `${meta.name}: ${meta.powerName}`;

      const portrait = window.createBirdPortraitCanvas(type, 26);
      portrait.className = "bird-portrait";
      chip.appendChild(portrait);

      const label = document.createElement("span");
      label.textContent = meta.name;
      chip.appendChild(label);

      if (isRec) {
        const star = document.createElement("span");
        star.className = "queue-rec-dot";
        star.textContent = "★";
        chip.appendChild(star);
      }

      const hk = document.createElement("span");
      hk.className = "queue-hotkey";
      hk.textContent = index + 1;
      chip.appendChild(hk);

      chip.addEventListener("click", () => {
        if (canSwitch) selectBirdAtIndex(index);
      });

      birdQueueEl.appendChild(chip);
    });
  }

  // ==================== COLLISIONS, DAMAGE & BOSS ====================

  function bindCollisionEvents() {
    Events.on(engine, "collisionStart", (event) => {
      const now = performance.now();
      if (now < settleUntil) return;

      for (const pair of event.pairs) {
        const { bodyA, bodyB } = pair;

        // Special projectile: Matilda's Plasma Egg
        if (handleSpecialProjectileCollision(bodyA, bodyB) || handleSpecialProjectileCollision(bodyB, bodyA)) {
          continue;
        }

        const rvx = bodyA.velocity.x - bodyB.velocity.x;
        const rvy = bodyA.velocity.y - bodyB.velocity.y;
        const relSpeed = Math.hypot(rvx, rvy);
        if (relSpeed < 2.1) continue;

        processBodyHit(bodyA, bodyB, relSpeed);
        processBodyHit(bodyB, bodyA, relSpeed);
      }
    });
  }

  function handleSpecialProjectileCollision(proj, other) {
    if (!proj.gameData || proj.gameData.kind !== "egg_bomb" || proj.gameData.exploded) return false;
    if (other.gameData && other.gameData.kind === "bird") return false;
    proj.gameData.exploded = true;
    const { x, y } = proj.position;
    Composite.remove(engine.world, proj);
    specialProjectiles = specialProjectiles.filter((p) => p !== proj);
    window.SoundFX.ability("black");
    explodeAt(x, y, 185, 145, 0.29, "#fb7185");
    focusImpact(x, y, 1400);
    triggerSlowMo(320, 0.45);
    return true;
  }

  function processBodyHit(target, other, relSpeed) {
    const data = target.gameData;
    if (!data || data.destroyed) return;

    let dmg = (relSpeed - 1.7) * 5.3;

    if (other.gameData && other.gameData.kind === "bird") {
      const bType = other.gameData.birdType;
      dmg *= 1.65;

      // Impact focus camera
      if (relSpeed > 4.5) {
        focusImpact(target.position.x, target.position.y, 1350);
      }

      // Bird material multipliers
      if (data.kind === "block") {
        if (bType === "yellow" && data.material === "wood") dmg *= 2.6;
        if (bType === "blue" && (data.material === "ice" || data.material === "crystal")) dmg *= 2.8;
        if (bType === "black" && (data.material === "stone" || data.material === "steel" || data.material === "obsidian")) dmg *= 2.1;
        if (bType === "terence") dmg *= 1.9;
        if (bType === "nova") dmg *= 1.65;
        if (data.frozen) dmg *= 2.2;
      }

      // Terence Meteor Slam impact shockwave
      if (bType === "terence" && other.gameData.meteorActive && !other.gameData.meteorDone) {
        other.gameData.meteorDone = true;
        const { x, y } = other.position;
        window.SoundFX.ability("terence");
        explodeAt(x, y, 185, 115, 0.25, "#f97316");
        triggerSlowMo(400, 0.35);
      }

      // Bomb auto-fuse on impact
      if (bType === "black" && !other.gameData.fuseStarted && !abilityUsed) {
        other.gameData.fuseStarted = true;
        bombFuseTimer = setTimeout(() => {
          if (!levelEnded && !abilityUsed && activeBirdBodies.includes(other)) {
            triggerBombExplosion(other);
          }
        }, 1100);
      }
    } else if (other.label === "ground") {
      dmg *= 1.15;
    }

    // Boss shield reduction
    if (data.kind === "pig" && data.variant === "boss" && performance.now() < data.shieldUntil) {
      dmg *= 0.45;
    }

    if (dmg <= 0.5) return;

    data.hp -= dmg;

    // Update Boss HP Bar
    if (data.kind === "pig" && data.variant === "boss") {
      updateBossHud();
      if (dmg > 4) window.SoundFX.bossHit();
    }

    if (data.hp <= 0) {
      destroyEntity(target);
    } else if (relSpeed > 4.2 && data.kind === "block") {
      window.SoundFX.hit(data.material, relSpeed / 10);
    }
  }

  function updateBossHud() {
    if (!bossBody || bossBody.gameData.destroyed) {
      bossHpFill.style.width = "0%";
      return;
    }
    const pct = Math.max(0, Math.min(100, (bossBody.gameData.hp / bossBody.gameData.maxHp) * 100));
    bossHpFill.style.width = `${pct}%`;
  }

  function addScore(pts, x, y, color = "#fde047") {
    score += pts;
    hudScore.textContent = score.toLocaleString();
    popups.push({
      text: `+${pts.toLocaleString()}`,
      x,
      y,
      vy: -1.35,
      life: 1.0,
      color
    });
  }

  function spawnParticles(x, y, color, count = 12, speed = 5) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        size: 3 + Math.random() * 5,
        color,
        life: 1.0,
        decay: 0.017 + Math.random() * 0.02
      });
    }
  }

  function spawnDebrisShards(x, y, material, count = 8) {
    const colorMap = {
      wood: "#b45309",
      ice: "#bae6fd",
      stone: "#64748b",
      steel: "#94a3b8",
      crystal: "#e879f9",
      obsidian: "#312e81",
      tnt: "#dc2626",
      cryo_bomb: "#38bdf8",
      plasma_core: "#a855f7"
    };
    const col = colorMap[material] || "#cbd5e1";
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 6.5;
      debrisShards.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.35,
        w: 6 + Math.random() * 12,
        h: 3 + Math.random() * 6,
        color: col,
        life: 1.0,
        decay: 0.015 + Math.random() * 0.015
      });
    }
  }

  function destroyEntity(body) {
    const data = body.gameData;
    if (!data || data.destroyed) return;
    data.destroyed = true;

    const { x, y } = body.position;
    Composite.remove(engine.world, body);

    if (data.kind === "pig") {
      if (data.variant === "boss") {
        window.SoundFX.bossDefeat();
        triggerSlowMo(650, 0.25);
        triggerFlash("#fde047", 0.55);
        explodeAt(x, y, 250, 95, 0.25, "#fbbf24");
        spawnParticles(x, y, "#84cc16", 34, 9);
        addScore(data.score, x, y - 30, "#fde047");
        updateBossHud();
      } else {
        window.SoundFX.pigPop();
        spawnParticles(x, y, "#84cc16", 18, 6);
        spawnParticles(x, y, "#ffffff", 7, 3.8);
        addScore(data.score, x, y - 16, "#86efac");
      }
      pigs = pigs.filter((p) => p !== body);
    } else if (data.kind === "block") {
      window.SoundFX.destroy(data.material);
      spawnDebrisShards(x, y, data.material, 9);
      addScore(data.score, x, y - 12, "#fde047");
      blocks = blocks.filter((b) => b !== body);

      if (data.material === "tnt") {
        explodeAt(x, y, 195, 135, 0.25, "#fb923c");
      } else if (data.material === "cryo_bomb") {
        cryoBlastAt(x, y, 210);
      } else if (data.material === "plasma_core") {
        plasmaChainAt(x, y, 230);
      }
    }
  }

  function explodeAt(cx, cy, radius, maxDamage, forceMag, ringColor = "#fb923c") {
    shakeTime = Math.max(shakeTime, 20);
    shakePower = Math.max(shakePower, 13);
    focusImpact(cx, cy, 1450);

    spawnParticles(cx, cy, "#f97316", 28, 9.5);
    spawnParticles(cx, cy, "#fde047", 18, 7.5);
    spawnParticles(cx, cy, "#475569", 16, 5);
    particles.push({
      ring: true,
      x: cx,
      y: cy,
      r: 14,
      maxR: radius,
      color: ringColor,
      life: 1.0,
      decay: 0.055
    });

    const bodies = Composite.allBodies(engine.world).slice();
    for (const b of bodies) {
      if (b.isStatic) continue;
      const dx = b.position.x - cx;
      const dy = b.position.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > radius || dist < 0.001) continue;

      const falloff = 1 - dist / radius;
      const nx = dx / dist;
      const ny = dy / dist;
      Body.applyForce(b, b.position, {
        x: nx * forceMag * falloff,
        y: (ny - 0.36) * forceMag * falloff
      });

      if (b.gameData && !b.gameData.destroyed) {
        let dmg = maxDamage * falloff;
        if (b.gameData.material === "stone" || b.gameData.material === "steel") dmg *= 1.35;
        if (b.gameData.kind === "pig" && b.gameData.variant === "boss" && performance.now() < b.gameData.shieldUntil) {
          dmg *= 0.45;
        }
        b.gameData.hp -= dmg;
        if (b.gameData.kind === "pig" && b.gameData.variant === "boss") updateBossHud();
        if (b.gameData.hp <= 0) {
          destroyEntity(b);
        }
      }
    }
  }

  function cryoBlastAt(cx, cy, radius) {
    window.SoundFX.ability("blue");
    shakeTime = Math.max(shakeTime, 12);
    shakePower = Math.max(shakePower, 8);
    spawnParticles(cx, cy, "#7dd3fc", 30, 8);
    particles.push({ ring: true, x: cx, y: cy, r: 12, maxR: radius, color: "#38bdf8", life: 1.0, decay: 0.05 });

    for (const b of [...blocks]) {
      const dist = Math.hypot(b.position.x - cx, b.position.y - cy);
      if (dist <= radius && !b.gameData.destroyed) {
        b.gameData.frozen = true;
        b.gameData.hp -= 55 * (1 - dist / radius);
        if (b.gameData.hp <= 0) destroyEntity(b);
      }
    }
  }

  function plasmaChainAt(cx, cy, radius) {
    window.SoundFX.ability("nova");
    explodeAt(cx, cy, radius * 0.85, 115, 0.22, "#c084fc");
    const targets = [...pigs, ...blocks].filter(
      (b) => !b.gameData.destroyed && Math.hypot(b.position.x - cx, b.position.y - cy) <= radius
    );
    targets.slice(0, 5).forEach((t) => {
      lightningArcs.push({
        x1: cx,
        y1: cy,
        x2: t.position.x,
        y2: t.position.y,
        color: "#22d3ee",
        life: 1.0
      });
      t.gameData.hp -= 65;
      if (t.gameData.kind === "pig" && t.gameData.variant === "boss") updateBossHud();
      if (t.gameData.hp <= 0) destroyEntity(t);
    });
  }

  // ==================== ALL 10 BIRD SUPERPOWERS ====================

  function triggerBombExplosion(birdBody) {
    if (abilityUsed) return;
    abilityUsed = true;
    clearBombTimer();
    window.SoundFX.ability("black");
    triggerFlash("#fed7aa", 0.38);
    triggerSlowMo(420, 0.36);
    const { x, y } = birdBody.position;
    Composite.remove(engine.world, birdBody);
    activeBirdBodies = activeBirdBodies.filter((b) => b !== birdBody);
    explodeAt(x, y, 225, 175, 0.34, "#f97316");
  }

  function triggerBirdAbility() {
    if (phase !== "flying" || abilityUsed || activeBirdBodies.length === 0) return;
    const lead = activeBirdBodies[0];
    const type = lead.gameData.birdType;

    if (type === "black") {
      triggerBombExplosion(lead);
      return;
    }

    abilityUsed = true;
    lead.gameData.powerActivated = true;
    window.SoundFX.ability(type);
    const { x, y } = lead.position;
    focusImpact(x, y, 1300);

    if (type === "red") {
      // Sonic Shockwave
      triggerFlash("#fecaca", 0.22);
      explodeAt(x, y, 155, 65, 0.17, "#ef4444");
      particles.push({ ring: true, x, y, r: 8, maxR: 110, color: "#fca5a5", life: 1.0, decay: 0.08 });
    } else if (type === "yellow") {
      // Hyper Lightning Dash
      const vx = lead.velocity.x;
      const vy = lead.velocity.y;
      const mag = Math.hypot(vx, vy) || 1;
      const spd = Math.min(36, Math.max(24, mag * 2.25));
      Body.setVelocity(lead, {
        x: (vx / mag) * spd,
        y: (vy / mag) * spd * 0.72
      });
      spawnParticles(x, y, "#fde047", 20, 7);
      lightningArcs.push({ x1: x - 60, y1: y, x2: x + 20, y2: y, color: "#fde047", life: 1.0 });
    } else if (type === "blue") {
      // Cryo Tri-Split
      const baseVx = lead.velocity.x;
      const baseVy = lead.velocity.y;
      const baseAng = Math.atan2(baseVy, baseVx);
      const spd = Math.hypot(baseVx, baseVy);
      for (const dAng of [-0.24, 0.24]) {
        const clone = createBirdBody("blue", x, y + Math.sign(dAng) * 14);
        clone.gameData.powerActivated = true;
        Body.setVelocity(clone, {
          x: Math.cos(baseAng + dAng) * spd * 1.06,
          y: Math.sin(baseAng + dAng) * spd * 1.06
        });
        activeBirdBodies.push(clone);
        World.add(engine.world, clone);
      }
      spawnParticles(x, y, "#38bdf8", 18, 6);
      particles.push({ ring: true, x, y, r: 10, maxR: 85, color: "#7dd3fc", life: 1.0, decay: 0.08 });
    } else if (type === "matilda") {
      // Plasma Egg Airstrike
      const egg = Bodies.circle(x, y + 20, 14, {
        density: 0.0045,
        restitution: 0.1,
        friction: 0.3,
        label: "egg_bomb"
      });
      egg.gameData = { kind: "egg_bomb", radius: 14, exploded: false };
      Body.setVelocity(egg, { x: lead.velocity.x * 0.2, y: 17 });
      specialProjectiles.push(egg);
      World.add(engine.world, egg);

      Body.setVelocity(lead, { x: Math.max(11, lead.velocity.x * 1.1), y: -15 });
      spawnParticles(x, y, "#fb7185", 16, 6);
    } else if (type === "terence") {
      // Meteor Ground Slam
      lead.gameData.meteorActive = true;
      Body.setVelocity(lead, { x: 2.2, y: 29 });
      spawnParticles(x, y, "#f97316", 24, 7.5);
      triggerFlash("#fed7aa", 0.24);
    } else if (type === "hal") {
      // Vortex Boomerang
      const curSpd = Math.hypot(lead.velocity.x, lead.velocity.y);
      const revSpd = Math.max(20, Math.min(30, curSpd * 1.45));
      Body.setVelocity(lead, { x: -revSpd, y: -4.5 });
      Body.setAngularVelocity(lead, -0.45);
      spawnParticles(x, y, "#34d399", 20, 6.5);
      particles.push({ ring: true, x, y, r: 10, maxR: 95, color: "#10b981", life: 1.0, decay: 0.07 });
    } else if (type === "bubbles") {
      // Supernova Inflate
      const scaleFactor = 3.4;
      Body.scale(lead, scaleFactor, scaleFactor);
      lead.gameData.radius *= scaleFactor;
      lead.gameData.inflated = true;
      explodeAt(x, y, 185, 95, 0.31, "#fde047");
      triggerSlowMo(300, 0.5);
      setTimeout(() => {
        if (engine && activeBirdBodies.includes(lead) && lead.gameData.inflated) {
          Body.scale(lead, 1 / scaleFactor, 1 / scaleFactor);
          lead.gameData.radius /= scaleFactor;
          lead.gameData.inflated = false;
        }
      }, 950);
    } else if (type === "stella") {
      // Anti-Gravity Bubbles
      const candidates = [...blocks, ...pigs]
        .filter((b) => !b.gameData.destroyed && b.gameData.variant !== "boss")
        .map((b) => ({ b, d: Math.hypot(b.position.x - x, b.position.y - y) }))
        .filter((item) => item.d <= 210)
        .sort((a, c) => a.d - c.d)
        .slice(0, 7);

      const until = performance.now() + 1150;
      for (const item of candidates) {
        floatingBubbles.push({ body: item.b, until });
      }
      spawnParticles(x, y, "#f472b6", 24, 6.5);
      particles.push({ ring: true, x, y, r: 12, maxR: 210, color: "#ec4899", life: 1.0, decay: 0.055 });
    } else if (type === "nova") {
      // Cosmic Singularity + Chain Lightning + Nova
      triggerSlowMo(520, 0.35);
      triggerFlash("#ddd6fe", 0.35);
      singularities.push({
        x,
        y,
        until: performance.now() + 880,
        exploded: false
      });
      // Immediate chain lightning strikes
      const zapTargets = [...pigs, ...blocks]
        .filter((b) => !b.gameData.destroyed && Math.hypot(b.position.x - x, b.position.y - y) <= 260)
        .slice(0, 5);
      for (const t of zapTargets) {
        lightningArcs.push({ x1: x, y1: y, x2: t.position.x, y2: t.position.y, color: "#22d3ee", life: 1.0 });
        t.gameData.hp -= 55;
        if (t.gameData.kind === "pig" && t.gameData.variant === "boss") updateBossHud();
        if (t.gameData.hp <= 0) destroyEntity(t);
      }
      spawnParticles(x, y, "#a855f7", 28, 8);
    }
  }

  function createBirdBody(type, x, y) {
    const meta = window.BIRD_META[type];
    const body = Bodies.circle(x, y, meta.radius, {
      density: meta.density,
      restitution: 0.42,
      friction: 0.5,
      frictionAir: BIRD_FRICTION_AIR,
      label: "bird"
    });
    body.gameData = {
      kind: "bird",
      birdType: type,
      radius: meta.radius,
      fuseStarted: false,
      powerActivated: false,
      portalCooldown: 0
    };
    return body;
  }

  function launchActiveBird() {
    if (!activeBird) return;
    const dx = SLING_X - pullPos.x;
    const dy = SLING_Y - pullPos.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 16) {
      pullPos = { x: SLING_X, y: SLING_Y };
      phase = "aiming";
      return;
    }

    const type = activeBird.type;
    birdQueue.shift();
    const body = createBirdBody(type, pullPos.x, pullPos.y);
    Body.setVelocity(body, {
      x: dx * LAUNCH_SPEED_SCALE,
      y: dy * LAUNCH_SPEED_SCALE
    });
    World.add(engine.world, body);
    activeBirdBodies = [body];
    flightTrail = [];
    phase = "flying";
    launchTime = performance.now();
    lastTrailTime = launchTime;
    slingSnapAnim = 1.0;
    peekTarget = false;
    btnCamera.classList.remove("active");
    manualCamOffset = 0;

    window.SoundFX.launch();
    renderBirdQueue();
  }

  // ==================== BOSS AI & INTERACTIVE MECHANICS ====================

  function updateBossBehavior(now) {
    if (!bossBody || bossBody.gameData.destroyed || levelEnded) return;
    const cfg = bossBody.gameData.bossConfig;
    if (!cfg || now - bossLastAttack < cfg.cooldown) return;
    bossLastAttack = now;

    const bx = bossBody.position.x;
    const by = bossBody.position.y;
    window.SoundFX.bossRoar();
    bossHudAbility.textContent = `⚡ ${cfg.abilityName}!`;
    setTimeout(() => {
      if (bossHudAbility && cfg) bossHudAbility.textContent = cfg.abilityName;
    }, 1800);

    if (cfg.attackType === "shield_barricade") {
      bossBody.gameData.shieldUntil = now + 3200;
      particles.push({ ring: true, x: bx, y: by, r: 20, maxR: 88, color: "#60a5fa", life: 1.0, decay: 0.05 });
      if (blocks.length < 36) {
        const b = Bodies.rectangle(bx - 120, Math.max(120, by - 40), 22, 84, {
          density: 0.0022,
          friction: 0.7,
          label: "block"
        });
        b.gameData = { kind: "block", material: "wood", w: 22, h: 84, hp: 55, maxHp: 55, score: 300, destroyed: false };
        blocks.push(b);
        World.add(engine.world, b);
      }
    } else if (cfg.attackType === "ice_wall") {
      bossBody.gameData.shieldUntil = now + 2600;
      bossBody.gameData.hp = Math.min(bossBody.gameData.maxHp, bossBody.gameData.hp + 10);
      updateBossHud();
      spawnParticles(bx, by, "#bae6fd", 18, 6);
      if (blocks.length < 36) {
        const b = Bodies.rectangle(bx - 110, Math.max(120, by - 35), 22, 85, {
          density: 0.0018,
          friction: 0.4,
          label: "block"
        });
        b.gameData = { kind: "block", material: "ice", w: 22, h: 85, hp: 48, maxHp: 48, score: 350, destroyed: false };
        blocks.push(b);
        World.add(engine.world, b);
      }
    } else if (cfg.attackType === "quake_push") {
      shakeTime = 16;
      shakePower = 10;
      particles.push({ ring: true, x: bx, y: by, r: 16, maxR: 160, color: "#f97316", life: 1.0, decay: 0.05 });
      for (const b of activeBirdBodies) {
        Body.applyForce(b, b.position, { x: -0.045, y: -0.025 });
      }
    } else if (cfg.attackType === "summon_minions" || cfg.attackType === "cosmic_supreme") {
      if (cfg.attackType === "cosmic_supreme") {
        bossBody.gameData.shieldUntil = now + 2800;
      }
      particles.push({ ring: true, x: bx, y: by, r: 18, maxR: 120, color: "#c084fc", life: 1.0, decay: 0.05 });
      if (pigs.length < 7) {
        const minion = Bodies.circle(bx - 95, Math.max(120, by - 55), 18, {
          density: 0.0016,
          restitution: 0.25,
          label: "pig"
        });
        minion.gameData = {
          kind: "pig",
          variant: "normal",
          radius: 18,
          hp: 26,
          maxHp: 26,
          score: 2500,
          destroyed: false
        };
        pigs.push(minion);
        World.add(engine.world, minion);
      }
    }
  }

  function updateInteractiveWorld(now, dt) {
    // Moving platforms
    for (const mp of movingPlatforms) {
      mp.phase += mp.speed * dt;
      const nx = mp.baseX + Math.sin(mp.phase) * (mp.dx || 0);
      const ny = mp.baseY + Math.sin(mp.phase) * (mp.dy || 0);
      Body.setVelocity(mp.body, { x: nx - mp.body.position.x, y: ny - mp.body.position.y });
      Body.setPosition(mp.body, { x: nx, y: ny });
    }

    const dynamicBodies = [...activeBirdBodies, ...blocks, ...pigs];

    for (const elem of interactiveElems) {
      if (elem.kind === "bounce") {
        elem.anim = Math.max(0, elem.anim - 0.06);
        const topY = GROUND_Y - elem.bottom - 14;
        for (const b of activeBirdBodies) {
          if (Math.abs(b.position.x - elem.x) <= elem.w * 0.55 && Math.abs(b.position.y - topY) <= 28 && b.velocity.y > -2) {
            Body.setVelocity(b, { x: b.velocity.x * 1.15, y: -elem.power });
            elem.anim = 1.0;
            window.SoundFX.bounce();
            spawnParticles(elem.x, topY, "#fde047", 10, 4.5);
          }
        }
      } else if (elem.kind === "wind") {
        for (const b of dynamicBodies) {
          if (
            Math.abs(b.position.x - elem.x) <= elem.w * 0.5 &&
            Math.abs(b.position.y - elem.y) <= elem.h * 0.5
          ) {
            Body.applyForce(b, b.position, { x: elem.fx, y: elem.fy });
          }
        }
      } else if (elem.kind === "portal") {
        for (const b of activeBirdBodies) {
          if (now < (b.gameData.portalCooldown || 0)) continue;
          const dA = Math.hypot(b.position.x - elem.ax, b.position.y - elem.ay);
          if (dA <= elem.r) {
            b.gameData.portalCooldown = now + 700;
            Body.setPosition(b, { x: elem.bx, y: elem.by });
            window.SoundFX.portal();
            spawnParticles(elem.ax, elem.ay, "#22d3ee", 14, 5);
            spawnParticles(elem.bx, elem.by, "#f59e0b", 16, 6);
            focusImpact(elem.bx, elem.by, 1200);
          }
        }
      } else if (elem.kind === "golden_egg" && !elem.collected) {
        const ey = GROUND_Y - elem.bottom - 18;
        for (const b of dynamicBodies) {
          if (Math.hypot(b.position.x - elem.x, b.position.y - ey) <= 36) {
            elem.collected = true;
            window.SoundFX.goldenEgg();
            spawnParticles(elem.x, ey, "#fde047", 24, 6.5);
            addScore(5000, elem.x, ey - 20, "#fde047");
            break;
          }
        }
      }
    }

    // Stella anti-gravity bubbles
    for (let i = floatingBubbles.length - 1; i >= 0; i--) {
      const fb = floatingBubbles[i];
      if (fb.body.gameData.destroyed || now >= fb.until) {
        if (!fb.body.gameData.destroyed) {
          spawnParticles(fb.body.position.x, fb.body.position.y, "#f472b6", 8, 4);
          Body.setVelocity(fb.body, { x: fb.body.velocity.x, y: 8 });
        }
        floatingBubbles.splice(i, 1);
      } else {
        Body.applyForce(fb.body, fb.body.position, { x: 0, y: -0.0042 * fb.body.mass * 3 });
      }
    }

    // Nova Black Hole Singularities
    for (let i = singularities.length - 1; i >= 0; i--) {
      const sg = singularities[i];
      if (now < sg.until) {
        for (const b of [...blocks, ...pigs]) {
          if (b.gameData.destroyed) continue;
          const dx = sg.x - b.position.x;
          const dy = sg.y - b.position.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 10 && dist < 290) {
            const pull = (1 - dist / 290) * 0.016 * b.mass;
            Body.applyForce(b, b.position, { x: (dx / dist) * pull, y: (dy / dist) * pull });
          }
        }
      } else if (!sg.exploded) {
        sg.exploded = true;
        window.SoundFX.ability("black");
        explodeAt(sg.x, sg.y, 240, 165, 0.32, "#a855f7");
        singularities.splice(i, 1);
      }
    }
  }

  // ==================== INPUT HANDLING ====================

  function onPointerDown(e) {
    window.SoundFX.unlockAudio();
    if (!screenTitle.classList.contains("hidden")) return;
    if (!modalBriefing.classList.contains("hidden")) return;
    if (!modalBirds.classList.contains("hidden")) return;
    if (!modalLevels.classList.contains("hidden")) return;
    if (!modalResult.classList.contains("hidden")) return;

    const worldPos = screenToWorld(e.clientX, e.clientY);

    if (phase === "flying" && !abilityUsed) {
      triggerBirdAbility();
      return;
    }

    if (phase === "aiming") {
      // Check if clicking one of the waiting birds on the ground to swap!
      for (const hb of waitingBirdHitboxes) {
        if (Math.hypot(worldPos.x - hb.x, worldPos.y - hb.y) <= hb.r + 12) {
          selectBirdAtIndex(hb.index);
          return;
        }
      }

      if (activeBird) {
        const distToSling = Math.hypot(worldPos.x - SLING_X, worldPos.y - SLING_Y);
        if (distToSling <= 98) {
          isDraggingSling = true;
          phase = "dragging";
          peekTarget = false;
          btnCamera.classList.remove("active");
          manualCamOffset = 0;
          updatePull(worldPos);
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
    }

    isPanningCamera = true;
    panStartScreenX = e.clientX;
    panStartCamX = cam.x;
    canvas.setPointerCapture(e.pointerId);
  }

  function updatePull(worldPos) {
    let dx = worldPos.x - SLING_X;
    let dy = worldPos.y - SLING_Y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    if (SLING_Y + dy > GROUND_Y - 24) {
      dy = GROUND_Y - 24 - SLING_Y;
    }
    pullPos = { x: SLING_X + dx, y: SLING_Y + dy };
    window.SoundFX.stretch(Math.min(1, dist / MAX_PULL));
  }

  function onPointerMove(e) {
    if (isDraggingSling) {
      updatePull(screenToWorld(e.clientX, e.clientY));
    } else if (isPanningCamera) {
      const dxScreen = e.clientX - panStartScreenX;
      manualCamOffset = panStartCamX - dxScreen / view.scale;
    }
  }

  function onPointerUp(e) {
    if (isDraggingSling) {
      isDraggingSling = false;
      launchActiveBird();
    }
    if (isPanningCamera) {
      isPanningCamera = false;
    }
    if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (!modalBriefing.classList.contains("hidden")) {
        startBattleFromBriefing();
        return;
      }
      if (phase === "flying") triggerBirdAbility();
    } else if (e.key === "r" || e.key === "R") {
      if (screenTitle.classList.contains("hidden")) loadLevel(currentLevelIdx, false);
    } else if (e.key === "Tab") {
      e.preventDefault();
      togglePeek();
    } else if (e.key === "i" || e.key === "I") {
      if (screenTitle.classList.contains("hidden")) {
        if (modalBirds.classList.contains("hidden")) openBirdsModal();
        else modalBirds.classList.add("hidden");
      }
    } else if (e.key === "q" || e.key === "Q" || e.key === "ArrowLeft") {
      cycleBird(-1);
    } else if (e.key === "e" || e.key === "E" || e.key === "ArrowRight") {
      cycleBird(1);
    } else if (e.key >= "1" && e.key <= "9") {
      const idx = parseInt(e.key, 10) - 1;
      if (idx > 0 && idx < birdQueue.length) selectBirdAtIndex(idx);
    }
  });

  function togglePeek() {
    peekTarget = !peekTarget;
    btnCamera.classList.toggle("active", peekTarget);
    if (!peekTarget) manualCamOffset = 0;
  }

  // ==================== TURN & WIN/LOSS ====================

  function checkWorldState(now) {
    if (levelEnded) return;

    if (pigs.length === 0) {
      if (phase !== "resolving") {
        phase = "resolving";
        setTimeout(() => finishLevel(true), 950);
      }
      return;
    }

    if (phase !== "flying") return;

    const elapsed = now - launchTime;
    if (elapsed < 900) return;

    activeBirdBodies = activeBirdBodies.filter((b) => {
      const out = b.position.x > WORLD_W + 220 || b.position.x < -220 || b.position.y > WORLD_H + 180;
      if (out) Composite.remove(engine.world, b);
      return !out;
    });

    const birdsStopped = activeBirdBodies.every((b) => Math.hypot(b.velocity.x, b.velocity.y) < 0.42);
    const allCalm = [...blocks, ...pigs].every((b) => Math.hypot(b.velocity.x, b.velocity.y) < 0.48);
    const noActiveVfx = singularities.length === 0 && floatingBubbles.length === 0 && specialProjectiles.length === 0;

    if ((birdsStopped && allCalm && noActiveVfx && elapsed > 1650) || elapsed > 6200) {
      if (pigs.length === 0) {
        phase = "resolving";
        setTimeout(() => finishLevel(true), 600);
      } else if (birdQueue.length > 0) {
        spawnNextBird();
      } else {
        phase = "resolving";
        setTimeout(() => finishLevel(false), 750);
      }
    }
  }

  function finishLevel(won) {
    if (levelEnded) return;
    levelEnded = true;
    phase = "ended";
    clearBombTimer();

    const level = window.GAME_LEVELS[currentLevelIdx];
    const st = loadState();
    const prev = st.levels[level.id] || { best: 0, stars: 0 };

    unlockBanner.classList.add("hidden");
    resultBadge.classList.add("hidden");

    if (won) {
      window.SoundFX.win();
      const unusedBonus = birdQueue.length * 10000;
      const finalScore = score + unusedBonus;
      const [s1, s2, s3] = level.starThresholds;
      const stars = finalScore >= s3 ? 3 : finalScore >= s2 ? 2 : finalScore >= s1 ? 1 : 1;

      const prevMaxUnlocked = st.maxUnlockedLevel;
      const newMaxUnlocked = Math.min(window.GAME_LEVELS.length, Math.max(prevMaxUnlocked, level.id + 1));
      st.levels[level.id] = {
        best: Math.max(prev.best, finalScore),
        stars: Math.max(prev.stars, stars)
      };
      st.maxUnlockedLevel = newMaxUnlocked;
      saveState(st);

      const bestNow = st.levels[level.id].best;
      hudBest.textContent = bestNow.toLocaleString();

      // Check newly unlocked bird
      const newlyUnlocked = window.BIRD_ORDER.find((bId) => {
        const meta = window.BIRD_META[bId];
        return meta.unlockLevel > prevMaxUnlocked && meta.unlockLevel <= newMaxUnlocked;
      });

      if (newlyUnlocked) {
        const bMeta = window.BIRD_META[newlyUnlocked];
        unlockBanner.classList.remove("hidden");
        unlockBannerBody.innerHTML = "";
        const port = window.createBirdPortraitCanvas(newlyUnlocked, 44);
        port.className = "bird-portrait-lg";
        const info = document.createElement("div");
        info.innerHTML = `<strong>${bMeta.name} &mdash; ${bMeta.powerName}</strong><div style="font-size:0.78rem;color:#cbd5e1;margin-top:2px;">${bMeta.description}</div>`;
        unlockBannerBody.appendChild(port);
        unlockBannerBody.appendChild(info);
        window.SoundFX.unlockBird();
      }

      if (level.isBoss) {
        resultBadge.textContent = `STAGE ${level.stage} CONQUERED!`;
        resultBadge.classList.remove("hidden");
      }

      resultTitle.textContent =
        currentLevelIdx === window.GAME_LEVELS.length - 1
          ? "Galaxy Saved! All 60 Levels Cleared!"
          : level.isBoss
            ? `${level.bossConfig.name} Defeated!`
            : `Stage ${level.stage}-${level.stageLevel} Cleared!`;

      resultStars.innerHTML = [1, 2, 3]
        .map((n) => `<span class="${n <= stars ? "star-on" : "star-off"}">★</span>`)
        .join("");
      resultScore.textContent = score.toLocaleString();
      resultBonus.textContent = `+${unusedBonus.toLocaleString()}`;
      resultTotal.textContent = finalScore.toLocaleString();
      resultBest.textContent = bestNow.toLocaleString();
      btnNext.classList.remove("hidden");
      btnNext.textContent =
        currentLevelIdx === window.GAME_LEVELS.length - 1 ? "Play Stage 1 →" : "Next Level →";
    } else {
      window.SoundFX.lose();
      resultTitle.textContent = level.isBoss ? `${level.bossConfig.name} Prevailed!` : "Pigs Survived!";
      resultStars.innerHTML = `<span class="star-off">★★★</span>`;
      resultScore.textContent = score.toLocaleString();
      resultBonus.textContent = "+0";
      resultTotal.textContent = score.toLocaleString();
      resultBest.textContent = prev.best.toLocaleString();
      btnNext.classList.add("hidden");
    }

    refreshTitleStats();
    modalResult.classList.remove("hidden");
  }

  // ==================== UI MODALS & MENUS ====================

  function createBirdInfoCard(birdType, options = {}) {
    const meta = window.BIRD_META[birdType];
    const unlocked = options.forceUnlocked || isBirdUnlocked(birdType);
    const card = document.createElement("div");
    card.className =
      "bird-info-card" +
      (options.recommended ? " recommended" : "") +
      (!unlocked ? " locked" : "");

    const portrait = window.createBirdPortraitCanvas(birdType, 48);
    portrait.className = "bird-portrait-lg";
    card.appendChild(portrait);

    const body = document.createElement("div");
    body.className = "bird-info-body";

    const top = document.createElement("div");
    top.className = "bird-info-top";
    const nameEl = document.createElement("span");
    nameEl.className = "bird-info-name";
    nameEl.textContent = `${meta.name} (${meta.title})`;
    top.appendChild(nameEl);

    if (options.count && options.count > 1) {
      const cnt = document.createElement("span");
      cnt.className = "bird-count-pill";
      cnt.textContent = `x${options.count}`;
      top.appendChild(cnt);
    }

    if (options.recommended) {
      const rec = document.createElement("span");
      rec.className = "rec-badge";
      rec.textContent = "★ RECOMMENDED";
      top.appendChild(rec);
    } else if (!unlocked) {
      const lockBadge = document.createElement("span");
      lockBadge.className = "bird-count-pill";
      lockBadge.textContent = `🔒 ${meta.unlockText}`;
      top.appendChild(lockBadge);
    }

    const pow = document.createElement("div");
    pow.className = "bird-power-name";
    pow.textContent = `Power: ${meta.powerName} • Best vs: ${meta.strongAgainst}`;

    const desc = document.createElement("div");
    desc.className = "bird-power-desc";
    desc.textContent = meta.description;

    body.appendChild(top);
    body.appendChild(pow);
    body.appendChild(desc);

    if (options.recommended && options.reason) {
      const reason = document.createElement("div");
      reason.className = "bird-rec-reason";
      reason.textContent = `Tip: ${options.reason}`;
      body.appendChild(reason);
    }

    card.appendChild(body);
    return card;
  }

  function openBriefingModal(level) {
    briefingStageTag.textContent = `STAGE ${level.stage} • ${level.stageName.toUpperCase()}`;
    briefingTitle.textContent = `Level ${level.stage}-${level.stageLevel}: ${level.name}`;
    briefingDesc.textContent = level.desc;
    briefingBossBadge.classList.toggle("hidden", !level.isBoss);

    if (level.envTip || level.isBoss) {
      briefingEnvTip.classList.remove("hidden");
      briefingEnvTip.textContent = level.isBoss
        ? `👑 Boss Ability (${level.bossConfig.name}): ${level.bossConfig.abilityName} — ${level.bossConfig.abilityDesc}`
        : `💡 ${level.envTip}`;
    } else {
      briefingEnvTip.classList.add("hidden");
    }

    // Group birds by type preserving order, recommended first
    const counts = {};
    const uniqueTypes = [];
    for (const b of level.birds) {
      counts[b] = (counts[b] || 0) + 1;
      if (!uniqueTypes.includes(b)) uniqueTypes.push(b);
    }
    uniqueTypes.sort((a, b) => (a === level.recommendedBird ? -1 : b === level.recommendedBird ? 1 : 0));

    briefingBirdsList.innerHTML = "";
    for (const type of uniqueTypes) {
      const isRec = type === level.recommendedBird;
      briefingBirdsList.appendChild(
        createBirdInfoCard(type, {
          count: counts[type],
          recommended: isRec,
          reason: isRec ? level.recommendedReason : "",
          forceUnlocked: true
        })
      );
    }

    modalBriefing.classList.remove("hidden");
  }

  function startBattleFromBriefing() {
    window.SoundFX.unlockAudio();
    window.SoundFX.uiClick();
    modalBriefing.classList.add("hidden");
    const level = window.GAME_LEVELS[currentLevelIdx];
    window.SoundFX.playMusic(level.isBoss ? "boss" : currentTheme.musicKey);
  }

  function openBirdsModal() {
    window.SoundFX.uiClick();
    const level = window.GAME_LEVELS[currentLevelIdx];
    if (screenTitle.classList.contains("hidden") && level) {
      birdsSquadSection.classList.remove("hidden");
      birdsModalSquad.innerHTML = "";
      const unique = [...new Set(level.birds)];
      for (const b of unique) {
        const isRec = b === level.recommendedBird;
        birdsModalSquad.appendChild(
          createBirdInfoCard(b, {
            recommended: isRec,
            reason: isRec ? level.recommendedReason : "",
            forceUnlocked: true
          })
        );
      }
    } else {
      birdsSquadSection.classList.add("hidden");
    }

    birdsModalAll.innerHTML = "";
    for (const b of window.BIRD_ORDER) {
      birdsModalAll.appendChild(createBirdInfoCard(b));
    }
    modalBirds.classList.remove("hidden");
  }

  function openLevelsModal() {
    window.SoundFX.uiClick();
    const st = loadState();
    btnUnlockAll.textContent = st.unlockAll ? "Free Play: ON" : "Unlock All";
    btnUnlockAll.classList.toggle("active", st.unlockAll);

    stagesStrip.innerHTML = "";
    for (const theme of window.STAGE_THEMES) {
      const stageLevels = window.GAME_LEVELS.filter((l) => l.stage === theme.id);
      const stageStars = stageLevels.reduce((s, l) => s + ((st.levels[l.id] && st.levels[l.id].stars) || 0), 0);
      const firstId = stageLevels[0].id;
      const unlocked = isLevelUnlocked(firstId);

      const tab = document.createElement("button");
      tab.type = "button";
      tab.className =
        "stage-tab" +
        (theme.id === selectedStageTab ? " active" : "") +
        (!unlocked ? " locked" : "");
      tab.innerHTML = `
        <div class="stage-tab-num">Stage ${theme.id}</div>
        <div class="stage-tab-name">${theme.name}</div>
        <div class="stage-tab-stars">${unlocked ? `${stageStars} / 18 ★` : "🔒 Locked"}</div>
      `;
      tab.addEventListener("click", () => {
        if (!unlocked) return;
        selectedStageTab = theme.id;
        openLevelsModal();
      });
      stagesStrip.appendChild(tab);
    }

    const activeTheme = window.STAGE_THEMES[selectedStageTab - 1];
    const activeLevels = window.GAME_LEVELS.filter((l) => l.stage === selectedStageTab);
    const activeStageStars = activeLevels.reduce((s, l) => s + ((st.levels[l.id] && st.levels[l.id].stars) || 0), 0);

    stageBannerTitle.textContent = `Stage ${activeTheme.id}: ${activeTheme.name}`;
    stageBannerSub.textContent = `${activeTheme.subtitle} • Boss: ${activeTheme.bossName}`;
    stageBannerStars.textContent = `${activeStageStars} / 18 ★`;

    levelsGrid.innerHTML = "";
    activeLevels.forEach((lvl) => {
      const idx = lvl.id - 1;
      const p = st.levels[lvl.id] || { best: 0, stars: 0 };
      const unlocked = isLevelUnlocked(lvl.id);
      const starsStr = "★".repeat(p.stars) + "☆".repeat(3 - p.stars);
      const recMeta = window.BIRD_META[lvl.recommendedBird];

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className =
        "level-tile" +
        (idx === currentLevelIdx ? " current" : "") +
        (lvl.isBoss ? " boss" : "") +
        (!unlocked ? " locked" : "");

      tile.innerHTML = `
        <div class="level-tile-top">
          <span class="level-tile-num">${lvl.isBoss ? "👑 BOSS LEVEL" : `Level ${lvl.stage}-${lvl.stageLevel}`}</span>
          <span style="font-size:0.72rem;color:#86efac;">★ ${recMeta.name}</span>
        </div>
        <div class="level-tile-name">${lvl.name}</div>
        <div class="level-tile-stars" style="color:#fbbf24">${unlocked ? starsStr : "🔒"}</div>
        <div class="level-tile-best"><span>Best: ${p.best.toLocaleString()}</span><span>${unlocked ? "Play →" : "Locked"}</span></div>
      `;

      tile.addEventListener("click", () => {
        if (!unlocked) return;
        screenTitle.classList.add("hidden");
        loadLevel(idx, true);
      });
      levelsGrid.appendChild(tile);
    });

    modalLevels.classList.remove("hidden");
  }

  function refreshTitleStats() {
    titleTotalStars.textContent = `${getTotalStars()} / ${window.GAME_LEVELS.length * 3}`;
    titleBirdsUnlocked.textContent = `${getUnlockedBirdCount()} / ${window.BIRD_ORDER.length}`;
    titleShowcase.innerHTML = "";
    for (const b of window.BIRD_ORDER) {
      const meta = window.BIRD_META[b];
      const unlocked = isBirdUnlocked(b);
      const chip = document.createElement("div");
      chip.className = "showcase-chip" + (!unlocked ? " locked" : "");
      chip.appendChild(window.createBirdPortraitCanvas(b, 26));
      const sp = document.createElement("span");
      sp.textContent = meta.name;
      chip.appendChild(sp);
      titleShowcase.appendChild(chip);
    }
  }

  // Button bindings
  btnTitlePlay.addEventListener("click", () => {
    window.SoundFX.unlockAudio();
    window.SoundFX.uiClick();
    screenTitle.classList.add("hidden");
    const st = loadState();
    const startIdx = Math.min(window.GAME_LEVELS.length - 1, Math.max(0, st.maxUnlockedLevel - 1));
    loadLevel(startIdx, true);
  });

  btnTitleStages.addEventListener("click", () => {
    window.SoundFX.unlockAudio();
    openLevelsModal();
  });

  btnTitleBirds.addEventListener("click", () => {
    window.SoundFX.unlockAudio();
    openBirdsModal();
  });

  btnHome.addEventListener("click", () => {
    window.SoundFX.uiClick();
    refreshTitleStats();
    screenTitle.classList.remove("hidden");
    window.SoundFX.playMusic("menu");
  });

  btnLevels.addEventListener("click", openLevelsModal);
  btnCloseLevels.addEventListener("click", () => modalLevels.classList.add("hidden"));
  btnBriefingStages.addEventListener("click", () => {
    modalBriefing.classList.add("hidden");
    openLevelsModal();
  });
  btnStartBattle.addEventListener("click", startBattleFromBriefing);

  btnBirdsInfo.addEventListener("click", openBirdsModal);
  btnCloseBirds.addEventListener("click", () => modalBirds.classList.add("hidden"));

  btnUnlockAll.addEventListener("click", () => {
    const st = loadState();
    st.unlockAll = !st.unlockAll;
    saveState(st);
    refreshTitleStats();
    openLevelsModal();
  });

  btnCamera.addEventListener("click", togglePeek);
  btnRestart.addEventListener("click", () => loadLevel(currentLevelIdx, false));
  btnMusic.addEventListener("click", () => {
    window.SoundFX.unlockAudio();
    const on = window.SoundFX.toggleMusic();
    btnMusic.style.opacity = on ? "1" : "0.45";
  });
  btnSound.addEventListener("click", () => {
    const muted = window.SoundFX.toggleMute();
    btnSound.innerHTML = muted ? "&#x1f507;" : "&#x1f50a;";
  });
  btnResultLevels.addEventListener("click", () => {
    modalResult.classList.add("hidden");
    openLevelsModal();
  });
  btnRetry.addEventListener("click", () => loadLevel(currentLevelIdx, false));
  btnNext.addEventListener("click", () => {
    const nextIdx = (currentLevelIdx + 1) % window.GAME_LEVELS.length;
    loadLevel(nextIdx, true);
  });

  // ==================== RENDERING HELPERS ====================

  function drawWaitingQueueOnGround(now) {
    waitingBirdHitboxes = [];
    for (let i = 1; i < birdQueue.length; i++) {
      const type = birdQueue[i];
      const meta = window.BIRD_META[type];
      const bx = SLING_X - 48 - i * 44;
      const bounce = Math.abs(Math.sin(now * 0.004 + i * 1.4)) * 4;
      const by = GROUND_Y - meta.radius - bounce;
      window.drawBirdSprite(ctx, bx, by, 0, type, meta.radius, { time: now });
      waitingBirdHitboxes.push({ index: i, x: bx, y: by, r: meta.radius });
    }
  }

  function drawSlingshotBack() {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#5c3317";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(SLING_X, GROUND_Y);
    ctx.lineTo(SLING_X, SLING_Y + 42);
    ctx.stroke();

    ctx.strokeStyle = "#6b3e1e";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(SLING_X, SLING_Y + 42);
    ctx.lineTo(SLING_X + 18, SLING_Y - 6);
    ctx.stroke();

    const bandTarget = getBandAnchor();
    if (bandTarget) {
      const tension = Math.min(1, Math.hypot(SLING_X - bandTarget.x, SLING_Y - bandTarget.y) / MAX_PULL);
      ctx.strokeStyle = tension > 0.78 ? "#7f1d1d" : "#3f1d0b";
      ctx.lineWidth = 6.5 - tension * 1.6;
      ctx.beginPath();
      ctx.moveTo(SLING_X + 17, SLING_Y - 2);
      ctx.lineTo(bandTarget.x, bandTarget.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function getBandAnchor() {
    if (activeBird && (phase === "aiming" || phase === "dragging")) {
      return pullPos;
    }
    if (slingSnapAnim > 0.02) {
      const wobble = Math.sin(slingSnapAnim * Math.PI * 5) * slingSnapAnim * 24;
      return { x: SLING_X + wobble, y: SLING_Y + wobble * 0.35 };
    }
    return null;
  }

  function drawSlingshotFront() {
    ctx.save();
    ctx.lineCap = "round";
    const bandTarget = getBandAnchor();
    if (bandTarget) {
      const tension = Math.min(1, Math.hypot(SLING_X - bandTarget.x, SLING_Y - bandTarget.y) / MAX_PULL);
      ctx.strokeStyle = tension > 0.78 ? "#991b1b" : "#5a2a10";
      ctx.lineWidth = 6.5 - tension * 1.5;
      ctx.beginPath();
      ctx.moveTo(SLING_X - 16, SLING_Y);
      ctx.lineTo(bandTarget.x, bandTarget.y);
      ctx.stroke();

      if (activeBird && (phase === "aiming" || phase === "dragging")) {
        ctx.fillStyle = "#271409";
        ctx.beginPath();
        ctx.arc(bandTarget.x - 4, bandTarget.y + 2, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = "#854d27";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(SLING_X, SLING_Y + 42);
    ctx.lineTo(SLING_X - 16, SLING_Y);
    ctx.stroke();
    ctx.restore();
  }

  function drawTrajectoryPreview() {
    if (phase !== "dragging" || !activeBird) return;
    const dx = SLING_X - pullPos.x;
    const dy = SLING_Y - pullPos.y;
    const pullDist = Math.hypot(dx, dy);
    if (pullDist < 16) return;

    let x = pullPos.x;
    let y = pullPos.y;
    let vx = dx * LAUNCH_SPEED_SCALE;
    let vy = dy * LAUNCH_SPEED_SCALE;
    const gravStep = currentTheme.gravityY * 0.001 * (1000 / 60) * (1000 / 60);

    ctx.save();
    // Power ring around slingshot
    const powerPct = Math.round((pullDist / MAX_PULL) * 100);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(SLING_X, SLING_Y, pullDist, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#fde047";
    ctx.font = "800 13px sans-serif";
    ctx.fillText(`${powerPct}%`, SLING_X - 14, SLING_Y - 56);

    for (let step = 1; step <= 54; step++) {
      vx *= 1 - BIRD_FRICTION_AIR;
      vy = vy * (1 - BIRD_FRICTION_AIR) + gravStep;
      x += vx;
      y += vy;
      if (y > GROUND_Y) break;
      if (step % 3 === 0) {
        const alpha = Math.max(0.14, 1 - step / 58);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2.2, 5.2 - step * 0.06), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawInteractiveElements(now) {
    for (const elem of interactiveElems) {
      if (elem.kind === "bounce") {
        const y = GROUND_Y - elem.bottom;
        const squish = elem.anim * 8;
        ctx.save();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(elem.x - 18, y);
        ctx.lineTo(elem.x + 18, y - 8 + squish * 0.3);
        ctx.lineTo(elem.x - 18, y - 16 + squish);
        ctx.stroke();

        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        ctx.fillRect(elem.x - elem.w * 0.5, y - 22 + squish, elem.w, 12);
        ctx.strokeRect(elem.x - elem.w * 0.5, y - 22 + squish, elem.w, 12);
        ctx.restore();
      } else if (elem.kind === "wind") {
        ctx.save();
        const grad = ctx.createLinearGradient(elem.x, elem.y + elem.h * 0.5, elem.x, elem.y - elem.h * 0.5);
        grad.addColorStop(0, "rgba(56, 189, 248, 0.25)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0.02)");
        ctx.fillStyle = grad;
        ctx.fillRect(elem.x - elem.w * 0.5, elem.y - elem.h * 0.5, elem.w, elem.h);

        ctx.strokeStyle = "rgba(186, 230, 253, 0.7)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const sx = elem.x - elem.w * 0.38 + i * (elem.w * 0.15);
          const off = ((now * 0.18 + i * 55) % elem.h);
          const sy = elem.y + elem.h * 0.5 - off;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.sin(now * 0.01 + i) * 5, sy - 32);
          ctx.stroke();
        }
        ctx.restore();
      } else if (elem.kind === "portal") {
        drawPortal(elem.ax, elem.ay, elem.r, "#22d3ee", now);
        drawPortal(elem.bx, elem.by, elem.r, "#f59e0b", now);
      } else if (elem.kind === "golden_egg" && !elem.collected) {
        const ey = GROUND_Y - elem.bottom - 18 + Math.sin(now * 0.005) * 4;
        ctx.save();
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 16;
        const eg = ctx.createRadialGradient(elem.x - 4, ey - 6, 3, elem.x, ey, 18);
        eg.addColorStop(0, "#fef9c3");
        eg.addColorStop(0.5, "#fbbf24");
        eg.addColorStop(1, "#b45309");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(elem.x, ey, 13, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Moving platforms
    for (const mp of movingPlatforms) {
      const { x, y } = mp.body.position;
      ctx.save();
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.fillRect(x - mp.w * 0.5, y - mp.h * 0.5, mp.w, mp.h);
      ctx.strokeRect(x - mp.w * 0.5, y - mp.h * 0.5, mp.w, mp.h);
      ctx.restore();
    }
  }

  function drawPortal(x, y, r, color, now) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(now * 0.004);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color + "44";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPigGraphic(body, now) {
    const { x, y } = body.position;
    const { radius: r, variant, hp, maxHp, shieldUntil } = body.gameData;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(body.angle);

    // Boss shield aura
    if (variant === "boss" && now < shieldUntil) {
      ctx.strokeStyle = "#38bdf8";
      ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Ears
    ctx.fillStyle = variant === "boss" ? "#4d7c0f" : "#65a30d";
    ctx.beginPath();
    ctx.arc(-r * 0.65, -r * 0.72, r * 0.24, 0, Math.PI * 2);
    ctx.arc(r * 0.65, -r * 0.72, r * 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Main body
    ctx.fillStyle = variant === "boss" ? "#65a30d" : "#84cc16";
    ctx.strokeStyle = "#3f6212";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout
    ctx.fillStyle = "#bef264";
    ctx.strokeStyle = "#4d7c0f";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 3, r * 0.44, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#365314";
    ctx.beginPath();
    ctx.arc(-r * 0.16, 3, r * 0.1, 0, Math.PI * 2);
    ctx.arc(r * 0.16, 3, r * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-r * 0.36, -r * 0.22, r * 0.2, 0, Math.PI * 2);
    ctx.arc(r * 0.36, -r * 0.22, r * 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = variant === "boss" ? "#dc2626" : "#111827";
    ctx.beginPath();
    ctx.arc(-r * 0.34, -r * 0.22, r * 0.09, 0, Math.PI * 2);
    ctx.arc(r * 0.34, -r * 0.22, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    if (hp < maxHp * 0.65) {
      ctx.strokeStyle = "#365314";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-r * 0.45, r * 0.3, r * 0.15, 0, Math.PI);
      ctx.stroke();
    }

    if (variant === "helmet") {
      ctx.fillStyle = "#64748b";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, r * 1.04, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (variant === "king" || variant === "boss") {
      ctx.fillStyle = variant === "boss" ? "#f59e0b" : "#fbbf24";
      ctx.strokeStyle = variant === "boss" ? "#7c2d12" : "#b45309";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, -r * 0.78);
      ctx.lineTo(-r * 0.66, -r * 1.38);
      ctx.lineTo(-r * 0.22, -r * 1.05);
      ctx.lineTo(0, -r * 1.48);
      ctx.lineTo(r * 0.22, -r * 1.05);
      ctx.lineTo(r * 0.66, -r * 1.38);
      ctx.lineTo(r * 0.58, -r * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBlockGraphic(body) {
    const { w, h, material, hp, maxHp, frozen } = body.gameData;
    ctx.save();
    ctx.translate(body.position.x, body.position.y);
    ctx.rotate(body.angle);

    if (material === "wood") {
      ctx.fillStyle = "#b45309";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
      ctx.fillStyle = "rgba(254, 215, 170, 0.2)";
      ctx.fillRect(-w * 0.5 + 3, -h * 0.5 + 3, w - 6, Math.min(6, h * 0.25));
    } else if (material === "ice") {
      ctx.fillStyle = "rgba(125, 211, 252, 0.75)";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
    } else if (material === "stone") {
      ctx.fillStyle = "#64748b";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
    } else if (material === "steel") {
      ctx.fillStyle = "#94a3b8";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.5;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(-w * 0.5 + 4, -h * 0.5 + 4, w - 8, 4);
    } else if (material === "crystal") {
      ctx.fillStyle = "rgba(217, 70, 239, 0.68)";
      ctx.strokeStyle = "#f5d0fe";
      ctx.lineWidth = 2.2;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
    } else if (material === "obsidian") {
      ctx.fillStyle = "#312e81";
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2.2;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
    } else if (material === "tnt" || material === "cryo_bomb" || material === "plasma_core") {
      const bg = material === "tnt" ? "#dc2626" : material === "cryo_bomb" ? "#0284c7" : "#7c3aed";
      const lbl = material === "tnt" ? "TNT" : material === "cryo_bomb" ? "CRYO" : "CORE";
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
      ctx.fillStyle = "#fef2f2";
      ctx.fillRect(-w * 0.42, -8, w * 0.84, 16);
      ctx.fillStyle = bg;
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 0, 1);
    }

    if (frozen) {
      ctx.fillStyle = "rgba(186, 230, 253, 0.35)";
      ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
    }

    if (hp < maxHp * 0.68) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.68)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-w * 0.25, -h * 0.25);
      ctx.lineTo(0, 0);
      ctx.lineTo(w * 0.22, h * 0.25);
      if (hp < maxHp * 0.36) {
        ctx.moveTo(w * 0.22, -h * 0.2);
        ctx.lineTo(-w * 0.15, h * 0.22);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEffects(now) {
    // Flight trail
    for (const pt of flightTrail) {
      ctx.fillStyle = pt.color || `rgba(255, 255, 255, ${pt.alpha})`;
      ctx.globalAlpha = pt.alpha;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Stella floating bubbles
    for (const fb of floatingBubbles) {
      ctx.save();
      ctx.strokeStyle = "#f472b6";
      ctx.fillStyle = "rgba(244, 114, 182, 0.25)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(fb.body.position.x, fb.body.position.y, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Nova Black Hole Singularities
    for (const sg of singularities) {
      ctx.save();
      ctx.translate(sg.x, sg.y);
      ctx.rotate(now * 0.012);
      const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 95);
      grad.addColorStop(0, "#020617");
      grad.addColorStop(0.35, "#7c3aed");
      grad.addColorStop(0.7, "rgba(34, 211, 238, 0.45)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Lightning Arcs
    for (let i = lightningArcs.length - 1; i >= 0; i--) {
      const arc = lightningArcs[i];
      arc.life -= 0.06;
      if (arc.life <= 0) {
        lightningArcs.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = arc.color;
      ctx.globalAlpha = arc.life;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const mx = (arc.x1 + arc.x2) * 0.5 + (Math.random() - 0.5) * 32;
      const my = (arc.y1 + arc.y2) * 0.5 + (Math.random() - 0.5) * 32;
      ctx.lineTo(mx, my);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Rotating debris shards
    for (let i = debrisShards.length - 1; i >= 0; i--) {
      const s = debrisShards[i];
      s.life -= s.decay;
      if (s.life <= 0) {
        debrisShards.splice(i, 1);
        continue;
      }
      s.vy += 0.24;
      s.x += s.vx;
      s.y += s.vy;
      s.angle += s.spin;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
      ctx.restore();
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.ring) {
        p.r += (p.maxR - p.r) * 0.22;
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else {
        p.vy += 0.21;
        p.x += p.vx;
        p.y += p.vy;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Special projectiles (Matilda's Plasma Egg)
    for (const sp of specialProjectiles) {
      ctx.save();
      ctx.translate(sp.position.x, sp.position.y);
      ctx.fillStyle = "#fff1f2";
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Score popups
    ctx.save();
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y += pop.vy;
      pop.life -= 0.017;
      if (pop.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, pop.life * 1.4);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  // ==================== MAIN GAME LOOP ====================

  let lastFrameTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(32, now - lastFrameTime);
    lastFrameTime = now;

    for (const c of clouds) {
      c.x += (c.speed * dt) / 1000;
      if (c.x > WORLD_W + 220) c.x = -190;
    }

    // Smooth slow-mo recovery
    if (now > slowMoUntil && timeScale < 1.0) {
      timeScale = Math.min(1.0, timeScale + 0.045);
    }
    if (slingSnapAnim > 0) {
      slingSnapAnim = Math.max(0, slingSnapAnim - 0.045);
    }

    if (engine) {
      Engine.update(engine, (1000 / 60) * timeScale);
      updateInteractiveWorld(now, dt);
      updateBossBehavior(now);
    }

    if (phase === "flying" && activeBirdBodies.length > 0 && now - lastTrailTime > 52) {
      lastTrailTime = now;
      for (const b of activeBirdBodies) {
        if (Math.hypot(b.velocity.x, b.velocity.y) > 2.2) {
          const bMeta = window.BIRD_META[b.gameData.birdType];
          flightTrail.push({
            x: b.position.x,
            y: b.position.y,
            r: b.gameData.powerActivated ? 5 : 3.5,
            alpha: 0.72,
            color: b.gameData.powerActivated ? bMeta.accent : null
          });
          if (flightTrail.length > 65) flightTrail.shift();
        }
      }
    }

    checkWorldState(now);
    updateCameraTransform(dt);

    // Render
    ctx.save();
    ctx.scale(view.dpr, view.dpr);
    window.ThemeRenderer.drawSky(ctx, currentTheme, view, cam.x, now);

    let sx = 0;
    let sy = 0;
    if (shakeTime > 0) {
      shakeTime--;
      sx = (Math.random() - 0.5) * shakePower;
      sy = (Math.random() - 0.5) * shakePower;
    }

    ctx.translate(view.offsetX + sx, view.offsetY + sy);
    ctx.scale(view.scale, view.scale);

    window.ThemeRenderer.drawWorldBackdrop(ctx, currentTheme, WORLD_W, GROUND_Y, clouds, now, dt);
    drawInteractiveElements(now);
    drawWaitingQueueOnGround(now);
    drawSlingshotBack();
    drawTrajectoryPreview();

    for (const b of blocks) drawBlockGraphic(b);
    for (const p of pigs) drawPigGraphic(p, now);

    if (activeBird && (phase === "aiming" || phase === "dragging")) {
      const ang = phase === "dragging" ? Math.atan2(SLING_Y - pullPos.y, SLING_X - pullPos.x) : 0;
      window.drawBirdSprite(ctx, pullPos.x, pullPos.y, ang, activeBird.type, activeBird.meta.radius, {
        time: now
      });
    }
    for (const b of activeBirdBodies) {
      window.drawBirdSprite(ctx, b.position.x, b.position.y, b.angle, b.gameData.birdType, b.gameData.radius, {
        powered: b.gameData.powerActivated,
        time: now
      });
    }

    drawSlingshotFront();
    drawEffects(now);
    ctx.restore();

    // Screen-space impact flash
    if (flashAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = flashColor;
      ctx.globalAlpha = flashAlpha;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
      flashAlpha *= 0.86;
    }

    requestAnimationFrame(gameLoop);
  }

  // Bootstrap
  initClouds();
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  refreshTitleStats();
  loadLevel(0, false);
  requestAnimationFrame(gameLoop);
})();
