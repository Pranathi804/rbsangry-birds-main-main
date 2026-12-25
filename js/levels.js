// 10 Stages x 6 Levels = 60 Levels (50 normal + 10 unique Boss Battles)
(() => {
  // Architectural helper builders (bottom-up relative to GROUND_Y)
  function addBay(blocks, cx, baseBottom, span, ph, matPillar, matRoof = matPillar, pw = 22, rh = 20) {
    blocks.push({ x: cx - span * 0.5 + pw * 0.5, bottom: baseBottom, w: pw, h: ph, material: matPillar });
    blocks.push({ x: cx + span * 0.5 - pw * 0.5, bottom: baseBottom, w: pw, h: ph, material: matPillar });
    if (matRoof) {
      blocks.push({ x: cx, bottom: baseBottom + ph, w: span + 18, h: rh, material: matRoof });
    }
    return baseBottom + ph + (matRoof ? rh : 0);
  }

  function addTower(blocks, pigs, cx, floors, matList, pigVariants, span = 126, ph = 102) {
    let curY = 0;
    for (let f = 0; f < floors; f++) {
      const m = matList[f % matList.length];
      const roofM = matList[(f + 1) % matList.length] || m;
      const pv = pigVariants[f];
      if (pv) {
        pigs.push({ x: cx, bottom: curY, variant: pv });
      }
      curY = addBay(blocks, cx, curY, span - f * 12, ph - f * 8, m, roofM);
    }
    return curY;
  }

  function addBridgeFort(blocks, pigs, cx, matLeft, matRight, matDeck, pigList) {
    const yL = addBay(blocks, cx - 125, 0, 118, 110, matLeft, matLeft);
    const yR = addBay(blocks, cx + 125, 0, 118, 110, matRight, matRight);
    const deckY = Math.max(yL, yR);
    blocks.push({ x: cx, bottom: deckY, w: 290, h: 20, material: matDeck });
    if (pigList[0]) pigs.push({ x: cx - 125, bottom: 0, variant: pigList[0] });
    if (pigList[1]) pigs.push({ x: cx + 125, bottom: 0, variant: pigList[1] });
    if (pigList[2]) {
      pigs.push({ x: cx, bottom: deckY + 20, variant: pigList[2] });
      addBay(blocks, cx, deckY + 20, 126, 86, matDeck, matLeft);
    }
  }

  function addPyramid(blocks, pigs, cx, matOuter, matInner, tntInCore = true) {
    addBay(blocks, cx - 128, 0, 120, 96, matOuter, matOuter);
    addBay(blocks, cx, 0, 120, 96, matInner, matOuter);
    addBay(blocks, cx + 128, 0, 120, 96, matOuter, matOuter);
    if (tntInCore) {
      blocks.push({ x: cx, bottom: 0, w: 44, h: 44, material: "tnt" });
    }
    pigs.push({ x: cx - 128, bottom: 0, variant: "normal" });
    pigs.push({ x: cx + 128, bottom: 0, variant: "normal" });

    addBay(blocks, cx - 64, 116, 118, 88, matInner, matOuter);
    addBay(blocks, cx + 64, 116, 118, 88, matInner, matOuter);
    pigs.push({ x: cx - 64, bottom: 116, variant: "normal" });
    pigs.push({ x: cx + 64, bottom: 116, variant: "helmet" });

    addBay(blocks, cx, 224, 112, 78, matOuter, matInner);
    pigs.push({ x: cx, bottom: 224, variant: "helmet" });
  }

  function addShieldWall(blocks, x, height, mat) {
    blocks.push({ x, bottom: 0, w: 26, h: height, material: mat });
    blocks.push({ x, bottom: height, w: 48, h: 18, material: mat });
  }

  const STAGE_CONFIGS = [
    {
      stage: 1,
      stageName: "Emerald Meadow",
      mats: ["wood", "ice", "wood"],
      boss: {
        name: "Sir Oinkalot",
        title: "Armored Knight Pig",
        hp: 190,
        radius: 36,
        abilityName: "Iron Shield Slam",
        abilityDesc: "Raises temporary armor & drops wooden barricades",
        attackType: "shield_barricade",
        cooldown: 6500
      },
      levels: [
        {
          name: "Timber Outpost",
          desc: "Topple the twin-story wooden lookout protecting the meadow pigs.",
          rec: "red",
          reason: "Red's Sonic Shockwave easily shakes the whole wooden frame.",
          birds: ["red", "red", "yellow", "red"],
          layout: "tower2_front_ice",
          envTip: "Aim near the lower wooden pillar to bring the entire roof crashing down!"
        },
        {
          name: "Glass Pavilion",
          desc: "Sparkling ice towers guard the sunlit valley.",
          rec: "blue",
          reason: "The Blues split into 3 and deal 2.8x shatter damage to ice!",
          birds: ["blue", "yellow", "red", "blue"],
          layout: "bridge_ice",
          envTip: "Tap mid-air with The Blues just before hitting the ice roof!"
        },
        {
          name: "Powder Keg Bridge",
          desc: "A volatile TNT crate rests right beneath the central bridge.",
          rec: "yellow",
          reason: "Chuck's Hyper Lightning Dash pierces wood to detonate the center TNT!",
          birds: ["yellow", "red", "blue", "yellow"],
          layout: "bridge_tnt",
          envTip: "Golden Egg hidden behind the rear pillar for +5,000 bonus!"
        },
        {
          name: "Bomb's Bastion",
          desc: "Heavy stone walls block the way — time to unleash Bomb!",
          rec: "black",
          reason: "Bomb's Mega Detonation crushes heavy stone walls with massive force.",
          birds: ["black", "yellow", "red", "black"],
          layout: "stone_keep",
          envTip: "NEW BIRD UNLOCKED: Bomb! Tap mid-air or wait after impact to explode!"
        },
        {
          name: "Meadow Pyramid",
          desc: "A 3-tier fortress with a bouncy spring pad out front!",
          rec: "black",
          reason: "Bounce Bomb or Chuck off the spring pad for a devastating upper strike!",
          birds: ["yellow", "black", "blue", "red"],
          layout: "pyramid_bounce",
          envTip: "Spring Pads launch birds and debris high into the air!"
        },
        {
          name: "Citadel of Sir Oinkalot",
          desc: "Boss Battle! Defeat Sir Oinkalot inside his reinforced meadow keep.",
          rec: "black",
          reason: "Bomb blasts straight through Sir Oinkalot's stone bastion and armor!",
          birds: ["black", "yellow", "blue", "black", "red"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 2,
      stageName: "Frostbite Peaks",
      mats: ["ice", "wood", "stone"],
      boss: {
        name: "Frost King Yeti",
        title: "Glacial Monarch",
        hp: 240,
        radius: 38,
        abilityName: "Blizzard & Ice Wall",
        abilityDesc: "Summons protective ice pillars & freezes wind gusts",
        attackType: "ice_wall",
        cooldown: 6200
      },
      levels: [
        {
          name: "Glacier Gate",
          desc: "Matilda joins the flock! Bomb frozen roofs from high above.",
          rec: "matilda",
          reason: "Matilda drops explosive Plasma Eggs straight through sturdy roofs!",
          birds: ["matilda", "blue", "yellow", "red"],
          layout: "double_bunker",
          envTip: "NEW BIRD UNLOCKED: Matilda! Fly over roofs and tap to drop a Plasma Egg!"
        },
        {
          name: "Icicle Spire",
          desc: "Tall crystalline ice towers rise along the mountain ridge.",
          rec: "blue",
          reason: "The Blues' Cryo Tri-Split shatters multiple ice towers in one shot.",
          birds: ["blue", "matilda", "blue", "yellow"],
          layout: "triple_towers",
          envTip: "Cryo Bombs freeze nearby blocks brittle before exploding!"
        },
        {
          name: "Avalanche Pass",
          desc: "Updraft winds lift birds high above a fortified valley.",
          rec: "matilda",
          reason: "Ride the icy wind updraft, then carpet-bomb with Matilda!",
          birds: ["matilda", "black", "blue", "yellow"],
          layout: "wind_valley",
          envTip: "Blue Wind Updrafts lift birds skyward for high-angle dives!"
        },
        {
          name: "Frozen Vault",
          desc: "Stone arches armored with ice shields guard a Golden Egg.",
          rec: "black",
          reason: "Blast open the outer stone shell with Bomb, then clean up with Blues!",
          birds: ["black", "blue", "matilda", "yellow"],
          layout: "armored_vault"
        },
        {
          name: "Yeti's Watchtower",
          desc: "A towering frost pyramid packed with cryo cores.",
          rec: "blue",
          reason: "Trigger the cryo-core chain reaction with The Blues' triple spread!",
          birds: ["blue", "matilda", "black", "yellow"],
          layout: "pyramid_cryo"
        },
        {
          name: "Frost King's Throne",
          desc: "Boss Battle! Shatter the Frost King's glacial fortress!",
          rec: "matilda",
          reason: "Matilda bypasses his summoned ice shields from directly overhead!",
          birds: ["matilda", "black", "blue", "black", "yellow"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 3,
      stageName: "Scorching Dunes",
      mats: ["wood", "stone", "wood"],
      boss: {
        name: "Pharaoh Pork",
        title: "Sun-Pyramid Tyrant",
        hp: 285,
        radius: 39,
        abilityName: "Sandstorm Quake",
        abilityDesc: "Shakes the sands & drops sandstone barricades",
        attackType: "quake_push",
        cooldown: 6000
      },
      levels: [
        {
          name: "Sandstone Pillars",
          desc: "Terence stomps onto the scene! Crush heavy desert stone.",
          rec: "terence",
          reason: "Terence's Meteor Ground Slam pulverizes heavy stone foundations!",
          birds: ["terence", "yellow", "black", "red"],
          layout: "stone_keep",
          envTip: "NEW BIRD UNLOCKED: Terence! Tap mid-air for a devastating Meteor Slam!"
        },
        {
          name: "Oasis Mirage",
          desc: "Linked desert portals warp your birds right into the back tower!",
          rec: "yellow",
          reason: "Dash Chuck through the desert portal for a hyper-speed rear ambush!",
          birds: ["yellow", "terence", "blue", "matilda"],
          layout: "portal_ambush",
          envTip: "Enter the glowing Cyan Portal to teleport straight out of the Amber Portal!"
        },
        {
          name: "Sun Pyramid",
          desc: "A massive sandstone pyramid hiding volatile TNT chambers.",
          rec: "terence",
          reason: "Dive-slam the pyramid apex with Terence to trigger internal TNT!",
          birds: ["terence", "black", "matilda", "yellow"],
          layout: "pyramid_bounce"
        },
        {
          name: "Dune Convoy",
          desc: "Three fortified desert outposts spread across rolling dunes.",
          rec: "matilda",
          reason: "Matilda's egg bomb + upward boost hits two outposts in one flight!",
          birds: ["matilda", "yellow", "terence", "black"],
          layout: "triple_towers"
        },
        {
          name: "Sphinx Vault",
          desc: "Steel-reinforced sandstone gates guard the royal treasury.",
          rec: "black",
          reason: "Bomb cracks the steel-braced gate so Terence can smash inside!",
          birds: ["black", "terence", "matilda", "yellow"],
          layout: "steel_bunker"
        },
        {
          name: "Tomb of Pharaoh Pork",
          desc: "Boss Battle! Topple Pharaoh Pork before his sandstorms bury your shot!",
          rec: "terence",
          reason: "Terence ignores Pharaoh Pork's light gusts and slams straight through!",
          birds: ["terence", "black", "matilda", "black", "yellow"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 4,
      stageName: "Haunted Hollow",
      mats: ["wood", "stone", "ice"],
      boss: {
        name: "Count Baconula",
        title: "Vampire Swine Lord",
        hp: 320,
        radius: 38,
        abilityName: "Bat Swarm & Repel",
        abilityDesc: "Summons minion bats & unleashes telekinetic shockwaves",
        attackType: "summon_minions",
        cooldown: 6200
      },
      levels: [
        {
          name: "Whispering Crypt",
          desc: "Hal arrives! Curve around front shields to strike from behind.",
          rec: "hal",
          reason: "Hal's Vortex Boomerang loops behind front stone walls to hit soft wood!",
          birds: ["hal", "black", "yellow", "terence"],
          layout: "rear_shield_fort",
          envTip: "NEW BIRD UNLOCKED: Hal! Fly past the tower, then tap to boomerang backward!"
        },
        {
          name: "Phantom Bridge",
          desc: "A haunted suspension bridge over a cursed wind chasm.",
          rec: "hal",
          reason: "Boomerang under the bridge pillars or hit the center TNT!",
          birds: ["hal", "matilda", "blue", "black"],
          layout: "bridge_tnt"
        },
        {
          name: "Graveyard Belfry",
          desc: "Tall haunted bell towers stacked with armored helmet pigs.",
          rec: "terence",
          reason: "Smash the belfry base with Terence's meteor dive!",
          birds: ["terence", "hal", "matilda", "black"],
          layout: "double_bunker"
        },
        {
          name: "Cursed Portal Keep",
          desc: "Spectral portals link the outer wall to the inner crypt.",
          rec: "black",
          reason: "Send Bomb through the portal to detonate inside the sealed crypt!",
          birds: ["black", "hal", "yellow", "terence"],
          layout: "portal_ambush"
        },
        {
          name: "Witching Spire",
          desc: "Moving platforms shield the upper coven.",
          rec: "matilda",
          reason: "Time Matilda's Plasma Egg drop right as the moving platform passes!",
          birds: ["matilda", "hal", "black", "blue"],
          layout: "moving_platform_keep"
        },
        {
          name: "Castle Baconula",
          desc: "Boss Battle! Vanquish Count Baconula and his summoned bat-pigs!",
          rec: "hal",
          reason: "Hal curves behind Baconula's front guard to hit his throne directly!",
          birds: ["hal", "terence", "black", "matilda", "yellow"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 5,
      stageName: "Coral Abyss",
      mats: ["ice", "wood", "stone"],
      boss: {
        name: "Captain Kraken-Pig",
        title: "Deep Sea Corsair",
        hp: 360,
        radius: 40,
        abilityName: "Tidal Bubble Shield",
        abilityDesc: "Generates buoyant water surges & temporary armor",
        attackType: "shield_barricade",
        cooldown: 5800
      },
      levels: [
        {
          name: "Sunken Galleon",
          desc: "Bubbles enters the fray! Inflate inside tight coral hulls!",
          rec: "bubbles",
          reason: "Bubbles swells 4x in size, bursting enclosed ship cabins from within!",
          birds: ["bubbles", "blue", "yellow", "black"],
          layout: "armored_vault",
          envTip: "NEW BIRD UNLOCKED: Bubbles! Wedge into gaps and tap to Supernova Inflate! (Buoyant low gravity underwater!)"
        },
        {
          name: "Pearl Archway",
          desc: "Buoyant currents carry birds farther across the reef.",
          rec: "bubbles",
          reason: "Slip through the coral arch and inflate inside the central bay!",
          birds: ["bubbles", "matilda", "hal", "blue"],
          layout: "bridge_ice"
        },
        {
          name: "Trench Fortress",
          desc: "Deep sea stone bunkers reinforced with crystal coral.",
          rec: "black",
          reason: "Bomb + Bubbles clear both outer stone and packed inner rooms!",
          birds: ["black", "bubbles", "terence", "blue"],
          layout: "steel_bunker"
        },
        {
          name: "Geyser Reef",
          desc: "Thermal vents blast birds skyward over front barriers.",
          rec: "matilda",
          reason: "Ride the thermal bubble vent and rain eggs onto the sunken reef!",
          birds: ["matilda", "bubbles", "hal", "black"],
          layout: "wind_valley"
        },
        {
          name: "Atlantis Spire",
          desc: "A multi-tiered sunken temple packed with treasures.",
          rec: "bubbles",
          reason: "Inflate inside the temple atrium for a chain-reaction collapse!",
          birds: ["bubbles", "terence", "blue", "matilda"],
          layout: "pyramid_cryo"
        },
        {
          name: "Kraken's Dreadnought",
          desc: "Boss Battle! Sink Captain Kraken-Pig's armored reef flagship!",
          rec: "bubbles",
          reason: "Use Bubbles to shatter the hull around Kraken-Pig, then finish with Bomb!",
          birds: ["bubbles", "black", "terence", "matilda", "hal"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 6,
      stageName: "Magma Caldera",
      mats: ["stone", "obsidian", "steel"],
      boss: {
        name: "Magma Overlord",
        title: "Volcanic Titan",
        hp: 410,
        radius: 42,
        abilityName: "Volcanic Eruption",
        abilityDesc: "Triggers explosive magma shocks & drops obsidian blocks",
        attackType: "quake_push",
        cooldown: 5600
      },
      levels: [
        {
          name: "Obsidian Gate",
          desc: "Stella joins! Lift heavy volcanic bunkers into the sky!",
          rec: "stella",
          reason: "Stella's Anti-Gravity Bubbles lift heavy obsidian blocks and slam them down!",
          birds: ["stella", "black", "terence", "bubbles"],
          layout: "stone_keep",
          envTip: "NEW BIRD UNLOCKED: Stella! Tap near dense towers to float them skyward!"
        },
        {
          name: "Sulfur Vents",
          desc: "Superheated updrafts + explosive TNT barrels line the caldera.",
          rec: "stella",
          reason: "Float the top armor off with Stella to expose the TNT core!",
          birds: ["stella", "yellow", "black", "matilda"],
          layout: "wind_valley"
        },
        {
          name: "Forge of Steel",
          desc: "Tough steel girders guard the volcanic foundry.",
          rec: "black",
          reason: "Explosives and Terence's Meteor Slam deal heavy damage to steel!",
          birds: ["black", "terence", "stella", "bubbles"],
          layout: "steel_bunker"
        },
        {
          name: "Lava Bridge",
          desc: "Moving basalt platforms shield a two-tower caldera fort.",
          rec: "hal",
          reason: "Loop Hal around the moving steel shield to hit the rear TNT!",
          birds: ["hal", "stella", "black", "terence"],
          layout: "moving_platform_keep"
        },
        {
          name: "Inferno Pyramid",
          desc: "An obsidian pyramid rigged with plasma cores.",
          rec: "terence",
          reason: "Terence's Meteor Slam ignites the caldera pyramid from the peak!",
          birds: ["terence", "stella", "black", "bubbles"],
          layout: "pyramid_bounce"
        },
        {
          name: "Throne of Magma",
          desc: "Boss Battle! Cool down the Magma Overlord inside Mount Boom!",
          rec: "stella",
          reason: "Stella lifts the Overlord's obsidian guard right off his throne!",
          birds: ["stella", "terence", "black", "bubbles", "matilda"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 7,
      stageName: "Skyward Citadel",
      mats: ["wood", "crystal", "steel"],
      boss: {
        name: "Zephyr Baron",
        title: "Sky Fleet Admiral",
        hp: 450,
        radius: 40,
        abilityName: "Gale Whirlwind",
        abilityDesc: "Summons strong wind gusts & airborne guard minions",
        attackType: "summon_minions",
        cooldown: 5500
      },
      levels: [
        {
          name: "Cloud Dock",
          desc: "Nova awakens! Summon a Black Hole Singularity & Chain Lightning!",
          rec: "nova",
          reason: "Nova pulls entire sky-towers together, zaps them, and detonates!",
          birds: ["nova", "stella", "hal", "yellow"],
          layout: "double_bunker",
          envTip: "FINAL BIRD UNLOCKED: Nova! Tap mid-air for a Cosmic Singularity Vortex!"
        },
        {
          name: "Windmill Spire",
          desc: "Twin sky-bridges swept by powerful vertical wind tunnels.",
          rec: "hal",
          reason: "Ride the wind and boomerang back through the crystal pillars!",
          birds: ["hal", "nova", "blue", "matilda"],
          layout: "wind_valley"
        },
        {
          name: "Sky Warp Temple",
          desc: "Cloud portals bridge massive distances across the sky.",
          rec: "nova",
          reason: "Warp Nova into the heart of the temple and trigger Singularity!",
          birds: ["nova", "bubbles", "black", "yellow"],
          layout: "portal_ambush"
        },
        {
          name: "Nimbus Bastion",
          desc: "Moving sky-platforms protect armored captains.",
          rec: "matilda",
          reason: "Bomb from above when the sky-shield slides clear!",
          birds: ["matilda", "nova", "terence", "stella"],
          layout: "moving_platform_keep"
        },
        {
          name: "Aether Pyramid",
          desc: "Crystal and steel tiers suspended above the clouds.",
          rec: "blue",
          reason: "Blues shatter crystal shields while Nova tears down the steel core!",
          birds: ["blue", "nova", "black", "stella"],
          layout: "pyramid_cryo"
        },
        {
          name: "Zephyr's Flagship",
          desc: "Boss Battle! Ground the Zephyr Baron's flying sky-citadel!",
          rec: "nova",
          reason: "Nova's Singularity pulls the Baron and his sky-guards into one blast!",
          birds: ["nova", "terence", "stella", "black", "hal"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 8,
      stageName: "Neon Cybergrid",
      mats: ["steel", "crystal", "obsidian"],
      boss: {
        name: "Mecha-Hog Prime",
        title: "Cybernetic Warlord",
        hp: 500,
        radius: 42,
        abilityName: "EMP Forcefield",
        abilityDesc: "Activates cyber shield & fires repulsor pulses",
        attackType: "shield_barricade",
        cooldown: 5200
      },
      levels: [
        {
          name: "Firewall Gate",
          desc: "Steel cyber-walls guard pulsing plasma cores.",
          rec: "black",
          reason: "Bomb's blast pierces cyber-steel and triggers plasma chain explosions!",
          birds: ["black", "nova", "yellow", "stella"],
          layout: "steel_bunker"
        },
        {
          name: "Data Stream",
          desc: "Bounce pads and warp portals create high-speed cyber trickshots.",
          rec: "yellow",
          reason: "Dash Chuck through the cyber-portal at hyper speed!",
          birds: ["yellow", "nova", "bubbles", "hal"],
          layout: "portal_ambush"
        },
        {
          name: "Mainframe Towers",
          desc: "Three armored server towers guarded by a sweeping shield.",
          rec: "stella",
          reason: "Lift the steel server racks skyward with Stella's gravity bubbles!",
          birds: ["stella", "nova", "terence", "black"],
          layout: "triple_towers"
        },
        {
          name: "Plasma Reactor",
          desc: "A dense vault packed with unstable energy cores.",
          rec: "bubbles",
          reason: "Slip Bubbles inside and inflate to detonate every plasma core!",
          birds: ["bubbles", "black", "nova", "blue"],
          layout: "armored_vault"
        },
        {
          name: "Synthwave Ziggurat",
          desc: "Moving cyber-gates protect a towering neon ziggurat.",
          rec: "nova",
          reason: "Nova's lightning & singularity bypasses cyber shields cleanly!",
          birds: ["nova", "terence", "stella", "black"],
          layout: "moving_platform_keep"
        },
        {
          name: "Mecha-Hog's Core",
          desc: "Boss Battle! Overload Mecha-Hog Prime's cybernetic armor!",
          rec: "nova",
          reason: "Chain Nova's Singularity and Bomb's Mega Blast to crack his armor!",
          birds: ["nova", "black", "terence", "stella", "bubbles"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 9,
      stageName: "Crystal Cavern",
      mats: ["crystal", "stone", "obsidian"],
      boss: {
        name: "Crystal Empress",
        title: "Prism Sovereign",
        hp: 540,
        radius: 42,
        abilityName: "Prism Regen & Nova",
        abilityDesc: "Raises crystal spires & regenerates a sliver of HP",
        attackType: "ice_wall",
        cooldown: 5200
      },
      levels: [
        {
          name: "Amethyst Arch",
          desc: "Glittering crystal pillars shield the subterranean entrance.",
          rec: "blue",
          reason: "The Blues' Cryo Tri-Split deals massive shatter damage to crystal!",
          birds: ["blue", "nova", "black", "stella"],
          layout: "bridge_ice"
        },
        {
          name: "Prism Labyrinth",
          desc: "Rear-armored crystal vaults require a curved approach.",
          rec: "hal",
          reason: "Hal curves behind the front prism wall to shatter the core!",
          birds: ["hal", "blue", "nova", "terence"],
          layout: "rear_shield_fort"
        },
        {
          name: "Geode Chamber",
          desc: "Tightly packed crystal geodes hide armored pig guards.",
          rec: "bubbles",
          reason: "Inflate inside the geode to shatter every wall from within!",
          birds: ["bubbles", "blue", "black", "stella"],
          layout: "armored_vault"
        },
        {
          name: "Resonance Pyramid",
          desc: "A colossal crystal & obsidian pyramid with cryo-cores.",
          rec: "terence",
          reason: "Terence's Meteor Slam sends shockwaves through the crystal base!",
          birds: ["terence", "blue", "nova", "black"],
          layout: "pyramid_cryo"
        },
        {
          name: "Subterranean Rift",
          desc: "Cavern portals and updrafts surround moving crystal shields.",
          rec: "nova",
          reason: "Warp Nova into the rift and pull the entire cavern fort apart!",
          birds: ["nova", "stella", "matilda", "blue"],
          layout: "portal_ambush"
        },
        {
          name: "Sanctum of the Empress",
          desc: "Boss Battle! Shatter the Crystal Empress before she rebuilds!",
          rec: "blue",
          reason: "Shatter her crystal spires with The Blues, then unleash Nova & Terence!",
          birds: ["blue", "nova", "terence", "black", "stella"],
          layout: "boss_citadel"
        }
      ]
    },
    {
      stage: 10,
      stageName: "Cosmic Void",
      mats: ["steel", "crystal", "obsidian"],
      boss: {
        name: "Emperor Porkius Rex",
        title: "Galactic Supreme Overlord",
        hp: 650,
        radius: 46,
        abilityName: "Cosmic Singularity & Guard",
        abilityDesc: "Summons Royal Guards, quakes space, & shields himself!",
        attackType: "cosmic_supreme",
        cooldown: 4800
      },
      levels: [
        {
          name: "Lunar Outpost",
          desc: "Low gravity lets your birds soar in huge cosmic arcs!",
          rec: "yellow",
          reason: "In low gravity, Chuck's Hyper Dash flies like a laser across space!",
          birds: ["yellow", "nova", "black", "terence"],
          layout: "triple_towers",
          envTip: "LOW GRAVITY ZONE: Birds fly flatter and farther in the Cosmic Void!"
        },
        {
          name: "Asteroid Bunker",
          desc: "Heavy steel & obsidian plates shield the orbital relay.",
          rec: "terence",
          reason: "Meteor Slam drops Terence straight down through space roofs!",
          birds: ["terence", "black", "nova", "stella"],
          layout: "steel_bunker"
        },
        {
          name: "Wormhole Array",
          desc: "Space portals warp incoming birds straight behind enemy lines.",
          rec: "nova",
          reason: "Send Nova through the wormhole for a chain-lightning singularity!",
          birds: ["nova", "hal", "bubbles", "black"],
          layout: "portal_ambush"
        },
        {
          name: "Orbital Bastion",
          desc: "Oscillating starship shields guard a multi-bay citadel.",
          rec: "stella",
          reason: "Anti-gravity bubbles float the entire orbital bastion into space!",
          birds: ["stella", "nova", "matilda", "terence"],
          layout: "moving_platform_keep"
        },
        {
          name: "Starforge Pyramid",
          desc: "The final defense before the Emperor's flagship.",
          rec: "black",
          reason: "Blast open the starforge with Bomb, Nova, and Terence!",
          birds: ["black", "nova", "terence", "bubbles", "blue"],
          layout: "pyramid_bounce"
        },
        {
          name: "Imperial Flagship",
          desc: "FINAL BOSS! Defeat Emperor Porkius Rex to save the galaxy!",
          rec: "nova",
          reason: "Unleash every superpower — Nova, Terence, Stella, Bomb & Blues!",
          birds: ["nova", "terence", "black", "stella", "blue", "bubbles"],
          layout: "boss_citadel"
        }
      ]
    }
  ];

  function buildLevelGeometry(stageCfg, lvlCfg, idx) {
    const blocks = [];
    const pigs = [];
    const interactive = [];
    const [m1, m2, m3] = stageCfg.mats;
    const isBoss = idx === 5;
    const diffScale = 1 + (stageCfg.stage - 1) * 0.05;

    switch (lvlCfg.layout) {
      case "tower2_front_ice":
        addShieldWall(blocks, 985, 86, m2);
        addTower(blocks, pigs, 1185, 2, [m1, m1], ["normal", "normal"], 134, 108);
        interactive.push({ kind: "golden_egg", x: 1360, bottom: 0 });
        break;

      case "bridge_ice":
        addBridgeFort(blocks, pigs, 1210, m2, m1, m2, ["normal", "normal", "helmet"]);
        interactive.push({ kind: "golden_egg", x: 1455, bottom: 0 });
        break;

      case "bridge_tnt":
        addBay(blocks, 1055, 0, 116, 114, m1, m1);
        addBay(blocks, 1345, 0, 116, 114, m1, m1);
        blocks.push({ x: 1200, bottom: 0, w: 46, h: 46, material: "tnt" });
        blocks.push({ x: 1200, bottom: 134, w: 280, h: 20, material: m1 });
        addBay(blocks, 1200, 154, 132, 86, m2, m1);
        pigs.push({ x: 1055, bottom: 0, variant: "normal" });
        pigs.push({ x: 1345, bottom: 0, variant: "normal" });
        pigs.push({ x: 1200, bottom: 154, variant: "helmet" });
        interactive.push({ kind: "golden_egg", x: 1500, bottom: 0 });
        break;

      case "stone_keep":
        addBay(blocks, 1030, 0, 118, 124, m3, m3);
        addTower(blocks, pigs, 1255, 2, [m1, m3], ["helmet", "normal"], 144, 115);
        addBay(blocks, 1465, 0, 114, 96, m2, m1);
        pigs.push({ x: 1030, bottom: 0, variant: "normal" });
        pigs.push({ x: 1465, bottom: 0, variant: "normal" });
        interactive.push({ kind: "golden_egg", x: 1580, bottom: 0 });
        break;

      case "pyramid_bounce":
        addPyramid(blocks, pigs, 1270, m1, m2, true);
        interactive.push({ kind: "bounce", x: 840, bottom: 0, w: 76, power: 21 });
        interactive.push({ kind: "golden_egg", x: 1540, bottom: 0 });
        break;

      case "double_bunker":
        addTower(blocks, pigs, 1090, 2, [m3, m2], ["normal", "helmet"], 130, 104);
        addTower(blocks, pigs, 1340, 2, [m1, m3], ["helmet", "normal"], 130, 104);
        blocks.push({ x: 1215, bottom: 0, w: 44, h: 44, material: "tnt" });
        interactive.push({ kind: "golden_egg", x: 1510, bottom: 0 });
        break;

      case "triple_towers":
        addTower(blocks, pigs, 1030, 2, [m1, m2], ["normal", "normal"], 114, 96);
        addTower(blocks, pigs, 1235, 3, [m2, m1, m3], ["normal", "helmet", "normal"], 120, 96);
        addTower(blocks, pigs, 1445, 2, [m3, m1], ["normal", "helmet"], 114, 96);
        interactive.push({ kind: "golden_egg", x: 1590, bottom: 0 });
        break;

      case "wind_valley":
        addShieldWall(blocks, 950, 135, m3);
        addBridgeFort(blocks, pigs, 1260, m1, m3, m2, ["helmet", "normal", "helmet"]);
        blocks.push({ x: 1260, bottom: 0, w: 46, h: 46, material: "tnt" });
        interactive.push({ kind: "wind", x: 760, y: 410, w: 150, h: 360, fx: 0.0005, fy: -0.0038 });
        interactive.push({ kind: "golden_egg", x: 1510, bottom: 0 });
        break;

      case "armored_vault":
        addBay(blocks, 1140, 0, 146, 128, m3, m3, 26, 22);
        addBay(blocks, 1320, 0, 146, 128, m3, m3, 26, 22);
        blocks.push({ x: 1230, bottom: 150, w: 230, h: 20, material: m2 });
        addBay(blocks, 1230, 170, 130, 86, m2, m1);
        pigs.push({ x: 1140, bottom: 0, variant: "helmet" });
        pigs.push({ x: 1320, bottom: 0, variant: "normal" });
        pigs.push({ x: 1230, bottom: 170, variant: "helmet" });
        interactive.push({ kind: "golden_egg", x: 1495, bottom: 0 });
        break;

      case "pyramid_cryo":
        addPyramid(blocks, pigs, 1260, m2, m3, false);
        blocks.push({ x: 1260, bottom: 0, w: 46, h: 46, material: stageCfg.stage >= 6 ? "plasma_core" : "cryo_bomb" });
        interactive.push({ kind: "golden_egg", x: 1530, bottom: 0 });
        break;

      case "steel_bunker":
        addShieldWall(blocks, 970, 140, "steel");
        addBay(blocks, 1150, 0, 140, 126, "steel", m3, 24, 22);
        addBay(blocks, 1340, 0, 140, 126, m3, "steel", 24, 22);
        blocks.push({ x: 1245, bottom: 0, w: 46, h: 46, material: stageCfg.stage >= 6 ? "plasma_core" : "tnt" });
        addBay(blocks, 1245, 148, 150, 92, m1, m2);
        pigs.push({ x: 1150, bottom: 0, variant: "helmet" });
        pigs.push({ x: 1340, bottom: 0, variant: "helmet" });
        pigs.push({ x: 1245, bottom: 148, variant: "normal" });
        interactive.push({ kind: "golden_egg", x: 1510, bottom: 0 });
        break;

      case "portal_ambush":
        addShieldWall(blocks, 1020, 195, "steel");
        addTower(blocks, pigs, 1220, 2, [m1, m2], ["helmet", "normal"], 130, 105);
        addTower(blocks, pigs, 1445, 2, [m2, m1], ["normal", "helmet"], 124, 98);
        blocks.push({ x: 1332, bottom: 0, w: 44, h: 44, material: "tnt" });
        interactive.push({ kind: "portal", ax: 720, ay: 380, bx: 1590, by: 260, r: 34 });
        interactive.push({ kind: "golden_egg", x: 1595, bottom: 0 });
        break;

      case "rear_shield_fort":
        addShieldWall(blocks, 980, 185, m3);
        addShieldWall(blocks, 1040, 130, "steel");
        addTower(blocks, pigs, 1230, 2, [m1, m2], ["normal", "helmet"], 132, 105);
        addBay(blocks, 1420, 0, 128, 110, m1, m1);
        blocks.push({ x: 1420, bottom: 0, w: 44, h: 44, material: "tnt" });
        pigs.push({ x: 1420, bottom: 130, variant: "normal" });
        interactive.push({ kind: "golden_egg", x: 1550, bottom: 0 });
        break;

      case "moving_platform_keep":
        addTower(blocks, pigs, 1160, 2, [m3, m1], ["helmet", "normal"], 132, 106);
        addTower(blocks, pigs, 1390, 2, [m2, m3], ["normal", "helmet"], 132, 106);
        blocks.push({ x: 1275, bottom: 0, w: 46, h: 46, material: "tnt" });
        interactive.push({
          kind: "moving",
          x: 960,
          y: 440,
          w: 24,
          h: 120,
          dx: 0,
          dy: 115,
          speed: 0.0022
        });
        interactive.push({ kind: "golden_egg", x: 1560, bottom: 0 });
        break;

      case "boss_citadel":
      default:
        // Grand Boss Citadel
        addBay(blocks, 1020, 0, 122, 118, m3, m3, 24, 20);
        blocks.push({ x: 1020, bottom: 138, w: 44, h: 44, material: "tnt" });
        pigs.push({ x: 1020, bottom: 0, variant: "helmet" });

        // Boss main throne chamber
        addBay(blocks, 1235, 0, 145, 135, m3, m3, 26, 22);
        addBay(blocks, 1405, 0, 145, 135, m1, m3, 26, 22);
        blocks.push({ x: 1320, bottom: 157, w: 320, h: 22, material: m3 });
        addBay(blocks, 1320, 179, 175, 118, m1, m2, 22, 20);
        addBay(blocks, 1320, 317, 135, 74, m2, m1, 18, 18);

        pigs.push({ x: 1235, bottom: 0, variant: "normal" });
        pigs.push({ x: 1405, bottom: 0, variant: "normal" });
        pigs.push({
          x: 1320,
          bottom: 179,
          variant: "boss",
          bossConfig: stageCfg.boss
        });

        // Rear guard
        addBay(blocks, 1580, 0, 120, 108, m2, m3, 24, 18);
        pigs.push({ x: 1580, bottom: 0, variant: "helmet" });

        if (stageCfg.stage >= 3) {
          interactive.push({ kind: "bounce", x: 800, bottom: 0, w: 72, power: 20 });
        }
        interactive.push({ kind: "golden_egg", x: 1720, bottom: 0 });
        break;
    }

    const baseScore = (blocks.length * 600 + pigs.length * 5500 + (isBoss ? 22000 : 0)) * diffScale;
    const starThresholds = [
      Math.round(baseScore * 0.55),
      Math.round(baseScore * 0.85),
      Math.round(baseScore * 1.15)
    ];

    return { blocks, pigs, interactive, starThresholds };
  }

  const allLevels = [];
  let globalId = 1;

  for (const stageCfg of STAGE_CONFIGS) {
    stageCfg.levels.forEach((lvlCfg, idx) => {
      const built = buildLevelGeometry(stageCfg, lvlCfg, idx);
      allLevels.push({
        id: globalId++,
        stage: stageCfg.stage,
        stageLevel: idx + 1,
        stageName: stageCfg.stageName,
        name: lvlCfg.name,
        desc: lvlCfg.desc,
        isBoss: idx === 5,
        bossConfig: idx === 5 ? stageCfg.boss : null,
        recommendedBird: lvlCfg.rec,
        recommendedReason: lvlCfg.reason,
        envTip: lvlCfg.envTip || "",
        birds: lvlCfg.birds,
        starThresholds: built.starThresholds,
        blocks: built.blocks,
        pigs: built.pigs,
        interactive: built.interactive
      });
    });
  }

  window.GAME_LEVELS = allLevels;
})();
