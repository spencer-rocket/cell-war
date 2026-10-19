import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const CAMPAIGN = [
  {
    act: "ACT I", title: "Ashes of Orion", objective: "BREAK THE BLOCKADE", count: 9,
    briefing: "The refugee fleet is trapped beyond the Khepri Gate. Outfly the Wraith screen, break the Lancer formation, and silence the first Bulwark gunship before the Dominion carriers arrive.",
    quote: "“One ship. One impossible route. That has always been enough.”",
    opening: ["NS", "COMMANDER NYRA SOL", "Wraiths are diving, Lancers are spreading out, and a Bulwark is charging artillery. Use your missiles on the heavy hulls."],
    closing: ["RV", "CAPTAIN RHEA VOSS", "Blockade is broken. But the cruiser transmitted a route into the dead zone."],
    choice: {
      title: "The convoy is breaking apart.",
      prompt: "A civilian ark is drifting into the kill zone. The Dominion cruiser is escaping with the star-map. There is time for one course.",
      options: [
        { tag: "PROTECT THE FLEET", title: "Rescue the Ark", body: "Turn back for three thousand civilians and reinforce your battered hull.", reward: "+30 MAX HULL // SHIELD BARRIER", path: "MERCY", effect: "shield" },
        { tag: "PRESS THE ATTACK", title: "Chase the Cruiser", body: "Let the convoy scatter and hunt the warship carrying the route to the last star.", reward: "CANNON UPGRADE // +1,500 SCORE", path: "VENGEANCE", effect: "weapon" }
      ]
    }
  },
  {
    act: "ACT II", title: "The Quiet Between Stars", objective: "ENTER THE DEAD ZONE", count: 12,
    briefing: "The stolen route leads through a graveyard of extinguished suns. Wraith wings weave around missile-heavy Lancers while armored Bulwarks guard a voice from Rhea’s past.",
    quote: "“Dead stars do not whisper. This one knows my name.”",
    opening: ["AD", "ADMIRAL DRAE", "You still believe the last star is a weapon, Captain. It is a door. And you are the key."],
    closing: ["NS", "COMMANDER NYRA SOL", "Rhea, the Dawn Engine is changing you. Shut it down before it finishes remembering."],
    choice: {
      title: "The Dawn Engine wants a pilot.",
      prompt: "Nyra offers a safe shutdown. The Engine offers enough power to face the Dominion’s world-ship alone.",
      options: [
        { tag: "HOLD ONTO YOURSELF", title: "Trust Nyra", body: "Seal the Engine and let Nyra’s repair drones join your final attack.", reward: "REPAIR DRONES // RESTORE HULL", path: "TRUST", effect: "drones" },
        { tag: "BECOME THE WEAPON", title: "Overload the Core", body: "Let forbidden starfire into your veins. Power always takes its price.", reward: "DOUBLE CANNON UPGRADE // -20 MAX HULL", path: "POWER", effect: "overload" }
      ]
    }
  },
  {
    act: "ACT III", title: "The Last Star", objective: "DESTROY THE WORLD-SHIP", count: 1,
    briefing: "The Dominion’s cathedral-sized dreadnought eclipses the final sun. Break its Aegis shield, survive the orbiting defense wing, and destroy the living core before Admiral Drae turns every surviving world to ash.",
    quote: "“We were never fighting for one star. We were fighting for tomorrow.”",
    opening: ["AD", "ADMIRAL DRAE", "My Aegis screen has buried fleets, Voidbreaker. Your spark will never reach the cathedral."],
    closing: ["NS", "COMMANDER NYRA SOL", "The world-ship is falling. Rhea… you did it. You gave us a sky."]
  }
];

const DIFFICULTY = {
  tutorial: {
    incomingDamage: .1, enemyHealth: .58, enemyFire: 2.2, waveScale: .35, activeCap: 3,
    repairRate: 12, missileReload: 1.5, missileMax: 9, missileDamage: 32, revive: 1, shield: 80, artilleryCount: 3,
    autoFire: false, aimAssist: true, cannonHeat: .48
  },
  cadet: {
    incomingDamage: .24, enemyHealth: .64, enemyFire: 1.72, waveScale: .5, activeCap: 3,
    repairRate: 6, missileReload: 2.2, missileMax: 10, missileDamage: 29, revive: .78, shield: 55, artilleryCount: 3,
    autoFire: false, aimAssist: true, cannonHeat: .68
  },
  story: {
    incomingDamage: .45, enemyHealth: .75, enemyFire: 1.4, waveScale: .72, activeCap: 4,
    repairRate: 3, missileReload: 3, missileMax: 8, missileDamage: 24, revive: .5, shield: 30, artilleryCount: 3,
    autoFire: false, aimAssist: false, cannonHeat: .82
  },
  pilot: {
    incomingDamage: .72, enemyHealth: .9, enemyFire: 1.12, waveScale: .9, activeCap: 6,
    repairRate: .65, missileReload: 3.9, missileMax: 6, missileDamage: 21, revive: .25, shield: 10, artilleryCount: 3,
    autoFire: false, aimAssist: false, pilotHunters: true, cannonHeat: 1
  },
  ace: {
    incomingDamage: 1, enemyHealth: 1, enemyFire: 1, waveScale: 1, activeCap: 7,
    repairRate: 0, missileReload: 4.5, missileMax: 5, missileDamage: 18, revive: 0, shield: 0, artilleryCount: 5,
    autoFire: false, aimAssist: false, weaponBatteries: true, cannonHeat: 1.08
  },
  nightmare: {
    incomingDamage: 1.18, enemyHealth: 1.28, enemyFire: .78, waveScale: 1.2, activeCap: 9,
    repairRate: 0, missileReload: 6, missileMax: 3, missileDamage: 16, revive: 0, shield: 0, artilleryCount: 7,
    autoFire: false, aimAssist: false, weaponBatteries: true, pilotHunters: true, cannonHeat: 1.18,
    projectileSpeed: 1.18, projectileDamage: 1.12, monsters: true, rammers: true, undead: true
  }
};

const DIFFICULTY_COPY = {
  tutorial: "Guided six-step flight school with safe training targets and live control prompts.",
  cadet: "Aim assistance, strong repairs, extra missiles, and fewer enemies. You still fire.",
  story: "Forgiving combat, passive repairs, and a second chance.",
  pilot: "Wraith Ace hunters, denser formations, limited repairs, and a weaker rescue protocol.",
  ace: "Heavy weapon batteries, maximum waves, full enemy damage, and no rescue protocol.",
  nightmare: "Ghosts and Void Vampires join the monsters, Wraith Aces, gun batteries, and Siege Rams."
};

const TUTORIAL_LESSONS = [
  {title:"Flight controls",text:"Move the interceptor in any direction. Try both horizontal and vertical movement.",key:"WASD / ARROWS",objective:"MOVE THE INTERCEPTOR"},
  {title:"Controlled cannon fire",text:"Destroy the training drone with short cannon bursts. Watch the cannon-heat meter.",key:"SPACE",objective:"DESTROY THE TRAINING DRONE"},
  {title:"Lock-on missiles",text:"The armored target is already locked. Launch a missile to break it quickly.",key:"M / SHIFT",objective:"LAUNCH A LOCK-ON MISSILE"},
  {title:"Reactor power",text:"Reroute power to Weapons, Shields, or Engines. Press the same key again to return to Balanced.",key:"1 / 2 / 3",objective:"REROUTE REACTOR POWER"},
  {title:"EMP strike",text:"The training wing is preparing a simulated attack. Trigger EMP to disable and damage every contact.",key:"4",objective:"TRIGGER THE EMP STRIKE"},
  {title:"Priority targeting",text:"Cycle between the remaining targets before choosing what to attack next.",key:"Q / E",objective:"CYCLE PRIORITY TARGETS"}
];

const $ = (selector) => document.querySelector(selector);
const canvas = $("#gameCanvas");
const ui = {
  title: $("#titleScreen"), briefing: $("#briefingScreen"), choice: $("#choiceScreen"), end: $("#endScreen"),
  hud: $("#hud"), dialogue: $("#dialoguePanel"), pause: $("#pauseLabel"), modal: $("#howToModal"), keyArt: $("#keyArt"),
  health: $("#healthValue"), healthBar: $("#healthBar"), score: $("#scoreValue"), combo: $("#comboLabel"),
  act: $("#actLabel"), objective: $("#objectiveLabel"), wave: $("#waveLabel"), connection: $("#connectionLabel"),
  briefingChapter: $("#briefingChapter"), briefingTitle: $("#briefingTitle"), briefingBody: $("#briefingBody"), briefingQuote: $("#briefingQuote"),
  choiceChapter: $("#choiceChapter"), choiceTitle: $("#choiceTitle"), choicePrompt: $("#choicePrompt"), choiceGrid: $("#choiceGrid"),
  speakerPortrait: $("#speakerPortrait"), speakerInitials: $("#speakerInitials"), speakerName: $("#speakerName"), dialogueText: $("#dialogueText"),
  endKicker: $("#endKicker"), endTitle: $("#endTitle"), endBody: $("#endBody"), finalScore: $("#finalScore"), finalKills: $("#finalKills"), finalPath: $("#finalPath"),
  touchHint: $("#touchHint"), begin: $("#beginButton"), beginLabel: $("#beginButtonLabel"),
  missileStatus: $("#missileStatus"), lockStatus: $("#lockStatus"), missileButton: $("#missileButton"), missileButtonCount: $("#missileButtonCount"),
  difficultyButtons: [...document.querySelectorAll("[data-difficulty]")], difficultyDescription: $("#difficultyDescription"),
  targetReadout: $("#targetReadout"), targetName: $("#targetName"), targetHealth: $("#targetHealth"), targetHealthBar: $("#targetHealthBar"),
  waveProgressBar: $("#waveProgressBar"), enemyCountLabel: $("#enemyCountLabel"), combatFeed: $("#combatFeed"), damageVignette: $("#damageVignette"),
  flightReticle: $("#flightReticle"), thrustLabel: $("#thrustLabel"), proximityWarning: $("#proximityWarning"),
  energyValue: $("#energyValue"), energyBar: $("#energyBar"), cannonHeatValue: $("#cannonHeatValue"), cannonHeatBar: $("#cannonHeatBar"), tacticalControls: $("#tacticalControls"),
  threatSummary: $("#threatSummary"), counterHint: $("#counterHint"), pulseStatus: $("#pulseStatus"),
  tutorialPanel: $("#tutorialPanel"), tutorialProgress: $("#tutorialProgress"), tutorialProgressBar: $("#tutorialProgressBar"), tutorialTitle: $("#tutorialTitle"), tutorialText: $("#tutorialText"), tutorialKey: $("#tutorialKey"), tutorialContinue: $("#tutorialContinueButton"),
  tacticButtons: [...document.querySelectorAll("[data-tactic]")]
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02050a);
scene.fog = new THREE.FogExp2(0x03070d, 0.015);

const camera = new THREE.PerspectiveCamera(53, 1, 0.1, 180);
camera.position.set(0, 4.6, 22);
camera.lookAt(0, -.4, -5);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(renderer), .035).texture;
pmremGenerator.dispose();

const world = new THREE.Group();
const combatLayer = new THREE.Group();
combatLayer.rotation.x = -Math.PI * .34;
scene.add(world, combatLayer);

const game = {
  mode: "title", paused: false, pausedByModal: false, ready: true, act: 0, score: 0, kills: 0,
  combo: 1, comboTimer: 0, elapsed: 0, spawnTimer: 0, spawned: 0, waveClearedAt: 0,
  choices: [], bullets: [], missiles: [], enemies: [], enemyBullets: [], particles: [], effects: [], pickups: [], keys: new Set(),
  touch: false, flash: 0, shake: 0, dialogueTimer: 0, lastTime: performance.now(), moveX: 0, moveY: 0,
  difficulty: DIFFICULTY[localStorage.getItem("voidbreaker-difficulty")] ? localStorage.getItem("voidbreaker-difficulty") : "story", reviveUsed: false,
  forwardSpeed: 7.2, powerMode: "balanced", reactorHeat: 0, powerSwitchCooldown: 0, aceBatteryCount: 0, pilotHunterCount: 0, pulseUses: 0,
  tutorialStep: -1, tutorialTarget: null, tutorialTargets: [], tutorialFlags: {}
};

const player = {
  ship: null, x: 0, y: -7.2, speed: 8.7, radius: .46, health: 100, maxHealth: 100,
  shield: 0, weaponLevel: 1, cooldown: 0, drones: false, invulnerable: 0,
  missiles: 6, maxMissiles: 6, missileCooldown: 0, missileReload: 0, target: null, lastHit: -999,
  thrusters: [], muzzles: [], weaponFlash: 0, recoil: 0, smokeAt: 0, aegisMesh: null, pulseCharge: 100,
  cannonHeat: 0, cannonJammed: false, lastCannonShot: -999
};

const POWER_PROFILES = {
  balanced:{damage:1,fire:1,speed:1,incoming:1,missile:1,heat:0,label:"BALANCED"},
  weapons:{damage:1.55,fire:.76,speed:.8,incoming:1.18,missile:1.2,heat:13,label:"WEAPONS"},
  shields:{damage:.72,fire:1.12,speed:.76,incoming:.62,missile:.86,heat:-17,label:"SHIELDS"},
  engines:{damage:.82,fire:1.02,speed:1.38,incoming:.82,missile:.92,heat:8,label:"ENGINES"}
};

const shipLibrary = {};
const shipScales = { Interceptor:.40, Corvette:.31, Cruiser:.20, Wraith:.46, Lancer:.29, Bulwark:.17, Dreadnought:.21 };
let lockRing = null;
let fleetLoadPromise = null;
let flightGrid = null;

function difficultySettings() { return DIFFICULTY[game.difficulty]; }
function powerProfile() { return POWER_PROFILES[game.powerMode]||POWER_PROFILES.balanced; }
function waveTarget() {
  if (game.act === 2) return 1;
  return Math.max(game.difficulty==="cadet"?4:5, Math.round(CAMPAIGN[game.act].count * difficultySettings().waveScale));
}

function setDifficulty(mode) {
  if (!DIFFICULTY[mode]) return;
  game.difficulty = mode;
  localStorage.setItem("voidbreaker-difficulty", mode);
  ui.difficultyButtons.forEach((button) => button.classList.toggle("active", button.dataset.difficulty === mode));
  ui.difficultyDescription.textContent = DIFFICULTY_COPY[mode];
}

class AudioDeck {
  constructor() { this.context = null; this.enabled = false; }
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.context) this.context = new (window.AudioContext || window.webkitAudioContext)();
    if (this.context?.state === "suspended") this.context.resume();
    $("#soundButton").setAttribute("aria-pressed", String(this.enabled));
    if (this.enabled) this.tone(520, .05, "sine", .035);
  }
  tone(frequency, duration=.06, type="square", volume=.025, glide=0) {
    if (!this.enabled || !this.context) return;
    const now = this.context.currentTime, osc = this.context.createOscillator(), gain = this.context.createGain();
    osc.type = type; osc.frequency.setValueAtTime(frequency, now);
    if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, frequency + glide), now + duration);
    gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain).connect(this.context.destination); osc.start(now); osc.stop(now + duration);
  }
  shoot() { this.tone(680, .045, "square", .018, 260); }
  hit() { this.tone(90, .14, "sawtooth", .045, -55); }
  explode(big=false) { this.tone(big ? 36 : 55, big ? .55 : .24, "sawtooth", big ? .085 : .055, -24); }
  pickup() { this.tone(420, .08, "sine", .04, 420); }
  missile() { this.tone(120, .20, "sawtooth", .055, 520); }
}
const audio = new AudioDeck();

function createEnvironment() {
  scene.add(new THREE.HemisphereLight(0x94d8e8, 0x080208, .74));
  const key = new THREE.DirectionalLight(0xc6f4ff, 3.15); key.position.set(-8, -7, 16); scene.add(key);
  const cockpitGlow = new THREE.PointLight(0x55cfff, 72, 46, 1.8); cockpitGlow.position.set(10, -9, 13); scene.add(cockpitGlow);
  const warm = new THREE.PointLight(0xff4a16, 112, 75, 1.6); warm.position.set(-16, 13, -16); scene.add(warm);

  const starGeo = new THREE.BufferGeometry();
  const points = [];
  for (let i = 0; i < 1100; i++) points.push((Math.random()-.5)*95, (Math.random()-.5)*95, -Math.random()*85-5);
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color:0xd9f8ff, size:.12, transparent:true, opacity:.78, sizeAttenuation:true }));
  stars.name = "BrickStarfield"; world.add(stars);

  const dyingStar = makeBrickOrb(5.2,[0xff4b1f,0xb51f16,0xffb13b]);
  dyingStar.position.set(-18, 15, -34); world.add(dyingStar);
  const haloCanvas=document.createElement("canvas");haloCanvas.width=256;haloCanvas.height=256;const haloCtx=haloCanvas.getContext("2d");
  const haloGradient=haloCtx.createRadialGradient(128,128,4,128,128,126);haloGradient.addColorStop(0,"rgba(255,174,95,.9)");haloGradient.addColorStop(.22,"rgba(255,74,18,.42)");haloGradient.addColorStop(1,"rgba(255,30,0,0)");haloCtx.fillStyle=haloGradient;haloCtx.fillRect(0,0,256,256);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(haloCanvas), color:0xff6025, transparent:true, opacity:.42, blending:THREE.AdditiveBlending, depthWrite:false }));
  halo.position.copy(dyingStar.position); halo.scale.set(18,18,1); world.add(halo);

  const planet = makeBrickOrb(8,[0x172834,0x0b151d,0x294554]);
  planet.position.set(19, -7, -40); planet.rotation.z = .3; world.add(planet);

  const dustGeo = new THREE.BufferGeometry();
  const dust = [];
  for (let i=0; i<260; i++) dust.push((Math.random()-.5)*42, (Math.random()-.5)*48, -5-Math.random()*35);
  dustGeo.setAttribute("position", new THREE.Float32BufferAttribute(dust,3));
  world.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color:0xff7045, size:.21, transparent:true, opacity:.28 })));
}

const brickBoxGeometry = new THREE.BoxGeometry(1,1,1);
const brickStudGeometry = new THREE.CylinderGeometry(.22,.22,.18,12);
const brickMaterialCache = new Map();

function brickMaterial(color,translucent=false) {
  const key=`${color}-${translucent}`;
  if(!brickMaterialCache.has(key))brickMaterialCache.set(key,new THREE.MeshStandardMaterial({color,metalness:.04,roughness:.24,transparent:translucent,opacity:translucent?.82:1,envMapIntensity:1.25}));
  return brickMaterialCache.get(key);
}

function addBrick(group,studBuckets,{x=0,y=0,z=0,w=1,l=1,h=.4,color=0x7b858c,studs=[0,0],rotation=0,translucent=false}) {
  const block=new THREE.Mesh(brickBoxGeometry,brickMaterial(color,translucent));
  block.position.set(x,y,z);block.scale.set(w,l,h);block.rotation.z=rotation;group.add(block);
  const [studsX,studsY]=studs;if(!studsX||!studsY)return;
  if(!studBuckets.has(color))studBuckets.set(color,[]);
  const bucket=studBuckets.get(color),cos=Math.cos(rotation),sin=Math.sin(rotation);
  for(let sx=0;sx<studsX;sx++)for(let sy=0;sy<studsY;sy++){
    const localX=(sx-(studsX-1)/2)*(w/Math.max(1,studsX));
    const localY=(sy-(studsY-1)/2)*(l/Math.max(1,studsY));
    bucket.push([x+localX*cos-localY*sin,y+localX*sin+localY*cos,z+h/2+.09]);
  }
}

function finishBrickStuds(group,studBuckets) {
  const dummy=new THREE.Object3D();
  studBuckets.forEach((positions,color)=>{
    const studs=new THREE.InstancedMesh(brickStudGeometry,brickMaterial(color),positions.length);
    positions.forEach(([x,y,z],index)=>{dummy.position.set(x,y,z);dummy.rotation.set(Math.PI/2,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();studs.setMatrixAt(index,dummy.matrix);});
    studs.instanceMatrix.needsUpdate=true;group.add(studs);
  });
}

function makeBrickOrb(radius,palette) {
  const group=new THREE.Group(),studs=new Map(),rowHeight=Math.max(.72,radius/8.5),rows=Math.floor(radius/rowHeight);
  for(let row=-rows;row<=rows;row++){
    const y=row*rowHeight,half=Math.sqrt(Math.max(0,radius*radius-y*y)),width=Math.max(rowHeight,half*2),color=palette[(row+rows)%palette.length];
    addBrick(group,studs,{x:0,y,z:Math.sqrt(Math.max(0,radius*radius-y*y))*.12,w:width,l:rowHeight*.9,h:rowHeight*.72,color,studs:[Math.max(1,Math.min(10,Math.round(width/rowHeight))),1]});
  }
  finishBrickStuds(group,studs);return group;
}

function makeFallbackShip(kind) {
  const group=new THREE.Group(),studs=new Map(),hostile=["Wraith","Lancer","Bulwark","Dreadnought"].includes(kind);
  const base=hostile?0x29252a:0x8f9ca3,dark=hostile?0x111014:0x39464d,accent=hostile?0x9e2431:0x168cb1,light=hostile?0x5b1a24:0xc4d0d3,glass=hostile?0x64121d:0x123f50;
  const brick=(spec)=>addBrick(group,studs,spec);
  if(kind==="Interceptor"){
    brick({w:1.45,l:4.8,h:.64,color:base,studs:[2,6]});brick({z:-.38,w:2.3,l:3.5,h:.26,color:dark,studs:[2,4]});
    brick({y:-2.55,z:.12,w:1.05,l:1.35,h:.52,color:light,studs:[1,2]});brick({y:-3.15,z:.1,w:.62,l:.7,h:.42,color:accent,studs:[1,1]});
    brick({y:-.65,z:.54,w:1.02,l:1.45,h:.48,color:glass,studs:[1,2],translucent:true});
    for(const side of[-1,1]){brick({x:side*1.42,y:.3,z:-.12,w:1.85,l:2.85,h:.3,color:base,studs:[2,3],rotation:-side*.18});brick({x:side*2.05,y:.92,z:.02,w:.9,l:1.35,h:.42,color:accent,studs:[1,2],rotation:-side*.18});brick({x:side*.78,y:2.18,z:.02,w:.52,l:1.15,h:.5,color:dark,studs:[1,1]});}
  }else if(kind==="Corvette"){
    brick({w:2.45,l:10.2,h:1.1,color:base,studs:[3,10]});brick({z:-.7,w:4.4,l:7.2,h:.45,color:dark,studs:[4,7]});brick({y:-5.5,z:.1,w:1.5,l:1.7,h:.75,color:light,studs:[2,2]});brick({y:-1.35,z:1,w:1.7,l:2.3,h:.7,color:glass,studs:[2,3],translucent:true});
    for(const side of[-1,1]){brick({x:side*2.35,y:.6,z:-.05,w:2.2,l:5.8,h:.58,color:base,studs:[2,6],rotation:-side*.08});brick({x:side*2.75,y:3.25,z:.35,w:1.1,l:2.2,h:.7,color:accent,studs:[1,2]});}
  }else if(kind==="Cruiser"){
    brick({w:4.8,l:20.5,h:2.2,color:base,studs:[5,14]});brick({z:-1.4,w:8.2,l:15.5,h:.8,color:dark,studs:[6,12]});brick({y:-11.2,z:.15,w:2.8,l:3.1,h:1.35,color:light,studs:[3,3]});brick({y:-2.8,z:2.1,w:3.2,l:4.4,h:1.8,color:glass,studs:[3,4],translucent:true});brick({y:3.5,z:1.55,w:6.8,l:6.5,h:1.05,color:light,studs:[6,6]});
    for(const side of[-1,1]){brick({x:side*4.55,y:1.6,z:-.15,w:4.1,l:13.2,h:1,color:base,studs:[4,11],rotation:-side*.055});brick({x:side*5.6,y:6.9,z:.65,w:2.1,l:4.2,h:1.2,color:accent,studs:[2,4]});}
  }else if(kind==="Wraith"){
    brick({w:1.25,l:4.7,h:.62,color:dark,studs:[2,6]});brick({y:-2.55,z:.08,w:.72,l:1.15,h:.48,color:accent,studs:[1,2]});brick({y:-.45,z:.55,w:.86,l:1.15,h:.48,color:glass,studs:[1,2],translucent:true});
    for(const side of[-1,1]){brick({x:side*1.35,y:.15,z:-.06,w:1.8,l:3.75,h:.32,color:base,studs:[2,4],rotation:side*.22});brick({x:side*2.12,y:-.35,z:.08,w:.52,l:2.65,h:.42,color:accent,studs:[1,3],rotation:side*.22});brick({x:side*.75,y:2.08,z:.02,w:.48,l:.95,h:.48,color:dark,studs:[1,1]});}
  }else if(kind==="Lancer"){
    brick({w:2.05,l:9.1,h:1.05,color:base,studs:[2,10]});brick({z:-.66,w:3.7,l:7.3,h:.42,color:dark,studs:[4,8]});brick({y:-5.05,z:.04,w:1.15,l:1.4,h:.62,color:accent,studs:[1,2]});brick({y:-1.4,z:.9,w:1.3,l:2,h:.72,color:glass,studs:[2,2],translucent:true});
    for(const side of[-1,1]){brick({x:side*2.05,y:.7,z:.08,w:1.75,l:5.6,h:.75,color:dark,studs:[2,6]});for(const y of[-1.2,.7,2.6])brick({x:side*2.05,y,z:.72,w:.72,l:1.15,h:.48,color:accent,studs:[1,1]});}
  }else if(kind==="Bulwark"){
    brick({w:5,l:15.5,h:2.6,color:base,studs:[5,13]});brick({z:-1.7,w:9.4,l:12.5,h:1.05,color:dark,studs:[7,10]});brick({y:-8.3,z:.1,w:3,l:2.2,h:1.35,color:accent,studs:[3,2]});brick({y:-2.8,z:2.45,w:3.2,l:3.7,h:1.55,color:glass,studs:[3,4],translucent:true});brick({y:3,z:2.1,w:6.4,l:5.4,h:1.4,color:light,studs:[6,5]});
    for(const side of[-1,1]){brick({x:side*4.1,y:.8,z:.05,w:3.4,l:10.2,h:1.2,color:base,studs:[3,9]});brick({x:side*3.55,y:-4.8,z:1.65,w:2.15,l:3.4,h:1.15,color:accent,studs:[2,3]});brick({x:side*3.55,y:-6.5,z:2.05,w:.85,l:2.5,h:.65,color:dark,studs:[1,3]});}
  }else{
    brick({w:8.2,l:34,h:4.3,color:base,studs:[7,20]});brick({z:-2.8,w:14.5,l:28,h:1.4,color:dark,studs:[9,16]});brick({y:-18.5,z:.2,w:5.4,l:4.4,h:2.5,color:accent,studs:[5,4]});brick({y:-8,z:4,w:5.2,l:8.5,h:3.1,color:glass,studs:[5,7],translucent:true});brick({y:4,z:4.2,w:9.5,l:8.5,h:2.6,color:light,studs:[7,7]});brick({y:12.3,z:3.3,w:7.5,l:7.2,h:2.2,color:accent,studs:[6,6]});
    for(const side of[-1,1]){brick({x:side*7.1,y:1,z:-.45,w:6.5,l:24,h:2,color:base,studs:[5,16],rotation:-side*.035});brick({x:side*10.5,y:4.5,z:.4,w:3.1,l:14.5,h:2.2,color:dark,studs:[3,10]});brick({x:side*7.2,y:-11.5,z:2.45,w:4.2,l:6.2,h:2.3,color:accent,studs:[4,5]});brick({x:side*7.2,y:-15.2,z:3.1,w:1.5,l:6.5,h:1.25,color:dark,studs:[2,5]});}
  }
  finishBrickStuds(group,studs);group.name=`${kind}_ROOT`;return group;
}

async function loadFleet() {
  ui.connection.textContent = "BRICK YARD // ASSEMBLING FLEET";
  await new Promise((resolve)=>requestAnimationFrame(resolve));
  ["Interceptor","Corvette","Cruiser","Wraith","Lancer","Bulwark","Dreadnought"].forEach((kind)=>{shipLibrary[kind]=makeFallbackShip(kind);polishFleetMaterials(shipLibrary[kind],kind);});
  ui.connection.textContent = "BRICK FLEET ONLINE // 7 CUSTOM BUILDS";
  if(player.ship&&game.mode==="playing"){
    combatLayer.remove(player.ship);player.ship=cloneShip("Interceptor",shipScales.Interceptor);player.ship.rotation.z=Math.PI;player.ship.position.set(player.x,player.y,.4);attachPlayerThrusters(player.ship);
  }
}

function polishFleetMaterials(root,kind) {
  const hostile=["Wraith","Lancer","Bulwark","Dreadnought"].includes(kind);
  root.traverse((child)=>{
    if(!child.isMesh)return;
    if(child.geometry&&!child.geometry.attributes.normal)child.geometry.computeVertexNormals();
    const materials=Array.isArray(child.material)?child.material:[child.material];
    materials.forEach((material)=>{if(!material||!material.isMeshStandardMaterial)return;material.envMapIntensity=hostile?.82:1.05;material.dithering=true;material.needsUpdate=true;});
  });
}

function ensureFleetLoading() {
  if(!fleetLoadPromise)fleetLoadPromise=loadFleet();
  return fleetLoadPromise;
}

function cloneShip(kind, scale=shipScales[kind]) {
  const ship = (shipLibrary[kind] || makeFallbackShip(kind)).clone(true);
  ship.position.set(0,0,0); ship.rotation.set(0,0,0); ship.scale.setScalar(scale);
  ship.traverse((child) => { if (child.isMesh) { child.castShadow = false; child.receiveShadow = false; } });
  combatLayer.add(ship); return ship;
}

function createEffectPuff(x,y,{z=.35,color=0x50606a,scale=.38,life=.72,opacity=.55,driftX=0,driftY=.18,grow=1.2,additive=false}={}) {
  const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
  const brick=new THREE.Mesh(brickBoxGeometry,material);brick.position.set(x,y,z);brick.rotation.set((Math.random()-.5)*.8,(Math.random()-.5)*.8,Math.random()*Math.PI);brick.scale.set(scale*1.35,scale*.72,scale*.72);brick.renderOrder=6;combatLayer.add(brick);
  game.effects.push({object:brick,life,maxLife:life,baseScale:scale,baseOpacity:opacity,driftX,driftY,grow,spin:(Math.random()-.5)*2.8});
}

function createShockwave(x,y,color=0xff7048,big=false) {
  const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:big?.72:.46,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.9,8),material);ring.position.set(x,y,.44);ring.scale.setScalar(.08);ring.renderOrder=5;combatLayer.add(ring);
  game.effects.push({object:ring,life:big?.7:.32,maxLife:big?.7:.32,baseScale:big?5.8:1.7,baseOpacity:material.opacity,driftX:0,driftY:0,grow:0,shockwave:true});
}

function attachPlayerThrusters(ship) {
  player.thrusters=[];player.muzzles=[];player.weaponFlash=0;player.recoil=0;player.smokeAt=0;player.aegisMesh=null;
  for(const x of[-1.12,1.12]){
    const material=new THREE.MeshBasicMaterial({color:0x8ffff6,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false});
    const flame=new THREE.Mesh(new THREE.ConeGeometry(.2,1.15,10),material);
    flame.position.set(x,3.25,-.08);flame.rotation.z=Math.PI;flame.renderOrder=5;ship.add(flame);player.thrusters.push(flame);
  }
  for(const x of[-.56,.56]){
    const material=new THREE.MeshBasicMaterial({color:0xbaffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
    const muzzle=new THREE.Mesh(new THREE.BoxGeometry(.28,.28,.28),material);muzzle.position.set(x,-3.18,.08);muzzle.visible=false;muzzle.renderOrder=7;ship.add(muzzle);player.muzzles.push(muzzle);
  }
  const aegisMaterial=new THREE.MeshBasicMaterial({color:0x76e7e1,transparent:true,opacity:.16,wireframe:true,blending:THREE.AdditiveBlending,depthWrite:false});
  player.aegisMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(3.45,1),aegisMaterial);player.aegisMesh.scale.set(1,1.08,.5);player.aegisMesh.visible=false;player.aegisMesh.renderOrder=4;ship.add(player.aegisMesh);
}

function attachEnemySystems(enemy) {
  const profiles={
    wraith:{engines:[-1.28,1.28],rear:2.48,length:.9,radius:.16,muzzle:-2.75},
    warden:{engines:[-1.15,1.15],rear:2.35,length:.82,radius:.15,muzzle:-2.6},
    lancer:{engines:[-1.8,1.8],rear:4.65,length:1.35,radius:.23,muzzle:-5.15},
    battery:{engines:[-1.12,1.12],rear:2.18,length:.95,radius:.18,muzzle:-2.55},
    rammer:{engines:[-1.65,0,1.65],rear:3.65,length:1.35,radius:.23,muzzle:-4.25},
    ghost:{engines:[],rear:0,length:0,radius:.22,muzzle:-3.1},
    vampire:{engines:[],rear:0,length:0,radius:.2,muzzle:-3.35},
    bulwark:{engines:[-4,-1.35,1.35,4],rear:7.65,length:1.75,radius:.3,muzzle:-8.65},
    voidfang:{engines:[],rear:0,length:0,radius:.2,muzzle:-2.8},
    starmaw:{engines:[],rear:0,length:0,radius:.32,muzzle:-4.45},
    boss:{engines:[-7.4,-3.7,0,3.7,7.4],rear:17.2,length:2.8,radius:.48,muzzle:-19.2}
  };
  const profile=profiles[enemy.type]||profiles.wraith;enemy.thrusters=[];enemy.muzzleFlash=0;enemy.recoil=0;enemy.previousX=enemy.x;enemy.damageFx=0;
  for(const x of profile.engines){
    const material=new THREE.MeshBasicMaterial({color:0xff4d36,transparent:true,opacity:.74,blending:THREE.AdditiveBlending,depthWrite:false});
    const flame=new THREE.Mesh(new THREE.ConeGeometry(profile.radius,profile.length,9),material);flame.position.set(x,profile.rear,-.08);flame.rotation.z=Math.PI;flame.renderOrder=5;enemy.ship.add(flame);enemy.thrusters.push(flame);
  }
  if(enemy.type!=="boss"){
    const material=new THREE.MeshBasicMaterial({color:0xffb06b,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
    enemy.muzzle=new THREE.Mesh(new THREE.BoxGeometry(profile.radius*2.2,profile.radius*2.2,profile.radius*2.2),material);enemy.muzzle.position.set(0,profile.muzzle,.12);enemy.muzzle.visible=false;enemy.muzzle.renderOrder=7;enemy.ship.add(enemy.muzzle);
    const aimColor=enemy.type==="rammer"?0xffd35a:enemy.type==="bulwark"||enemy.type==="battery"?0xff9a45:enemy.type==="lancer"?0xff536f:0xff394f;
    enemy.aimLine=new THREE.Mesh(new THREE.BoxGeometry(.035,1,.025),new THREE.MeshBasicMaterial({color:aimColor,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));
    enemy.aimLine.visible=false;enemy.aimLine.renderOrder=8;combatLayer.add(enemy.aimLine);
  }
}

function createFlightGrid() {
  const markers=[];for(const x of[-8,-4,0,4,8])for(let y=-10;y<=16;y+=1)markers.push([x,y]);for(let y=-10;y<=16;y+=2)for(let x=-8;x<=8;x+=1)markers.push([x,y]);
  flightGrid=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.22,.05),new THREE.MeshBasicMaterial({color:0x4f8993,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false}),markers.length);
  const marker=new THREE.Object3D();markers.forEach(([x,y],index)=>{marker.position.set(x,y,-.72);marker.updateMatrix();flightGrid.setMatrixAt(index,marker.matrix);});flightGrid.instanceMatrix.needsUpdate=true;
  flightGrid.renderOrder=-2;combatLayer.add(flightGrid);
}

function clearCombat() {
  game.effects.forEach((effect)=>{effect.object?.geometry?.dispose();effect.object?.material?.dispose();});
  while (combatLayer.children.length) combatLayer.remove(combatLayer.children[0]);
  game.bullets=[]; game.missiles=[]; game.enemies=[]; game.enemyBullets=[]; game.particles=[]; game.effects=[]; game.pickups=[]; player.ship=null; player.target=null; player.thrusters=[];player.muzzles=[];player.aegisMesh=null;
  if(lockRing){combatLayer.remove(lockRing);lockRing=null;}flightGrid=null;
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  camera.aspect = Math.max(.5, rect.width / Math.max(1, rect.height));
  camera.updateProjectionMatrix(); renderer.setSize(rect.width, rect.height, false);
}

function hideScreens() { [ui.title,ui.briefing,ui.choice,ui.end].forEach((el)=>el.classList.add("hidden")); }

function setFlightInterface(active) {
  ui.flightReticle.classList.toggle("hidden",!active);
  ui.tacticalControls.classList.toggle("hidden",!active);
  ui.proximityWarning.classList.add("hidden");
}

function returnToTitle() {
  clearTimeout(game.dialogueTimer);game.mode="title";game.paused=false;game.pausedByModal=false;game.keys.clear();game.touch=false;game.forwardSpeed=7.2;game.flash=0;game.shake=0;
  clearCombat();hideScreens();ui.hud.classList.add("hidden");ui.dialogue.classList.add("hidden");ui.pause.classList.add("hidden");ui.modal.classList.add("hidden");ui.missileButton.classList.add("hidden");ui.touchHint.classList.add("hidden");ui.tutorialPanel.classList.add("hidden");setFlightInterface(false);
  ui.keyArt.classList.remove("hidden");ui.title.classList.remove("hidden");ui.damageVignette.style.opacity="0";canvas.style.filter="none";ui.connection.textContent="BRICK SPACE RELAY // ONLINE";camera.position.set(0,4.6,22);camera.fov=53;camera.updateProjectionMatrix();camera.lookAt(0,-.4,-5);
}

function showBriefing(actIndex) {
  game.mode="briefing"; hideScreens(); ui.hud.classList.add("hidden"); ui.dialogue.classList.add("hidden"); ui.keyArt.classList.add("hidden"); ui.missileButton.classList.add("hidden"); setFlightInterface(false);
  const mission=CAMPAIGN[actIndex];
  if(game.difficulty==="tutorial"){
    ui.briefingChapter.textContent="FLIGHT ACADEMY // 00";ui.briefingTitle.textContent="Voidbreaker Flight School";ui.briefingBody.textContent="Commander Nyra has isolated a safe training lane. Complete six short exercises covering flight, cannons, missiles, reactor power, EMP, and target selection before entering the war.";ui.briefingQuote.textContent="“Learn the ship here. Trust yourself out there.”";ui.briefing.classList.remove("hidden");ui.connection.textContent="TRAINING RELAY // SAFE LANE ONLINE";return;
  }
  ui.briefingChapter.textContent=`${actIndex===0?"PROLOGUE":mission.act} // 0${actIndex+1}`;
  const modeWarning=game.difficulty==="nightmare"?" Nightmare warning: Ghosts phase between worlds until EMP forces them solid, while Void Vampires drain hull energy to heal. Siege Rams and the rest of the nightmare fleet attack around them.":game.difficulty==="ace"?" Ace warning: Dominion heavy weapon batteries are active and must be disabled or outflown.":game.difficulty==="pilot"?" Pilot warning: veteran Wraith Aces will flank, feint, and attack in coordinated hunter wings.":"";
  ui.briefingTitle.textContent=mission.title; ui.briefingBody.textContent=mission.briefing+modeWarning; ui.briefingQuote.textContent=mission.quote;
  ui.briefing.classList.remove("hidden"); ui.connection.textContent=actIndex===2?"LAST BRICK STAR // CAPITAL BUILD DETECTED":"BRICK TACTICAL RELAY // ONLINE";
}

function resetGame() {
  if (!game.ready) return;
  ensureFleetLoading();
  clearCombat();
  ui.tutorialPanel.classList.add("hidden");ui.tutorialContinue.classList.add("hidden");
  const difficulty=difficultySettings();
  Object.assign(game,{ mode:"briefing",paused:false,act:0,score:0,kills:0,combo:1,comboTimer:0,elapsed:0,choices:[],spawned:0,waveClearedAt:0,reviveUsed:false,forwardSpeed:7.2,powerMode:"balanced",reactorHeat:0,powerSwitchCooldown:0,pulseUses:0,tutorialStep:-1,tutorialTarget:null,tutorialTargets:[],tutorialFlags:{} });
  Object.assign(player,{ x:0,y:-7.2,health:100,maxHealth:100,shield:difficulty.shield,weaponLevel:1,cooldown:0,drones:false,invulnerable:0,missiles:difficulty.missileMax,maxMissiles:difficulty.missileMax,missileCooldown:0,missileReload:0,target:null,lastHit:-999,pulseCharge:100,cannonHeat:0,cannonJammed:false,lastCannonShot:-999 });
  updateHud(); showBriefing(0);
}

function launchAct() {
  clearCombat();
  createFlightGrid();
  const mission=CAMPAIGN[game.act],tutorial=game.difficulty==="tutorial";
  game.mode="playing"; game.paused=false; game.spawned=0; game.spawnTimer=1; game.waveClearedAt=0; game.aceBatteryCount=0; game.pilotHunterCount=0; game.nightmareMonsterCount=0; game.nightmareRamCount=0; game.nightmareUndeadCount=0;
  player.cannonHeat=Math.min(20,player.cannonHeat);player.cannonJammed=false;
  player.x=0; player.y=-7.2; player.ship=cloneShip("Interceptor", shipScales.Interceptor);
  player.ship.rotation.z=Math.PI; player.ship.position.set(player.x,player.y,.4); attachPlayerThrusters(player.ship);
  camera.position.set(0,4.6,22);camera.fov=53;camera.updateProjectionMatrix();camera.lookAt(0,-.4,-5);
  hideScreens(); ui.keyArt.classList.add("hidden"); ui.hud.classList.remove("hidden");ui.tutorialPanel.classList.toggle("hidden",!tutorial);ui.tutorialContinue.classList.add("hidden");
  setFlightInterface(true);
  ui.missileButton.classList.remove("hidden");
  ui.touchHint.classList.toggle("hidden",!matchMedia("(hover: none) and (pointer: coarse)").matches);
  ui.act.textContent=tutorial?"TRAINING":mission.act; ui.objective.textContent=tutorial?"LEARN FLIGHT CONTROLS":mission.objective; ui.wave.textContent=tutorial?"FLIGHT ACADEMY // STEP 1":`WAVE ${game.act+1} / ${CAMPAIGN.length}`;
  if(tutorial){game.tutorialStep=0;game.tutorialFlags={};setTutorialStep(0);showDialogue("NS","COMMANDER NYRA SOL","Welcome to the safe lane. I will walk you through every system, one step at a time.",3200);}else showDialogue(...mission.opening,3900);
  showCombatFeed("CANNON LINK // CONTROLLED BURSTS STAY ACCURATE","gold");if(game.difficulty==="cadet")showCombatFeed("CADET ASSIST // HOLD SPACE TO FIRE","gold");if(game.difficulty==="pilot")showCombatFeed("PILOT THREAT // WRAITH ACE HUNTERS ACTIVE","orange");if(game.difficulty==="ace")showCombatFeed("ACE THREAT // HEAVY WEAPON BATTERIES ONLINE","orange");if(game.difficulty==="nightmare")showCombatFeed("NIGHTMARE THREAT // GHOSTS + VAMPIRES DETECTED","orange");updateHud();
}

function showDialogue(initials,name,text,duration=3000) {
  clearTimeout(game.dialogueTimer); ui.speakerInitials.textContent=initials; ui.speakerName.textContent=name; ui.dialogueText.textContent=text;
  ui.speakerPortrait.style.borderColor=initials==="AD"?"rgba(255,77,95,.65)":"rgba(118,231,225,.5)";
  ui.speakerPortrait.style.color=initials==="AD"?"#ff4d5f":"#76e7e1";
  ui.dialogue.classList.remove("hidden"); game.dialogueTimer=setTimeout(()=>ui.dialogue.classList.add("hidden"),duration);
}

function showCombatFeed(text,tone="cyan") {
  const entry=document.createElement("div");entry.textContent=text;entry.dataset.tone=tone;ui.combatFeed.prepend(entry);
  while(ui.combatFeed.children.length>3)ui.combatFeed.lastElementChild.remove();
  requestAnimationFrame(()=>entry.classList.add("active"));
  setTimeout(()=>{entry.classList.remove("active");setTimeout(()=>entry.remove(),220);},1800);
}

function spawnTrainingTarget(type,x=0,y=7.2,label="TRAINING DRONE") {
  const enemy=spawnEnemy(type,x,y);enemy.training=true;enemy.speed=0;enemy.fireTimer=999;enemy.role=label;enemy.disabledTimer=0;enemy.worth=0;game.tutorialTargets.push(enemy);return enemy;
}

function setTutorialStep(step) {
  if(game.difficulty!=="tutorial")return;
  if(step>=TUTORIAL_LESSONS.length){completeTutorial();return;}
  game.tutorialStep=step;const lesson=TUTORIAL_LESSONS[step],flag=["moved","fired","missile","power","pulse","cycled"][step];game.tutorialFlags[flag]=false;ui.tutorialProgress.textContent=`STEP ${step+1} / ${TUTORIAL_LESSONS.length}`;ui.tutorialProgressBar.style.width=`${(step+1)/TUTORIAL_LESSONS.length*100}%`;ui.tutorialTitle.textContent=lesson.title;ui.tutorialText.textContent=lesson.text;ui.tutorialKey.textContent=lesson.key;ui.objective.textContent=lesson.objective;ui.wave.textContent=`FLIGHT ACADEMY // STEP ${step+1}`;
  if(step===1){game.tutorialTarget=spawnTrainingTarget("wraith",0,6.8,"TRAINING DRONE");showCombatFeed("TRAINING DRONE // CANNONS ONLY","cyan");}
  if(step===2){game.tutorialTarget=spawnTrainingTarget("lancer",0,7.2,"ARMORED TARGET");player.missiles=Math.max(1,player.missiles);showCombatFeed("MISSILE LOCK // ARMORED TARGET","gold");}
  if(step===4){player.pulseCharge=100;game.tutorialTarget=spawnTrainingTarget("lancer",0,7.3,"SIMULATED ATTACKER");spawnTrainingTarget("wraith",-3,6.2,"SIMULATED ATTACKER");spawnTrainingTarget("wraith",3,6.2,"SIMULATED ATTACKER");for(const x of[-2,0,2])spawnEnemyBullet(x,3.8,0,-2.2,.14,0xff395b,0);showCombatFeed("SIMULATED VOLLEY // EMP READY","orange");}
  if(step===5){const active=game.enemies.filter((enemy)=>!enemy.dead);if(active.length<2){spawnTrainingTarget("wraith",-2.4,6.4,"TARGET ALPHA");spawnTrainingTarget("lancer",2.4,7.1,"TARGET BETA");}showCombatFeed("MULTIPLE CONTACTS // CYCLE TARGET","cyan");}
  updateHud();
}

function updateTutorial() {
  if(game.difficulty!=="tutorial"||game.mode!=="playing")return;
  const step=game.tutorialStep,flags=game.tutorialFlags;
  if(step===0&&flags.moved)setTutorialStep(1);
  else if(step===1&&flags.fired&&game.tutorialTarget?.dead)setTutorialStep(2);
  else if(step===2&&flags.missile&&game.tutorialTarget?.dead)setTutorialStep(3);
  else if(step===3&&flags.power)setTutorialStep(4);
  else if(step===4&&flags.pulse)setTutorialStep(5);
  else if(step===5&&flags.cycled)completeTutorial();
}

function completeTutorial() {
  if(game.mode==="tutorial-complete")return;game.mode="tutorial-complete";game.keys.clear();game.touch=false;
  game.enemyBullets.forEach((bullet)=>combatLayer.remove(bullet.mesh));game.enemyBullets=[];game.enemies.forEach((enemy)=>{if(!enemy.dead)removeEnemyVisuals(enemy);});game.enemies=[];player.target=null;
  ui.tutorialProgress.textContent="TRAINING COMPLETE";ui.tutorialProgressBar.style.width="100%";ui.tutorialTitle.textContent="Cleared for combat";ui.tutorialText.textContent="You completed flight, weapons, missile, reactor, EMP, and targeting exercises. Commander Nyra has prepared the Cadet campaign.";ui.tutorialKey.textContent="ALL SYSTEMS QUALIFIED";ui.tutorialContinue.classList.remove("hidden");ui.objective.textContent="TRAINING COMPLETE";ui.wave.textContent="FLIGHT ACADEMY // GRADUATED";ui.enemyCountLabel.textContent="6 / 6 LESSONS COMPLETE";showCombatFeed("FLIGHT ACADEMY // QUALIFIED","gold");showDialogue("NS","COMMANDER NYRA SOL","You know the ship. Now take that confidence to the last star.",3200);updateHud();
}

function showChoice() {
  const mission=CAMPAIGN[game.act]; game.mode="choice"; ui.hud.classList.add("hidden"); ui.dialogue.classList.add("hidden"); ui.missileButton.classList.add("hidden"); setFlightInterface(false);
  ui.choiceChapter.textContent=`${mission.act} // TACTICAL DECISION`; ui.choiceTitle.textContent=mission.choice.title; ui.choicePrompt.textContent=mission.choice.prompt; ui.choiceGrid.innerHTML="";
  mission.choice.options.forEach((option,index)=>{
    const button=document.createElement("button"); button.className="choice-card"; button.dataset.index=`0${index+1}`;
    button.innerHTML=`<span>${option.tag}</span><h3>${option.title}</h3><p>${option.body}</p><b>${option.reward}</b>`;
    button.addEventListener("click",()=>choosePath(option)); ui.choiceGrid.appendChild(button);
  });
  ui.choice.classList.remove("hidden");
}

function choosePath(option) {
  game.choices.push(option.path);
  if(option.effect==="shield"){player.maxHealth+=30;player.health=Math.min(player.maxHealth,player.health+50);player.shield=30;}
  if(option.effect==="weapon"){player.weaponLevel+=1;game.score+=1500;}
  if(option.effect==="drones"){player.drones=true;player.health=Math.min(player.maxHealth,player.health+45);}
  if(option.effect==="overload"){player.weaponLevel+=2;player.maxHealth=Math.max(60,player.maxHealth-20);player.health=Math.min(player.health,player.maxHealth);}
  localStorage.setItem("voidbreaker-path",JSON.stringify(game.choices)); game.act+=1; clearCombat(); showBriefing(game.act);
}

function endGame(victory) {
  game.mode="end";game.paused=false;hideScreens();ui.hud.classList.add("hidden");ui.dialogue.classList.add("hidden");ui.touchHint.classList.add("hidden");ui.missileButton.classList.add("hidden");setFlightInterface(false);
  const path=game.choices.join(" / ")||"UNWRITTEN";
  if(victory){
    ui.endKicker.textContent="CAMPAIGN COMPLETE";
    if(game.choices[1]==="POWER"){
      ui.endTitle.textContent="YOU BECAME THE DAWN.";
      ui.endBody.textContent=game.choices[0]==="MERCY"?"Rhea burns the dreadnought from within, then turns the Dawn Engine toward the empty suns. One by one, they wake. The rescued ark names the first new constellation after her.":"The cathedral-ship falls in a single white flash. The last star survives—but somewhere inside its fire, Rhea Voss is still fighting the weapon she chose to become.";
    }else{
      ui.endTitle.textContent="THE STAR REMEMBERS.";
      ui.endBody.textContent=game.choices[0]==="MERCY"?"Nyra pulls Rhea from the collapsing dreadnought as the rescued fleet enters the light. The war ends not with a conquest, but with three thousand voices carrying hope home.":"Together, Rhea and Nyra expose the Dominion’s secret and scatter its capital fleet. The last star becomes a beacon—not for an empire, but for every world ready to be free.";
    }
    localStorage.setItem("voidbreaker-ending",path);localStorage.setItem("voidbreaker-best",String(Math.max(game.score,Number(localStorage.getItem("voidbreaker-best"))||0)));
  }else{ui.endKicker.textContent="SIGNAL LOST";ui.endTitle.textContent="THE VOID CLOSED IN.";ui.endBody.textContent="The last signal from Rhea Voss crosses the dark for nine years. Then, on a forgotten moon, someone answers. The flight is not over yet.";}
  ui.finalScore.textContent=String(Math.floor(game.score)).padStart(6,"0");ui.finalKills.textContent=String(game.kills);ui.finalPath.textContent=path;ui.end.classList.remove("hidden");
}

function createLaser(color=0x76e7e1, enemy=false) {
  const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92,blending:THREE.AdditiveBlending,depthWrite:false});
  const core=new THREE.Mesh(brickBoxGeometry,material);core.scale.set(enemy?.18:.12,enemy?.74:.92,.14);group.add(core);
  const stud=new THREE.Mesh(new THREE.CylinderGeometry(enemy?.1:.075,enemy?.1:.075,.14,8),material);stud.rotation.x=Math.PI/2;stud.position.y=(enemy?.38:.48);group.add(stud);
  combatLayer.add(group);return group;
}

function shoot() {
  if(!player.ship||player.cannonJammed)return;
  if(game.difficulty==="tutorial"&&game.tutorialStep===1)game.tutorialFlags.fired=true;
  const level=Math.min(player.weaponLevel,5), count=level, spread=.28,profile=powerProfile(),assisted=difficultySettings().aimAssist;
  const heatRatio=player.cannonHeat/100,bloom=Math.pow(Math.max(0,(player.cannonHeat-28)/72),1.25),damageEfficiency=player.cannonHeat<26?1.18:player.cannonHeat>70?THREE.MathUtils.lerp(1,.68,(player.cannonHeat-70)/30):1;
  for(let i=0;i<count;i++){
    const x=player.x+(i-(count-1)/2)*spread;
    const mesh=createLaser(0x8ffff6,false);mesh.position.set(x,player.y+.48,.2);
    const assistedTarget=assisted?(player.target&&!player.target.dead?player.target:acquireTarget(x,player.y)):null;
    const aimedVx=assistedTarget?THREE.MathUtils.clamp((assistedTarget.x-x)*1.65,-4.2,4.2):(i-(count-1)/2)*.12,vx=aimedVx+(Math.random()-.5)*bloom*3.8;
    game.bullets.push({mesh,x,y:player.y+.48,vx,vy:15.5-bloom*1.2,damage:(level>=4?2:1)*profile.damage*damageEfficiency,life:1.8,radius:.12,assistTarget:assistedTarget});
  }
  if(player.drones){for(const side of[-1,1]){const mesh=createLaser(0x58c7ff,false);mesh.position.set(player.x+side*.95,player.y+.2,.2);game.bullets.push({mesh,x:player.x+side*.95,y:player.y+.2,vx:side*.25+(Math.random()-.5)*bloom*2,vy:14,damage:profile.damage*damageEfficiency,life:1.8,radius:.12});}}
  const powerHeat=game.powerMode==="weapons"?1.22:game.powerMode==="shields"?.82:1;player.cannonHeat=THREE.MathUtils.clamp(player.cannonHeat+(7.2+level*.7)*difficultySettings().cannonHeat*powerHeat,0,100);player.lastCannonShot=game.elapsed;
  if(player.cannonHeat>=100){player.cannonJammed=true;player.cooldown=1.2;game.shake=.24;createEffectPuff(player.x-.45,player.y+.15,{z:.45,color:0xff6a3d,scale:.24,life:.62,opacity:.62,driftX:-.16,driftY:.12,grow:1.45});createEffectPuff(player.x+.45,player.y+.15,{z:.45,color:0xff6a3d,scale:.24,life:.62,opacity:.62,driftX:.16,driftY:.12,grow:1.45});showCombatFeed("CANNONS OVERHEATED // RELEASE FIRE TO RESET","orange");audio.hit();}
  player.cooldown=Math.max(player.cooldown,.075,(.20-player.weaponLevel*.018)*profile.fire);player.weaponFlash=.075;player.recoil=Math.min(.16,player.recoil+.055+heatRatio*.035);audio.shoot();
}

function acquireTarget(fromX=player.x,fromY=player.y) {
  const candidates=game.enemies.filter((enemy)=>!enemy.dead&&enemy.y>fromY-.5);
  if(!candidates.length)return null;
  return candidates.reduce((best,enemy)=>{
    const distance=Math.hypot(enemy.x-fromX,(enemy.y-fromY)*.72)-enemy.radius*.55;
    const bestDistance=Math.hypot(best.x-fromX,(best.y-fromY)*.72)-best.radius*.55;
    return distance<bestDistance?enemy:best;
  });
}

function cycleTarget(direction=1) {
  if(game.mode!=="playing")return;
  const candidates=game.enemies.filter((enemy)=>!enemy.dead&&enemy.y>player.y-.5).sort((a,b)=>a.y-b.y||b.radius-a.radius);
  if(!candidates.length){player.target=null;showCombatFeed("NO HOSTILE TARGETS IN ARC","gold");return;}
  const current=candidates.indexOf(player.target),next=current<0?0:(current+direction+candidates.length)%candidates.length;
  player.target=candidates[next];
  if(game.difficulty==="tutorial"&&game.tutorialStep===5)game.tutorialFlags.cycled=true;
  showCombatFeed(`PRIORITY TARGET // ${player.target.kind.toUpperCase()} ${player.target.role}`,"cyan");updateTargetLock();updateHud();
}

function activatePulse() {
  if(game.mode!=="playing")return;
  if(player.pulseCharge<100){showCombatFeed(`EMP CHARGING // ${Math.floor(player.pulseCharge)}%`,"gold");return;}
  player.pulseCharge=0;game.pulseUses+=1;if(game.difficulty==="tutorial"&&game.tutorialStep===4)game.tutorialFlags.pulse=true;
  const purgedShots=game.enemyBullets.length;game.enemyBullets.forEach((bullet)=>{createEffectPuff(bullet.x,bullet.y,{z:.3,color:0x76e7e1,scale:.11,life:.28,opacity:.66,driftY:0,grow:1.8,additive:true});combatLayer.remove(bullet.mesh);});game.enemyBullets=[];
  let contactsHit=0,systemsDestroyed=0;
  game.enemies.forEach((enemy)=>{
    if(enemy.dead)return;
    contactsHit+=1;const duration=enemy.type==="boss"?2.4:enemy.type==="battery"?4.8:enemy.type==="bulwark"?4.1:4.6;
    enemy.disabledTimer=Math.max(enemy.disabledTimer,duration);
    enemy.fireTimer=Math.max(enemy.fireTimer,duration*.82);enemy.muzzleFlash=0;enemy.batteryFlash=0;enemy.hitPulse=.14;if(enemy.turrets)enemy.turrets.forEach((turret)=>turret.flash=0);
    const empDamage=enemy.type==="boss"?16:enemy.type==="battery"?7:enemy.type==="bulwark"?5:enemy.type==="lancer"?4.5:enemy.type==="warden"?5:3.2;
    damageEnemy(enemy,empDamage,"emp");
    createShockwave(enemy.x,enemy.y,0x76e7e1,false);createEffectPuff(enemy.x,enemy.y,{z:.72,color:0x76e7e1,scale:.25+enemy.radius*.09,life:.62,opacity:.82,driftY:.04,grow:1.7,additive:true});
    if(enemy.hp<=0){systemsDestroyed+=1;destroyEnemy(enemy);}
  });
  createShockwave(player.x,player.y,0x76e7e1,true);createShockwave(player.x,player.y,0xe8bd68,false);createEffectPuff(player.x,player.y,{z:.5,color:0xc7ffff,scale:.72,life:.58,opacity:.9,driftY:0,grow:2.2,additive:true});
  game.flash=.38;game.shake=.48;audio.pickup();showCombatFeed(`EMP STRIKE // ${contactsHit} DISABLED • ${purgedShots} SHOTS PURGED`,"gold");
  if(systemsDestroyed)showCombatFeed(`EMP CASCADE // ${systemsDestroyed} LIGHT SYSTEM${systemsDestroyed===1?"":"S"} DESTROYED`,"cyan");
  if(game.pulseUses===1)showDialogue("NS","COMMANDER NYRA SOL","EMP confirmed. Their weapons are dark and their electronics are burning—move now!",2500);
  updateHud();
}

function activateTactic(name) {
  if(name==="cycle"){cycleTarget(1);return;}
  if(name==="pulse"){activatePulse();return;}
  if(game.mode!=="playing"||!POWER_PROFILES[name])return;
  if(game.powerSwitchCooldown>0){showCombatFeed(`REACTOR BUSY // ${game.powerSwitchCooldown.toFixed(1)}s`,"gold");return;}
  game.powerMode=game.powerMode===name?"balanced":name;game.powerSwitchCooldown=1.2;
  if(game.difficulty==="tutorial"&&game.tutorialStep===3&&["weapons","shields","engines"].includes(name))game.tutorialFlags.power=true;
  const copy={balanced:"OUTPUT NORMALIZED",weapons:"CANNONS AMPLIFIED // SHIELDS EXPOSED",shields:"SHIELD REGEN // WEAPONS REDUCED",engines:"EVASIVE THRUST // WEAPONS REDUCED"}[game.powerMode];
  showCombatFeed(`REACTOR // ${copy}`,game.powerMode==="weapons"?"orange":"cyan");audio.pickup();updateHud();
}

function updateTargetLock() {
  player.target=player.target&&!player.target.dead&&player.target.y>player.y-.5?player.target:acquireTarget();
  if(!player.target){if(lockRing)lockRing.visible=false;return;}
  if(!lockRing){
    lockRing=new THREE.Mesh(new THREE.RingGeometry(.56,.69,8),new THREE.MeshBasicMaterial({color:0xff6a3d,transparent:true,opacity:.76,side:THREE.DoubleSide,depthTest:false}));
    lockRing.renderOrder=9;combatLayer.add(lockRing);
  }
  const guarded=guardingBulwark(player.target);lockRing.visible=true;lockRing.material.color.setHex(guarded?0xe8bd68:0xff6a3d);lockRing.material.opacity=guarded?.95:.76;lockRing.position.set(player.target.x,player.target.y,.85);lockRing.scale.setScalar(Math.max(1,player.target.radius*1.05)*(guarded?1.12:1));lockRing.rotation.z-=guarded?.055:.035;
}

function createMissileMesh() {
  const group=new THREE.Group(),studs=new Map();
  addBrick(group,studs,{w:.24,l:.72,h:.22,color:0xd6dedc,studs:[1,2]});addBrick(group,studs,{y:.48,w:.2,l:.25,h:.2,color:0xff6a3d,studs:[1,1]});
  for(const side of[-1,1])addBrick(group,studs,{x:side*.18,y:-.18,w:.22,l:.28,h:.1,color:0x48555a,studs:[1,1]});finishBrickStuds(group,studs);
  const flame=new THREE.Mesh(new THREE.BoxGeometry(.18,.42,.16),new THREE.MeshBasicMaterial({color:0x76e7e1,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));flame.position.y=-.58;group.add(flame);
  return group;
}

function launchMissile() {
  if(game.mode!=="playing"||game.paused||player.missileCooldown>0||player.missiles<=0)return;
  const target=player.target&&!player.target.dead?player.target:acquireTarget();if(!target)return;
  const side=player.missiles%2===0?-1:1,mesh=createMissileMesh(),x=player.x+side*.52,y=player.y+.16;
  mesh.position.set(x,y,.72);combatLayer.add(mesh);game.missiles.push({mesh,x,y,vx:side*2.1,vy:5.2,speed:9.5,target,damage:difficultySettings().missileDamage*powerProfile().missile,splash:2.0,life:5.5,trailTimer:0});
  player.missiles-=1;player.missileCooldown=.72;player.missileReload=0;audio.missile();game.shake=.12;updateHud();
  if(game.difficulty==="tutorial"&&game.tutorialStep===2)game.tutorialFlags.missile=true;
}

function detonateMissile(missile) {
  if(missile.life<=0)return;missile.life=0;combatLayer.remove(missile.mesh);createExplosion(missile.x,missile.y,0xff8b35,false);createShockwave(missile.x,missile.y,0xff9b57,false);audio.explode(false);game.shake=.26;
  for(const enemy of game.enemies){
    if(enemy.dead)continue;const distance=Math.hypot(enemy.x-missile.x,enemy.y-missile.y);if(distance>missile.splash+enemy.radius)continue;
    const falloff=Math.max(.35,1-distance/(missile.splash+enemy.radius));damageEnemy(enemy,Math.ceil(missile.damage*falloff),"missile");enemy.hitPulse=.12;if(enemy.hp<=0)destroyEnemy(enemy);
  }
}

function updateMissiles(dt) {
  for(const missile of game.missiles){
    missile.life-=dt;if(missile.life<=0){combatLayer.remove(missile.mesh);continue;}
    if(!missile.target||missile.target.dead)missile.target=acquireTarget(missile.x,missile.y);
    if(missile.target){const dx=missile.target.x-missile.x,dy=missile.target.y-missile.y,length=Math.hypot(dx,dy)||1;missile.speed=Math.min(15.5,missile.speed+dt*3.2);const steer=Math.min(1,dt*5.2);missile.vx=THREE.MathUtils.lerp(missile.vx,dx/length*missile.speed,steer);missile.vy=THREE.MathUtils.lerp(missile.vy,dy/length*missile.speed,steer);}
    missile.x+=missile.vx*dt;missile.y+=missile.vy*dt;missile.mesh.position.set(missile.x,missile.y,.72);missile.mesh.rotation.z=Math.atan2(-missile.vx,missile.vy);missile.mesh.children[2].scale.y=.8+Math.random()*.65;
    missile.trailTimer-=dt;if(missile.trailTimer<=0){missile.trailTimer=.055;createEffectPuff(missile.x-missile.vx*.018,missile.y-missile.vy*.018,{z:.66,color:0x91e9f2,scale:.16,life:.34,opacity:.48,driftX:-missile.vx*.035,driftY:-missile.vy*.035,grow:1.4,additive:true});}
    if(missile.target&&!missile.target.dead&&Math.hypot(missile.x-missile.target.x,missile.y-missile.target.y)<missile.target.radius+.24)detonateMissile(missile);
  }
  game.missiles=game.missiles.filter((missile)=>missile.life>0);
}

function guardingBulwark(enemy) {
  if(!enemy||enemy.type==="bulwark"||enemy.type==="boss")return null;
  return game.enemies.find((unit)=>!unit.dead&&unit.type==="bulwark"&&Math.hypot(unit.x-enemy.x,unit.y-enemy.y)<4.15)||null;
}

function counterLabel(enemy) {
  if(guardingBulwark(enemy))return "GUARDED";
  if(enemy.type==="ghost"&&enemy.phased)return "PHASED";
  if(enemy.type==="wraith"||enemy.type==="voidfang"||enemy.type==="ghost"||enemy.type==="vampire")return "CANNON +";
  if(enemy.type==="lancer"||enemy.type==="bulwark"||enemy.type==="battery"||enemy.type==="rammer"||enemy.type==="starmaw")return "MISSILE +";
  if(enemy.type==="warden")return "CANNON +";
  if(enemy.type==="boss"&&enemy.shieldHp>0)return "MISSILE +";
  return "HULL";
}

function attachGuardAura(enemy) {
  const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({color:0xe8bd68,transparent:true,opacity:.19,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  const outer=new THREE.Mesh(new THREE.RingGeometry(3.72,3.88,12),material),inner=new THREE.Mesh(new THREE.RingGeometry(3.05,3.2,12),material.clone());inner.material.opacity=.1;group.add(outer,inner);group.position.set(enemy.x,enemy.y,.08);group.renderOrder=2;combatLayer.add(group);enemy.guardAura=group;
}

function promotePilotHunter(enemy) {
  enemy.kind="Wraith Ace";enemy.role="HUNTER";enemy.hunter=true;enemy.attack="hunter";enemy.speed*=1.18;enemy.fire=1.34;enemy.hp=Math.ceil(enemy.hp*1.75);enemy.maxHp=enemy.hp;enemy.worth=320;enemy.radius=.78;
  const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({color:0xffa14d,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.88,1.01,8),material);group.add(ring);
  for(const side of[-1,1]){const chevron=new THREE.Mesh(new THREE.BoxGeometry(.36,.08,.04),material.clone());chevron.position.set(side*1.18,.45,.02);chevron.rotation.z=side*.58;group.add(chevron);}
  group.position.set(enemy.x,enemy.y,.12);group.renderOrder=8;combatLayer.add(group);enemy.hunterMark=group;
}

function createWeaponBatteryShip() {
  const group=new THREE.Group(),studs=new Map(),dark=0x17171b,armor=0x3c4147,accent=0xa42b27,warning=0xe8792d;
  addBrick(group,studs,{w:3.3,l:4.6,h:.72,color:dark,studs:[4,6]});
  addBrick(group,studs,{y:.42,z:.55,w:2.55,l:2.75,h:.58,color:armor,studs:[3,3]});
  addBrick(group,studs,{y:1.65,z:.42,w:2.8,l:1.05,h:.48,color:accent,studs:[3,1]});
  for(const side of[-1,1]){
    addBrick(group,studs,{x:side*1.72,y:.28,z:.12,w:.7,l:3.45,h:.56,color:armor,studs:[1,4]});
    addBrick(group,studs,{x:side*1.72,y:-1.55,z:.38,w:.52,l:.72,h:.54,color:warning,studs:[1,1]});
  }
  const turret=new THREE.Group(),turretBase=new THREE.Mesh(new THREE.CylinderGeometry(.82,1.02,.46,12),new THREE.MeshStandardMaterial({color:0x262a2f,metalness:.82,roughness:.28,emissive:0x310503,emissiveIntensity:.25}));
  turretBase.rotation.x=Math.PI/2;turret.add(turretBase);const muzzles=[];
  for(const side of[-1,1]){
    const barrel=new THREE.Mesh(new THREE.BoxGeometry(.3,2.35,.3),new THREE.MeshStandardMaterial({color:0x69747a,metalness:.9,roughness:.2,emissive:0x451006,emissiveIntensity:.38}));barrel.position.set(side*.36,-1.1,.08);turret.add(barrel);
    const muzzle=new THREE.Mesh(new THREE.BoxGeometry(.38,.38,.38),new THREE.MeshBasicMaterial({color:0xffa14d,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));muzzle.position.set(side*.36,-2.28,.08);muzzle.visible=false;turret.add(muzzle);muzzles.push(muzzle);
  }
  turret.position.set(0,-.18,1.05);group.add(turret);finishBrickStuds(group,studs);group.userData.batteryTurret=turret;group.userData.batteryMuzzles=muzzles;group.name="Ace_Weapon_Battery";combatLayer.add(group);return group;
}

function createNightmareMonster(type) {
  const group=new THREE.Group(),studs=new Map(),tentacles=[],eyes=[],dark=0x15121b,purple=0x4e275f,flesh=0x8d2d66,acid=0x95ff4f,bone=0xd9d2a5;
  if(type==="voidfang"){
    addBrick(group,studs,{y:.7,w:2.45,l:4.9,h:1.05,color:dark,studs:[3,6]});
    addBrick(group,studs,{y:-.55,z:.72,w:1.85,l:2.5,h:.72,color:purple,studs:[2,3]});
    addBrick(group,studs,{y:2.75,z:.05,w:1.3,l:1.45,h:.74,color:flesh,studs:[2,2]});
    for(const side of[-1,1]){
      addBrick(group,studs,{x:side*1.22,y:-2.15,z:.12,w:.62,l:2.6,h:.55,color:flesh,studs:[1,3],rotation:side*.36});
      addBrick(group,studs,{x:side*.68,y:-2.55,z:.54,w:.34,l:1.35,h:.4,color:bone,studs:[1,2],rotation:side*.18});
      for(let index=0;index<3;index++){
        const segment=new THREE.Mesh(brickBoxGeometry,brickMaterial(index===2?flesh:purple));segment.scale.set(.38,1.15-index*.16,.38);segment.position.set(side*(1.45+index*.62),1.25+index*.62,-.08);segment.rotation.z=side*(-.48-index*.18);segment.userData.baseRotation=segment.rotation.z;group.add(segment);tentacles.push(segment);
      }
    }
    for(const x of[-.58,.58]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshBasicMaterial({color:acid}));eye.position.set(x,-1.35,.92);group.add(eye);eyes.push(eye);}
  }else{
    addBrick(group,studs,{y:.35,w:5.2,l:8.4,h:1.65,color:dark,studs:[6,9]});
    addBrick(group,studs,{y:.25,z:1.25,w:4.15,l:5.5,h:1.2,color:purple,studs:[5,6]});
    addBrick(group,studs,{y:-3.65,z:.42,w:4.55,l:1.15,h:.9,color:flesh,studs:[5,1]});
    addBrick(group,studs,{y:-4.18,z:.32,w:3.15,l:.62,h:.62,color:dark,studs:[4,1]});
    for(const x of[-1.12,-.38,.38,1.12])addBrick(group,studs,{x,y:-4.45,z:.66,w:.3,l:.82,h:.42,color:bone,studs:[1,1]});
    for(const side of[-1,1]){
      for(let arm=0;arm<2;arm++)for(let index=0;index<3;index++){
        const segment=new THREE.Mesh(brickBoxGeometry,brickMaterial(index===2?flesh:purple));segment.scale.set(.62,1.5-index*.2,.55);segment.position.set(side*(2.75+index*.85),1.65-arm*2.25+index*.35,-.12);segment.rotation.z=side*(-.62-index*.13+(arm?-.12:.12));segment.userData.baseRotation=segment.rotation.z;group.add(segment);tentacles.push(segment);
      }
    }
    for(const x of[-1.28,1.28]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),new THREE.MeshBasicMaterial({color:acid}));eye.position.set(x,-2.45,1.72);group.add(eye);eyes.push(eye);}
  }
  finishBrickStuds(group,studs);group.userData.monsterParts=tentacles;group.userData.monsterEyes=eyes;group.name=type==="voidfang"?"Nightmare_Voidfang":"Nightmare_Star_Maw";combatLayer.add(group);return group;
}

function createSiegeRamShip() {
  const group=new THREE.Group(),studs=new Map(),dark=0x17181d,armor=0x545d63,red=0xa82c29,warning=0xf0a53c,bone=0xd9d2a5;
  addBrick(group,studs,{y:.35,w:3.4,l:6.7,h:1.15,color:dark,studs:[4,8]});
  addBrick(group,studs,{y:-.65,z:.82,w:2.8,l:4.2,h:.78,color:armor,studs:[3,5]});
  addBrick(group,studs,{y:2.9,z:.25,w:3.9,l:1.35,h:.72,color:red,studs:[4,2]});
  addBrick(group,studs,{y:-3.45,z:.28,w:3.25,l:1.05,h:.9,color:warning,studs:[4,1]});
  for(const side of[-1,1]){
    addBrick(group,studs,{x:side*1.85,y:.15,z:-.08,w:1.1,l:5.2,h:.72,color:armor,studs:[1,6],rotation:side*.11});
    addBrick(group,studs,{x:side*1.3,y:-4.45,z:.36,w:.48,l:3.25,h:.56,color:bone,studs:[1,4],rotation:side*.11});
    addBrick(group,studs,{x:side*2.25,y:-2.25,z:.18,w:.65,l:2.2,h:.55,color:red,studs:[1,3],rotation:side*.24});
  }
  addBrick(group,studs,{y:-5.55,z:.38,w:.8,l:2.3,h:.7,color:bone,studs:[1,3]});
  finishBrickStuds(group,studs);group.name="Nightmare_Siege_Ram";combatLayer.add(group);return group;
}

function createNightmareUndead(type) {
  const group=new THREE.Group(),studs=new Map(),animatedParts=[],eyes=[],spectral=0x9ff8ff,pale=0xd8f8f1,dark=0x17121d,crimson=0xa7223a,bone=0xf0e5c8;
  if(type==="ghost"){
    addBrick(group,studs,{y:.35,w:2.7,l:4.6,h:1.05,color:spectral,studs:[3,5],translucent:true});
    addBrick(group,studs,{y:-2.25,z:.42,w:2.15,l:1.35,h:.82,color:pale,studs:[3,2],translucent:true});
    for(const side of[-1,1]){
      const arm=new THREE.Mesh(brickBoxGeometry,brickMaterial(spectral,true));arm.scale.set(.48,2,.42);arm.position.set(side*1.65,-.1,.05);arm.rotation.z=side*.48;arm.userData.baseRotation=arm.rotation.z;group.add(arm);animatedParts.push(arm);
      for(let index=0;index<2;index++){const wisp=new THREE.Mesh(brickBoxGeometry,brickMaterial(index?spectral:pale,true));wisp.scale.set(.42,1.2-index*.2,.38);wisp.position.set(side*(.68+index*.5),2.95+index*.78,-.08);wisp.rotation.z=side*(-.22-index*.18);wisp.userData.baseRotation=wisp.rotation.z;group.add(wisp);animatedParts.push(wisp);}
    }
    for(const x of[-.62,.62]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshBasicMaterial({color:0x53ffff}));eye.position.set(x,-2.48,1.05);group.add(eye);eyes.push(eye);}
    const aura=new THREE.Mesh(new THREE.RingGeometry(2.25,2.55,12),new THREE.MeshBasicMaterial({color:0x6ef7ff,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));aura.position.z=-.12;group.add(aura);group.userData.ghostAura=aura;
  }else{
    addBrick(group,studs,{y:.25,w:2.5,l:5.4,h:1.05,color:dark,studs:[3,6]});
    addBrick(group,studs,{y:-1.55,z:.82,w:2,l:2.05,h:.72,color:crimson,studs:[2,3]});
    addBrick(group,studs,{y:2.75,z:.05,w:1.4,l:1.5,h:.68,color:dark,studs:[2,2]});
    for(const side of[-1,1]){
      for(let index=0;index<3;index++){const wing=new THREE.Mesh(brickBoxGeometry,brickMaterial(index===1?crimson:dark));wing.scale.set(1.55-index*.2,1.05,.38);wing.position.set(side*(1.72+index*1.18),.6+index*.62,-.08);wing.rotation.z=side*(-.42-index*.18);wing.userData.baseRotation=wing.rotation.z;group.add(wing);animatedParts.push(wing);}
      addBrick(group,studs,{x:side*.58,y:-2.92,z:.72,w:.28,l:.9,h:.38,color:bone,studs:[1,1],rotation:side*.12});
    }
    for(const x of[-.58,.58]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),new THREE.MeshBasicMaterial({color:0xff3158}));eye.position.set(x,-2.25,1.18);group.add(eye);eyes.push(eye);}
  }
  finishBrickStuds(group,studs);group.userData.undeadParts=animatedParts;group.userData.undeadEyes=eyes;group.name=type==="ghost"?"Nightmare_Ghost":"Nightmare_Void_Vampire";combatLayer.add(group);return group;
}

function spawnEnemy(type,x=-99,y=11.5) {
  const baseConfig={
    wraith:{kind:"Wraith",role:"INTERCEPTOR",scale:.46,hp:3,speed:3.65,worth:120,fire:2.25,radius:.68,attack:"single"},
    lancer:{kind:"Lancer",role:"MISSILE FRIGATE",scale:.29,hp:9,speed:2.15,worth:330,fire:1.65,radius:1.2,attack:"spread"},
    battery:{kind:"Reaper Battery",role:"HEAVY GUN PLATFORM",scale:.72,hp:18,speed:.72,worth:780,fire:1.95,radius:1.48,attack:"battery"},
    rammer:{kind:"Siege Ram",role:"IMPACT CORVETTE",scale:.34,hp:13,speed:1.38,worth:620,fire:1.1,radius:1.28,attack:"ram"},
    ghost:{kind:"Ghost",role:"PHASED APPARITION",scale:.38,hp:7,speed:1.72,worth:520,fire:1.48,radius:1.02,attack:"haunt"},
    vampire:{kind:"Void Vampire",role:"LIFE DRAINER",scale:.34,hp:10,speed:2.65,worth:650,fire:1.32,radius:1.08,attack:"drain"},
    bulwark:{kind:"Bulwark",role:"ARTILLERY",scale:.17,hp:26,speed:.92,worth:950,fire:1.22,radius:2.02,attack:"artillery"},
    voidfang:{kind:"Voidfang",role:"VOID PREDATOR",scale:.38,hp:8,speed:3.15,worth:440,fire:1.18,radius:.96,attack:"fang"},
    starmaw:{kind:"Star Maw",role:"LIVING ARTILLERY",scale:.22,hp:24,speed:.84,worth:1050,fire:1.52,radius:2.15,attack:"acid"},
    warden:{kind:"Aegis Drone",role:"POINT DEFENSE",model:"Wraith",scale:.38,hp:7,speed:2.4,worth:420,fire:1.45,radius:.82,attack:"single"},
    boss:{kind:"Dreadnought",role:"WORLD-SHIP",scale:.21,hp:300,speed:.45,worth:7000,fire:.54,radius:3.75,attack:"carrier"}
  }[type];
  const config={...baseConfig,hp:Math.max(1,Math.ceil(baseConfig.hp*difficultySettings().enemyHealth))};
  const enemy={...config,maxHp:config.hp,type,x:x===-99?(-7.2+Math.random()*14.4):x,y,baseX:x===-99?0:x,age:0,fireTimer:1+Math.random(),phase:Math.random()*6.28,phaseLocked:0,dead:false,hitPulse:0,shieldFlash:0,disabledTimer:0,empFx:0,summoned:new Set()};
  if(x===-99)enemy.baseX=enemy.x;
  enemy.ship=type==="battery"?createWeaponBatteryShip():type==="rammer"?createSiegeRamShip():type==="ghost"||type==="vampire"?createNightmareUndead(type):type==="voidfang"||type==="starmaw"?createNightmareMonster(type):cloneShip(config.model||config.kind,config.scale);enemy.ship.scale.setScalar(config.scale*.08);enemy.ship.position.set(enemy.x,enemy.y,type==="boss"?.52:type==="bulwark"||type==="starmaw"?.38:.3);enemy.ship.rotation.x=type==="boss"?.03:0;attachEnemySystems(enemy);if(type==="battery"){enemy.batteryTurret=enemy.ship.userData.batteryTurret;enemy.batteryMuzzles=enemy.ship.userData.batteryMuzzles;enemy.batteryFlash=0;}if(type==="rammer"){enemy.ramState="tracking";enemy.ramChargeTimer=0;enemy.ramLockedX=enemy.x;}if(type==="ghost"||type==="vampire"){enemy.undeadParts=enemy.ship.userData.undeadParts;enemy.undeadEyes=enemy.ship.userData.undeadEyes;enemy.ghostAura=enemy.ship.userData.ghostAura;}if(type==="voidfang"||type==="starmaw"){enemy.monsterParts=enemy.ship.userData.monsterParts;enemy.monsterEyes=enemy.ship.userData.monsterEyes;}if(type==="bulwark")attachGuardAura(enemy);
  if(type==="boss")attachBossDefense(enemy);
  game.enemies.push(enemy);return enemy;
}

function attachBossDefense(enemy) {
  enemy.maxShield=Math.max(48,Math.ceil(78*difficultySettings().enemyHealth));enemy.shieldHp=enemy.maxShield;enemy.pointDefenseTimer=2.6;enemy.emergencyShieldUsed=false;
  const material=new THREE.MeshBasicMaterial({color:0x58d9ff,transparent:true,opacity:.2,wireframe:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
  enemy.shieldMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(enemy.radius*1.12,1),material);enemy.shieldMesh.position.set(enemy.x,enemy.y,.56);enemy.shieldMesh.scale.set(1,.82,.52);enemy.shieldMesh.renderOrder=3;combatLayer.add(enemy.shieldMesh);
  attachBossWeapons(enemy);
  showCombatFeed("AEGIS DEFENSE GRID // ONLINE","orange");
}

function attachBossWeapons(enemy) {
  enemy.weaponCycle=0;enemy.turrets=[];
  const mounts=game.difficulty==="nightmare"?[[-4.1,.45],[-3.25,-.15],[-2.15,-.72],[0,-2.22],[2.15,-.72],[3.25,-.15],[4.1,.45]]:game.difficulty==="ace"?[[-3.25,-.15],[-2.15,-.72],[0,-2.22],[2.15,-.72],[3.25,-.15]]:[[-2.15,-.72],[0,-2.22],[2.15,-.72]];
  for(const [offsetX,offsetY] of mounts){
    const group=new THREE.Group(),baseMaterial=new THREE.MeshStandardMaterial({color:0x252b31,metalness:.88,roughness:.3,emissive:0x2d0502,emissiveIntensity:.35});
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.42,.55,.28,12),baseMaterial);base.rotation.x=Math.PI/2;group.add(base);
    const barrel=new THREE.Mesh(new THREE.BoxGeometry(.24,1.42,.24),new THREE.MeshStandardMaterial({color:0x58636a,metalness:.9,roughness:.22,emissive:0x521006,emissiveIntensity:.5}));barrel.position.y=-.66;barrel.position.z=.02;group.add(barrel);
    const muzzle=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshBasicMaterial({color:0xff8b35,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));muzzle.position.y=-1.42;muzzle.visible=false;group.add(muzzle);
    group.position.set(enemy.x+offsetX,enemy.y+offsetY,.92);group.renderOrder=4;combatLayer.add(group);enemy.turrets.push({group,barrel,muzzle,offsetX,offsetY,flash:0});
  }
  if(game.difficulty==="nightmare")showCombatFeed("WORLD-SHIP GUN BATTERIES // SEVEN MOUNTS ACTIVE","orange");
  else if(game.difficulty==="ace")showCombatFeed("WORLD-SHIP GUN BATTERIES // FIVE MOUNTS ACTIVE","orange");
}

function fireBossWeapons(enemy) {
  enemy.weaponCycle+=1;const lowHull=enemy.hp<enemy.maxHp*.45,fanVolley=enemy.weaponCycle%3===0;
  if(fanVolley){
    const count=game.difficulty==="nightmare"?(lowHull?15:11):(lowHull?11:7);
    for(let i=0;i<count;i++){const angle=-Math.PI*.82+(Math.PI*.64*i)/(count-1);spawnEnemyBullet(enemy.x,enemy.y-2.5,Math.sin(angle)*5.8,-Math.cos(angle)*5.8,.17);}
    enemy.turrets.forEach((turret)=>turret.flash=.18);enemy.fireTimer=(lowHull?.48:.72)*difficultySettings().enemyFire;return;
  }
  const activeTurrets=lowHull?enemy.turrets:enemy.turrets.filter((_,index)=>index!==enemy.weaponCycle%3);
  activeTurrets.forEach((turret)=>{const x=enemy.x+turret.offsetX,y=enemy.y+turret.offsetY,dx=player.x-x,dy=player.y-y,length=Math.hypot(dx,dy)||1;spawnEnemyBullet(x,y,dx/length*5.35,dy/length*5.35,.15,0xff8b35,6.5);turret.flash=.2;});
  enemy.fireTimer=(lowHull?.42:.66)*difficultySettings().enemyFire;
}

function updateBossWeapons(enemy,dt) {
  enemy.turrets.forEach((turret)=>{const x=enemy.x+turret.offsetX,y=enemy.y+turret.offsetY,dx=player.x-x,dy=player.y-y;turret.group.position.set(x,y,.92);turret.group.rotation.z=Math.atan2(dx,-dy);turret.flash=Math.max(0,turret.flash-dt);turret.muzzle.visible=turret.flash>0;const glow=turret.flash>0?2.8:.5;turret.barrel.material.emissiveIntensity=glow;turret.muzzle.scale.setScalar(1+turret.flash*5);});
}

function damageEnemy(enemy,amount,source="cannon") {
  if(enemy.type==="boss"&&enemy.shieldHp>0){
    const shieldDamage=amount*(source==="missile"?1.45:1);enemy.shieldHp=Math.max(0,enemy.shieldHp-shieldDamage);enemy.shieldFlash=.22;
    if(enemy.shieldHp<=0){showCombatFeed("AEGIS SHIELD COLLAPSED","gold");showDialogue("NS","COMMANDER NYRA SOL","Shield is down. Hit the living core before Drae can rebuild it.",2600);audio.explode(false);}
    return;
  }
  if(enemy.type==="wraith"){amount*=source==="cannon"?1.35:source==="missile"?.62:1;}
  if(enemy.type==="rammer"){amount*=source==="missile"?1.25:source==="cannon"?.82:1;}
  if(enemy.type==="ghost"){
    if(source==="emp"){enemy.phaseLocked=4.8;enemy.phased=false;}
    else if(enemy.phased){amount*=.24;if(game.elapsed-(enemy.lastPhaseNotice||-9)>1.1){enemy.lastPhaseNotice=game.elapsed;showCombatFeed("GHOST PHASED // EMP TO MATERIALIZE","cyan");}}
    else amount*=source==="cannon"?1.18:source==="missile"?.74:1;
  }
  if(enemy.type==="vampire"){amount*=source==="cannon"?1.12:source==="missile"?.82:1;}
  if(enemy.type==="voidfang"){amount*=source==="cannon"?1.25:source==="missile"?.72:1;}
  if(enemy.type==="starmaw"){amount*=source==="missile"?1.5:source==="cannon"?.68:1;}
  if(enemy.type==="lancer"){amount*=source==="missile"?1.2:source==="cannon"?.9:1;}
  if(enemy.type==="battery"){amount*=source==="missile"?1.42:source==="cannon"?.78:1;}
  if(enemy.type==="bulwark"){amount*=source==="missile"?1.55:source==="cannon"?.62:1;}
  if(enemy.type==="warden"){amount*=source==="cannon"?1.15:source==="missile"?.68:1;}
  const guardian=guardingBulwark(enemy);if(guardian){amount*=source==="missile"?.74:.48;guardian.guardPulse=.28;if(game.elapsed-(enemy.lastGuardNotice||-9)>1.2){enemy.lastGuardNotice=game.elapsed;showCombatFeed(`${enemy.kind.toUpperCase()} GUARDED // BREAK THE BULWARK`,"gold");}}
  enemy.hp-=amount;enemy.damageFx=0;enemy.hitPulse=Math.min(.14,enemy.hitPulse+.045);
  if(enemy.type==="wraith"||enemy.type==="warden")enemy.phase+=source==="missile"?.9:(Math.random()-.5)*.45;
}

function spawnWave(dt) {
  const targetCount=waveTarget();if(game.spawned>=targetCount)return;game.spawnTimer-=dt;if(game.spawnTimer>0)return;
  if(game.enemies.filter((enemy)=>!enemy.dead).length>=difficultySettings().activeCap)return;
  if(game.act===2){spawnEnemy("boss",0,13);game.spawned=1;game.spawnTimer=999;}
  else{
    let type="wraith";
    const undeadLimit=game.act===0?2:3,undeadDue=difficultySettings().undead&&game.nightmareUndeadCount<undeadLimit&&game.spawned>=5+game.nightmareUndeadCount*4;
    const ramLimit=game.act===0?1:2,ramDue=difficultySettings().rammers&&game.nightmareRamCount<ramLimit&&game.spawned>=6+game.nightmareRamCount*4;
    const monsterLimit=game.act===0?2:3,monsterDue=difficultySettings().monsters&&game.nightmareMonsterCount<monsterLimit&&game.spawned>=4+game.nightmareMonsterCount*3;
    const batteryLimit=Math.ceil(targetCount/5),batteryDue=difficultySettings().weaponBatteries&&game.aceBatteryCount<batteryLimit&&game.spawned>=(game.aceBatteryCount+1)*2;
    const hunterLimit=Math.ceil(targetCount/4),hunterDue=difficultySettings().pilotHunters&&game.pilotHunterCount<hunterLimit&&game.spawned>=(game.pilotHunterCount+1)*3-1,selectedHunter=!undeadDue&&!ramDue&&!monsterDue&&!batteryDue&&hunterDue;
    if(undeadDue){type=game.nightmareUndeadCount%2===0?"ghost":"vampire";game.nightmareUndeadCount+=1;}
    else if(ramDue){type="rammer";game.nightmareRamCount+=1;}
    else if(monsterDue){type=game.nightmareMonsterCount%2===0?"voidfang":"starmaw";game.nightmareMonsterCount+=1;}
    else if(batteryDue){type="battery";game.aceBatteryCount+=1;}
    else if(selectedHunter){type="wraith";game.pilotHunterCount+=1;}
    else if(game.act===0&&game.spawned===0)type="bulwark";
    else if(game.act===0){const roll=Math.random();type=roll<.55?"wraith":roll<.80?"lancer":"bulwark";}
    else{const roll=Math.random();type=roll<.34?"wraith":roll<.68?"lancer":"bulwark";}
    const primary=spawnEnemy(type);if(selectedHunter){promotePilotHunter(primary);if(game.pilotHunterCount===1)showCombatFeed("WRAITH ACE WING // TWIN-SHOT HUNTERS","orange");}if(type==="ghost")showCombatFeed("GHOST CONTACT // PHASE SIGNATURE UNSTABLE","cyan");if(type==="vampire")showCombatFeed("VOID VAMPIRE // DRAIN BOLTS INBOUND","orange");if(type==="rammer")showCombatFeed("SIEGE RAM // WATCH FOR CHARGE LANE","orange");if(type==="voidfang")showCombatFeed("VOIDFANG // VENOM DIVE INBOUND","orange");if(type==="starmaw")showCombatFeed("STAR MAW // LIVING ARTILLERY AWAKENED","orange");game.spawned+=1;
    if(type==="bulwark"&&game.spawned<targetCount&&game.enemies.filter((enemy)=>!enemy.dead).length<difficultySettings().activeCap){const side=primary.x>0?-1:1,escort=spawnEnemy("lancer",THREE.MathUtils.clamp(primary.x+side*2.35,-7.1,7.1),12.1);escort.formationLeader=primary;escort.formationOffsetX=side*2.35;escort.formationOffsetY=.62;game.spawned+=1;showCombatFeed("BULWARK FORMATION // FRIGATE GUARDED","orange");}
    game.spawnTimer=(type==="bulwark"||type==="starmaw"?1.15:type==="battery"||type==="rammer"?1.3:type==="ghost"||type==="vampire"?1:game.act===0?.82:.68)*Math.max(1,difficultySettings().enemyFire*.8);
  }
}

function updateEnemy(enemy,dt) {
  enemy.disabledTimer=Math.max(0,enemy.disabledTimer-dt);enemy.phaseLocked=Math.max(0,(enemy.phaseLocked||0)-dt);const disabled=enemy.disabledTimer>0,moveDt=dt*(disabled?.16:1);enemy.age+=moveDt;if(!disabled)enemy.fireTimer-=dt;enemy.hitPulse=Math.max(0,enemy.hitPulse-dt*.75);enemy.shieldFlash=Math.max(0,enemy.shieldFlash-dt);enemy.muzzleFlash=Math.max(0,enemy.muzzleFlash-dt);enemy.recoil=Math.max(0,enemy.recoil-dt*.72);enemy.damageFx-=dt;enemy.empFx-=dt;enemy.guardPulse=Math.max(0,(enemy.guardPulse||0)-dt);
  if(enemy.type==="boss"){
    enemy.y=Math.max(5.4,enemy.y-enemy.speed*moveDt);enemy.x=Math.sin(enemy.age*.42)*2.1;
    if(!disabled)enemy.pointDefenseTimer-=dt;
    if(!disabled&&enemy.shieldHp>0&&enemy.pointDefenseTimer<=0){
      const threat=game.missiles.find((missile)=>missile.life>0&&Math.hypot(missile.x-enemy.x,missile.y-enemy.y)<5.6);
      if(threat){threat.life=0;combatLayer.remove(threat.mesh);createExplosion(threat.x,threat.y,0x58d9ff,false);showCombatFeed("POINT DEFENSE // MISSILE INTERCEPTED","orange");enemy.pointDefenseTimer=game.difficulty==="nightmare"?2.8:game.difficulty==="ace"?3.6:game.difficulty==="pilot"?4.3:5.1;audio.hit();}
    }
    if(enemy.hp<enemy.maxHp*.48&&!enemy.emergencyShieldUsed){enemy.emergencyShieldUsed=true;enemy.shieldHp=Math.ceil(enemy.maxShield*(game.difficulty==="nightmare"?.58:.45));showCombatFeed("EMERGENCY AEGIS // RESTORED","orange");showDialogue("AD","ADMIRAL DRAE","You thought a cathedral had only one wall?",2400);}
    if(!disabled&&enemy.fireTimer<=0&&enemy.y<10)fireBossWeapons(enemy);
    const mark=Math.floor(enemy.age),defenseWaveCap=game.difficulty==="nightmare"?5:game.difficulty==="story"?2:game.difficulty==="pilot"?3:4;
    if(enemy.age>6&&mark%8===0&&!enemy.summoned.has(mark)&&enemy.summoned.size<defenseWaveCap&&game.enemies.filter((item)=>!item.dead).length<difficultySettings().activeCap){enemy.summoned.add(mark);const left=spawnEnemy("warden",enemy.x-3.4,enemy.y-1.5);left.guardianOf=enemy;left.orbitOffset=Math.PI;if(game.enemies.filter((item)=>!item.dead).length<difficultySettings().activeCap){const right=spawnEnemy("warden",enemy.x+3.4,enemy.y-1.5);right.guardianOf=enemy;right.orbitOffset=0;}showCombatFeed("AEGIS DEFENSE WING DEPLOYED","orange");}
  }else if(enemy.type==="warden"){
    if(enemy.guardianOf&&!enemy.guardianOf.dead){const angle=enemy.age*.82+enemy.orbitOffset;enemy.x=enemy.guardianOf.x+Math.cos(angle)*4.25;enemy.y=enemy.guardianOf.y-1.1+Math.sin(angle)*1.7;}
    else{enemy.y-=enemy.speed*moveDt;enemy.x=enemy.baseX+Math.sin(enemy.age*2.2+enemy.phase)*1.1;}
    if(!disabled&&enemy.fireTimer<=0&&enemy.y<10){fireAtPlayer(enemy);enemy.fireTimer=(enemy.fire+Math.random()*.5)*difficultySettings().enemyFire;}
  }else if(enemy.formationLeader&&!enemy.formationLeader.dead){
    enemy.x=enemy.formationLeader.x+enemy.formationOffsetX+Math.sin(enemy.age*1.4+enemy.phase)*.3;enemy.y=enemy.formationLeader.y+enemy.formationOffsetY+Math.sin(enemy.age*1.1)*.18;
    if(!disabled&&enemy.fireTimer<=0&&enemy.y<9.5){fireAtPlayer(enemy);enemy.fireTimer=(enemy.fire+Math.random()*.7)*difficultySettings().enemyFire;}
  }else{
    if(enemy.type==="ghost"){
      enemy.phased=!disabled&&enemy.phaseLocked<=0&&Math.sin(enemy.age*2.35+enemy.phase)>.32;enemy.y-=enemy.speed*.72*moveDt;enemy.x=enemy.baseX+Math.sin(enemy.age*1.65+enemy.phase)*1.9+Math.sin(enemy.age*4.8)*.28;
    }else if(enemy.type==="vampire"){
      enemy.y-=enemy.speed*moveDt*(1+Math.sin(enemy.age*3.4+enemy.phase)*.16);enemy.x=enemy.baseX+Math.sin(enemy.age*3.25+enemy.phase)*2.45;
    }else if(enemy.type==="rammer"){
      if(enemy.ramState==="tracking"){
        enemy.y-=enemy.speed*.44*moveDt;enemy.x=THREE.MathUtils.lerp(enemy.x,THREE.MathUtils.clamp(player.x,-7.1,7.1),Math.min(1,moveDt*1.55));enemy.baseX=enemy.x;
        if(!disabled&&enemy.fireTimer<=0&&enemy.y<9.6){enemy.ramState="charge";enemy.ramChargeTimer=1.85;enemy.ramLockedX=player.x;enemy.fireTimer=999;showCombatFeed("RAM LOCK // SIDE-STEP THE CHARGE","orange");audio.hit();}
      }else{
        enemy.ramChargeTimer-=dt;enemy.x=THREE.MathUtils.lerp(enemy.x,enemy.ramLockedX,Math.min(1,moveDt*4.2));enemy.y-=enemy.speed*6.1*moveDt;
        if(enemy.ramChargeTimer<=0&&enemy.y>player.y+1.5){enemy.ramState="tracking";enemy.fireTimer=1.5;}
      }
    }else if(enemy.type==="wraith"){
      enemy.y-=enemy.speed*moveDt*(1+Math.sin(enemy.age*2.7+enemy.phase)*.12);
      const hunterSweep=enemy.hunter?2.18:1.65,hunterFeint=enemy.hunter?.48:.22;enemy.x=enemy.baseX+Math.sin(enemy.age*(enemy.hunter?3.65:3.1)+enemy.phase)*hunterSweep+Math.sin(enemy.age*(enemy.hunter?8.6:7.2))*hunterFeint;
    }else if(enemy.type==="voidfang"){
      enemy.y-=enemy.speed*moveDt*(1+Math.sin(enemy.age*3.8+enemy.phase)*.18);enemy.x=enemy.baseX+Math.sin(enemy.age*4.25+enemy.phase)*2.35+Math.sin(enemy.age*9.2)*.42;
    }else if(enemy.type==="lancer"){
      enemy.y-=enemy.speed*moveDt;enemy.x=enemy.baseX+Math.sin(enemy.age*1.18+enemy.phase)*1.35;
    }else if(enemy.type==="starmaw"){
      enemy.y=Math.max(4.85,enemy.y-enemy.speed*moveDt);enemy.x=enemy.baseX+Math.sin(enemy.age*.72+enemy.phase)*1.12;
    }else{
      enemy.y=Math.max(5.2,enemy.y-enemy.speed*moveDt);enemy.x=enemy.baseX+Math.sin(enemy.age*.52+enemy.phase)*.72;
    }
    if(enemy.type!=="rammer"&&!disabled&&enemy.fireTimer<=0&&enemy.y<9.5){fireAtPlayer(enemy);enemy.fireTimer=(enemy.fire+Math.random()*.7)*difficultySettings().enemyFire;}
  }
  const lateralVelocity=(enemy.x-enemy.previousX)/Math.max(.001,dt);enemy.previousX=enemy.x;
  enemy.ship.position.set(enemy.x,enemy.y+enemy.recoil,enemy.type==="boss"?.52:enemy.type==="bulwark"||enemy.type==="starmaw"?.38:.3);
  const bank=enemy.type==="voidfang"?.34:enemy.type==="wraith"?.28:enemy.type==="lancer"?.12:enemy.type==="rammer"?.07:enemy.type==="starmaw"?.04:enemy.type==="bulwark"?.025:.018;
  const desiredBank=THREE.MathUtils.clamp(-lateralVelocity*.075,-bank,bank);enemy.ship.rotation.z=THREE.MathUtils.lerp(enemy.ship.rotation.z,desiredBank,Math.min(1,dt*7));
  enemy.ship.rotation.x=Math.sin(enemy.age*(enemy.type==="wraith"||enemy.type==="voidfang"?2.2:.7))*bank*.32;
  const reveal=1-Math.pow(1-Math.min(1,enemy.age/.38),3),charge=enemy.fireTimer>0&&enemy.fireTimer<.28?Math.sin((.28-enemy.fireTimer)*32)*.025:0;
  const monsterPulse=enemy.type==="voidfang"||enemy.type==="starmaw"?1+Math.sin(enemy.age*(enemy.type==="voidfang"?7.5:3.2))*.035:1;enemy.ship.scale.setScalar(enemy.scale*Math.max(.08,reveal)*(1+enemy.hitPulse+charge)*monsterPulse);
  if(enemy.monsterParts)enemy.monsterParts.forEach((part,index)=>{part.rotation.z=part.userData.baseRotation+Math.sin(enemy.age*(enemy.type==="voidfang"?5.4:2.8)+index*.9)*.16;});
  if(enemy.monsterEyes)enemy.monsterEyes.forEach((eye,index)=>eye.scale.setScalar(.82+Math.sin(enemy.age*8+index*Math.PI)*.18));
  if(enemy.undeadParts)enemy.undeadParts.forEach((part,index)=>{const speed=enemy.type==="vampire"?7.4:3.2,amount=enemy.type==="vampire"?.28:.16;part.rotation.z=part.userData.baseRotation+Math.sin(enemy.age*speed+index*.8)*amount;});
  if(enemy.undeadEyes)enemy.undeadEyes.forEach((eye,index)=>eye.scale.setScalar(.8+Math.sin(enemy.age*9+index*Math.PI)*.22));
  if(enemy.ghostAura){enemy.ghostAura.rotation.z-=dt*(enemy.phased?3.2:1.1);enemy.ghostAura.material.opacity=enemy.phased?.62:.2;enemy.ghostAura.scale.setScalar(enemy.phased?1.2:1);}
  if(enemy.guardAura){enemy.guardAura.position.set(enemy.x,enemy.y,.08);enemy.guardAura.rotation.z+=dt*.18;const pulse=1+Math.sin(enemy.age*2.4)*.018+enemy.guardPulse*.45;enemy.guardAura.scale.setScalar(pulse);enemy.guardAura.children[0].material.opacity=.16+enemy.guardPulse*.52;enemy.guardAura.children[1].material.opacity=.08+enemy.guardPulse*.28;}
  if(enemy.hunterMark){enemy.hunterMark.position.set(enemy.x,enemy.y,.12);enemy.hunterMark.rotation.z-=dt*1.6;const pulse=1+Math.sin(enemy.age*8)*.06;enemy.hunterMark.scale.setScalar(pulse);}
  enemy.thrusters.forEach((flame,index)=>{const flicker=.82+Math.sin(enemy.age*22+index*1.8)*.12+Math.random()*.12,ramBoost=enemy.ramState==="charge"?2.15:1;flame.scale.set(flicker*ramBoost,flicker*(1+(enemy.type==="wraith"?.5:.22))*ramBoost,flicker*ramBoost);flame.material.opacity=.56+Math.random()*.24;if(enemy.hunter)flame.material.color.setHex(0xffa14d);if(enemy.ramState==="charge")flame.material.color.setHex(0xffd35a);});
  if(enemy.muzzle){const charging=enemy.fireTimer>0&&enemy.fireTimer<.34,muzzleEnergy=enemy.muzzleFlash>0?1:charging?1-enemy.fireTimer/.34:0;enemy.muzzle.visible=muzzleEnergy>0;enemy.muzzle.material.opacity=.25+muzzleEnergy*.72;enemy.muzzle.scale.setScalar(.7+muzzleEnergy*1.8);}
  if(enemy.batteryTurret){const dx=player.x-enemy.x,dy=player.y-enemy.y;enemy.batteryTurret.rotation.z=Math.atan2(dx,-dy)-enemy.ship.rotation.z;enemy.batteryFlash=Math.max(0,enemy.batteryFlash-dt);enemy.batteryMuzzles.forEach((muzzle,index)=>{muzzle.visible=enemy.batteryFlash>0;muzzle.scale.setScalar(1+enemy.batteryFlash*5+index*.08);});}
  if(enemy.aimLine){
    if(enemy.type==="rammer"){
      const telegraph=enemy.ramState==="charge",targetY=-10,dx=enemy.ramLockedX-enemy.x,dy=targetY-enemy.y,length=Math.hypot(dx,dy)||1;enemy.aimLine.visible=telegraph;
      if(telegraph){enemy.aimLine.position.set(enemy.x+dx*.5,enemy.y+dy*.5,.08);enemy.aimLine.rotation.z=Math.atan2(dy,dx)-Math.PI/2;enemy.aimLine.scale.set(5.2,length,1);enemy.aimLine.material.opacity=.34+Math.sin(enemy.age*18)*.2;}
    }else{
    const telegraph=!disabled&&enemy.fireTimer>0&&enemy.fireTimer<.58&&enemy.y<9.5;
    enemy.aimLine.visible=telegraph;
    if(telegraph){const dx=player.x-enemy.x,dy=player.y-enemy.y,length=Math.hypot(dx,dy)||1,charge=1-enemy.fireTimer/.58,heavy=enemy.type==="bulwark"||enemy.type==="battery";enemy.aimLine.position.set(enemy.x+dx*.5,enemy.y+dy*.5,.06);enemy.aimLine.rotation.z=Math.atan2(dy,dx)-Math.PI/2;enemy.aimLine.scale.set(enemy.type==="bulwark"?3.2:enemy.type==="battery"?2.45:1.7,length,1);enemy.aimLine.material.opacity=(heavy?.18:.09)+charge*(heavy?.52:.28);}
    }
  }
  if(disabled&&enemy.empFx<=0){enemy.empFx=.12+Math.random()*.12;createEffectPuff(enemy.x+(Math.random()-.5)*enemy.radius,enemy.y+(Math.random()-.5)*enemy.radius,{z:.62,color:0x76e7e1,scale:.16+enemy.radius*.08,life:.3,opacity:.7,driftX:(Math.random()-.5)*.2,driftY:.08,grow:1.5,additive:true});}
  const hullRatio=enemy.hp/enemy.maxHp;if(hullRatio<.58&&enemy.damageFx<=0&&!(enemy.type==="boss"&&enemy.shieldHp>0)){enemy.damageFx=.13+Math.random()*.16;const spread=enemy.radius*.55;createEffectPuff(enemy.x+(Math.random()-.5)*spread,enemy.y+(Math.random()-.5)*spread,{z:.5,color:Math.random()>.7?0xff673c:0x36434a,scale:.2+enemy.radius*.13,life:.55+Math.random()*.45,opacity:.42,driftX:(Math.random()-.5)*.25,driftY:.32,grow:1.35,additive:false});}
  if(enemy.shieldMesh){const active=enemy.shieldHp>0;enemy.shieldMesh.visible=active;enemy.shieldMesh.position.set(enemy.x,enemy.y,.56);enemy.shieldMesh.rotation.y+=dt*.35;enemy.shieldMesh.rotation.z-=dt*.18;const pulse=1+Math.sin(enemy.age*3.4)*.025+enemy.shieldFlash*.42;enemy.shieldMesh.scale.set(pulse,pulse*.82,pulse*.52);enemy.shieldMesh.material.opacity=.14+Math.sin(enemy.age*4.2)*.035+enemy.shieldFlash*.72;}
  if(enemy.turrets)updateBossWeapons(enemy,dt);
}

function spawnEnemyBullet(x,y,vx,vy,radius=.12,color=0xff3a43,damage=6,source=null) {
  const speedScale=difficultySettings().projectileSpeed||1,damageScale=difficultySettings().projectileDamage||1;
  const mesh=createLaser(color,true);mesh.position.set(x,y,.25);mesh.scale.setScalar(radius/.12);
  game.enemyBullets.push({mesh,x,y,vx:vx*speedScale,vy:vy*speedScale,life:6,radius,damage:damage*damageScale,source});
}

function fireAtPlayer(enemy) {
  const dx=player.x-enemy.x,dy=player.y-enemy.y,base=Math.atan2(dy,dx);enemy.muzzleFlash=.16;enemy.recoil=.12;
  if(enemy.attack==="spread"){
    for(const offset of[-.22,0,.22]){const angle=base+offset;spawnEnemyBullet(enemy.x,enemy.y-enemy.radius*.42,Math.cos(angle)*5.4,Math.sin(angle)*5.4,.13,0xff395b,4.5);}
  }else if(enemy.attack==="hunter"){
    for(const offset of[-.07,.07]){const angle=base+offset;spawnEnemyBullet(enemy.x+Math.sign(offset)*.22,enemy.y-.38,Math.cos(angle)*7.1,Math.sin(angle)*7.1,.11,0xffa14d,5.5);}
  }else if(enemy.attack==="fang"){
    for(const offset of[-.11,.11]){const angle=base+offset;spawnEnemyBullet(enemy.x+Math.sign(offset)*.28,enemy.y-.42,Math.cos(angle)*7.25,Math.sin(angle)*7.25,.13,0x95ff4f,5.6);}
  }else if(enemy.attack==="acid"){
    for(const offset of[-.34,-.17,0,.17,.34]){const angle=base+offset;spawnEnemyBullet(enemy.x,enemy.y-enemy.radius*.5,Math.cos(angle)*4.45,Math.sin(angle)*4.45,.2,0x7dff3a,7.4);}
  }else if(enemy.attack==="haunt"){
    for(const offset of[-.18,0,.18]){const angle=base+offset;spawnEnemyBullet(enemy.x,enemy.y-.48,Math.cos(angle)*5.15,Math.sin(angle)*5.15,.14,0x79f7ff,5.2);}
  }else if(enemy.attack==="drain"){
    spawnEnemyBullet(enemy.x,enemy.y-.52,Math.cos(base)*7.1,Math.sin(base)*7.1,.18,0xff3158,6.4,enemy);
  }else if(enemy.attack==="artillery"){
    enemy.volley=(enemy.volley||0)+1;
    const artilleryCount=difficultySettings().artilleryCount,spread=artilleryCount===3?.24:artilleryCount===5?.36:.48;
    const offsets=Array.from({length:artilleryCount},(_,index)=>-spread+(spread*2*index)/(artilleryCount-1));
    for(const offset of offsets){const angle=base+offset;spawnEnemyBullet(enemy.x+Math.sin(offset)*1.2,enemy.y-enemy.radius*.48,Math.cos(angle)*4.35,Math.sin(angle)*4.35,.18,0xff7b2f,7);}
  }else if(enemy.attack==="battery"){
    enemy.volley=(enemy.volley||0)+1;enemy.batteryFlash=.24;
    const offsets=enemy.volley%3===0?[-.28,-.14,0,.14,.28]:[-.08,.08];
    for(const offset of offsets){const angle=base+offset,side=offset<0?-1:1;spawnEnemyBullet(enemy.x+side*.48,enemy.y-.85,Math.cos(angle)*5.65,Math.sin(angle)*5.65,.16,0xff8b35,7.5);}
    if(enemy.volley===1)showCombatFeed("REAPER BATTERY // EVADE OR EMP","orange");
  }else{
    const speed=6.5;spawnEnemyBullet(enemy.x,enemy.y-enemy.radius*.45,Math.cos(base)*speed,Math.sin(base)*speed,.11,0xff2f48,6);
  }
}

function createExplosion(x,y,color=0xff5a2c,big=false) {
  const count=big?120:28,positions=new Float32Array(count*3),velocities=[];
  for(let i=0;i<count;i++){positions[i*3]=0;positions[i*3+1]=0;positions[i*3+2]=0;const a=Math.random()*Math.PI*2,s=(big?2.2:1.2)+Math.random()*(big?6:3);velocities.push(new THREE.Vector3(Math.cos(a)*s,Math.sin(a)*s,(Math.random()-.5)*s));}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
  const points=new THREE.Points(geometry,new THREE.PointsMaterial({color,size:big?.34:.2,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));
  points.position.set(x,y,0);combatLayer.add(points);game.particles.push({points,velocities,life:big?1.8:.8,maxLife:big?1.8:.8});
  createEffectPuff(x,y,{z:.45,color,scale:big?2.4:.5,life:big?.75:.22,opacity:big?.85:.7,driftY:0,grow:big?1.8:1.2,additive:true});
  if(big)createShockwave(x,y,color,true);
}

function createPickup(x,y) {
  const mesh=new THREE.Group(),studs=new Map();addBrick(mesh,studs,{w:.48,l:.48,h:.32,color:0xe8bd68,studs:[2,2]});addBrick(mesh,studs,{z:.28,w:.24,l:.24,h:.22,color:0xfff0a8,studs:[1,1]});finishBrickStuds(mesh,studs);mesh.position.set(x,y,.2);combatLayer.add(mesh);game.pickups.push({mesh,x,y,phase:0,dead:false});
}

function removeProjectile(item){if(item.mesh)combatLayer.remove(item.mesh);item.life=0;}

function removeEnemyVisuals(enemy) {
  combatLayer.remove(enemy.ship);if(enemy.aimLine)combatLayer.remove(enemy.aimLine);if(enemy.guardAura)combatLayer.remove(enemy.guardAura);if(enemy.hunterMark)combatLayer.remove(enemy.hunterMark);if(enemy.shieldMesh)combatLayer.remove(enemy.shieldMesh);if(enemy.turrets)enemy.turrets.forEach((turret)=>combatLayer.remove(turret.group));
}

function breachEnemy(enemy,damage) {
  if(enemy.dead)return;enemy.dead=true;removeEnemyVisuals(enemy);createExplosion(enemy.x,enemy.y,0xff6a3d,false);
  if(game.act<2&&enemy.type!=="warden")game.spawned=Math.max(0,game.spawned-1);
  game.waveClearedAt=0;showCombatFeed(`${enemy.kind.toUpperCase()} BREACHED // NO KILL CREDIT`,"orange");
  if(player.invulnerable<=0&&player.ship)damagePlayer(damage);
}

function destroyEnemy(enemy) {
  if(enemy.dead)return;enemy.dead=true;game.kills+=1;game.combo=Math.min(9,game.combo+.28);game.comboTimer=2.5;game.score+=enemy.worth*Math.max(1,Math.floor(game.combo));
  player.pulseCharge=Math.min(100,player.pulseCharge+(enemy.type==="starmaw"?26:enemy.type==="bulwark"?24:enemy.type==="battery"?22:enemy.type==="rammer"?20:enemy.type==="vampire"?18:enemy.type==="voidfang"?18:enemy.type==="ghost"?16:enemy.type==="lancer"?17:enemy.type==="warden"?14:12));
  createExplosion(enemy.x,enemy.y,enemy.type==="boss"?0xff391e:0xff4d5f,enemy.type==="boss");if(enemy.type!=="boss")createShockwave(enemy.x,enemy.y,0xff6446,false);removeEnemyVisuals(enemy);audio.explode(enemy.type==="boss");
  game.shake=enemy.type==="boss"?.72:.18;if(enemy.type!=="boss"&&Math.random()<.11)createPickup(enemy.x,enemy.y);
  showCombatFeed(`${enemy.kind.toUpperCase()} DESTROYED  +${enemy.worth}`,enemy.type==="boss"?"orange":"cyan");
}

function damagePlayer(amount) {
  amount*=difficultySettings().incomingDamage*powerProfile().incoming;
  if(player.shield>0){const absorbed=Math.min(player.shield,amount);player.shield-=absorbed;amount-=absorbed;}
  player.health-=amount;player.lastHit=game.elapsed;player.invulnerable=1.45;game.shake=.45;game.flash=.65;game.combo=1;audio.hit();createExplosion(player.x,player.y,0xff6a3d,false);
  if(player.health<=0&&difficultySettings().revive>0&&!game.reviveUsed){
    game.reviveUsed=true;player.health=player.maxHealth*difficultySettings().revive;player.shield=20;player.invulnerable=3;
    game.enemyBullets.forEach((bullet)=>combatLayer.remove(bullet.mesh));game.enemyBullets=[];
    showCombatFeed("RESCUE PROTOCOL // HULL RESTORED","gold");
    showDialogue("NS","COMMANDER NYRA SOL","Rescue protocol caught you. Hull restored—stay with me.",2800);return;
  }
  if(player.health<=0){player.health=0;audio.explode(true);createExplosion(player.x,player.y,0xff6a3d,true);if(player.ship){combatLayer.remove(player.ship);player.ship=null;}game.mode="dying";setTimeout(()=>{if(game.mode==="dying")endGame(false);},700);}
}

function handleCollisions() {
  for(const bullet of game.bullets){if(bullet.life<=0)continue;for(const enemy of game.enemies){if(enemy.dead)continue;if(Math.hypot(bullet.x-enemy.x,bullet.y-enemy.y)<bullet.radius+enemy.radius){removeProjectile(bullet);damageEnemy(enemy,bullet.damage,"cannon");enemy.hitPulse=Math.min(.14,enemy.hitPulse+.045);createExplosion(bullet.x,bullet.y,enemy.type==="boss"&&enemy.shieldHp>0?0x58d9ff:0x76e7e1,false);if(enemy.hp<=0)destroyEnemy(enemy);break;}}}
  if(player.invulnerable<=0&&player.ship){
    for(const bullet of game.enemyBullets){if(bullet.life>0&&Math.hypot(bullet.x-player.x,bullet.y-player.y)<bullet.radius+player.radius){const source=bullet.source;removeProjectile(bullet);damagePlayer(bullet.damage||6);if(source?.type==="vampire"&&!source.dead){source.hp=Math.min(source.maxHp,source.hp+4);createEffectPuff(source.x,source.y,{z:.6,color:0xff3158,scale:.32,life:.5,opacity:.72,grow:1.5,additive:true});if(game.elapsed-(source.lastDrainNotice||-9)>1.2){source.lastDrainNotice=game.elapsed;showCombatFeed("VAMPIRE DRAIN // HULL ENERGY STOLEN","orange");}}break;}}
    for(const enemy of game.enemies){if(!enemy.dead&&Math.hypot(enemy.x-player.x,enemy.y-player.y)<enemy.radius+player.radius){if(enemy.type==="boss"){damagePlayer(48);player.y=Math.max(-8.2,player.y-1.4);}else breachEnemy(enemy,enemy.type==="rammer"?44:enemy.type==="starmaw"?40:enemy.type==="bulwark"?36:enemy.type==="battery"?30:enemy.type==="vampire"?28:enemy.type==="lancer"?28:enemy.type==="voidfang"?24:enemy.type==="ghost"?22:20);break;}}
  }
  for(const pickup of game.pickups){if(!pickup.dead&&Math.hypot(pickup.x-player.x,pickup.y-player.y)<.8){pickup.dead=true;combatLayer.remove(pickup.mesh);player.health=Math.min(player.maxHealth,player.health+18);game.score+=250;audio.pickup();showCombatFeed("SALVAGE RECOVERED  +18 HULL","gold");}}
}

function updateTactics(dt) {
  game.powerSwitchCooldown=Math.max(0,game.powerSwitchCooldown-dt);const profile=powerProfile(),heatRate=game.powerMode==="balanced"?-11:profile.heat;game.reactorHeat=THREE.MathUtils.clamp(game.reactorHeat+heatRate*dt,0,100);
  if(game.powerMode==="shields"&&game.elapsed-player.lastHit>1.15){const shieldCap=game.difficulty==="tutorial"?90:game.difficulty==="cadet"?70:game.difficulty==="story"?45:game.difficulty==="pilot"?34:game.difficulty==="nightmare"?12:24;player.shield=Math.min(shieldCap,player.shield+5.2*dt);}
  if(game.reactorHeat>=100){game.powerMode="balanced";game.powerSwitchCooldown=3.5;game.reactorHeat=82;player.shield=Math.max(0,player.shield-8);game.flash=.5;game.shake=.28;showCombatFeed("REACTOR OVERHEAT // OUTPUT FORCED TO BALANCED","orange");audio.hit();}
}

function updatePlayer(dt) {
  let dx=0,dy=0;const profile=powerProfile(),accelerating=game.keys.has("ArrowUp")||game.keys.has("KeyW"),braking=game.keys.has("ArrowDown")||game.keys.has("KeyS");if(game.keys.has("ArrowLeft")||game.keys.has("KeyA"))dx--;if(game.keys.has("ArrowRight")||game.keys.has("KeyD"))dx++;if(accelerating)dy++;if(braking)dy--;
  const length=Math.hypot(dx,dy)||1;game.moveX=THREE.MathUtils.lerp(game.moveX,dx/length,.15);game.moveY=THREE.MathUtils.lerp(game.moveY,dy/length,.15);
  if(game.difficulty==="tutorial"&&(dx||dy))game.tutorialFlags.moved=true;
  player.x+=dx/length*player.speed*profile.speed*dt;player.y+=dy/length*player.speed*.68*profile.speed*dt;player.x=THREE.MathUtils.clamp(player.x,-8.1,8.1);player.y=THREE.MathUtils.clamp(player.y,-8.2,1.8);
  let speedTarget=(7.2+(player.y+7.2)*.35)*profile.speed;if(accelerating)speedTarget+=2.4*profile.speed;if(braking)speedTarget-=2.8;speedTarget=THREE.MathUtils.clamp(speedTarget,3.6,14.8);game.forwardSpeed=THREE.MathUtils.lerp(game.forwardSpeed,speedTarget,Math.min(1,dt*2.6));
  player.weaponFlash=Math.max(0,player.weaponFlash-dt);player.recoil=Math.max(0,player.recoil-dt*.9);
  if(player.ship){
    player.ship.position.x=THREE.MathUtils.lerp(player.ship.position.x,player.x,.22);player.ship.position.y=THREE.MathUtils.lerp(player.ship.position.y,player.y,.22)-player.recoil;player.ship.position.z=.4+Math.sin(game.elapsed*3.2)*.07;player.ship.rotation.z=Math.PI-game.moveX*.31;player.ship.rotation.x=game.moveY*.14;player.ship.visible=!(player.invulnerable>0&&Math.floor(player.invulnerable*14)%2);
    player.thrusters.forEach((flame,index)=>{const flicker=Math.sin(game.elapsed*24+index*2.1)*.12+Math.random()*.08;const width=.82+flicker*.35;flame.scale.set(width,(.62+game.forwardSpeed*.085+flicker)*(game.powerMode==="engines"?1.45:1),width);flame.material.opacity=.46+Math.min(.34,game.forwardSpeed*.024)+Math.random()*.06;flame.material.color.setHex(game.powerMode==="engines"?0xffffff:0x8ffff6);});
    player.muzzles.forEach((muzzle,index)=>{muzzle.visible=player.weaponFlash>0;muzzle.material.opacity=Math.min(1,player.weaponFlash*13);muzzle.scale.setScalar(.8+player.weaponFlash*12+index*.08);});
    if(player.aegisMesh){const active=game.powerMode==="shields";player.aegisMesh.visible=active;if(active){player.aegisMesh.rotation.y+=dt*.75;player.aegisMesh.rotation.z-=dt*.45;const pulse=1+Math.sin(game.elapsed*7)*.025;player.aegisMesh.scale.set(pulse,pulse*1.08,pulse*.5);player.aegisMesh.material.opacity=.12+Math.sin(game.elapsed*9)*.035;}}
    if(player.health/player.maxHealth<.36&&game.elapsed>=player.smokeAt){player.smokeAt=game.elapsed+.11+Math.random()*.09;createEffectPuff(player.x+(Math.random()-.5)*.55,player.y-.1,{z:.45,color:Math.random()>.75?0xff7345:0x46535a,scale:.26,life:.72,opacity:.46,driftX:(Math.random()-.5)*.18,driftY:-.28,grow:1.5});}
  }
}

function updateChaseCamera(dt) {
  const response=Math.min(1,dt*2.35),desiredX=player.x*.07,desiredY=4.6+(player.y+7.2)*.055;
  camera.position.x=THREE.MathUtils.lerp(camera.position.x,desiredX,response);camera.position.y=THREE.MathUtils.lerp(camera.position.y,desiredY,response);
  camera.fov=THREE.MathUtils.lerp(camera.fov,51.5+(game.forwardSpeed-4.2)*.42,Math.min(1,dt*2.1));camera.updateProjectionMatrix();camera.lookAt(player.x*.035,-.4,-5.3);
}

function updateParticles(dt) {
  game.particles.forEach((particle)=>{particle.life-=dt;const attr=particle.points.geometry.attributes.position;for(let i=0;i<particle.velocities.length;i++){attr.array[i*3]+=particle.velocities[i].x*dt;attr.array[i*3+1]+=particle.velocities[i].y*dt;attr.array[i*3+2]+=particle.velocities[i].z*dt;particle.velocities[i].multiplyScalar(.97);}attr.needsUpdate=true;particle.points.material.opacity=Math.max(0,particle.life/particle.maxLife);});
  game.particles=game.particles.filter((particle)=>{if(particle.life<=0){combatLayer.remove(particle.points);particle.points.geometry.dispose();particle.points.material.dispose();return false;}return true;});
}

function updateEffects(dt) {
  game.effects.forEach((effect)=>{effect.life-=dt;const progress=1-Math.max(0,effect.life/effect.maxLife);if(effect.shockwave){const scale=effect.baseScale*Math.sin(Math.min(1,progress)*Math.PI*.5);effect.object.scale.setScalar(Math.max(.08,scale));effect.object.material.opacity=effect.baseOpacity*(1-progress);}else{effect.object.position.x+=effect.driftX*dt;effect.object.position.y+=effect.driftY*dt;effect.object.rotation.z+=effect.spin*dt;effect.object.material.opacity=effect.baseOpacity*Math.pow(1-progress,1.25);const scale=effect.baseScale*(1+effect.grow*progress);effect.object.scale.set(scale*1.35,scale*.72,scale*.72);}});
  game.effects=game.effects.filter((effect)=>{if(effect.life>0)return true;combatLayer.remove(effect.object);effect.object.geometry?.dispose();effect.object.material.dispose();return false;});
}

function checkWaveClear() {
  const mission=CAMPAIGN[game.act];if(game.spawned<waveTarget()||game.enemies.some((enemy)=>!enemy.dead)){game.waveClearedAt=0;return;}
  if(!game.waveClearedAt){game.waveClearedAt=game.elapsed;showDialogue(...mission.closing,3000);}
  if(game.elapsed-game.waveClearedAt>3.35){game.waveClearedAt=Infinity;if(game.act<CAMPAIGN.length-1)showChoice();else endGame(true);}
}

function update(dt) {
  game.elapsed+=dt;world.rotation.z+=dt*.0008;
  const tunnelSpeed=game.mode==="playing"?game.forwardSpeed:1.8;const starfield=world.getObjectByName("BrickStarfield");if(starfield){starfield.rotation.z-=dt*.002;const attr=starfield.geometry.attributes.position;for(let i=2;i<attr.array.length;i+=3){attr.array[i]+=dt*tunnelSpeed;if(attr.array[i]>18)attr.array[i]=-88;}attr.needsUpdate=true;}
  updateParticles(dt);updateEffects(dt);
  if(game.mode!=="playing"||game.paused)return;
  player.cooldown-=dt;player.missileCooldown=Math.max(0,player.missileCooldown-dt);player.invulnerable=Math.max(0,player.invulnerable-dt);game.comboTimer-=dt;if(game.comboTimer<=0&&game.combo>1)game.combo=Math.max(1,game.combo-dt*.8);updateTactics(dt);
  const triggerDown=game.keys.has("Space")||game.touch,coolingRate=triggerDown?2.4:game.elapsed-player.lastCannonShot<.45?0:27;player.cannonHeat=Math.max(0,player.cannonHeat-coolingRate*dt);
  if(player.cannonJammed&&!triggerDown&&player.cannonHeat<=34){player.cannonJammed=false;showCombatFeed("CANNONS RESET // BURST FIRE RESTORED","cyan");audio.pickup();}
  if(difficultySettings().repairRate>0&&game.elapsed-player.lastHit>4.5&&player.health<player.maxHealth)player.health=Math.min(player.maxHealth,player.health+difficultySettings().repairRate*dt);
  if(player.missiles<player.maxMissiles){player.missileReload+=dt;if(player.missileReload>=difficultySettings().missileReload){player.missiles+=1;player.missileReload=0;audio.pickup();}}else player.missileReload=0;
  updatePlayer(dt);updateChaseCamera(dt);if(triggerDown&&player.cooldown<=0&&!player.cannonJammed)shoot();if(game.difficulty==="tutorial")updateTutorial();else spawnWave(dt);
  game.bullets.forEach((b)=>{if(difficultySettings().aimAssist){if(!b.assistTarget||b.assistTarget.dead)b.assistTarget=acquireTarget(b.x,b.y);if(b.assistTarget){const desiredVx=THREE.MathUtils.clamp((b.assistTarget.x-b.x)*2.25,-4.8,4.8);b.vx=THREE.MathUtils.lerp(b.vx,desiredVx,Math.min(1,dt*6.5));}}b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.mesh.position.set(b.x,b.y,.25);b.mesh.rotation.z=Math.atan2(-b.vx,b.vy);});
  game.enemyBullets.forEach((b)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.mesh.position.set(b.x,b.y,.25);b.mesh.rotation.z=Math.atan2(-b.vx,b.vy);});
  game.pickups.forEach((p)=>{p.y-=1.15*dt;p.phase+=dt*3;p.mesh.position.y=p.y;p.mesh.rotation.set(p.phase,p.phase*.7,p.phase*.45);});
  game.enemies.forEach((enemy)=>updateEnemy(enemy,dt));updateTargetLock();updateMissiles(dt);handleCollisions();
  game.bullets=game.bullets.filter((b)=>{if(b.life<=0||b.y>13){combatLayer.remove(b.mesh);return false;}return true;});
  game.enemyBullets=game.enemyBullets.filter((b)=>{if(b.life<=0||b.y<-12){combatLayer.remove(b.mesh);return false;}return true;});
  game.pickups=game.pickups.filter((p)=>{if(p.dead||p.y<-10){combatLayer.remove(p.mesh);return false;}return true;});
  game.enemies=game.enemies.filter((enemy)=>{if(enemy.dead)return false;if(enemy.y<-12){breachEnemy(enemy,enemy.type==="rammer"?34:enemy.type==="vampire"?16:enemy.type==="bulwark"?18:enemy.type==="battery"?16:enemy.type==="lancer"?13:enemy.type==="ghost"?10:8);return false;}return true;});
  if(flightGrid){flightGrid.position.y-=dt*game.forwardSpeed*.33;if(flightGrid.position.y<-2)flightGrid.position.y+=2;}
  game.flash=Math.max(0,game.flash-dt*2.6);game.shake=Math.max(0,game.shake-dt*1.5);if(game.difficulty!=="tutorial")checkWaveClear();updateHud();
}

function updateThreatScanner() {
  const active=game.enemies.filter((enemy)=>!enemy.dead),counts={wraith:0,hunter:0,lancer:0,battery:0,rammer:0,ghost:0,vampire:0,bulwark:0,voidfang:0,starmaw:0,warden:0,boss:0};
  active.forEach((enemy)=>{if(enemy.hunter)counts.hunter+=1;else if(enemy.type in counts)counts[enemy.type]+=1;});
  if(!active.length){ui.threatSummary.textContent=game.mode==="playing"?"NEXT FORMATION INBOUND":"SECTOR CLEAR";ui.counterHint.textContent=game.mode==="playing"?"HOLD FIRE // RECHARGE MISSILES":"SCANNING FOR BRICK SIGNATURES";return;}
  const contacts=[];if(counts.wraith)contacts.push(`W${counts.wraith}`);if(counts.hunter)contacts.push(`ACE${counts.hunter}`);if(counts.lancer)contacts.push(`L${counts.lancer}`);if(counts.battery)contacts.push(`GUN${counts.battery}`);if(counts.rammer)contacts.push(`RAM${counts.rammer}`);if(counts.ghost)contacts.push(`GHOST${counts.ghost}`);if(counts.vampire)contacts.push(`VAMP${counts.vampire}`);if(counts.bulwark)contacts.push(`B${counts.bulwark}`);if(counts.voidfang)contacts.push(`FANG${counts.voidfang}`);if(counts.starmaw)contacts.push(`MAW${counts.starmaw}`);if(counts.warden)contacts.push(`D${counts.warden}`);if(counts.boss)contacts.push("WORLD-SHIP");
  ui.threatSummary.textContent=`${active.length} CONTACT${active.length===1?"":"S"} // ${contacts.join(" ")}`;
  const boss=active.find((enemy)=>enemy.type==="boss");
  if(boss)ui.counterHint.textContent=boss.shieldHp>0?"MISSILES BREAK AEGIS // EMP STOPS VOLLEYS":"CORE EXPOSED // ROUTE POWER TO WEAPONS";
  else if(counts.ghost)ui.counterHint.textContent="GHOST PHASES // EMP FORCES MATERIALIZATION";
  else if(counts.vampire)ui.counterHint.textContent="VAMPIRE DRAIN BOLT // DODGE OR BREAK THE FEED";
  else if(counts.rammer)ui.counterHint.textContent="SIEGE RAM LOCKS A LANE // SIDE-STEP THE CHARGE";
  else if(counts.starmaw)ui.counterHint.textContent="STAR MAW ACID FAN // MISSILE THE CREATURE";
  else if(counts.voidfang)ui.counterHint.textContent="VOIDFANG DIVES // CANNON THROUGH THE WEAVE";
  else if(counts.battery)ui.counterHint.textContent="EMP GUN BATTERIES // MISSILE THE PLATFORM";
  else if(counts.hunter)ui.counterHint.textContent="WRAITH ACES FLANK // CANNON THROUGH THE FEINT";
  else if(counts.bulwark)ui.counterHint.textContent="MISSILES ON BULWARK // ESCORTS ARE GUARDED";
  else if(counts.lancer)ui.counterHint.textContent="LANCER SPREAD // ENGINES TO EVADE";
  else ui.counterHint.textContent="CANNONS ON FIGHTERS // CYCLE TARGETS";
}

function updateHud() {
  const pct=Math.max(0,player.health/player.maxHealth*100);ui.health.textContent=`${Math.round(pct)}%${player.shield>0?` +${Math.round(player.shield)}`:""}`;ui.healthBar.style.width=`${pct}%`;ui.healthBar.style.background=pct<30?"#ff4d5f":"#76e7e1";
  const heat=Math.round(game.reactorHeat),profile=powerProfile();ui.energyValue.textContent=`${profile.label} // ${heat}%`;ui.energyBar.style.width=`${heat}%`;ui.energyBar.style.background=heat>76?"#ff4d5f":game.powerMode==="weapons"?"#ff6a3d":game.powerMode==="shields"?"#76e7e1":game.powerMode==="engines"?"#e8bd68":"#71848b";
  const cannonHeat=Math.round(player.cannonHeat),cannonState=player.cannonJammed?"JAMMED // RELEASE":cannonHeat>76?"CRITICAL":cannonHeat>44?"HOT":"COOL";ui.cannonHeatValue.textContent=player.cannonJammed?cannonState:`${cannonState} // ${cannonHeat}%`;ui.cannonHeatBar.style.width=`${cannonHeat}%`;ui.cannonHeatBar.style.background=cannonHeat>76?"#ff4d5f":cannonHeat>44?"#ff6a3d":"#e8bd68";
  ui.score.textContent=String(Math.floor(game.score)).padStart(6,"0");ui.combo.textContent=`COMBO x${Math.max(1,Math.floor(game.combo))}`;
  const missileText=`MISSILES ${String(player.missiles).padStart(2,"0")} / ${String(player.maxMissiles).padStart(2,"0")}`;ui.missileStatus.textContent=missileText;ui.missileButtonCount.textContent=String(player.missiles).padStart(2,"0");
  const locked=player.target&&!player.target.dead;ui.lockStatus.textContent=player.cannonJammed?"CANNONS JAMMED // RELEASE FIRE":locked?`${player.target.kind.toUpperCase()} // ${player.target.role}`:player.missiles<player.maxMissiles?`RELOAD ${Math.ceil(difficultySettings().missileReload-player.missileReload)}s`:"NO LOCK";ui.lockStatus.classList.toggle("locked",locked&&!player.cannonJammed);ui.missileButton.disabled=!locked||player.missiles<=0||player.missileCooldown>0;
  ui.targetReadout.classList.toggle("hidden",!locked);if(locked){const shielded=player.target.type==="boss"&&player.target.shieldHp>0,targetPct=Math.max(0,(shielded?player.target.shieldHp/player.target.maxShield:player.target.hp/player.target.maxHp)*100),counter=counterLabel(player.target);ui.targetName.textContent=`${player.target.kind.toUpperCase()} // ${player.target.role}`;ui.targetHealth.textContent=`${counter} ${Math.ceil(targetPct)}%`;ui.targetHealthBar.style.width=`${targetPct}%`;ui.targetHealthBar.style.background=counter==="GUARDED"?"#e8bd68":shielded?"#58d9ff":"#ff6a3d";}
  ui.tacticButtons.forEach((button)=>{const name=button.dataset.tactic,active=name===game.powerMode,pulseReady=name==="pulse"&&player.pulseCharge>=100;button.classList.toggle("active",active);button.classList.toggle("ready",pulseReady);button.disabled=game.mode!=="playing"||(name==="cycle"&&!game.enemies.some((enemy)=>!enemy.dead))||(!["cycle","pulse"].includes(name)&&game.powerSwitchCooldown>0);const value=button.querySelector("small");if(value)value.textContent=name==="cycle"?"FREE":name==="pulse"?(pulseReady?"READY":`${Math.floor(player.pulseCharge)}%`):active?"ONLINE":name==="weapons"?"+DMG":name==="shields"?"REGEN":"+SPEED";});
  const boss=game.enemies.find((enemy)=>enemy.type==="boss"&&!enemy.dead),targetCount=waveTarget(),active=game.enemies.filter((enemy)=>!enemy.dead).length;
  if(game.difficulty==="tutorial"){const completed=game.mode==="tutorial-complete"?TUTORIAL_LESSONS.length:Math.max(0,game.tutorialStep);ui.wave.textContent=game.mode==="tutorial-complete"?"FLIGHT ACADEMY // GRADUATED":`FLIGHT ACADEMY // STEP ${game.tutorialStep+1}`;ui.waveProgressBar.style.width=`${completed/TUTORIAL_LESSONS.length*100}%`;ui.enemyCountLabel.textContent=`${completed} / ${TUTORIAL_LESSONS.length} LESSONS COMPLETE`;}
  else if(boss){const shielded=boss.shieldHp>0,bossPct=Math.max(0,(shielded?boss.shieldHp/boss.maxShield:boss.hp/boss.maxHp)*100);ui.wave.textContent=`WORLD-SHIP ${shielded?"AEGIS SHIELD":"CORE"} ${Math.ceil(bossPct)}%`;ui.waveProgressBar.style.width=`${100-bossPct}%`;ui.enemyCountLabel.textContent=`${Math.max(0,active-1)} DEFENSE UNIT${active-1===1?"":"S"} ACTIVE`;}
  else{const cleared=Math.max(0,Math.min(targetCount,game.spawned-active));ui.wave.textContent=`WAVE ${game.act+1} / ${CAMPAIGN.length} // ${game.difficulty.toUpperCase()}`;ui.waveProgressBar.style.width=`${cleared/targetCount*100}%`;ui.enemyCountLabel.textContent=`${cleared} / ${targetCount} HOSTILES CLEARED`;}
  const thrustPct=Math.round(THREE.MathUtils.clamp((game.forwardSpeed-4.2)/7.4*100,0,100)),thrustMode=game.forwardSpeed>9.4?"BOOST":game.forwardSpeed<5.8?"BRAKE":"CRUISE";ui.thrustLabel.textContent=`${thrustMode} // ${thrustPct}%`;
  updateThreatScanner();
  const closeThreat=game.mode==="playing"&&game.enemies.some((enemy)=>!enemy.dead&&enemy.y<player.y+3.1&&enemy.y>player.y-.8);ui.proximityWarning.textContent=player.pulseCharge>=100?"PROXIMITY ALERT // EMP READY":"PROXIMITY ALERT // EVADE";ui.proximityWarning.classList.toggle("hidden",!closeThreat);
}

function render() {
  const base=camera.position.clone();if(game.shake>0){camera.position.x+=(Math.random()-.5)*game.shake;camera.position.y+=(Math.random()-.5)*game.shake;}
  renderer.render(scene,camera);camera.position.copy(base);
  canvas.style.filter=game.flash>0?`sepia(${game.flash}) saturate(${1+game.flash*2})`:"none";ui.damageVignette.style.opacity=String(Math.min(.9,game.flash*1.25));
}

function frame(now) {const dt=Math.min(.034,(now-game.lastTime)/1000);game.lastTime=now;update(dt);render();requestAnimationFrame(frame);}

function togglePause(){if(game.mode!=="playing")return;game.paused=!game.paused;if(game.paused)game.powerSwitchCooldown=0;ui.pause.classList.toggle("hidden",!game.paused);ui.dialogue.classList.add("hidden");updateHud();}

function pointerToWorld(event) {
  const rect=canvas.getBoundingClientRect();const ndc=new THREE.Vector3((event.clientX-rect.left)/rect.width*2-1,-((event.clientY-rect.top)/rect.height)*2+1,.5);ndc.unproject(camera);
  const dir=ndc.sub(camera.position).normalize(),ray=new THREE.Ray(camera.position.clone(),dir),normal=new THREE.Vector3(0,0,1).applyQuaternion(combatLayer.quaternion),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,combatLayer.position),point=new THREE.Vector3();
  combatLayer.updateWorldMatrix(true,false);if(!ray.intersectPlane(plane,point))return new THREE.Vector3(player.x,player.y,0);return combatLayer.worldToLocal(point);
}

function moveTowardPointer(event){if(game.mode!=="playing"||game.paused)return;const point=pointerToWorld(event);player.x=THREE.MathUtils.clamp(point.x,-8.1,8.1);player.y=THREE.MathUtils.clamp(point.y,-8.2,1.8);}

function openHowTo(){if(game.mode==="playing"&&!game.paused){togglePause();game.pausedByModal=true;}ui.modal.classList.remove("hidden");}
function closeHowTo(){ui.modal.classList.add("hidden");if(game.pausedByModal){game.pausedByModal=false;togglePause();}}

window.addEventListener("resize",resize);
window.addEventListener("keydown",(event)=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space","KeyM","ShiftLeft","ShiftRight","KeyQ","KeyE","Digit1","Digit2","Digit3","Digit4"].includes(event.code))event.preventDefault();game.keys.add(event.code);if(event.code==="KeyP")togglePause();if(!event.repeat&&["KeyM","ShiftLeft","ShiftRight"].includes(event.code))launchMissile();if(!event.repeat&&event.code==="KeyQ")cycleTarget(-1);if(!event.repeat&&event.code==="KeyE")cycleTarget(1);if(!event.repeat&&event.code==="Digit1")activateTactic("weapons");if(!event.repeat&&event.code==="Digit2")activateTactic("shields");if(!event.repeat&&event.code==="Digit3")activateTactic("engines");if(!event.repeat&&event.code==="Digit4")activateTactic("pulse");});
window.addEventListener("keyup",(event)=>game.keys.delete(event.code));
window.addEventListener("blur",()=>{if(game.mode==="playing"&&!game.paused)togglePause();});
canvas.addEventListener("pointerdown",(event)=>{game.touch=event.pointerType==="touch"||event.pointerType==="pen";canvas.setPointerCapture(event.pointerId);moveTowardPointer(event);});
canvas.addEventListener("pointermove",(event)=>{if(event.buttons||game.touch)moveTowardPointer(event);});
canvas.addEventListener("pointerup",(event)=>{if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);game.touch=false;});
canvas.addEventListener("pointercancel",()=>{game.touch=false;});

ui.begin.addEventListener("click",resetGame);$("#launchButton").addEventListener("click",launchAct);$("#replayButton").addEventListener("click",resetGame);$("#soundButton").addEventListener("click",()=>audio.toggle());
ui.tutorialContinue.addEventListener("click",()=>{setDifficulty("cadet");resetGame();});
$("#pauseResumeButton").addEventListener("click",togglePause);$("#pauseTitleButton").addEventListener("click",returnToTitle);$("#endTitleButton").addEventListener("click",returnToTitle);$("#homeLink").addEventListener("click",(event)=>{event.preventDefault();returnToTitle();});
ui.missileButton.addEventListener("click",launchMissile);
ui.tacticButtons.forEach((button)=>button.addEventListener("click",()=>activateTactic(button.dataset.tactic)));
ui.difficultyButtons.forEach((button)=>button.addEventListener("click",()=>setDifficulty(button.dataset.difficulty)));
$("#howToButton").addEventListener("click",openHowTo);$("#closeHowTo").addEventListener("click",closeHowTo);$("#gotItButton").addEventListener("click",closeHowTo);ui.modal.addEventListener("click",(event)=>{if(event.target===ui.modal)closeHowTo();});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&game.mode==="playing"&&!game.paused)togglePause();});

setDifficulty(game.difficulty);createEnvironment();resize();updateHud();requestAnimationFrame(frame);
if("requestIdleCallback" in window)requestIdleCallback(()=>ensureFleetLoading(),{timeout:1200});else setTimeout(ensureFleetLoading,500);
