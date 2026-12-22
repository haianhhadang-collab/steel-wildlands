'use strict';
// Cached, world-space material details; no changes to physical geometry.
function waterFinishV24(g,ox,oy){
 if(world.routeVersion<3)return;
 g.save();g.lineCap='round';
 for(const l of world.lakes){
  if(l.x+l.rx*1.3<ox||l.x-l.rx*1.3>ox+C||l.y+l.ry*1.3<oy||l.y-l.ry*1.3>oy+C)continue;
  g.save();lakePathV9(g,l,.965);g.clip();
  let gl=g.createLinearGradient(l.x-l.rx,l.y-l.ry,l.x+l.rx,l.y+l.ry);gl.addColorStop(0,'#d4f9d82d');gl.addColorStop(.35,'#c5f8e408');gl.addColorStop(.7,'#123d6424');gl.addColorStop(1,'#124c5820');g.fillStyle=gl;g.fillRect(l.x-l.rx*1.4,l.y-l.ry*1.4,l.rx*2.8,l.ry*2.8);
  const rr=rng(world.seed^Math.floor(l.x*113+l.y*181));for(let i=0;i<34;i++){let x=l.x+(rr()-.5)*l.rx*1.8,y=l.y+(rr()-.5)*l.ry*1.8,w=6+rr()*18;g.strokeStyle=i%3?'#dcfff12b':'#0c566a24';g.lineWidth=.55+rr()*.65;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-1.5,x+w,y+.5);g.stroke();}g.restore();
 }
 for(const v of world.rivers){if(v.x-v.amp-v.width*1.5>ox+C||v.x+v.amp+v.width*1.5<ox)continue;
  for(let j=Math.floor((oy-18)/23);j<=Math.floor((oy+C+18)/23);j++){let rr=rng(world.seed^Math.imul(j+91,11117)^Math.floor(v.x*71)),y=j*23+rr()*14,x=world.riverX(v,y),hw=riverHalf(v,y);for(let side of [-1,1]){let xx=x+side*hw*(.52+rr()*.32),w=3+rr()*9;if(!world.water(xx-w,y)||!world.water(xx+w,y))continue;g.strokeStyle=side<0?'#d9fff036':'#174c6b38';g.lineWidth=.9;g.beginPath();g.moveTo(xx-w,y);g.quadraticCurveTo(xx,y-2,xx+w,y+.8);g.stroke();}}
 }
 g.restore();
}
function architectureFinishV24(g,o){
 const {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=urban?12+style*5:8+style*1.5,x0=x-w/2,y0=y-d/2,roof=y0-h,base=roof+d;
 g.save();g.lineWidth=.65;
 for(let yy=base+3;yy<y0+d-2;yy+=4){g.strokeStyle='#eee7cf44';g.beginPath();g.moveTo(x0+1,yy);g.lineTo(x0+w-1,yy);g.stroke();}
 g.fillStyle='#26383b99';g.fillRect(x-3.6,y0+d-7.7,7.2,7.7);g.fillStyle='#e5d4ab88';g.fillRect(x-4.3,y0+d-8,8.6,1);g.fillStyle='#d6b981';g.fillRect(x+1.4,y0+d-3.4,.8,.8);
 if(urban&&style!==0){g.strokeStyle='#f3f5dd77';g.strokeRect(x0+5.7,roof+5.7,w-11.4,d-12.4);g.fillStyle='#243d4e';g.fillRect(x0+w*.68,roof+d*.55,Math.max(3,w*.12),Math.max(3,d*.12));g.fillStyle='#a6bbc2';g.fillRect(x0+w*.68,roof+d*.55,Math.max(3,w*.12),1);}
 else{let ridge=roof+d*.48;g.strokeStyle=level===5?'#f9ffffb0':'#f8d8a96b';g.beginPath();g.moveTo(x0-2,ridge-1.2);g.lineTo(x0+w+2,ridge-1.2);g.stroke();g.strokeStyle='#46382b66';g.beginPath();g.moveTo(x0-2,roof+d-.3);g.lineTo(x0+w+2,roof+d-.3);g.stroke();}
 g.restore();
}
function canopyFinishV24(g,o){
 if(level===5||level===3||o.style===3)return;
 let {x,y,r}=o,rr=rng(world.seed^Math.floor(x*817+y*397));g.save();
 for(let i=0;i<11;i++){let a=rr()*TAU,d=Math.sqrt(rr())*r*.56,xx=x+Math.cos(a)*d,yy=y-r*.48+Math.sin(a)*d*.65,s=.65+r*(.025+rr()*.032);g.fillStyle=i%3===0?'#c1d58c70':'#284f3650';g.beginPath();g.ellipse(xx,yy,s*1.9,s,a,0,TAU);g.fill();}g.restore();
}
// V159: gameplay sound events, independent of audio volume/mute. Distances are game units.
// Cover muffles sound but does not silence it. Never grant visual contact from sound.
function hearingRangeV159(e,source,k){
 const base=k===1?500:k===0?340:135;
 if(world.clear(e,source,0,false))return combatSightV146(e,source)?base:base*.86;
 return base*.76;
}
function soundGoalV159(e,x,y,k){
 const d=Math.hypot(e.x-x,e.y-y),cell=k===-1?60:d<140?24:48;
 const r=Math.max(13,driveRadiusV113(e)+2),physical=driveRadiusV113(e)+.25;
 const at={x:clamp(Math.round(x/cell)*cell,20,W-20),y:clamp(Math.round(y/cell)*cell,20,H-20)};
 // First seek a safe point in the estimated sound area, never inside a building or water.
 const options=[at];for(const radius of [cell*.5,cell,cell*1.5,cell*2])for(let i=0;i<12;i++){
  const a=i*TAU/12;options.push({x:at.x+Math.cos(a)*radius,y:at.y+Math.sin(a)*radius});
 }
 const safe=q=>world.safe(q.x,q.y,physical)&&!world.edgeKind?.(q.x,q.y,physical)&&
  [[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dy])=>!world.water(q.x+dx,q.y+dy));
 const candidates=options.filter(safe);if(!candidates.length)return null;
 // Prefer a point that can actually be approached. Pathfinding handles occluded targets later.
 const direct=candidates.find(q=>dist(q,at)<=cell&&routeLegClearV140(world,e,q,r));
 return direct||candidates.find(q=>world.safe(q.x,q.y,r))||candidates[0];
}
function hearShotV24(e,x,y,k=-1){
 if(!e.alive)return false;
 if(e.ai==='supply'||e.ai==='cover'||e.supplyModeV81){
  // Remember nearby sound without abandoning healing/cover or acquiring sight.
  if(k>=0&&dist(e,{x,y})<=hearingRangeV159(e,{x,y},k)){
   const cell=dist(e,{x,y})<140?24:48;e.pendingSound163={x:Math.round(x/cell)*cell,y:Math.round(y/cell)*cell,k,at:elapsed};
  }return false;
 }
 if(!(e.ammo[0]>0||e.ammo[1]>0))return false;
 const source={x,y};if(dist(e,source)>hearingRangeV159(e,source,k))return false;
 if(e.seen&&player.alive&&dist(e,player)<detectionRangeV53()&&combatSightV146(e,player))return false;
 if(k===-1&&e.memory>0)return false;
 // Repeated shots refresh memory, but do not restart a valid route every 0.13s.
 const previous=e.heard159,cell=dist(e,source)<140?24:48;
 if(previous&&(previous.kind===k||(previous.kind>=0&&k>=0))&&dist(previous.source,source)<cell*.65&&e.ai==='search'&&e.lastSeen&&(!e.sweep42||elapsed-previous.at<1.2)){
  e.memory=Math.max(e.memory,k===1?10:k===0?8:3);previous.at=elapsed;return true;
 }
 const q=soundGoalV159(e,x,y,k);if(!q)return false;
 // V161: a series of small acoustic goal shifts must not leave a stale route.
 const changed=e.ai!=='search'||!e.goal||dist(e.routeGoal47||e.goal,q)>12+1e-6||e.sweep42>0;
 if(e.seen)loseContactV32(e);
 e.seen=0;e.direct=false;e.lastSeen={...q};e.heard159={source,at:elapsed,kind:k};e.sweep42=0;
 e.memory=k===1?10:k===0?8:3;e.ai='search';e.goal={...q};
 if(changed){e.path=[];e.route=0;e.think=0;e.detour35=null;e.detourClock35=0;e.detourRetry74=0;e.failedRouteV77=false;e.lookahead37=0;e.recover=0;e.stuck=0;}
 return true;
}
function notifyWeaponSoundV159(v,k){for(const e of enemies)hearShotV24(e,v.x,v.y,k);}

function resumeSoundV163(e){const s=e.pendingSound163;if(!s)return;if(elapsed-s.at>5||e.seen){delete e.pendingSound163;return;}if(e.ai==='cover'||e.ai==='supply'||e.supplyModeV81||!(e.ammo[0]>0||e.ammo[1]>0))return;delete e.pendingSound163;if(e.memory<=0)hearShotV24(e,s.x,s.y,s.k);}
