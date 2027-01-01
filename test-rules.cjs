const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let src=fs.readFileSync('game.js','utf8').split('const D=')[0].replace("import {createEngine} from './engine.js';","const createEngine=()=>({});");
const element={getContext:()=>({}),classList:{add(){},remove(){}},style:{}};const sandbox={console,Math,performance:{now:()=>0},document:{getElementById:()=>({...element})},assert};
vm.runInNewContext(src+`
function hud(){} function hideModal(){}
function init(){time=10;state={actors:[],items:[],forts:[],units:[],shots:[],effects:[],scores:[0,0,0,0,0,0],kills:0,deaths:0};settings={team:0,difficulty:0,age:0,advance:true};player=actor(0,0,0,true);player.safe=0;state.actors.push(player)}
function enemy(t,x=1,z=0){let a=actor(t,x,z);a.safe=0;state.actors.push(a);return a}
init();let b=enemy(1);attack(player);assert.equal(hp(b),75);assert.equal(hp(player),50);
init();b=enemy(5);attack(player);assert.equal(hp(b),95);
init();b=enemy(4);let poison=enemy(2,0,0);attack(poison);assert.equal(hp(b),90);assert.ok(poison.dead);
init();b=enemy(0);merge(player,b);assert.equal(player.cells.length,2);assert.equal(hp(player),200);let c=enemy(1);hurt(player,25,c,'spear',true);assert.equal(player.cells.length,2);assert.equal(hp(player),175);split(player);assert.equal(player.cells.length,1);assert.ok(player.merge>time);assert.equal(state.actors.filter(a=>a.t===0).length,2);
init();player.nutrients=3;reproduce();assert.equal(player.cells.length,2);assert.equal(player.nutrients,0);
init();b=enemy(3);collect(b,scatter('cross',5));assert.equal(b.cross,-1);attack(b);assert.equal(hp(player),100);
init();collect(player,scatter('power',8));b=enemy(1);hurt(player,50,b,'spear',true);assert.equal(player.armor,50);assert.equal(hp(player),100);
init();collect(player,scatter('treasure',5));collect(player,scatter('treasure',6));assert.equal(player.points,1100);
init();player.cross=0;b=enemy(3,99,0);attack(player);assert.equal(state.shots.length,1);player.cd=0;b.x=101;attack(player);assert.equal(state.shots.length,1);
init();b=enemy(3);hurt(b,1000,player,'energy');assert.ok(b.dead);time=b.dead+.01;update(.01);assert.equal(b.t,3);assert.equal(hp(b),100);
init();initUniverse();player.age=8;assert.equal(canVisit(planetByID('mars')),false);player.age=9;assert.equal(canVisit(planetByID('mars')),true);assert.equal(canVisit(planetByID('mirage')),false);
player.points=777;player.armor=85;player.nutrients=9;player.cells.push(newCell());player.research=456;let original=player,homeFort=fort(player.t,0,11,10);state.forts.push(homeFort);state.items.push(scatter('treasure',6,4,4));player.x=4;player.z=-3;
assert.equal(landOn('mars'),true);assert.equal(state.location,'mars');assert.equal(player,original);assert.equal(player.points,777);assert.equal(player.cells.length,2);assert.equal(player.armor,85);assert.equal(player.nutrients,9);assert.equal(player.research,456);assert.equal(state.worlds.earth.forts[0],homeFort);assert.equal(state.worlds.earth.items[0].k,6);
assert.equal(landOn('mirage'),false);player.age=12;assert.equal(landOn('mirage'),true);assert.equal(state.location,'mirage');assert.equal(state.visited.length,3);assert.ok(state.items.length>0);assert.ok(state.actors.length>1);
let snapshot=JSON.parse(JSON.stringify(state));assert.equal(snapshot.location,'mirage');assert.ok(snapshot.worlds.earth);assert.ok(snapshot.worlds.mars);
time+=23;assert.equal(landOn('earth'),true);assert.equal(player.x,4);assert.equal(player.z,-3);assert.equal(state.forts[0],homeFort);assert.equal(state.items[0].k,6);assert.equal(state.visited.length,3);assert.equal(player.cells.length,2);assert.equal(state.worlds.earth,undefined);
init();normalizeUniverse();assert.equal(state.location,'earth');assert.equal(state.visited[0],'earth');assert.ok(terrain.length>0);
init();initUniverse();assert.equal(fortPrice(0),0);assert.equal(fortRequirement(0),'');assert.equal(fortRequirement(1),'Requires Bronze Age');let spot=suggestedFortSite(0);assert.ok(spot);let made=placeFort(0,spot.x,spot.z);assert.equal(made.ok,true);assert.equal(made.cost,0);assert.equal(made.fort.hp,500);assert.equal(player.points,0);assert.equal(made.fort.builtByPlayer,true);assert.equal(fortPrice(0),50);assert.equal(fortRequirement(0),'Need 50 more treasure');player.points=100;state.scores[player.t]=100;assert.equal(placeFort(0,spot.x,spot.z).ok,false);assert.equal(player.points,100);assert.equal(placeFort(0,78,0).ok,false);let nextSpot=suggestedFortSite(0);assert.ok(nextSpot);assert.equal(placeFort(0,nextSpot.x,nextSpot.z).cost,50);assert.equal(player.points,50);assert.equal(state.forts.length,2);
player.age=9;assert.equal(landOn('mars'),true);assert.equal(fortPrice(0),0);let marsSpot=suggestedFortSite(0);assert.ok(marsSpot);assert.equal(placeFort(0,marsSpot.x,marsSpot.z).ok,true);assert.equal(landOn('earth'),true);assert.equal(state.forts.filter(f=>f.builtByPlayer).length,2);assert.equal(fortPrice(0),50);assert.equal(state.worlds.mars.forts.some(f=>f.builtByPlayer),true);
init();initUniverse();let shelter=fort(0,0,5,0),hostile=fort(1,3,0,0);state.forts.push(shelter,hostile);
assert.equal(nearbyShelter(),shelter);assert.equal(enterShelter(),true);assert.equal(shelterFort(),shelter);assert.equal(player.x,5);assert.equal(player.z,0);assert.equal(enterShelter(),false);
let attacker=enemy(1,6,0);hurt(player,25,attacker,'spear');assert.equal(hp(player),100);assert.equal(shelter.hp,475);
moveShelter(shelter,1,0,20);assert.ok(state.shelter.x<=shelterRoom(shelter)-size(player)-1);assert.equal(player.x,5);
let friendly=enemy(0,5,0);state.items.push(scatter('treasure',6,5,0));const before=player.points;settings.advance=false;update(.01);assert.equal(player.points,before);assert.equal(player.cells.length,1);
assert.equal(JSON.parse(JSON.stringify(state)).shelter.fortId,shelter.id);assert.equal(leaveShelter(),true);assert.equal(player.x,0);assert.equal(shelterFort(),null);
shelter.ruin=true;assert.equal(enterShelter(),false);shelter.ruin=false;player.x=50;assert.equal(enterShelter(),false);player.x=0;assert.equal(enterShelter(),true);hitFort(shelter,1000);assert.equal(shelterFort(),null);assert.equal(state.shelter,null);assert.equal(player.x,0);assert.equal(hp(player),100);
init();initUniverse();let castle=fort(0,3,6,0);state.forts.push(castle);assert.equal(enterShelter(),true);assert.equal(shelterFort(),castle);player.age=9;assert.equal(landOn('mars'),false);assert.equal(leaveShelter(),true);assert.equal(landOn('mars'),true);
console.log('PASS: friendly fort and castle entry, room bounds, damage protection, no exterior pickups or merging, saved interior, exit and destruction, travel restriction');
console.log('PASS: free starter fort at Cell Age, age and cost locks, non-overlapping site suggestion, invalid placement, paid construction, planetary persistence');
console.log('PASS: age locks, planet and galaxy travel, preserved organism and inventory, dormant worlds, return landing coordinates, serialized universe and legacy save migration');
console.log('PASS: melee, revenge, resistances, poison, merge, injury without split, manual split, reproduction, defensive restrictions, armor, silver/gold, crossbow range, respawn');
`,sandbox);
