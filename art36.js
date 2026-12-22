'use strict';
// V36: local coordination. No shared player position, no changes to weapons or vehicle stats.
// V124: test the actual swept vehicle-to-vehicle corridor, with only a small planning margin.
// A vehicle alongside or behind may be passed if the body envelopes remain separate.
// V155: choose the first actual swept-body contact, independent of array order.
function localAllyV36(e,q){
 const dx=q.x-e.x,dy=q.y-e.y,l=dx*dx+dy*dy;if(l<1e-8)return null;
 const length=Math.sqrt(l),selfRadius=bodyRadius(e);let best=null,entry=Infinity;
 for(const v of enemies){if(v===e||v.id===e.id||!v.alive)continue;
  const x=v.x-e.x,y=v.y-e.y,physical=selfRadius+bodyRadius(v),limit=length+physical+1;
  if(Math.abs(x)>limit||Math.abs(y)>limit)continue;
  const d2=x*x+y*y;if(d2>limit*limit)continue;
  // V157: keep the normal one-unit planning buffer, but permit a parallel
  // pass if the whole swept corridor clears the actual bodies by at least .05.
  // The physical collision radii are unchanged.
  const dot0=x*dx+y*dy,t0=clamp(dot0/l,0,1),sep2=(x-dx*t0)**2+(y-dy*t0)**2;
  if(sep2>=(physical+.05)**2)continue;
  const r=physical+1;
  if(d2>(length+r)**2)continue;
  const dot=x*dx+y*dy;if(dot<=0)continue;
  const perpendicular=Math.max(0,d2-dot*dot/l),disc=r*r-perpendicular;
  if(disc<=0)continue;
  const t=Math.max(0,(dot/length-Math.sqrt(disc))/length);
  // V158: collision is a swept-body question, not a center-to-center sight test.
  // The route itself is checked separately against terrain; a nearby corner must not hide a blocking ally.
  if(t>1)continue;
  if(t<entry-1e-9||(Math.abs(t-entry)<=1e-9&&(!best||v.id<best.id))){best=v;entry=t;}
 }return best;
}
function flankGoalV36(e,threat){
 const a=ang(e,threat),rad=bodyRadius(e)+3;let best=null,score=Infinity;
 for(const side of [e.id%2?1:-1,e.id%2?-1:1])for(const off of [1.15,1.57,2.05])for(const r of [72,116]){
  const heading=a+side*off,q={x:e.x+Math.cos(heading)*r,y:e.y+Math.sin(heading)*r};
  if(!world.safe(q.x,q.y,rad)||!world.clear(e,q,rad,true)||!combatSightV146(q,threat)||localAllyV36(e,q)||allyInLineV16({...q,id:e.id,type:e.type},threat))continue;
  if(dist(q,threat)<70||dist(q,threat)>430||enemies.some(v=>v.id!==e.id&&v.alive&&dist(v,q)<bodyRadius(v)+rad+12))continue;
  const s=r+Math.abs(ad(heading,e.a))*14+Math.abs(dist(q,threat)-210)*.12;
  if(s<score){score=s;best=q;}
 }return best;
}
function flankMoveV36(e,dt){
 e.flankCooldown=Math.max(0,(e.flankCooldown||0)-dt);e.flankTime=Math.max(0,(e.flankTime||0)-dt);
 const d=dist(e,player);
 if(e.ai!=='attack'||!e.seen||!player.alive||d<75||d>420||(!e.ammo[0]&&!e.ammo[1])||!combatSightV146(e,player)){
  e.flankGoal=null;e.flankTime=0;return false;
 }
 if(e.flankGoal&&(e.flankTime<=0||dist(e,e.flankGoal)<16||!world.clear(e,e.flankGoal,bodyRadius(e)+3,true))){e.flankGoal=null;e.flankTime=0;}
 if(!e.flankGoal){if(e.flankCooldown>0)return false;e.flankCooldown=.8*tacticsV66().flank;if(!allyInLineV16(e,player))return false;const q=flankGoalV36(e,player);if(!q)return false;e.flankGoal=q;e.flankTime=2.8;e.flankCooldown=3.2*tacticsV66().flank;e.detour35=null;}
 const q=e.flankGoal;
 if(localAllyV36(e,q)){e.flankGoal=null;e.flankTime=0;e.flankCooldown=.45*tacticsV66().flank;move(e,0,0,dt);return true;}
 // Align and steer via the safe route driver, rather than reversing into another vehicle.
 combatFireV12(e);driveRouteV35(e,q,dt);return true;
}
// Bake distinct rubber sidewalls, wheel hubs and metallic side/hood panels into vehicle sprites.
function vehicleFinishV36(g,v,f,b,col,dead){
 if(dead)return;g.save();
 for(const x of [-f*.63,f*.57])for(const side of [-1,1]){
  const y=side*(b+2.35);g.fillStyle='#101b22';g.beginPath();g.roundRect(x-5.4,y-1.35,10.8,2.7,1);g.fill();
  const rim=g.createLinearGradient(x-3,y-1,x+3,y+1);rim.addColorStop(0,'#73838a');rim.addColorStop(.45,'#e5edf0');rim.addColorStop(1,'#4c5d62');
  g.fillStyle=rim;g.beginPath();g.roundRect(x-2.8,y-.85,5.6,1.7,.6);g.fill();g.fillStyle='#3c505a';g.fillRect(x-.65,y-.6,1.3,1.2);
 }
 for(const side of [-1,1]){let y=side*(b-3.4);const p=g.createLinearGradient(0,y-1.2,0,y+1.2);p.addColorStop(0,shade(col,1.25));p.addColorStop(1,shade(col,.58));g.fillStyle=p;g.beginPath();g.roundRect(-f+6,y-1.1,f*2-13,2.2,.8);g.fill();g.strokeStyle='#deeff58c';g.lineWidth=.45;g.beginPath();g.moveTo(-f+7,y-.85);g.lineTo(f-8,y-.85);g.stroke();}
 // Bright segmented headlamps, dark protective casing and amber corner lights.
 for(const side of [-1,1]){const y=side*(b-4);g.fillStyle='#1b2930';g.beginPath();g.roundRect(f-4.7,y-2.2,3.9,4.4,.8);g.fill();g.fillStyle='#d8f1f5';g.fillRect(f-3.9,y-1.5,2.5,3);g.fillStyle='#fff7d4';g.fillRect(f-2.5,y-1.2,.8,2.4);g.fillStyle='#efb45a';g.fillRect(f-3.8,y+side*1.7,1.9,.8);}
 g.restore();
}
// Building facade finish, within original geometry. No extra collision objects.
function facadeV36(g,o){
 const {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=(urban?12+style*5:8+style*1.5)*3,left=x-w/2,front=y+d/2,base=front-h;
 if(h<8)return;g.save();g.beginPath();g.rect(left,base,w,h);g.clip();
 // Thin corner masonry, foundation and shallow architectural relief.
 g.fillStyle='#263c4040';g.fillRect(left+1,base,3,h);g.fillRect(left+w-4,base,3,h);g.fillRect(left,front-3,w,3);
 g.fillStyle='#e8dfbf72';g.fillRect(left+4,base+2,1.3,h-5);g.fillRect(left+w-6,base+2,1.3,h-5);g.fillRect(left,front-4,w,1);
 if(urban){for(let yy=base+20;yy<front-7;yy+=19){g.fillStyle='#263c4036';g.fillRect(left+4,yy,w-8,1.2);g.fillStyle='#e5e7d052';g.fillRect(left+4,yy-1,w-8,.8);}}
 // A subtle light fixture above the doorway, warm light only at night.
 const dh=Math.min(h-4,21),yy=front-dh-3;if(yy>base+1){g.fillStyle='#26383c';g.fillRect(x-4,yy,8,2.4);g.fillStyle='#c7cbb9';g.fillRect(x-3,yy+.5,6,1.2);}
 g.restore();
}

// V47: miniature vehicle material finish, baked only once per sprite.
function vehicleFinishV68(g,v,f,b,col,dead){
 g.save();g.lineCap='round';
 // Deep recessed vents with lit lips and model-specific armor plates.
 for(const side of [-1,1]){const y=side*b*.48;
  if(v.type>=4){const x=-f+4,w=v.type>=6?7:5;let gr=g.createLinearGradient(0,y-1.7,0,y+1.7);gr.addColorStop(0,'#111e24');gr.addColorStop(.6,'#33454a');gr.addColorStop(1,'#75858a');g.fillStyle=gr;g.fillRect(x,y-1.7,w,3.4);for(let i=1;i<w;i+=1.4){g.fillStyle='#132126';g.fillRect(x+i,y-1.2,.6,2.4);}}
  else{g.strokeStyle=dead?'#242b2a':'#e7f5f18a';g.lineWidth=.55;g.beginPath();g.moveTo(f-9,y);g.lineTo(f-5,y*.83);g.stroke();}
  if(v.type>=6){g.fillStyle=dead?'#333b3b':shade(col,.76);g.fillRect(-f+3,side>0?b-4:-b+1, f-9,2);g.strokeStyle='#ced8d86a';g.lineWidth=.45;g.beginPath();g.moveTo(-f+4,side>0?b-4:-b+1);g.lineTo(-6,side>0?b-4:-b+1);g.stroke();}
 }
 // cylindrical gun metal: tiny shaded bore, collar and polished longitudinal ridge
 for(const y of v.type>=6?[-3,3]:[0]){let gr=g.createLinearGradient(0,y-1.65,0,y+1.65);gr.addColorStop(0,'#a7b6bc');gr.addColorStop(.3,'#536670');gr.addColorStop(.65,'#34434b');gr.addColorStop(1,'#15232b');g.fillStyle=gr;g.fillRect(1,y-1.65,f-1,3.3);g.fillStyle='#1b2930';g.fillRect(f-1,y-2.1,2.5,4.2);g.fillStyle='#b3c2c8';g.fillRect(f-1,y-1.8,.6,3.5);g.fillStyle='#0b141a';g.fillRect(f+4,y-1.1,1.5,2.2);}
 if(!dead){g.fillStyle='#e7f9ff8b';g.fillRect(-7,-b*.46,8,.55);g.fillStyle='#17252b85';g.fillRect(-7,b*.42,8,.7);}
 else{g.strokeStyle='#171e21bb';g.lineWidth=.7;g.beginPath();g.moveTo(-f+6,-b*.48);g.lineTo(-f+9,-b*.12);g.lineTo(-f+4,b*.33);g.stroke();}
 g.restore();
}
function vehicleFinishV47(g,v,f,b,col,dead){
 if(dead)return;g.save();g.lineCap='round';
 for(const side of [-1,1]){let y=side*b*.63;g.strokeStyle='#112630a0';g.lineWidth=.55;g.beginPath();g.moveTo(-f+5,y);g.lineTo(-f+9,y*.84);g.lineTo(-10,y*.84);g.stroke();g.strokeStyle='#d7e6e77a';g.beginPath();g.moveTo(-f+5,y-.65);g.lineTo(-f+9,y*.84-.65);g.lineTo(-11,y*.84-.65);g.stroke();
 for(let i=0;i<3;i++){let x=f-10-i*1.6;g.strokeStyle='#13272f';g.beginPath();g.moveTo(x,y-1);g.lineTo(x-.7,y+1);g.stroke();}}
 for(let y of (v.type>=6?[-3,3]:[0])){let gr=g.createLinearGradient(0,y-2.1,0,y+2.1);gr.addColorStop(0,'#c7d4d9');gr.addColorStop(.45,'#667b83');gr.addColorStop(1,'#1b2a32');g.fillStyle=gr;g.fillRect(f-5,y-2,2.4,4);g.fillRect(f+1,y-2,1.4,4);g.fillStyle='#10191f';g.fillRect(f+4,y-1.2,1.6,2.4);}
 g.restore();
}

// V165: baked contact shadows and armor fasteners, within the existing sprite silhouette.
function armorFinishV165(g,v,f,b,col,dead){if(dead)return;g.save();g.lineCap='round';
 for(const side of [-1,1]){const y=side*(b-2.5);g.strokeStyle='#101c2377';g.lineWidth=.75;g.beginPath();g.moveTo(-f+5,y);g.lineTo(f-7,y);g.stroke();g.strokeStyle='#d4e2e35c';g.lineWidth=.35;g.beginPath();g.moveTo(-f+5,y-side*.55);g.lineTo(f-7,y-side*.55);g.stroke();
  for(const x of [-f+6,-f*.32,f*.37,f-8]){g.fillStyle='#132126a0';g.beginPath();g.arc(x+.2,y-side*1.1,.7,0,TAU);g.fill();g.fillStyle='#d0dedc99';g.beginPath();g.arc(x-.15,y-side*1.3,.32,0,TAU);g.fill();}}
 g.restore();}
