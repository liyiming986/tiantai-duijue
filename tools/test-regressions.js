'use strict';
const context=require('./game-context');
const slots=new Map();
context.localStorage={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)};
function checks(){
 loaded=true;bot=false;
 function duel(i,j){picks=[i,j];setup();phase='play';return players}
 const [pig,target]=duel(8,2);
 target.power=100;requestSpecial(target);target.inputs.push('kick');target.guard=true;
 beginSew(pig);pig.sew.chg=66;sewCharge(pig);
 assert.ok(target.pin&&!target.pending&&!target.inputs.length&&!target.guard);
 requestSpecial(target);assert.ok(!target.pending);
 target.pin=0;requestSpecial(target);assert.ok(target.pending);
 const [qin]=duel(6,0);
 qin.arr={t:1.999};qin.action='kick';qin.inputs.push('punch');
 arrestStep(qin,step);assert.ok(qin.cuffed&&!qin.action&&!qin.inputs.length);
 const [dead,victim]=duel(8,1);
 dead.hp=0;dead.x=victim.x-160;dead.drainT=1;statusStep(dead);assert.equal(victim.hp,MAX_HP);
 setup(true);beginCase();Q.node='fish';casePrep();startCaseFight();phase='play';
 const [hero,foe]=players;
 assert.equal(caseSave().run.scene,'intro');
 hero.power=80;const before=member(hero.role).power;
 caseSkill('swap');assert.equal(member(hero.role).power,before);
 foe.power=100;foe.pending=true;caseControl(foe,1.5);
 requestSpecial(foe);pressKey(keys[1][4]);assert.ok(!foe.pending&&!foe.inputs.length);
 Q.fight.protect=1;foe.form='light';hero.hp=20;takeDamage(hero,0,false,true);assert.equal(hero.hp,20);
 recruit(1);Q.fight.line.push(1);hero.broken=.3;caseSkill('swap');assert.equal(players[0],hero);
 hero.broken=0;hero.shield=13;hero.shieldTicks=120;hero.extra=.2;
 caseSkill('swap');assert.equal(players[0].role,1);
 players[0].hp=0;caseSettle();assert.equal(players[0].shield,13);assert.equal(players[0].extra,.2);
 setup(true);openTower();towerStart(11);tower.floor=60;towerFloor();towerFight();phase='play';
 const [a,b]=players;
 a.stamp=1;a.guard=true;a.buffer='kick';a.x=b.x-160;b.zone=a.x;b.warning=step;
 towerBoss(step);duoStep();assert.ok(a.ban&&!a.stamp&&!a.guard&&!a.buffer&&!b.ban);
 const good=towerRead(towerSlot);assert.equal(good.floor,60);
 towerWrite(towerSlot,{...good,hero:999});assert.equal(towerRead(towerSlot),null);
 towerWrite(towerSlot,{...good,page:'reward',options:['oops']});assert.equal(towerRead(towerSlot),null);
 towerWrite(towerBest,'oops');assert.equal(towerRead(towerBest),null);
 localStorage.setItem(caseSlot,JSON.stringify({version:1,run:{team:[{}]},checkpoint:{}}));
 assert.equal(caseSave(),null);
 setup(true);
 let seed=142,count=0;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const endless of [false,true]){
  if(endless)openTower();
  for(let i=0;i<roster.length;i++)for(let j=0;j<roster.length;j++){
   if(endless){towerStart(i);tower.cards.signature=1;tower.node.enemy=j;towerFight()}
   else duel(i,j);
   bot=false;phase='play';
   for(const p of players){
    p.hp*=.7;p.power=powerCap(p);
    if(p.yaru&&endless)p.choice='dark';
    requestSpecial(p);
   }
   for(let f=0;f<1800&&phase==='play';f++){
    if(f%25===0){
     held.clear();
     for(const p of players){held.add(keys[p.i][p.face===1?1:0]);pressKey(keys[p.i][f%3?4:5])}
    }
    update(step);
    for(const p of players){
     if(![p.hp,p.power,p.x,p.y,p.shield,p.guardHP,p.stun].every(Number.isFinite)||
        p.hp<0||p.hp>caseMax(p)+1e-6||p.power<0||p.power>powerCap(p)+1e-6)
      assert.fail(JSON.stringify({endless,i,j,f,p}));
    }
   }
   count++;
  }
  setup(true);
 }
 console.log(count,'matchup smoke checks passed');
 console.log('Control, KO, investigation, tower and save regressions passed');
}
require('node:vm').runInContext('('+checks.toString()+')()',context);
