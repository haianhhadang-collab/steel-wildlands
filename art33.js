'use strict';
// V33: game-only local hazard perception; no access to concealed player location.
function hazardV33(e){
 const sight=240;
 let danger=null,best=Infinity;
 for(const s of shots){if(s.k!==1||s.owner===e.id||s.life<=0)continue;let dx=e.x-s.x,dy=e.y-s.y;if(dx*dx+dy*dy>sight*sight)continue;
  let ux=Math.cos(s.a),uy=Math.sin(s.a),along=dx*ux+dy*uy,side=-dx*uy+dy*ux;
  if(along<42||along>Math.min(450*s.life,235)||Math.abs(side)>bodyRadius(e)+36||!combatSightV146(e,s))continue;
  if(along<best){best=along;danger={a:s.a,side,kind:'rocket'};}
 }
 if(danger)return danger;
 // Only witnessed mines are considered. Look ahead according to braking distance and vehicle width.
 for(const m of e.knownMinesV56||[]){if(m.until<=elapsed)continue;const d=dist(e,m);if(d<MINE_BLAST_RADIUS186&&d<best){best=d;danger={a:ang(m,e),side:0,kind:'mine',near187:m};}}
 if(danger)return danger;
 if(Math.abs(e.v)<12)return null;let a=e.a+(e.v<0?Math.PI:0),ux=Math.cos(a),uy=Math.sin(a);
 const speed=Math.abs(e.v),r=mineTriggerRadius189(e),brake=brakeRate181(driveSpeedFactorV102(e)),reach=Math.min(180,r+speed*.22+speed*speed/(2*brake)+20);
 for(const m of (e.knownMinesV56||[])){if(m.until<=elapsed)continue;let dx=m.x-e.x,dy=m.y-e.y,d=dx*ux+dy*uy,side=-dx*uy+dy*ux;if(d>0&&d<reach&&Math.abs(side)<r+7&&d<best){best=d;danger={a,side:-side,kind:'mine'};}}
 return danger;
}
// Only remembered mines: reject escape segments passing through their trigger circles.
function knownMinePathV59(e,q){const dx=q.x-e.x,dy=q.y-e.y,len=dx*dx+dy*dy,r=mineTriggerRadius189(e);if(!len)return false;
 for(const m of e.knownMinesV56||[]){if(m.until<=elapsed)continue;const x=e.x-m.x,y=e.y-m.y,dot=x*dx+y*dy;
  // If already inside the remembered danger circle, allow motion directly away.
  if(x*x+y*y<r*r&&dot>=0)continue;
  const t=clamp(-dot/len,0,1);if((x+t*dx)**2+(y+t*dy)**2<r*r)return true;
 }return false;}
function hazardGoalV33(e,h){let best=null,score=-Infinity;const rad=bodyRadius(e)+4;
 const angles=h.near187?[0,.45,-.45,.9,-.9].map(off=>h.a+off):[h.side>=0?1:-1,h.side>=0?-1:1].flatMap(side=>[0,.45,-.45].map(off=>h.a+side*Math.PI/2+off));
 for(let a of angles){let side=Math.sign(ad(a,h.a)),q={x:e.x+Math.cos(a)*76,y:e.y+Math.sin(a)*76};if(!world.safe(q.x,q.y,rad)||!world.clear(e,q,rad,true)||knownMinePathV59(e,q)||enemies.some(v=>v!==e&&v.alive&&dist(v,q)<rad+bodyRadius(v)+8)||(e.seen&&dist(player,q)<rad+bodyRadius(player)+12))continue;
 let turn=Math.min(Math.abs(ad(a,e.a)),Math.abs(ad(a+Math.PI,e.a)));let sc=h.near187?dist(q,h.near187)-turn*24:60*Math.abs(Math.sin(a-h.a))-turn*24+(side===(h.side>=0?1:-1)?6:0);if(sc>score){score=sc;best=q;}}
 return best;
}
function evadeHazardV33(e,dt){
 e.hazardSenseV33=(e.hazardSenseV33||0)-dt;e.hazardCooldownV33=Math.max(0,(e.hazardCooldownV33||0)-dt);
 if(e.hazardBrakeV33>0){e.hazardBrakeV33-=dt;move(e,0,0,dt);return true;}
 if(e.hazardTimeV33>0&&e.hazardGoalV33){e.hazardTimeV33-=dt;let q=e.hazardGoalV33;if(dist(e,q)>12&&world.clear(e,q,bodyRadius(e)+3,true)&&!knownMinePathV59(e,q)){
  let a=ang(e,q),diff=ad(a,e.a),reverse=Math.abs(diff)>Math.PI/2,target=reverse?a+Math.PI:a;
  if(Math.abs(ad(target,e.a))>.24)alignCombatV32(e,target,dt);else if(safeCombatStepV32(e,reverse?-1:1))move(e,reverse?-.95:1,0,dt);else move(e,0,0,dt);return true;
 }e.hazardGoalV33=null;e.hazardTimeV33=0;e.route=0;e.think=0;}
 if(e.hazardSenseV33>0||e.hazardCooldownV33>0)return false;e.hazardSenseV33=.14+(e.id%4)*.025;
 if(!shots.some(s=>s.k===1)&&!(e.knownMinesV56||[]).some(m=>m.until>elapsed))return false;
 let h=hazardV33(e);if(!h)return false;let q=hazardGoalV33(e,h);e.hazardCooldownV33=1.7;
 if(!q){if(h.kind==='mine'){e.hazardBrakeV33=.4;e.hazardCooldownV33=.4;move(e,0,0,dt);e.route=0;e.think=0;return true}return false;}
 e.hazardGoalV33=q;e.hazardTimeV33=1.05;return true;
}
// Roof details are deterministic and baked with existing house sprites, no extra collision shape.
function houseFinishV33(g,o){let {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=(urban?12+style*5:8+style*1.5)*3,roof=y-d/2-h,left=x-w/2;let rr=rng(world.seed^Math.floor(x*311+y*139));g.save();g.beginPath();g.rect(left+3,roof+2,w-6,d-4);g.clip();
 if(urban){let ww=Math.min(22,w*.25),hh=Math.min(15,d*.22),xx=left+w*.16,yy=roof+d*.17;g.fillStyle='#1c303a55';g.fillRect(xx+4,yy+4,ww,hh);let a=g.createLinearGradient(xx,yy,xx+ww,yy+hh);a.addColorStop(0,'#e0e5d9');a.addColorStop(1,'#75868b');g.fillStyle=a;g.fillRect(xx,yy,ww,hh);ellipse(g,xx+ww*.5,yy+hh*.5,hh*.37,hh*.37,'#344b54');for(let j=0;j<4;j++){g.strokeStyle='#a6b6b9';g.beginPath();g.moveTo(xx+ww*.25,yy+hh*(.22+j*.18));g.lineTo(xx+ww*.75,yy+hh*(.22+j*.18));g.stroke();}if(style%2===0){let x1=left+w*.55,y1=roof+d*.24;g.fillStyle='#d9d5b3';g.fillRect(x1-1,y1-1,w*.27+2,d*.28+2);let a=g.createLinearGradient(x1,y1,x1+w*.27,y1+d*.28);a.addColorStop(0,'#517b9c');a.addColorStop(1,'#183e62');g.fillStyle=a;g.fillRect(x1,y1,w*.27,d*.28);g.strokeStyle='#a3c4ce';g.lineWidth=.65;for(let j=1;j<4;j++){g.beginPath();g.moveTo(x1+j*w*.27/4,y1);g.lineTo(x1+j*w*.27/4,y1+d*.28);g.stroke();}g.beginPath();g.moveTo(x1,y1+d*.14);g.lineTo(x1+w*.27,y1+d*.14);g.stroke();}}
 else{g.strokeStyle='#fff0c530';g.lineWidth=1;for(let yy=roof+4;yy<roof+d;yy+=6){g.beginPath();g.moveTo(left,yy);g.lineTo(left+w,yy);g.stroke();}for(let i=0;i<22;i++){let xx=left+rr()*w,yy=roof+rr()*d;g.fillStyle=i%2?'#eec49c22':'#3d30231e';g.fillRect(xx,yy,3+rr()*4,2);}}
 g.restore();}
function meadowFinishV33(g,ox,oy){if([2,3,5,6].includes(level))return;g.save();for(let j=Math.floor((oy-15)/80);j<=Math.floor((oy+C+15)/80);j++)for(let i=Math.floor((ox-15)/80);i<=Math.floor((ox+C+15)/80);i++){let rr=rng(world.seed^Math.imul(i+19,38333)^Math.imul(j+91,12821));let x=i*80+rr()*80,y=j*80+rr()*80;if(rr()<.43||world.road(x,y)||world.trail(x,y)||!world.safe(x,y,18))continue;for(let k=0;k<5;k++){let xx=x+(rr()-.5)*18,yy=y+(rr()-.5)*15;if(world.road(xx,yy)||world.water(xx,yy))continue;let h=3+rr()*5;g.strokeStyle='#315c2d70';g.lineWidth=.75;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx-2,yy-h*.5,xx-3,yy-h);g.moveTo(xx,yy);g.quadraticCurveTo(xx+2,yy-h*.5,xx+3,yy-h*.8);g.stroke();g.strokeStyle='#d5db7a88';g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+1,yy-h);g.stroke();if(rr()<.45)ellipse(g,xx+1,yy-h,1.2,.85,'#f5e6a0');}}g.restore();}
