/*
 * VOIDBREAKER — reusable story-game template
 * Customize CAMPAIGN to change story beats, objectives, and tactical choices.
 * Customize ENEMY_TYPES to rebalance combat or add enemy silhouettes.
 */

const CAMPAIGN = [
  {
    act: "ACT I",
    title: "Ashes of Orion",
    objective: "BREAK THE BLOCKADE",
    count: 12,
    briefing: "The refugee fleet is trapped beyond the Khepri Gate. Punch through the Dominion blockade and open a path before their carriers arrive.",
    quote: "“One ship. One impossible route. That has always been enough.”",
    opening: ["NS", "COMMANDER NYRA SOL", "The blockade is locking weapons. Cut us a road, Rhea—any road."],
    closing: ["RV", "CAPTAIN RHEA VOSS", "Gate is open. But something inside the star just answered my weapon."],
    choice: {
      title: "The convoy is breaking apart.",
      prompt: "A civilian ark is drifting into the kill zone. The Dominion flagship is escaping with the star-map. There is time for one course.",
      options: [
        { tag: "PROTECT THE FLEET", title: "Rescue the Ark", body: "Turn back for three thousand civilians and reinforce your battered hull.", reward: "+30 MAX HULL // SHIELD BARRIER", path: "MERCY", effect: "shield" },
        { tag: "PRESS THE ATTACK", title: "Chase the Signal", body: "Let the convoy scatter and hunt the admiral carrying the route to the last star.", reward: "CANNON UPGRADE // +1,500 SCORE", path: "VENGEANCE", effect: "weapon" }
      ]
    }
  },
  {
    act: "ACT II",
    title: "The Quiet Between Stars",
    objective: "ENTER THE DEAD ZONE",
    count: 18,
    briefing: "The stolen route leads through a graveyard of extinguished suns. A voice from Rhea’s past is hiding inside the Dominion signal.",
    quote: "“Dead stars do not whisper. This one knows my name.”",
    opening: ["AD", "ADMIRAL DRAE", "You still believe the last star is a weapon, Captain. It is a door. And you are the key."],
    closing: ["NS", "COMMANDER NYRA SOL", "Rhea, the Dawn Engine is changing you. Shut it down before it finishes remembering."],
    choice: {
      title: "The Dawn Engine wants a pilot.",
      prompt: "Nyra offers a safe shutdown. The Engine offers enough power to face the Dominion’s world-ship alone.",
      options: [
        { tag: "HOLD ONTO YOURSELF", title: "Trust Nyra", body: "Seal the Engine and let Nyra’s repair drones join your final attack.", reward: "REPAIR DRONES // RESTORE HULL", path: "TRUST", effect: "drones" },
        { tag: "BECOME THE WEAPON", title: "Overload the Core", body: "Let the forbidden starfire into your veins. Power always takes its price.", reward: "DOUBLE CANNON UPGRADE // -20 MAX HULL", path: "POWER", effect: "overload" }
      ]
    }
  },
  {
    act: "ACT III",
    title: "The Last Star",
    objective: "DESTROY THE WORLD-SHIP",
    count: 1,
    briefing: "The Dominion’s world-ship eclipses the final sun. Destroy its living core before Admiral Drae turns every surviving world to ash.",
    quote: "“We were never fighting for one star. We were fighting for tomorrow.”",
    opening: ["AD", "ADMIRAL DRAE", "Come then, Voidbreaker. Show the dark what one last light can do."],
    closing: ["NS", "COMMANDER NYRA SOL", "The world-ship is falling. Rhea… you did it. You gave us a sky."],
  }
];

const $ = (selector) => document.querySelector(selector);
const canvas = $("#gameCanvas");
const ctx = canvas.getContext("2d");

const ui = {
  title: $("#titleScreen"), briefing: $("#briefingScreen"), choice: $("#choiceScreen"), end: $("#endScreen"),
  hud: $("#hud"), dialogue: $("#dialoguePanel"), pause: $("#pauseLabel"), modal: $("#howToModal"),
  health: $("#healthValue"), healthBar: $("#healthBar"), score: $("#scoreValue"), combo: $("#comboLabel"),
  act: $("#actLabel"), objective: $("#objectiveLabel"), wave: $("#waveLabel"), connection: $("#connectionLabel"),
  briefingChapter: $("#briefingChapter"), briefingTitle: $("#briefingTitle"), briefingBody: $("#briefingBody"), briefingQuote: $("#briefingQuote"),
  choiceChapter: $("#choiceChapter"), choiceTitle: $("#choiceTitle"), choicePrompt: $("#choicePrompt"), choiceGrid: $("#choiceGrid"),
  speakerPortrait: $("#speakerPortrait"), speakerInitials: $("#speakerInitials"), speakerName: $("#speakerName"), dialogueText: $("#dialogueText"),
  endKicker: $("#endKicker"), endTitle: $("#endTitle"), endBody: $("#endBody"), finalScore: $("#finalScore"), finalKills: $("#finalKills"), finalPath: $("#finalPath"),
  touchHint: $("#touchHint")
};

const game = {
  mode: "title",
  paused: false,
  act: 0,
  score: 0,
  kills: 0,
  combo: 1,
  comboTimer: 0,
  elapsed: 0,
  spawnTimer: 0,
  spawned: 0,
  waveClearedAt: 0,
  choices: [],
  bullets: [],
  enemies: [],
  enemyBullets: [],
  particles: [],
  pickups: [],
  stars: [],
  keys: new Set(),
  touch: false,
  flash: 0,
  shake: 0,
  dialogueTimer: 0,
  lastTime: performance.now()
};

const player = {
  x: 0, y: 0, w: 34, h: 46, speed: 370,
  health: 100, maxHealth: 100, shield: 0,
  weaponLevel: 1, cooldown: 0, drones: false,
  invulnerable: 0
};

class AudioDeck {
  constructor() { this.context = null; this.enabled = false; }
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.context) this.context = new (window.AudioContext || window.webkitAudioContext)();
    if (this.context?.state === "suspended") this.context.resume();
    $("#soundButton").setAttribute("aria-pressed", String(this.enabled));
    if (this.enabled) this.tone(520, .05, "sine", .035);
  }
  tone(frequency, duration = .06, type = "square", volume = .025, glide = 0) {
    if (!this.enabled || !this.context) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (glide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, frequency + glide), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now); oscillator.stop(now + duration);
  }
  shoot() { this.tone(650, .045, "square", .018, 260); }
  hit() { this.tone(95, .13, "sawtooth", .045, -55); }
  explode() { this.tone(55, .24, "sawtooth", .06, -30); }
  pickup() { this.tone(420, .08, "sine", .04, 420); }
}
const audio = new AudioDeck();

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  game.width = rect.width; game.height = rect.height;
  if (!game.stars.length) makeStars();
  player.x = Math.min(player.x || rect.width / 2, rect.width - 30);
  player.y = Math.min(player.y || rect.height * .78, rect.height - 42);
}

function makeStars() {
  game.stars = Array.from({ length: Math.max(100, Math.floor((game.width * game.height) / 7000)) }, () => ({
    x: Math.random() * game.width, y: Math.random() * game.height,
    size: Math.random() * 1.4 + .2, speed: Math.random() * 18 + 6, alpha: Math.random() * .65 + .18
  }));
}

function hideScreens() {
  [ui.title, ui.briefing, ui.choice, ui.end].forEach((el) => el.classList.add("hidden"));
}

function showBriefing(actIndex) {
  game.mode = "briefing";
  hideScreens(); ui.hud.classList.add("hidden"); ui.dialogue.classList.add("hidden");
  const mission = CAMPAIGN[actIndex];
  ui.briefingChapter.textContent = `${actIndex === 0 ? "PROLOGUE" : mission.act} // 0${actIndex + 1}`;
  ui.briefingTitle.textContent = mission.title;
  ui.briefingBody.textContent = mission.briefing;
  ui.briefingQuote.textContent = mission.quote;
  ui.briefing.classList.remove("hidden");
  ui.connection.textContent = actIndex === 2 ? "LAST STAR // SIGNAL CRITICAL" : "DEEP SPACE RELAY // ONLINE";
}

function resetGame() {
  Object.assign(game, { mode: "briefing", paused: false, act: 0, score: 0, kills: 0, combo: 1, comboTimer: 0, elapsed: 0, choices: [], bullets: [], enemies: [], enemyBullets: [], particles: [], pickups: [] });
  Object.assign(player, { x: game.width / 2, y: game.height * .79, health: 100, maxHealth: 100, shield: 0, weaponLevel: 1, cooldown: 0, drones: false, invulnerable: 0 });
  updateHud();
  showBriefing(0);
}

function launchAct() {
  const mission = CAMPAIGN[game.act];
  game.mode = "playing"; game.paused = false; game.spawned = 0; game.spawnTimer = .8; game.waveClearedAt = 0;
  game.bullets = []; game.enemies = []; game.enemyBullets = []; game.pickups = [];
  hideScreens(); ui.hud.classList.remove("hidden"); ui.touchHint.classList.toggle("hidden", !matchMedia("(hover: none) and (pointer: coarse)").matches);
  ui.act.textContent = mission.act; ui.objective.textContent = mission.objective; ui.wave.textContent = `WAVE ${game.act + 1} / ${CAMPAIGN.length}`;
  showDialogue(...mission.opening, 3600);
  updateHud();
}

function showDialogue(initials, name, text, duration = 3000) {
  clearTimeout(game.dialogueTimer);
  ui.speakerInitials.textContent = initials; ui.speakerName.textContent = name; ui.dialogueText.textContent = text;
  ui.speakerPortrait.style.borderColor = initials === "AD" ? "rgba(255,77,95,.65)" : "rgba(118,231,225,.5)";
  ui.speakerPortrait.style.color = initials === "AD" ? "#ff4d5f" : "#76e7e1";
  ui.dialogue.classList.remove("hidden");
  game.dialogueTimer = setTimeout(() => ui.dialogue.classList.add("hidden"), duration);
}

function showChoice() {
  const mission = CAMPAIGN[game.act];
  game.mode = "choice"; ui.hud.classList.add("hidden"); ui.dialogue.classList.add("hidden");
  ui.choiceChapter.textContent = `${mission.act} // TACTICAL DECISION`;
  ui.choiceTitle.textContent = mission.choice.title; ui.choicePrompt.textContent = mission.choice.prompt;
  ui.choiceGrid.innerHTML = "";
  mission.choice.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "choice-card"; button.dataset.index = `0${index + 1}`;
    button.innerHTML = `<span>${option.tag}</span><h3>${option.title}</h3><p>${option.body}</p><b>${option.reward}</b>`;
    button.addEventListener("click", () => choosePath(option));
    ui.choiceGrid.appendChild(button);
  });
  ui.choice.classList.remove("hidden");
}

function choosePath(option) {
  game.choices.push(option.path);
  if (option.effect === "shield") { player.maxHealth += 30; player.health = Math.min(player.maxHealth, player.health + 50); player.shield = 30; }
  if (option.effect === "weapon") { player.weaponLevel += 1; game.score += 1500; }
  if (option.effect === "drones") { player.drones = true; player.health = Math.min(player.maxHealth, player.health + 45); }
  if (option.effect === "overload") { player.weaponLevel += 2; player.maxHealth = Math.max(60, player.maxHealth - 20); player.health = Math.min(player.health, player.maxHealth); }
  localStorage.setItem("voidbreaker-path", JSON.stringify(game.choices));
  game.act += 1;
  showBriefing(game.act);
}

function endGame(victory) {
  game.mode = "end"; game.paused = false; hideScreens(); ui.hud.classList.add("hidden"); ui.dialogue.classList.add("hidden"); ui.touchHint.classList.add("hidden");
  const path = game.choices.join(" / ") || "UNWRITTEN";
  if (victory) {
    ui.endKicker.textContent = "CAMPAIGN COMPLETE";
    if (game.choices[1] === "POWER") {
      ui.endTitle.textContent = "YOU BECAME THE DAWN.";
      ui.endBody.textContent = game.choices[0] === "MERCY"
        ? "Rhea burns the world-ship from within, then turns the Dawn Engine toward the empty suns. One by one, they wake. The rescued ark names the first new constellation after her."
        : "The Dominion falls in a single white flash. The last star survives—but somewhere inside its fire, Rhea Voss is still fighting the weapon she chose to become.";
    } else {
      ui.endTitle.textContent = "THE STAR REMEMBERS.";
      ui.endBody.textContent = game.choices[0] === "MERCY"
        ? "Nyra pulls Rhea from the collapsing world-ship as the rescued fleet enters the light. The war ends not with a conquest, but with three thousand voices carrying hope home."
        : "Together, Rhea and Nyra expose the Dominion’s secret and scatter its admirals. The last star becomes a beacon—not for an empire, but for every world ready to be free.";
    }
    localStorage.setItem("voidbreaker-ending", path);
    localStorage.setItem("voidbreaker-best", String(Math.max(game.score, Number(localStorage.getItem("voidbreaker-best")) || 0)));
  } else {
    ui.endKicker.textContent = "SIGNAL LOST"; ui.endTitle.textContent = "THE VOID CLOSED IN.";
    ui.endBody.textContent = "The last signal from Rhea Voss crosses the dark for nine years. Then, on a forgotten moon, someone answers. The flight is not over yet.";
  }
  ui.finalScore.textContent = String(Math.floor(game.score)).padStart(6, "0"); ui.finalKills.textContent = String(game.kills); ui.finalPath.textContent = path;
  ui.end.classList.remove("hidden");
}

function update(dt) {
  game.elapsed += dt;
  updateStars(dt);
  if (game.mode !== "playing" || game.paused) return;

  player.cooldown -= dt; player.invulnerable = Math.max(0, player.invulnerable - dt);
  game.comboTimer -= dt;
  if (game.comboTimer <= 0 && game.combo > 1) game.combo = Math.max(1, game.combo - dt * .8);
  movePlayer(dt);
  if ((game.keys.has("Space") || game.touch) && player.cooldown <= 0) shoot();
  spawnWave(dt);

  game.bullets.forEach((b) => { b.y -= b.speed * dt; if (b.vx) b.x += b.vx * dt; b.life -= dt; });
  game.enemyBullets.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; });
  game.pickups.forEach((p) => { p.y += 80 * dt; p.phase += dt * 4; });
  game.enemies.forEach((enemy) => updateEnemy(enemy, dt));
  game.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .98; p.vy *= .98; p.life -= dt; p.size *= .992; });
  game.bullets = game.bullets.filter((b) => b.life > 0 && b.y > -40);
  game.enemyBullets = game.enemyBullets.filter((b) => b.life > 0 && b.y < game.height + 50);
  game.particles = game.particles.filter((p) => p.life > 0);
  game.pickups = game.pickups.filter((p) => p.y < game.height + 30 && !p.dead);
  handleCollisions();
  game.enemies = game.enemies.filter((enemy) => !enemy.dead && enemy.y < game.height + 100);
  game.flash = Math.max(0, game.flash - dt * 2.8); game.shake = Math.max(0, game.shake - dt * 22);
  checkWaveClear();
  updateHud();
}

function updateStars(dt) {
  const multiplier = game.mode === "playing" ? 2.2 : .55;
  game.stars.forEach((star) => { star.y += star.speed * dt * multiplier; if (star.y > game.height + 2) { star.y = -2; star.x = Math.random() * game.width; } });
}

function movePlayer(dt) {
  let dx = 0, dy = 0;
  if (game.keys.has("ArrowLeft") || game.keys.has("KeyA")) dx--;
  if (game.keys.has("ArrowRight") || game.keys.has("KeyD")) dx++;
  if (game.keys.has("ArrowUp") || game.keys.has("KeyW")) dy--;
  if (game.keys.has("ArrowDown") || game.keys.has("KeyS")) dy++;
  const length = Math.hypot(dx, dy) || 1;
  player.x += (dx / length) * player.speed * dt; player.y += (dy / length) * player.speed * dt;
  player.x = Math.max(28, Math.min(game.width - 28, player.x)); player.y = Math.max(105, Math.min(game.height - 38, player.y));
}

function shoot() {
  const level = Math.min(player.weaponLevel, 5);
  const patterns = [
    [[0, 0]], [[-10, 0], [10, 0]], [[-13, -25], [0, 0], [13, 25]],
    [[-18, -48], [-7, -12], [7, 12], [18, 48]], [[-22, -75], [-11, -28], [0, 0], [11, 28], [22, 75]]
  ];
  patterns[level - 1].forEach(([offset, vx]) => game.bullets.push({ x: player.x + offset, y: player.y - 25, vx, speed: 710, r: 2.2, damage: player.weaponLevel >= 4 ? 2 : 1, life: 1.7 }));
  if (player.drones) {
    game.bullets.push({ x: player.x - 28, y: player.y - 3, vx: -35, speed: 650, r: 1.8, damage: 1, life: 1.7 });
    game.bullets.push({ x: player.x + 28, y: player.y - 3, vx: 35, speed: 650, r: 1.8, damage: 1, life: 1.7 });
  }
  player.cooldown = Math.max(.085, .19 - player.weaponLevel * .014); audio.shoot();
}

function spawnWave(dt) {
  const mission = CAMPAIGN[game.act];
  if (game.spawned >= mission.count) return;
  game.spawnTimer -= dt;
  if (game.spawnTimer > 0) return;
  if (game.act === 2) {
    spawnEnemy("boss", game.width / 2, -100); game.spawned = 1; game.spawnTimer = 999;
  } else {
    const type = game.act === 0 ? (Math.random() < .78 ? "scout" : "striker") : (Math.random() < .4 ? "scout" : Math.random() < .72 ? "striker" : "gunship");
    spawnEnemy(type, 55 + Math.random() * (game.width - 110), -45);
    game.spawned += 1; game.spawnTimer = game.act === 0 ? .72 : .54;
  }
}

function spawnEnemy(type, x, y) {
  const config = {
    scout: { w: 28, h: 30, hp: 2, speed: 96, worth: 100, fire: 2.5 },
    striker: { w: 36, h: 35, hp: 4, speed: 76, worth: 180, fire: 1.8 },
    gunship: { w: 48, h: 44, hp: 8, speed: 54, worth: 320, fire: 1.28 },
    boss: { w: 164, h: 112, hp: 260, speed: 28, worth: 6000, fire: .52 }
  }[type];
  game.enemies.push({ ...config, maxHp: config.hp, type, x, y, baseX: x, age: 0, fireTimer: 1 + Math.random(), phase: Math.random() * 6.28, dead: false });
}

function updateEnemy(enemy, dt) {
  enemy.age += dt; enemy.fireTimer -= dt;
  if (enemy.type === "boss") {
    enemy.y = Math.min(105, enemy.y + enemy.speed * dt);
    enemy.x = game.width / 2 + Math.sin(enemy.age * .62) * Math.min(game.width * .27, 280);
    if (enemy.fireTimer <= 0 && enemy.y > 0) {
      const count = enemy.hp < enemy.maxHp * .45 ? 11 : 7;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * .18 + (Math.PI * .64 * i) / (count - 1);
        game.enemyBullets.push({ x: enemy.x, y: enemy.y + 52, vx: Math.cos(angle) * 185, vy: Math.sin(angle) * 185, r: 4.3, life: 6 });
      }
      enemy.fireTimer = enemy.hp < enemy.maxHp * .45 ? .38 : .62;
    }
    if (enemy.age > 6 && Math.floor(enemy.age) % 5 === 0 && !enemy.summonedAt?.[Math.floor(enemy.age)]) {
      enemy.summonedAt = enemy.summonedAt || {}; enemy.summonedAt[Math.floor(enemy.age)] = true;
      spawnEnemy("scout", Math.max(50, enemy.x - 110), enemy.y + 25); spawnEnemy("scout", Math.min(game.width - 50, enemy.x + 110), enemy.y + 25);
    }
  } else {
    enemy.y += enemy.speed * dt;
    enemy.x = enemy.baseX + Math.sin(enemy.age * (enemy.type === "scout" ? 2.3 : 1.35) + enemy.phase) * (enemy.type === "scout" ? 58 : 35);
    enemy.x = Math.max(24, Math.min(game.width - 24, enemy.x));
    if (enemy.fireTimer <= 0 && enemy.y > 40) {
      fireAtPlayer(enemy); enemy.fireTimer = enemy.fire + Math.random() * .7;
    }
  }
}

function fireAtPlayer(enemy) {
  const dx = player.x - enemy.x, dy = player.y - enemy.y; const length = Math.hypot(dx, dy) || 1;
  const speed = enemy.type === "gunship" ? 225 : 175;
  game.enemyBullets.push({ x: enemy.x, y: enemy.y + enemy.h / 2, vx: dx / length * speed, vy: dy / length * speed, r: enemy.type === "gunship" ? 4.4 : 3.2, life: 6 });
}

function handleCollisions() {
  for (const bullet of game.bullets) {
    for (const enemy of game.enemies) {
      if (enemy.dead || bullet.life <= 0) continue;
      if (Math.abs(bullet.x - enemy.x) < enemy.w / 2 && Math.abs(bullet.y - enemy.y) < enemy.h / 2) {
        bullet.life = 0; enemy.hp -= bullet.damage; burst(bullet.x, bullet.y, "#76e7e1", 3, .25);
        if (enemy.hp <= 0) destroyEnemy(enemy);
        break;
      }
    }
  }
  if (player.invulnerable <= 0) {
    for (const bullet of game.enemyBullets) {
      if (bullet.life > 0 && Math.hypot(bullet.x - player.x, bullet.y - player.y) < bullet.r + 15) { bullet.life = 0; damagePlayer(12); break; }
    }
    for (const enemy of game.enemies) {
      if (!enemy.dead && Math.abs(enemy.x - player.x) < enemy.w / 2 + 13 && Math.abs(enemy.y - player.y) < enemy.h / 2 + 18) { destroyEnemy(enemy); damagePlayer(enemy.type === "boss" ? 45 : 24); break; }
    }
  }
  for (const pickup of game.pickups) {
    if (!pickup.dead && Math.hypot(pickup.x - player.x, pickup.y - player.y) < 25) {
      pickup.dead = true; player.health = Math.min(player.maxHealth, player.health + 18); game.score += 250; audio.pickup(); burst(pickup.x, pickup.y, "#e8bd68", 12, .7);
    }
  }
}

function damagePlayer(amount) {
  if (player.shield > 0) { const absorbed = Math.min(player.shield, amount); player.shield -= absorbed; amount -= absorbed; }
  player.health -= amount; player.invulnerable = 1.15; game.shake = 13; game.flash = .62; game.combo = 1; audio.hit();
  burst(player.x, player.y, "#ff6a3d", 16, .85);
  if (player.health <= 0) { player.health = 0; audio.explode(); burst(player.x, player.y, "#ff6a3d", 60, 1.4); setTimeout(() => endGame(false), 550); game.mode = "dying"; }
}

function destroyEnemy(enemy) {
  if (enemy.dead) return;
  enemy.dead = true; game.kills += 1; game.combo = Math.min(9, game.combo + .24); game.comboTimer = 2.4;
  game.score += enemy.worth * Math.max(1, Math.floor(game.combo));
  burst(enemy.x, enemy.y, enemy.type === "boss" ? "#ff6a3d" : "#ff4d5f", enemy.type === "boss" ? 85 : 19, enemy.type === "boss" ? 1.7 : .75);
  game.shake = enemy.type === "boss" ? 22 : 4; audio.explode();
  if (enemy.type !== "boss" && Math.random() < .1) game.pickups.push({ x: enemy.x, y: enemy.y, phase: 0, dead: false });
}

function burst(x, y, color, count, life) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, speed = 30 + Math.random() * 180;
    game.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: 1 + Math.random() * 3.8, color, life: life * (.55 + Math.random() * .65), maxLife: life });
  }
}

function checkWaveClear() {
  const mission = CAMPAIGN[game.act];
  if (game.spawned < mission.count || game.enemies.some((enemy) => !enemy.dead)) { game.waveClearedAt = 0; return; }
  if (!game.waveClearedAt) { game.waveClearedAt = game.elapsed; showDialogue(...mission.closing, 3000); }
  if (game.elapsed - game.waveClearedAt > 3.3) {
    game.waveClearedAt = Infinity;
    if (game.act < CAMPAIGN.length - 1) showChoice(); else endGame(true);
  }
}

function updateHud() {
  const pct = Math.max(0, player.health / player.maxHealth * 100);
  ui.health.textContent = `${Math.round(pct)}%${player.shield > 0 ? ` +${Math.round(player.shield)}` : ""}`;
  ui.healthBar.style.width = `${pct}%`; ui.healthBar.style.background = pct < 30 ? "#ff4d5f" : "#76e7e1";
  ui.score.textContent = String(Math.floor(game.score)).padStart(6, "0"); ui.combo.textContent = `COMBO x${Math.max(1, Math.floor(game.combo))}`;
}

function draw() {
  const w = game.width || 1, h = game.height || 1;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - .5) * game.shake, (Math.random() - .5) * game.shake);
  drawSpace(w, h);
  if (["playing", "dying", "choice", "briefing", "end"].includes(game.mode)) {
    game.pickups.forEach(drawPickup);
    game.bullets.forEach(drawPlayerBullet); game.enemyBullets.forEach(drawEnemyBullet);
    game.enemies.forEach(drawEnemy); game.particles.forEach(drawParticle);
    if (["playing", "dying"].includes(game.mode) && player.health > 0) drawPlayer();
  }
  ctx.restore();
  if (game.flash > 0) { ctx.fillStyle = `rgba(255,77,95,${game.flash * .22})`; ctx.fillRect(0, 0, w, h); }
}

function drawSpace(w, h) {
  const space = ctx.createRadialGradient(w * .73, h * .38, 20, w * .73, h * .38, Math.max(w, h) * .65);
  space.addColorStop(0, game.act === 2 ? "#251418" : "#10242c"); space.addColorStop(.38, "#081017"); space.addColorStop(1, "#03060b");
  ctx.fillStyle = space; ctx.fillRect(-30, -30, w + 60, h + 60);
  if (game.mode === "title") {
    const glow = ctx.createRadialGradient(w * .78, h * .45, 0, w * .78, h * .45, h * .38);
    glow.addColorStop(0, "rgba(245,157,95,.22)"); glow.addColorStop(.18, "rgba(52,107,119,.13)"); glow.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = glow; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = "rgba(118,231,225,.09)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(w * .78, h * .45, h * .24, 0, Math.PI * 2); ctx.stroke();
  }
  game.stars.forEach((star) => { ctx.fillStyle = `rgba(220,242,244,${star.alpha})`; ctx.fillRect(star.x, star.y, star.size, game.mode === "playing" ? star.size * 2.8 : star.size); });
}

function drawPlayer() {
  ctx.save(); ctx.translate(player.x, player.y);
  const flicker = 14 + Math.random() * 10;
  ctx.fillStyle = "rgba(118,231,225,.22)"; ctx.beginPath(); ctx.moveTo(-6, 20); ctx.lineTo(0, 20 + flicker); ctx.lineTo(6, 20); ctx.fill();
  if (player.shield > 0) { ctx.strokeStyle = `rgba(118,231,225,${.28 + Math.sin(game.elapsed * 6) * .08})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 29, 35, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (player.invulnerable > 0 && Math.floor(player.invulnerable * 14) % 2) ctx.globalAlpha = .25;
  ctx.fillStyle = "#c7d6d8"; ctx.beginPath(); ctx.moveTo(0,-25); ctx.lineTo(8,-5); ctx.lineTo(22,17); ctx.lineTo(7,12); ctx.lineTo(0,21); ctx.lineTo(-7,12); ctx.lineTo(-22,17); ctx.lineTo(-8,-5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#172c35"; ctx.beginPath(); ctx.moveTo(0,-16); ctx.lineTo(6,4); ctx.lineTo(0,11); ctx.lineTo(-6,4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ff6a3d"; ctx.fillRect(-17, 9, 7, 2); ctx.fillRect(10, 9, 7, 2);
  if (player.drones) { ctx.fillStyle = "#76e7e1"; ctx.fillRect(-31,-1,5,9); ctx.fillRect(26,-1,5,9); }
  ctx.restore();
}

function drawEnemy(enemy) {
  ctx.save(); ctx.translate(enemy.x, enemy.y);
  const damaged = enemy.hp / enemy.maxHp;
  if (enemy.type === "boss") {
    ctx.fillStyle = "#1a1118"; ctx.strokeStyle = "#ff4d5f"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-82,-24); ctx.lineTo(-44,-52); ctx.lineTo(-18,-39); ctx.lineTo(0,-57); ctx.lineTo(18,-39); ctx.lineTo(44,-52); ctx.lineTo(82,-24); ctx.lineTo(62,40); ctx.lineTo(24,32); ctx.lineTo(0,53); ctx.lineTo(-24,32); ctx.lineTo(-62,40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ff4d5f"; ctx.globalAlpha = .65 + Math.sin(game.elapsed * 7) * .2; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(-80, -72, 160, 4); ctx.fillStyle = "#ff4d5f"; ctx.fillRect(-80, -72, 160 * damaged, 4);
    ctx.fillStyle = "rgba(255,77,95,.7)"; ctx.font = "8px 'Chakra Petch'"; ctx.textAlign = "center"; ctx.fillText("DOMINION WORLD-SHIP // LIVING CORE", 0, -82);
  } else {
    ctx.fillStyle = enemy.type === "gunship" ? "#401d25" : "#2b1921"; ctx.strokeStyle = "rgba(255,77,95,.8)"; ctx.lineWidth = 1;
    const scale = enemy.type === "gunship" ? 1.25 : enemy.type === "striker" ? 1.08 : .86; ctx.scale(scale, scale);
    ctx.beginPath(); ctx.moveTo(0,18); ctx.lineTo(-22,-13); ctx.lineTo(-7,-8); ctx.lineTo(0,-19); ctx.lineTo(7,-8); ctx.lineTo(22,-13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ff4d5f"; ctx.fillRect(-2,-6,4,8);
  }
  ctx.restore();
}

function drawPlayerBullet(bullet) { ctx.fillStyle = "#d6fffb"; ctx.shadowBlur = 9; ctx.shadowColor = "#76e7e1"; ctx.fillRect(bullet.x - 1.2, bullet.y - 9, 2.4, 12); ctx.shadowBlur = 0; }
function drawEnemyBullet(bullet) { ctx.fillStyle = "#ff6a3d"; ctx.shadowBlur = 8; ctx.shadowColor = "#ff4d5f"; ctx.beginPath(); ctx.arc(bullet.x, bullet.y, bullet.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; }
function drawParticle(p) { ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); ctx.globalAlpha = 1; }
function drawPickup(p) { ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.phase); ctx.strokeStyle = "#e8bd68"; ctx.shadowBlur = 10; ctx.shadowColor = "#e8bd68"; ctx.strokeRect(-7,-7,14,14); ctx.fillStyle = "#e8bd68"; ctx.fillRect(-1,-5,2,10); ctx.fillRect(-5,-1,10,2); ctx.restore(); }

function frame(now) {
  const dt = Math.min(.034, (now - game.lastTime) / 1000); game.lastTime = now;
  update(dt); draw(); requestAnimationFrame(frame);
}

function togglePause() {
  if (game.mode !== "playing") return;
  game.paused = !game.paused; ui.pause.classList.toggle("hidden", !game.paused); ui.dialogue.classList.add("hidden");
}

function moveTowardPointer(event) {
  if (game.mode !== "playing" || game.paused) return;
  const rect = canvas.getBoundingClientRect();
  player.x = Math.max(28, Math.min(game.width - 28, event.clientX - rect.left));
  player.y = Math.max(105, Math.min(game.height - 38, event.clientY - rect.top));
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(event.code)) event.preventDefault();
  game.keys.add(event.code); if (event.code === "KeyP") togglePause();
});
window.addEventListener("keyup", (event) => game.keys.delete(event.code));
window.addEventListener("blur", () => { if (game.mode === "playing" && !game.paused) togglePause(); });
canvas.addEventListener("pointerdown", (event) => { game.touch = event.pointerType === "touch" || event.pointerType === "pen"; canvas.setPointerCapture(event.pointerId); moveTowardPointer(event); });
canvas.addEventListener("pointermove", (event) => { if (event.buttons || game.touch) moveTowardPointer(event); });
canvas.addEventListener("pointerup", (event) => { if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId); if (event.pointerType !== "touch") game.touch = false; });

$("#beginButton").addEventListener("click", resetGame);
$("#launchButton").addEventListener("click", launchAct);
$("#replayButton").addEventListener("click", resetGame);
$("#soundButton").addEventListener("click", () => audio.toggle());
$("#howToButton").addEventListener("click", () => ui.modal.classList.remove("hidden"));
$("#closeHowTo").addEventListener("click", () => ui.modal.classList.add("hidden"));
$("#gotItButton").addEventListener("click", () => ui.modal.classList.add("hidden"));
ui.modal.addEventListener("click", (event) => { if (event.target === ui.modal) ui.modal.classList.add("hidden"); });
document.addEventListener("visibilitychange", () => { if (document.hidden && game.mode === "playing" && !game.paused) togglePause(); });

resize(); updateHud(); requestAnimationFrame(frame);
