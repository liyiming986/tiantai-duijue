'use strict';
const context=require('./game-context');
const slots=new Map();
context.localStorage={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)};
function checks(){
 let seed=191;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 loaded=true;bot=false;picks=[5,8];setup(true);openTower();
 function fight(f,hero=0,enemy=2){
  towerStart(hero);tower.floor=f;towerFloor();
  if(!tower.node.boss)tower.node.enemy=enemy;
  towerFight();phase='play';return players;
 }
 function fire(p){
  p.power=p.cost;requestSpecial(p);assert.ok(p.pending,roster[p.role].name+" @ "+tower.floor);startSpecial(p);
  while(p.cast)castStep(p);
 }
 for(const [f,limit] of [[1,1],[10,1],[11,2],[30,2],[31,3],[50,3],[51,Infinity],[110,Infinity]]){
  const [a,b]=fight(f);
  assert.equal(b.limit,limit);assert.equal(a.limit,Infinity);
  for(let j=1;j<=Math.min(limit,5);j++){
   b.hp=b.cap/2;fire(b);assert.equal(b.casts,j);assert.equal(b.specialSpent,j===limit);
   b.action=b.sew=b.rocket=b.dash=null;b.cd=b.rage=b.bear=b.feast=b.dome=b.ride=b.stamp=b.reviewLock=b.shield=0;
  }
  if(limit<Infinity){b.power=b.cost;requestSpecial(b);assert.ok(!b.pending)}
 }
 // 已发射的火箭、追踪导弹仍可命中。
 {
  const [a,b]=fight(40,6);
  fire(b);fireQinRocket(b);fireBigMissile(b);endQin(b);
  assert.equal(rockets.length,2);
  for(const r of rockets){r.x=a.x;r.y=ground-150}
  rocketTick(step);
  assert.ok(b.cuffed&&a.hp<a.cap);assert.equal(rockets.length,0);
 }
 // 无在途弹药时，拘留期间双方都不能出招，首领独立计时器也不能发射导弹。
 {
  const [a,b]=fight(40,6);
  a.x=600;b.x=800;
  for(const p of players){fire(p);endQin(p)}
  b.nextSkill=.05;
  for(let i=0;i<359;i++){
   pressKey('KeyJ');pressKey('KeyK');pressKey('KeyL');update(step);
   assert.ok(players.every(p=>p.cuffed&&!p.pending&&!p.action&&p.hp===p.cap));
   assert.equal(rockets.length,0);
  }
  assert.equal(b.nextSkill,.05);
 }
 // 拘留打断已经开始的预警，获释后必须重新预警。
 {
  const [a,b]=fight(40,6);
  fire(b);
  b.warning=step;b.rocket.t=QIN.life;b.rocket.dead=true;
  statusStep(b);
  assert.ok(b.cuffed);
  assert.equal(b.warning,0);
  assert.equal(rockets.length,0);
  const hp=a.hp;
  for(let j=0;j<359;j++){towerTick(step);rocketTick(step)}
  assert.ok(b.cuffed);assert.equal(a.hp,hp);assert.equal(b.warning,0);
  assert.equal(rockets.length,0);
  for(let j=0;j<3;j++)towerTick(step);
  assert.ok(!b.cuffed&&b.warning>1.5);assert.equal(rockets.length,0);
  for(let j=0;j<195;j++)towerTick(step);
  assert.equal(rockets.length,2);
 }
 {
  const [a]=fight(1,6);
  a.signature=1;fire(a);fireBigMissile(a);endQin(a);
  assert.ok(!a.cuffed);assert.equal(rockets.length,1);
 }
 // 充能和普攻伤害互斥，玩家与百层首领遵循同一规则。
 for(const floor of [1,100]){
  fight(floor,floor===1?8:0);
  const p=players[Number(floor===100)],o=players[1-p.i];
  fire(p);
  const hp=o.hp;
  if(p.i)aiTap=[4];else pressKey('KeyJ');
  advance(p,o,step);
  assert.equal(p.sew.chg,6);
  for(const m of ['punch','hook','kick','air'])strike(p,o,m,p.face);
  assert.equal(o.hp,hp);
  p.pins=2;sewCharge(p);assert.equal(p.sew.chg,6);
  p.sewTime=step;towerTick(step);
  strike(p,o,'punch',p.face);assert.equal(o.hp,hp);
  p.action=null;p.confirm=false;endChain(p);
  if(p.i)aiTap=[5];else pressKey('KeyK');
  advance(p,o,step);strike(p,o,'kick',p.face);assert.ok(o.hp<hp);
 }
 for(const hero of [8,3]){
  const [a,b]=fight(1,hero);
  a.signature=1;b.hp=40;
  strike(a,b,'bolt',a.face);
  assert.equal(40-b.hp,hero===8?7:14);
 }
 for(let id=0;id<12;id++){
  const [a,b]=fight(51,id);a.hp=180;b.x=a.x+250;
  fire(a);
  for(let i=0;i<3400;i++){
   if(a.cast){castStep(a);continue}
   towerTick(step);advance(a,b,step);statusStep(a);duoStep();
  }
  assert.ok(!a.cuffed&&!a.cd&&!a.rocket&&!a.sew&&!a.dash);
  a.hp=180;fire(a);assert.equal(a.casts,2);
 }
 {
  const [a,b]=fight(1);a.hp=150;
  for(let j=0;j<1210;j++)towerTick(step);
  assert.equal(a.hp,178);assert.equal(a.rests,1);
  assert.ok(Math.abs(a.power-45.125)<.01);
  fire(a);a.power=100;requestSpecial(a);assert.ok(!a.pending);
  for(let j=0;j<850;j++){towerTick(step);statusStep(a)}
  requestSpecial(a);assert.ok(!a.pending);
  for(let j=0;j<725;j++)towerTick(step);
  fire(a);assert.equal(a.casts,2);
  b.hp=0;checkDuelEnd();assert.ok(tower.hp>=263);towerResult();assert.equal(tower.floor,2);
 }
 {
  const [a,b]=fight(3);a.hp=a.cap/2;b.hp=b.cap/2;clock=0;checkDuelEnd();
  assert.ok(tower.sudden);takeDamage(b,1);update(step);assert.equal(win,0);
  towerResult();assert.equal(tower.page,'reward');
  const save=towerRead(towerSlot);assert.deepEqual(save.options,tower.options);
  towerGain(tower.options[0]);assert.equal(tower.page,'event');towerEvent(1);assert.equal(tower.floor,5);
 }
 {
  const [a,b]=fight(10,4);a.hp=200;b.hp=300;clock=.01;update(step);
  assert.equal(clock,.01);fire(a);assert.equal(a.form,'light');
  b.hp=0;checkDuelEnd();towerResult();assert.equal(tower.options[0],'signature');
  towerGain('signature');towerFight();phase='play';
  players[0].power=100;requestSpecial(players[0]);assert.ok(players[0].choosing);
 }
 {
  fight(1);tower.floor=6;towerFloor();tower.cash=200;towerBuy(5);towerBuy(5);
  assert.equal(tower.cash,120);towerNext('');towerFight();phase='play';
  players[0].hp=0;checkDuelEnd();towerResult();assert.equal(tower.page,'retry');
  towerRetry();assert.equal(tower.hp,140);assert.equal(tower.ice,false);
  towerFight();phase='play';players[0].hp=0;checkDuelEnd();towerResult();
  assert.equal(towerRead(towerSlot),null);assert.equal(tower.page,'end');
 }
 {
  fight(51,9);tower.cards.shield=1;tower.cards.rapid=1;
  towerFight();phase='play';
  const a=players[0];assert.equal(a.cost,75);assert.equal(a.shield,50);
  fire(a);startStarShield(a);assert.equal(a.shield,50);
 }
 // Progress past the original ten bosses and exhaust finite upgrades.
 towerStart(11);
 while(tower.floor<=210){
  if(tower.page==='event')towerEvent(1);
  else if(tower.page==='shop')towerNext('');
  else if(tower.page==='reward'){assert.equal(tower.options.length,3);towerGain(tower.options[0])}
  else{
   assert.equal(tower.page,'ready');towerFight();phase='play';
   if(tower.node.boss){players[1].warning=.001;towerTick(step)}
   players[1].hp=0;checkDuelEnd();towerResult();
  }
 }
 towerExit();assert.equal(tower,null);assert.equal(bot,false);assert.deepEqual(picks,[5,8]);
 assert.equal(phase,'home');assert.ok(players.every(p=>!p.tower&&p.hp===200));
 console.log('Tower checks passed: costs, limits, 12 repeat casts, healing, clock, rewards, retry, 210 floors, mode isolation.');
}
require('node:vm').runInContext('('+checks.toString()+')()',context);
