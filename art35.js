'use strict';
// V35: terrain-aware steering for ordinary navigation, including patrol/resupply/search.
// Uses only route waypoints and local static collision geometry; no hidden opponent coordinates.
// V149: a stopped oncoming pair must not choose the same evasive side.
// Yield only when an actual ally blocks the next leg; each candidate is swept
// against the real static footprint, shore margin and other moving vehicles.
// V174: stable local priority, healing first, then empty-ammo resupply, then other traffic.
// A priority vehicle can still yield after the original bounded deadlock timeout.
function trafficRank174(e){return e.supplyModeV81==='health'?0:e.supplyModeV81==='ammo'&&rangedEmptyV81(e)?1:2;}
// V183: a vehicle already crossing takes precedence over one approaching
// the same bridge. This overrides urgency only locally, to clear the deck.
function bridgeTraffic183(a,b){
 for(const deck of world?.geometry?.bridges||[]){
  const span=deck.v.width+35, near=v=>Math.abs(v.y-deck.y)<=52&&Math.abs(v.x-deck.x)<=span+85;
  if(!near(a)||!near(b))continue;
  const inside=v=>Math.abs(v.x-deck.x)<=span&&Math.abs(v.y-deck.y)<=48;
  const ai=inside(a),bi=inside(b);if(ai!==bi)return ai?1:-1;
 }return 0;
}
function trafficFirst174(a,b){const crossing=bridgeTraffic183(a,b);if(crossing)return crossing>0;const x=trafficRank174(a),y=trafficRank174(b);if(x!==y)return x<y;
 // Stable buckets prevent tiny HP differences from constantly reversing priority.
 if(x===0){const ah=Math.floor(20*a.hp/a.max+1e-8),bh=Math.floor(20*b.hp/b.max+1e-8);if(ah!==bh)return ah<bh;}
 return a.id<b.id;}
// V176: oncoming vehicles use the same deterministic right-of-way decision.
// The winner waits only briefly; if the other cannot yield, ordinary recovery resumes.
function trafficHold176(e,b){
 return !!(b&&b.alive&&e.trafficBlock155===b.id&&e.trafficWait155<1.2&&
  Math.abs(ad(e.a,b.a))>2.15&&Math.abs(ad(ang(b,e),b.a))<.55&&trafficFirst174(e,b));
}
function trafficYieldV149(e,target,blocker,normal){
 if(!blocker||Math.abs(e.v)>5||dist(e,blocker)>85)return null;
 // V155: priority avoids simultaneous evasions, but cannot trap a vehicle behind
 // a stationary ambusher or a vehicle that has not yielded for a sustained period.
 const delayed=e.trafficBlock155===blocker.id&&e.trafficWait155>=1.2&&Math.abs(blocker.v)<5&&!blocker.detour35;
 if(trafficFirst174(e,blocker)&&!delayed)return null;
 const heading=ang(e,blocker);let best=null,score=Infinity;
 for(const off of [Math.PI*.75,-Math.PI*.75,Math.PI/2,-Math.PI/2,Math.PI])for(const length of [32,54,80]){
  const a=heading+off,p={x:e.x+Math.cos(a)*length,y:e.y+Math.sin(a)*length};
  // V154: a yielding vehicle can back out through a verified narrow leg, too.
  if(!((world.safe(p.x,p.y,normal)&&world.clear(e,p,normal,true))||narrowPassageV139(world,e,p,normal))||recoveryBlockerV167(e,p))continue;
  if(dist(p,blocker)<dist(e,blocker)+8)continue;
  const cost=length+Math.abs(off)*5+dist(p,target)*.15;
  if(cost<score){best=p;score=cost;}
 }return best;
}
// V163: route-only progress watchdog; intentional tactical stops never enter this state.
// WeakMap avoids persisting transient recovery state in existing save games.
const mobilityV163=new WeakMap();
// V184: short-lived, bounded local navigation memory. A failed static leg is
// penalized, never forbidden; temporary traffic is not treated as a wall.
const routeMemory184=new WeakMap();
function rememberFailedLeg184(e,q,target){
 if(!q||!target||![q.x,q.y,target.x,target.y].every(Number.isFinite))return;
 let list=(routeMemory184.get(e)||[]).filter(m=>m.until>elapsed&&!(dist(m,q)<20&&dist(m.goal,target)<85));
 list.push({x:q.x,y:q.y,goal:{x:target.x,y:target.y},until:elapsed+8});
 routeMemory184.set(e,list.slice(-4));
}
function failedLegPenalty184(e,q,target){
 let cost=0;for(const m of routeMemory184.get(e)||[]){if(m.until>elapsed&&dist(m.goal,target)<85&&dist(m,q)<28)cost=Math.max(cost,130*(1-dist(m,q)/28));}return cost;
}
function recoveryTerrainV166(e,q){const r=driveRadiusV113(e);return world.safe(q.x,q.y,r+.25)&&world.clear(e,q,r+.25,true,r+2);}
// V167: the player's chassis is also a local physical obstruction during escape.
function playerBlockerV168(e,q){
 if(!player?.alive||player===e||e.id===player.id)return null;
 const dx=q.x-e.x,dy=q.y-e.y,l=dx*dx+dy*dy;
 const x=player.x-e.x,y=player.y-e.y,r=bodyRadius(e)+bodyRadius(player)+.5;
 const dot=x*dx+y*dy;if(l<1e-8||dot<=0||x*x+y*y>(Math.sqrt(l)+r)**2)return null;
 const t=clamp(dot/l,0,1);return (x-dx*t)**2+(y-dy*t)**2<r*r?player:null;
}
function recoveryBlockerV167(e,q){return localAllyV36(e,q)||playerBlockerV168(e,q);}
function recoveryLegV163(e,q){return recoveryTerrainV166(e,q)&&!recoveryBlockerV167(e,q);}
function mobilityRecoverV163(e,target,dt){
 let m=mobilityV163.get(e);
 if(!m||(!m.escape&&elapsed-m.last>.35)){m={last:elapsed,x:e.x,y:e.y,age:0,next:0,attempt:0};mobilityV163.set(e,m);}
 if(m.lastProcessed===elapsed)return false;
 m.lastProcessed=elapsed;m.last=elapsed;
 const finish=(success)=>{m.escape=null;m.age=success?0:2.8;m.x=e.x;m.y=e.y;m.next=elapsed+(success?1.2:.35+(e.id%7)*.07);m.wait=0;e.detour35=null;e.detourTarget37=null;e.detourRetry74=0;e.lookahead37=0;e.path=[];e.route=0;e.think=0;e.stuck=0;};
 if(m.escape){
  const q=m.escape,remaining=dist(e,q),speed=Math.abs(e.v);
  if(elapsed>m.until){finish(false);move(e,0,0,dt,true,true);return true;}
  if(remaining<4){if(speed>2){move(e,0,0,dt,true,true);return true;}finish(true);move(e,0,0,dt,true,true);return true;}
  if(!recoveryTerrainV166(e,q)){rememberFailedLeg184(e,q,target);finish(false);move(e,0,0,dt,true,true);return true;}
  // Wait briefly for a moving ally, then replan without restarting the watchdog.
  if(recoveryBlockerV167(e,q)){m.wait=(m.wait||0)+dt;if(m.wait>.75)finish(false);move(e,0,0,dt,true,true);return true;}
  m.wait=0;
  const heading=ang(e,q)+(m.reverse?Math.PI:0),delta=ad(heading,e.a);
  if(Math.abs(delta)>.14){alignCombatV32(e,heading,dt);return true;}
  const factor=driveSpeedFactorV102(e),brake=brakeRate181(factor),cap=(m.reverse?88:210)*factor*TYPES[e.type][2]*terrainSpeedV147(world,e,level)*conditionSpeedV64(e);
  const limit=Math.sqrt(2*brake*Math.max(0,remaining-3));
  const thr=(m.reverse?-1:1)*Math.min(.44,remaining/32,limit/Math.max(1,cap));
  if((e.v*thr<0&&speed>5)||speed>limit+2){move(e,0,0,dt,true,true);return true;}
  move(e,thr,clamp(delta/(2.85*factor*conditionTurn181(e)*dt),-1,1),dt,true,true);return true;
 }
 if(dist(e,target)<8&&!e.detour35){
  const next=e.path?.[1]||e.goal;
  const blocked=next&&dist(next,target)>1&&(!routeLegClearV140(world,e,next,driveRadiusV113(e)+2)||recoveryBlockerV167(e,next));
  if(!blocked){m.age=0;m.x=e.x;m.y=e.y;return false;}
 }
 if(Math.hypot(e.x-m.x,e.y-m.y)>12){m.age=0;m.x=e.x;m.y=e.y;m.attempt=0;return false;}
 m.age+=dt;
 if(m.age<2.8||elapsed<m.next)return false;
 // Only search at a bounded cadence, staggered by vehicle ID. Prefer backing out
 // of the failed corridor; a turn and slow forward escape is the fallback.
 m.next=elapsed+1.4+(e.id%7)*.12;m.attempt++;let best=null,cost=Infinity;
 const away=ang(target,e),side=(e.id+m.attempt)%2?1:-1;
 for(const a of [e.a+Math.PI,away,away+side*.65,away-side*.65,away+side*1.3,away-side*1.3,e.a])for(const len of [28,48,72]){
  const q={x:e.x+Math.cos(a)*len,y:e.y+Math.sin(a)*len};
  if(!recoveryLegV163(e,q))continue;
  if(enemies.some(v=>{if(v===e||!v.alive||dist(e,v)>180)return false;const other=mobilityV163.get(v);return other?.escape&&other.until>elapsed&&dist(q,other.escape)<bodyRadius(e)+bodyRadius(v)+3;}))continue;
  const rev=Math.abs(ad(a+Math.PI,e.a))<Math.abs(ad(a,e.a));
  const score=Math.abs(ad(a,away))*20+Math.abs(ad(a+(rev?Math.PI:0),e.a))*9+Math.abs(len-48)*.18+(rev?0:5)+(m.previous&&dist(q,m.previous)<22?60:0)+failedLegPenalty184(e,q,target);
  if(score<cost){cost=score;best={q,rev};}
 }
 e.lastDetour37=e.detour35?{...e.detour35}:{x:e.x,y:e.y};e.detour35=null;e.detourTarget37=null;e.detourRetry74=0;e.route=0;e.think=0;
 if(!best){move(e,0,0,dt,true,true);return true;}
 m.escape=best.q;m.previous=best.q;m.reverse=best.rev;m.wait=0;m.until=elapsed+6;move(e,0,0,dt,true,true);return true;
}
// V175: a moving vehicle ahead is not a permanent obstacle. Follow in a verified
// lane, never enter the lead vehicle's swept body, and let stationary blockages replan.
function followTraffic175(e,lead,dest,dt){
 if(!lead||!lead.alive||e.v< -2||Math.abs(ad(lead.a,e.a))>.45||Math.abs(ad(ang(e,dest),e.a))>.25)return null;
 if(Math.abs(ad(ang(e,lead),e.a))>.35||dist(e,lead)>100)return null;
 // Briefly queue behind a stopped/slow lead rather than immediately turning
 // into the opposing lane. A persistent obstacle returns to normal recovery.
 if(lead.v<=8){if(lead.v>=-2&&e.trafficBlock155===lead.id&&e.trafficWait155<1.1&&lead.goal&&!lead.detour35)return 0;return null;}
 const gap=dist(e,lead)-bodyRadius(e)-bodyRadius(lead)-5;
 const factor=driveSpeedFactorV102(e),brake=brakeRate181(factor);
 const limit=Math.min(lead.v,Math.sqrt(2*brake*Math.max(0,gap)));
 const cap=210*factor*TYPES[e.type][2]*terrainSpeedV147(world,e,level)*conditionSpeedV64(e);
 if(gap<5||e.v>limit+1)return 0;
 const reach=Math.min(gap,Math.max(2,e.v*dt+1));
 const q={x:e.x+Math.cos(e.a)*reach,y:e.y+Math.sin(e.a)*reach};
 if(!routeLegClearV140(world,e,q,driveRadiusV113(e)+2)||recoveryBlockerV167(e,q))return 0;
 return clamp(limit/Math.max(1,cap),0,1);
}
// V179: use the real speed ceiling on the final approach, including terrain and damage.
function approachThrottle179(e,remaining,brake,maxSpeed){
 const effective=Math.max(1,maxSpeed*terrainSpeedV147(world,e,level)*conditionSpeedV64(e));
 return clamp(Math.min(Math.sqrt(2*brake*remaining),remaining*4)/effective,0,1);
}
function driveRouteV35(e,target,dt){
 if(mobilityRecoverV163(e,target,dt))return;
 const normal=driveRadiusV113(e)+2,d=dist(e,target),precise=target.precision141===true;
 // V153: a retained detour may itself be a narrow, verified leg. Re-evaluate
 // the clearance for the active destination, not for the abandoned original leg.
 let r=normal;
 const setLegRadius=dest=>{r=narrowPassageV139(world,e,dest,normal)||normal;};
 setLegRadius(e.detour35||target);
 const clear=(a,b)=>world.clear(a,b,r,true,normal);
 const retryAtCorner=()=>{e.route=0;e.think=0;};
 e.detourRetry74=Math.max(0,(Number.isFinite(e.detourRetry74)?e.detourRetry74:0)-dt);
 // Do not wait forever a few centimetres short of a precision corner whose
 // next leg is no longer clear. Brake, then request a route from the real position.
 if(!e.detour35&&precise&&d<.08){const next=e.path?.[1]||e.goal;if(next&&dist(next,target)>1e-6&&!routeLegClearV140(world,e,next,normal))retryAtCorner();move(e,0,0,dt,true,true);return;}
 if(!e.detour35&&!precise&&d<3){const next=e.path?.[1];if(!next||dist(target,e.path[0])>1e-6||routeLegClearV140(world,e,next,normal)||d<.15){if(next&&d<.15&&!routeLegClearV140(world,e,next,normal))retryAtCorner();move(e,0,0,dt);e.detour35=null;return;}}
 // A saved waypoint is held until reached or invalid, not discarded while turning.
 let q=e.detour35;
 // V125: do not discard a nearby detour while the next leg remains blocked.
 // V162: replan from a reached detour if the onward leg remains blocked.
 if(q&&dist(e,q)<.15&&!routeLegClearV140(world,e,target,normal)){
  rememberFailedLeg184(e,q,target);e.lastDetour37={x:q.x,y:q.y};e.detour35=null;e.detourTarget37=null;e.detourRetry74=0;
  retryAtCorner();move(e,0,0,dt,true,true);return;
 }
 if(q&&!clear(e,q)&&e.detourTarget37&&dist(e.detourTarget37,target)<=85)rememberFailedLeg184(e,q,target);
 if(q&&(dist(e,q)<.15||(dist(e,q)<10&&routeLegClearV140(world,e,target,normal)&&!recoveryBlockerV167(e,target))||!clear(e,q)||!e.detourTarget37||dist(e.detourTarget37,target)>85)){e.detour35=null;q=null;setLegRadius(target);}
 e.shortcutWait37=Math.max(0,(e.shortcutWait37||0)-dt);
 if(q&&d<360&&e.shortcutWait37<=0){e.shortcutWait37=.20;if(routeLegClearV140(world,e,target,normal)&&!recoveryBlockerV167(e,target)){e.detour35=null;q=null;setLegRadius(target);}}
 let dest=q||target,a=ang(e,dest),turn=Math.abs(ad(a,e.a)),remaining=dist(e,dest);
 const speed=Math.abs(e.v),factor=vehicleSpeedFactorV27(),brake=brakeRate181(factor);
 // Check stopping corridor before rotating/accelerating; braking is still ordinary vehicle physics.
 const physicalStop=speed*speed/(2*brake)+speed*dt;
 // V124: the extra planning buffer must not extend past an aligned, reachable waypoint.
 // The actual braking distance is never shortened; only the added 7-unit margin is capped.
 const aligned=e.v>=0&&turn<.12;
 const stop=aligned?Math.max(physicalStop,Math.min(physicalStop+7,remaining)):physicalStop+7;
 const ahead={x:e.x+Math.cos(e.a)*Math.sign(e.v||1)*stop,y:e.y+Math.sin(e.a)*Math.sign(e.v||1)*stop};
 if(speed>5&&(!clear(e,ahead)||recoveryBlockerV167(e,ahead))){move(e,0,0,dt);return;}
 if(turn>.25){alignCombatV32(e,a,dt);return;}
 const reach=Math.min(remaining,Math.max(35,stop+18));
 const end={x:e.x+Math.cos(e.a)*reach,y:e.y+Math.sin(e.a)*reach};
 const blockingAlly=localAllyV36(e,end);
 if(blockingAlly){if(e.trafficBlock155!==blockingAlly.id||!Number.isFinite(e.trafficLast155)||elapsed-e.trafficLast155>.35){e.trafficBlock155=blockingAlly.id;e.trafficWait155=0;}e.trafficWait155=(e.trafficWait155||0)+dt;e.trafficLast155=elapsed;}
 else{e.trafficBlock155=null;e.trafficWait155=0;}
 if(clear(e,end)&&!blockingAlly&&!playerBlockerV168(e,end)){
  const maxSpeed=210*factor*TYPES[e.type][2],limit=Math.sqrt(2*brake*Math.max(0,remaining-7));
  // Match the exact angular step instead of understeering for the final few units.
  const steer=clamp(ad(a,e.a)/(2.85*factor*conditionTurn181(e)*dt),-1,1);
  // V150: near a waypoint, remove the minimum throttle that could cause repeated overshoot.
  const close=precise||remaining<24;
  const throttle=close?approachThrottle179(e,remaining,brake,maxSpeed):clamp(limit/maxSpeed,.16,1);
  move(e,patrolThrottle175(e,throttle),steer,dt,true,close);return;
 }
 // V127: an open narrow corridor may be blocked only along the current heading.
 // Align before entering it rather than searching for a nonexistent side detour.
 // Ordinary braking and swept collision remain in force while turning.
 if(turn>1e-5&&clear(e,dest)&&!recoveryBlockerV167(e,dest)){
  alignCombatV32(e,a,dt);return;
 }
 const follow=followTraffic175(e,blockingAlly,dest,dt);
 if(follow!==null){move(e,Math.min(follow,patrolThrottle175(e,1)),0,dt,true,true);return;}
 if(trafficHold176(e,blockingAlly)){move(e,0,0,dt,true,true);return;}
 // Retry an expensive failed detour search at a bounded rate; ordinary movement checks above remain live.
 if(e.detourRetry74>0){move(e,0,0,dt,true,true);return;}
 if(playerBlockerV168(e,end)&&Math.abs(e.v)>5){move(e,0,0,dt,true,true);return;}
 if(blockingAlly&&blockingAlly.trafficBlock155===e.id&&elapsed-(blockingAlly.trafficLast155??-Infinity)<.35&&trafficFirst174(e,blockingAlly)&&e.trafficWait155<1.2){move(e,0,0,dt,true,true);return;}
 // Prefer an escape point which can see the next destination. Longer candidates help go around large cover.
 let best=trafficYieldV149(e,target,blockingAlly,normal),bestScore=Infinity;
 if(best){e.detourRetry74=0;e.lastDetour37={x:e.x,y:e.y};e.detour35=best;e.detourTarget37={x:target.x,y:target.y};alignCombatV32(e,ang(e,best),dt);return;}
 for(let off of [.65,-.65,1.15,-1.15,1.75,-1.75,2.35,-2.35,Math.PI])for(let length of [18,32,58,100,155]){
  let heading=a+off,p={x:e.x+Math.cos(heading)*length,y:e.y+Math.sin(heading)*length};
  // V156: evaluate each escape leg independently. The clearance of the blocked
  // original leg is not the clearance of a candidate in a different direction.
  const candidateRadius=narrowPassageV139(world,e,p,normal)||normal;
  if(!world.safe(p.x,p.y,candidateRadius)||!world.clear(e,p,candidateRadius,true,normal)||recoveryBlockerV167(e,p))continue;
  const probe={...p,type:e.type};
  let direct=dist(p,target)<360&&routeLegClearV140(world,probe,target,normal)&&!recoveryBlockerV167({...e,x:p.x,y:p.y},target),score=dist(p,target)+length*.35+Math.abs(off)*12-(direct?100:0);
  if(e.lastDetour37&&dist(p,e.lastDetour37)<28)score+=100;
  score+=failedLegPenalty184(e,p,target);
  if(score<bestScore){bestScore=score;best=p;}
 }
 if(best){e.detourRetry74=0;e.lastDetour37=e.detour35?{...e.detour35}:{x:e.x,y:e.y};e.detour35=best;e.detourTarget37={x:target.x,y:target.y};alignCombatV32(e,ang(e,best),dt);}
 else{move(e,0,0,dt);e.detourRetry74=.25+(e.id%5)*.025;e.stuck=Math.max(e.stuck,.55);e.route=0;}
}
// Drop a reached waypoint only if the next segment is safe. Bounded look-ahead avoids zigzags.
function routeTargetV37(e,goal){
 const r=driveRadiusV113(e)+2;let path=e.path||[];
 while(path.length&&dist(e,path[0])<(path[0].precision141?.14:10)&&(!path[0].precision141||Math.abs(e.v)<.65)){const next=path[1]||goal;if(next&&dist(next,path[0])>1e-6&&!routeLegClearV140(world,e,next,r))break;path.shift();e.lookahead37=0;}
 if(!path.length)return goal;
 e.lookahead37=Math.max(0,(e.lookahead37||0)-DT);if(e.lookahead37>0)return path[0];e.lookahead37=.20;
 for(let i=Math.min(path.length-1,4);i>0;i--){if(routeLegClearV140(world,e,path[i],r)&&!recoveryBlockerV167(e,path[i])){path.splice(0,i);break;}}
 return path[0]||goal;
}
// Theme-specific natural surface details. Seeded world-space sampling is identical at tile seams.
// Paint beneath roads and water; these are flat details, never additional hidden colliders.
const BIOME35=[['#d9e7a0','#456c35'],['#7ca86d','#244a36'],['#c2c9b9','#53666c'],['#f2ce8c','#a27346'],['#f3dfaa','#557f56'],['#f5ffff','#739bad'],['#edb68b','#82513e'],['#bab98d','#4b6455']];
function biomeSurfaceV35(g,ox,oy){
 const [light,dark]=BIOME35[level];g.save();g.lineCap='round';
 for(let j=Math.floor((oy-65)/115);j<=Math.floor((oy+C+65)/115);j++)for(let i=Math.floor((ox-65)/115);i<=Math.floor((ox+C+65)/115);i++){
  const rr=rng(world.seed^Math.imul(i+851,73517)^Math.imul(j+397,12637)),x=i*115+rr()*115,y=j*115+rr()*115,r=22+rr()*38;
  if(rr()<.22||world.water(x,y)||world.edgeKind(x,y)||world.road(x,y)||world.trail(x,y))continue;
  const gr=g.createRadialGradient(x-r*.22,y-r*.18,0,x,y,r);gr.addColorStop(0,light+'28');gr.addColorStop(.65,light+'11');gr.addColorStop(1,light+'00');ellipse(g,x,y,r,r*.65,gr);
  if(level===3||level===6||level===5){ // wind ripples, sandstone strata or snow drifts
   for(let k=0;k<5;k++){let yy=y+(k-2)*r*.19,ww=r*(.35+rr()*.45);g.beginPath();g.moveTo(x-ww,yy);g.bezierCurveTo(x-ww*.3,yy-r*.17,x+ww*.25,yy+r*.12,x+ww,yy-r*.06);g.strokeStyle=dark+(level===5?'35':'48');g.lineWidth=level===5?1.1:1.5;g.stroke();g.strokeStyle=light+'77';g.lineWidth=.75;g.beginPath();g.moveTo(x-ww,yy-1.7);g.bezierCurveTo(x-ww*.3,yy-r*.17-1.7,x+ww*.25,yy+r*.12-1.7,x+ww,yy-r*.06-1.7);g.stroke();}
  }else if(level===2||level===7){ // weathered paved ground near structures, not a new obstacle
   const near=world.nearby(x,y,150).some(o=>o.kind==='house'&&dist(o,{x,y})<o.r+65);
   if(near){for(let k=0;k<9;k++){let xx=x+(rr()-.5)*r,yy=y+(rr()-.5)*r*.7;g.fillStyle=k%2?dark+'35':light+'60';g.fillRect(xx,yy,3+rr()*7,2+rr()*3);}}
  }else{ // mixed meadow / woodland / island floor
   for(let k=0;k<10;k++){let xx=x+(rr()-.5)*r*1.6,yy=y+(rr()-.5)*r*.9,h=3+rr()*5;if(world.road(xx,yy)||world.water(xx,yy))continue;
    if(level===1){g.strokeStyle=dark+'90';g.lineWidth=.8;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx-2,yy-h*.7,xx+1,yy-h);g.stroke();for(let s=1;s<4;s++){ellipse(g,xx-s*.7,yy-s*h/4,1.7,1,light+'a0');ellipse(g,xx+s*.55,yy-s*h/4,1.5,.9,dark+'b0');}}
    else{g.strokeStyle=dark+'90';g.lineWidth=.7;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx-1,yy-h);g.moveTo(xx,yy);g.lineTo(xx+3,yy-h*.65);g.stroke();if(k%3===0)ellipse(g,xx-1,yy-h,1.3,1.1,level===4?'#f6e2ad':'#fff0b5');}
   }
  }
 }
 g.restore();
}
// Layered palm crowns and curved leaflets for the desert and tropical islands.
// A cached object sprite; ground collision radius remains unchanged.
function palmV35(g,o){
 const {x,y,r}=o,rr=rng(world.seed^Math.floor(x*169+y*743)),cx=x+r*(rr()-.5)*.25,cy=y-r*.54;
 shadowV25(g,x+r*.48,y+r*.43,r*1.35,r*.65,.31);
 g.save();g.lineCap='round';let trunk=g.createLinearGradient(x-r*.12,y,x+r*.12,y);trunk.addColorStop(0,'#5e442d');trunk.addColorStop(.45,'#b49a67');trunk.addColorStop(1,'#675039');g.strokeStyle=trunk;g.lineWidth=r*.13;g.beginPath();g.moveTo(x,y+r*.17);g.quadraticCurveTo(x+r*.13,y-r*.2,cx,cy);g.stroke();
 for(let i=1;i<9;i++){let t=i/10,xx=x*(1-t)+cx*t+r*.08*Math.sin(t*Math.PI),yy=y+r*.17+(cy-y-r*.17)*t;g.strokeStyle='#503c296e';g.lineWidth=Math.max(.7,r*.013);g.beginPath();g.moveTo(xx-r*.052,yy);g.lineTo(xx+r*.054,yy-1);g.stroke();}
 let phase=rr()*TAU;for(let j=0;j<11;j++){let a=phase+j*TAU/11+(rr()-.5)*.22,len=r*(.62+rr()*.39),dx=Math.cos(a),dy=Math.sin(a)*.70,nx=-Math.sin(a),ny=Math.cos(a)*.74,bend=r*(rr()-.5)*.28;
  let f=t=>({x:cx+dx*len*t+nx*bend*t*t,y:cy+dy*len*t+ny*bend*t*t-r*.15*Math.sin(t*Math.PI)});
  for(let k=1;k<14;k++){let t=k/15,p=f(t),l=r*(.05+.15*Math.sin(t*Math.PI))*(1-t*.34);for(let side of [-1,1]){let tip={x:p.x+nx*l*side+dx*l*.45,y:p.y+ny*l*side+dy*l*.45};g.beginPath();g.moveTo(p.x,p.y);g.quadraticCurveTo(p.x+nx*l*side*.65+dx*l*.13,p.y+ny*l*side*.65+dy*l*.1,tip.x,tip.y);g.quadraticCurveTo(p.x+nx*l*side*.2+dx*l*.5,p.y+ny*l*side*.2+dy*l*.5,p.x+dx*r*.045,p.y+dy*r*.045);g.closePath();g.fillStyle=side===1?(j%3?'#5e8b36':'#a7b94e'):(j%2?'#315f37':'#46773a');g.fill();}}
  g.beginPath();g.moveTo(cx,cy);for(let k=1;k<=12;k++){let p=f(k/12);g.lineTo(p.x,p.y);}g.strokeStyle=j%2?'#aec16a':'#72963e';g.lineWidth=Math.max(.65,r*.018);g.stroke();
 }
 // V62: sunlit rib and central crown depth, baked with the palm sprite.
 let crown=g.createRadialGradient(cx-r*.035,cy-r*.035,0,cx,cy,r*.19);crown.addColorStop(0,'#c2cf76');crown.addColorStop(.52,'#789744');crown.addColorStop(1,'#304c2e00');ellipse(g,cx,cy,r*.19,r*.14,crown);
 const detail=rng(world.seed^Math.floor(x*419+y*953));for(let j=0;j<8;j++){let a=j*TAU/8+detail()*.2,xx=cx+Math.cos(a)*r*.085,yy=cy+Math.sin(a)*r*.06;ellipse(g,xx,yy,r*.025,r*.018,j%2?'#b0c465':'#4a6631');}g.restore();
}

// V37: small weathering and verge details, generated only when a tile is baked.
function roadsideV37(g,ox,oy){
 if(!world.geometry)return;g.save();g.lineCap='round';
 const green=level!==3&&level!==5&&level!==6;
 for(const rt of world.geometry.routes){
  if(rt.maxX+85<ox||rt.minX-85>ox+C||rt.maxY+85<oy||rt.minY-85>oy+C)continue;
  for(let i=1;i<rt.points.length;i++){
   const p=rt.points[i],a=rt.points[i-1],dx=p.x-a.x,dy=p.y-a.y,len=Math.hypot(dx,dy)||1;
   if(p.x<ox-90||p.x>ox+C+90||p.y<oy-90||p.y>oy+C+90)continue;
   const tx=dx/len,ty=dy/len,nx=-ty,ny=tx,rr=rng(world.seed^Math.imul(i+Math.floor(rt.start||0),81271)^Math.floor(p.x*123+p.y*719));
   if(world.geometry.bridges.some(b=>Math.abs(p.y-b.y)<65&&Math.abs(p.x-b.x)<b.v.width+45)||world.geometry.near(p.x,p.y,rt.half,rt.axis==='h'?'v':'h'))continue;
   for(const side of [-1,1]){
    let x=p.x+nx*side*(rt.half-12),y=p.y+ny*side*(rt.half-12);
    if(rr()<.45){g.strokeStyle='#1b2a3230';g.lineWidth=.65;g.beginPath();g.moveTo(x,y);g.lineTo(x+tx*5+nx*2,y+ty*5+ny*2);g.lineTo(x+tx*12,y+ty*12);g.stroke();}
    x=p.x+nx*side*(rt.half+9+rr()*7);y=p.y+ny*side*(rt.half+9+rr()*7);
    if(world.road(x,y)||world.water(x,y)||world.edgeKind(x,y))continue;
    for(let k=0;k<3;k++){
     let xx=x+tx*(rr()-.5)*14,yy=y+ty*(rr()-.5)*14;
     if(world.road(xx,yy)||world.water(xx,yy)||world.edgeKind(xx,yy))continue;
     let sz=1+rr()*2.4;ellipse(g,xx+.6,yy+.8,sz,sz*.66,'#283a3030');ellipse(g,xx,yy,sz,sz*.55,level===5?'#dce8e9':'#c1b697a0');
     // V71: small sunlit gravel facets and biome-specific verge detail, baked once.
     const detail=rng(world.seed^Math.imul(Math.round(xx*11),1597)^Math.imul(Math.round(yy*11),7919));
     g.fillStyle=level===5?'#f2faf5a0':'#e7d6ae90';g.beginPath();g.ellipse(xx-sz*.23,yy-sz*.16,sz*.43,sz*.20,0,0,TAU);g.fill();
     if(green&&detail()<.24){g.strokeStyle=level===1?'#b4bb72a0':'#738e50ac';g.lineWidth=.75;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+1,yy-4,xx+4,yy-6);g.moveTo(xx,yy);g.quadraticCurveTo(xx-1,yy-3,xx-3,yy-4);g.stroke();g.fillStyle='#ddd3a08a';g.fillRect(xx+3.5,yy-6,1,1);}
     if(green&&rr()<.55){g.strokeStyle=rr()<.5?'#577c3b':'#95af5d';g.lineWidth=.9;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx-1,yy-3,xx-3,yy-5);g.moveTo(xx,yy);g.quadraticCurveTo(xx+1,yy-4,xx+3,yy-7);g.stroke();}
    }
   }
  }
 }g.restore();
}
