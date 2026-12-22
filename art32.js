'use strict';
// V32: miniature details baked into the existing vehicle and terrain caches.
function vehicleDetailV32(g,v,f,b,col,dead){
 if(dead)return;g.save();
 // Dark steel turret cradle, rounded metallic barrel and rim highlights.
 let barrels=v.type>=6?2:1;
 for(let i=0;i<barrels;i++){let y=barrels===2?-3+i*6:0;
  let m=g.createLinearGradient(0,y-2.2,0,y+2.2);m.addColorStop(0,'#18232b');m.addColorStop(.24,'#a7b9bc');m.addColorStop(.45,'#647b85');m.addColorStop(.72,'#344650');m.addColorStop(1,'#111c23');
  g.fillStyle='#14242b';g.beginPath();g.roundRect(-3,y-3.4,12,6.8,1.5);g.fill();g.fillStyle=m;g.beginPath();g.roundRect(2,y-2.1,f+2,4.2,1.4);g.fill();
  g.fillStyle='#26333c';g.beginPath();g.roundRect(f+1,y-2.6,4.7,5.2,1);g.fill();g.fillStyle='#0b131b';g.fillRect(f+4,y-1.35,1.3,2.7);g.fillStyle='#b6c6c7';g.fillRect(f+1.5,y-2.1,1,.7);
 }
 // Hood and armor edge bevels, cabin specular glints; all at sprite resolution.
 for(let side of [-1,1]){let y=side*b;g.strokeStyle='#d6eff5ab';g.lineWidth=.55;g.beginPath();g.moveTo(-f+6,y-side*2.3);g.lineTo(f-8,y-side*2.3);g.stroke();
  g.fillStyle='#1f333e';g.beginPath();g.roundRect(f-12,y-side*5-1.2,5,2.4,.7);g.fill();g.fillStyle='#adbdbe';for(let i=0;i<3;i++)g.fillRect(f-11+i*1.4,y-side*5-.6,.55,1.2);
 }
 g.strokeStyle='#e5f7fc93';g.lineWidth=.55;g.beginPath();g.moveTo(-11,-b*.46);g.lineTo(-8,-b*.62);g.lineTo(3,-b*.62);g.stroke();
 g.restore();
}
function bridgeFinishV32(g,ox,oy){
 if(!world.geometry)return;g.save();for(const b of world.geometry.bridges){let {x,y,v}=b,l=x-v.width-35,r=x+v.width+35;if(r<ox||l>ox+C||y+69<oy||y-69>oy+C)continue;
 // Structural shadow and concrete parapet texture within the existing span.
 for(let side of [-1,1]){let yy=y+side*51;let gr=g.createLinearGradient(0,yy-5,0,yy+8);gr.addColorStop(0,'#faf1d5');gr.addColorStop(.24,'#bcb5a2');gr.addColorStop(.5,'#889496');gr.addColorStop(1,'#31444c');g.fillStyle=gr;g.fillRect(l,yy-3,r-l,7);
  g.fillStyle='#202f3d59';g.fillRect(l,yy+4,r-l,3);for(let xx=l;xx<=r;xx+=24){let a=g.createLinearGradient(xx-2,yy-6,xx+4,yy+6);a.addColorStop(0,'#f9edce');a.addColorStop(.55,'#b8b6aa');a.addColorStop(1,'#6b7777');g.fillStyle=a;g.fillRect(xx-2,yy-6,6,11);g.fillStyle='#ffde83';g.fillRect(xx,yy-4,2,2);}
 }
 // V71: inset parapet joints and tiny weathered highlights; use global bridge coordinates.
 for(const side of [-1,1]){const yy=y+side*51;for(let xx=l+12;xx<r-4;xx+=24){g.fillStyle='#38465180';g.fillRect(xx,yy-1,1,4);g.fillStyle='#f0e1bc74';g.fillRect(xx+1,yy-1,.7,3);}}
 // V106: weathered deck drainage slots and road studs. Baked in static tiles.
 for(let xx=l+8;xx<r-8;xx+=12){for(const side of [-1,1]){const yy=y+side*43;if(!world.road(xx,yy)||world.water(xx,yy))continue;g.fillStyle='#24343d70';g.fillRect(xx-2,yy-1,4,2);g.fillStyle='#bfc7bf80';g.fillRect(xx-2,yy-1,4,.55);}}
 for(let xx=l+18;xx<r-12;xx+=27){if(!world.road(xx,y)||world.water(xx,y))continue;g.fillStyle='#303e4470';g.fillRect(xx-1,y-1,2,2);g.fillStyle='#e5d8abbb';g.fillRect(xx-.6,y-1.1,1.2,1.2);}
 // V168: weathered wheel lanes, only on the actual dry road.
 const grain=rng(world.seed^Math.imul(Math.round(x),7717)^Math.imul(Math.round(y),9973));
 for(let xx=l+10;xx<r-10;xx+=10)for(const off of [-29,-13,13,29]){const yy=y+off;if(!world.road(xx,yy)||!world.road(xx+6,yy)||world.water(xx,yy)||world.water(xx+6,yy))continue;g.fillStyle='#182b3430';g.fillRect(xx,yy,6,1.1);g.fillStyle='#e3e0c52b';g.fillRect(xx,yy+1.2,5,.6);const py=yy+(grain()-.5)*5;if(world.road(xx,py)&&!world.water(xx,py)){g.fillStyle='#c3c9bd54';g.fillRect(xx+grain()*4,py,.9,.7);}}
 // V183: subtle concrete deck edge wear, baked into terrain (no dynamic cost).
 for(let xx=l+10;xx<r-10;xx+=19)for(const side of [-1,1]){
  const yy=y+side*39;if(!world.road(xx,yy)||world.water(xx,yy))continue;
  g.fillStyle='#c6c9bd40';g.fillRect(xx,yy,8,.65);
  g.fillStyle='#24363e40';g.fillRect(xx+2,yy+side,5,.7);
 }
 // V184: small surface stains at deck edges; no collision or runtime effects.
 for(let xx=l+21;xx<r-12;xx+=47){const rr=rng(world.seed^Math.floor(xx*313+y*17));for(const side of [-1,1]){const yy=y+side*(34+rr()*5);if(!world.road(xx,yy)||world.water(xx,yy))continue;g.fillStyle='#5c554b29';g.fillRect(xx,yy,4+rr()*5,1.2);}}
 // Expansion joints, subtle rather than adding collision objects.
 for(let xx of [l+11,r-11]){g.fillStyle='#202f3766';g.fillRect(xx,y-43,2,86);g.fillStyle='#d0d2bd66';g.fillRect(xx+2,y-43,1,86);}
 }g.restore();
}
function shoreFinishV32(g,ox,oy){
 // Seeded gravel and river vegetation at the actual bank. No extra collision geometry.
 g.save();for(const v of world.rivers){if(v.x+v.amp+v.width*2<ox||v.x-v.amp-v.width*2>ox+C)continue;
 for(let y=Math.floor((oy-20)/22)*22;y<oy+C+20;y+=22){let rr=rng(world.seed^Math.imul(y+71,8431)^Math.floor(v.x*117));for(let side of [-1,1]){let yy=y+rr()*15,x=world.riverX(v,yy)+side*(riverHalf(v,yy)+3+rr()*11);if(x<ox-20||x>ox+C+20||world.road(x,yy)||world.water(x,yy))continue;
 let sz=2+rr()*4;ellipse(g,x+1,yy+1,sz*1.3,sz*.7,'#253d3e38');ellipse(g,x,yy,sz,sz*.63,level===5?'#aabfc7':'#9d9c84');ellipse(g,x-sz*.25,yy-sz*.22,sz*.55,sz*.27,'#e5dfbf8a');// Fine wet gravel clusters, deterministic and restricted to the dry bank.
 let detail=rng(world.seed^Math.imul(Math.floor(y)+101,22943)^Math.imul(Math.floor(v.x)+side,4259));for(let j=0;j<3;j++){let py=yy+(detail()-.5)*11,px=world.riverX(v,py)+side*(riverHalf(v,py)+2+detail()*9),z=1+detail()*2.2;if(world.road(px,py)||world.water(px,py)||world.edgeKind?.(px,py))continue;ellipse(g,px+.7,py+.5,z*1.3,z*.65,'#263a3542');ellipse(g,px,py,z,z*.5,level===5?'#c6daddba':'#c5bd9a9a');}
 if(level!==3&&level!==5&&level!==6&&rr()<.65){g.strokeStyle='#557a3b';g.lineWidth=.8;g.beginPath();for(let j=0;j<4;j++){g.moveTo(x,yy);g.quadraticCurveTo(x+(j-1.5)*3,yy-5,x+(j-1.5)*4,yy-9-rr()*4);}g.stroke();}
 }}}
 g.restore();
}

// V98: fine wet shoreline accents, only inside the actual water area. Tile-baked, no colliders.
function shoreWetEdgeV98(g,ox,oy){g.save();g.lineCap='round';const snow=level===5;for(const v of world.rivers){if(v.x+v.amp+v.width*2<ox-24||v.x-v.amp-v.width*2>ox+C+24)continue;for(let y=Math.floor((oy-22)/27)*27;y<oy+C+22;y+=27){const rr=rng(world.seed^Math.imul(y+127,7919)^Math.floor(v.x*17));for(const side of [-1,1]){let yy=y+rr()*12,span=5+rr()*10,pts=[];for(let i=0;i<4;i++){let py=yy+span*i/3,px=world.riverX(v,py)+side*(riverHalf(v,py)-4-rr()*1.3);if(!world.water(px,py)||world.road(px,py)||world.edgeKind?.(px,py)){pts=[];break;}pts.push({x:px,y:py});}if(pts.length!==4||pts[0].x<ox-24||pts[0].x>ox+C+24)continue;g.strokeStyle=snow?'#d8f0ef86':'#b8e1c98c';g.lineWidth=.8;g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))g.lineTo(q.x,q.y);g.stroke();}}}g.restore();}
