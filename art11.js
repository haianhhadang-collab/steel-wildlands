'use strict';
// Pixel-aligned cached tiles avoid subpixel gaps during camera motion.
function drawTileV11(g,c,x,y,l,t,z){let a=scale*z,x0=Math.round((x*C-l)*a),y0=Math.round((y*C-t)*a),x1=Math.round(((x+1)*C-l)*a),y1=Math.round(((y+1)*C-t)*a);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,x0,y0,x1-x0,y1-y0);g.restore()}
const supplyColorsV11=['#f7ce6b','#ff9463','#c2a9ff','#66e8a5'];
// Draw real pictograms rather than Latin letters, identical in both languages.
function supplyIconV11(g,kind,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';g.fillStyle='#f5f7e7';g.strokeStyle='#172831';g.lineWidth=.85;
if(kind===0){for(let i=-1;i<=1;i++){let xx=i*4;g.fillStyle='#f9d97b';g.beginPath();g.moveTo(xx-1.5,5);g.lineTo(xx-1.5,-3);g.lineTo(xx,-6);g.lineTo(xx+1.5,-3);g.lineTo(xx+1.5,5);g.closePath();g.fill();g.stroke();g.fillStyle='#fff2b2';g.fillRect(xx-1,3,2,1.3)}}
else if(kind===1){g.rotate(Math.PI/4);g.fillStyle='#ffdbc0';g.beginPath();g.moveTo(0,-7);g.quadraticCurveTo(3,-4,3,0);g.lineTo(3,5);g.lineTo(-3,5);g.lineTo(-3,0);g.quadraticCurveTo(-3,-4,0,-7);g.closePath();g.fill();g.stroke();g.fillStyle='#e47748';g.beginPath();g.moveTo(-3,0);g.lineTo(-6,6);g.lineTo(-2,4);g.lineTo(2,4);g.lineTo(6,6);g.lineTo(3,0);g.fill();g.stroke();g.fillStyle='#fff1ae';g.fillRect(-1,5,2,3)}
else if(kind===2){ellipse(g,0,2,7,3.8,'#9d91c7');ellipse(g,0,0,7,3.7,'#d6c6ff');g.strokeStyle='#5a487b';g.stroke();ellipse(g,0,-.2,2.6,1.8,'#51466e');ellipse(g,0,-.7,1.1,.8,'#f6e5a6')}
else{g.fillStyle='#ecfff2';g.beginPath();g.roundRect(-7,-6,14,12,2);g.fill();g.stroke();g.fillStyle='#21915d';g.fillRect(-2,-4,4,8);g.fillRect(-4,-2,8,4)}g.restore()}
function pickupVectorV69(g,it){let x=it.x,y=it.y,c=supplyColorsV11[it.kind];g.save();ellipse(g,x+3,y+8,17,9,'#14242b55');ellipse(g,x,y+3,16,10,'#17252d82');g.strokeStyle=c;g.lineWidth=1.2;g.stroke();poly(g,[[x-13,y-9],[x-8,y-14],[x+15,y-14],[x+11,y-9]],'#73858a');poly(g,[[x+11,y-9],[x+15,y-14],[x+15,y+5],[x+11,y+10]],'#172930');g.fillStyle='#314a51';g.beginPath();g.roundRect(x-13,y-9,24,19,2);g.fill();g.strokeStyle=c;g.lineWidth=1.8;g.stroke();g.fillStyle='#b8c9c95e';g.fillRect(x-10,y-12,21,1);const lid=g.createLinearGradient(x,y-8,x,y+9);lid.addColorStop(0,'#63808a');lid.addColorStop(.48,'#354f59');lid.addColorStop(1,'#1c333d');g.fillStyle=lid;g.fillRect(x-10,y-6,18,14);for(const side of [-1,1]){const xx=x-1+side*9;g.fillStyle='#172a32';g.fillRect(xx-1.4,y-7,2.8,16);g.fillStyle='#b1c1c8';g.fillRect(xx-.6,y-6,1.2,3);g.fillRect(xx-.6,y+5,1.2,2);}g.fillStyle=c;g.fillRect(x-8,y+7,14,1);supplyIconV11(g,it.kind,x-1,y,1.1);g.restore()}
const pickupCacheV69=new Map();
function pickupSpriteV69(kind){let c=pickupCacheV69.get(kind);if(c)return c;c=document.createElement('canvas');c.width=132;c.height=108;let g=c.getContext('2d');g.scale(3,3);g.translate(22,18);pickupVectorV69(g,{x:0,y:0,kind});pickupCacheV69.set(kind,c);return c;}
function pickupV11(g,it){g.drawImage(pickupSpriteV69(it.kind),it.x-22,it.y-18,44,36);if(world.night){g.save();g.globalAlpha=.68;supplyIconV11(g,it.kind,it.x-1,it.y,.9);g.restore();}}
function mapSupplyV11(g,it,sx,sy){let x=it.x*sx,y=it.y*sy;g.save();g.fillStyle='#11242e';g.beginPath();g.roundRect(x-5,y-5,10,10,2);g.fill();g.strokeStyle=supplyColorsV11[it.kind];g.lineWidth=1;g.stroke();supplyIconV11(g,it.kind,x,y,.55);g.restore()}
function playerMarkerV11(g,w,h,large){let x=player.x/W*w,y=player.y/H*h,r=large?12:8;g.save();g.strokeStyle='#162b35';g.lineWidth=4;g.beginPath();g.arc(x,y,r+2,0,TAU);g.stroke();g.strokeStyle='#f5fffc';g.lineWidth=1.8;g.stroke();g.fillStyle='#0f6376';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.translate(x,y);g.rotate(Math.atan2(Math.sin(player.a)*h/H,Math.cos(player.a)*w/W));g.fillStyle='#77f6ff';g.strokeStyle='#083b4d';g.lineWidth=1;g.beginPath();g.moveTo(r-1,0);g.lineTo(-r*.65,-r*.6);g.lineTo(-r*.30,0);g.lineTo(-r*.65,r*.6);g.closePath();g.fill();g.stroke();g.restore();if(large){let label=tr('BẠN Ở ĐÂY','YOU ARE HERE');g.save();g.font='bold 14px system-ui,sans-serif';let tw=g.measureText(label).width+16,lx=clamp(x+17,3,w-tw-3),ly=clamp(y-34,3,h-25);g.strokeStyle='#e9ffff';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(lx+tw/2,ly+22);g.stroke();g.fillStyle='#102b38';g.beginPath();g.roundRect(lx,ly,tw,23,5);g.fill();g.strokeStyle='#73edff';g.stroke();g.fillStyle='#d6ffff';g.textAlign='center';g.textBaseline='middle';g.fillText(label,lx+tw/2,ly+11.5);g.restore()}}
// Redraw only nearby foreground cover overlapping a vehicle, not every tree every frame.
function coverForegroundV11(g,l,t,r,b){
 let cars=[player,...enemies].filter(v=>v.alive).concat(wrecks.filter(v=>!world.water(v.x,v.y))).filter(v=>v.x>l-60&&v.x<r+60&&v.y>t-60&&v.y<b+60),obs=new Map();
 for(let v of cars)for(let o of world.nearby(v.x,v.y,world.routeVersion>=8?440:150)){
  if(o.shrubV99)continue;
  if(v.y<(v===player&&o.kind==='tree'?o.y+o.r*.4:o.y-2)&&v.y>o.y-o.r*2.15-15&&Math.abs(v.x-o.x)<o.r*1.05+14){if(!obs.has(o))obs.set(o,[]);obs.get(o).push(v);}}
 if(!obs.size)return;
 let cache=world.coverSprites||(world.coverSprites=new Map()),density=tileDensityV22(),budget=(qualityProfileV22()===PROFILES_V22.phone?8:16)*1048576;
 for(let [o,vs] of [...obs].sort((a,b)=>a[0].y-b[0].y)){
  let s=cache.get(o);if(s&&s.density!==density){cache.delete(o);s=null;}
  if(!s){
   // A vehicle only receives foreground pixels inside its local 64x64 clip.
   // Rasterize the entire possible overlap region once, at full profile density.
   let half=Math.ceil(o.r*1.05+48),top=Math.ceil(o.r*2.15+49),bottom=32;
   let c=document.createElement('canvas');c.width=Math.ceil(half*2*density);c.height=Math.ceil((top+bottom)*density);
   let a=c.getContext('2d');a.scale(density,density);a.translate(half-o.x,top-o.y);if(mobileArt170())mobileObject170(a,o);else if(o.woodlandV41)woodlandSpriteV41(a,o,density);else objectV9(a,o);a.setTransform(1,0,0,1,0,0);
   s={c,half,top,density,bytes:c.width*c.height*4};
  }
  cache.delete(o);let bytes=0;for(const entry of cache.values())bytes+=entry.bytes;
  while(cache.size&&(cache.size>=24||bytes+s.bytes>budget)){let key=cache.keys().next().value;bytes-=cache.get(key).bytes;cache.delete(key);}
  if(s.bytes<=budget)cache.set(o,s);
  // Keep the player legible under a canopy; other cars retain opaque cover.
  const drawCover=(cars,alpha)=>{if(!cars.length)return;g.save();g.globalAlpha=alpha;g.beginPath();for(let v of cars){const r=Math.max(32,bodyRadius(v)+18);if(v===player&&o.kind==='tree'){g.moveTo(v.x+r,v.y);g.arc(v.x,v.y,r,0,TAU);}else g.rect(v.x-r,v.y-r,r*2,r*2);}g.clip();g.drawImage(s.c,o.x-s.half,o.y-s.top,s.c.width/density,s.c.height/density);g.restore();};
  if(o.kind==='tree'){drawCover(vs.filter(v=>v!==player),1);drawCover(vs.filter(v=>v===player),.24);}else drawCover(vs,1);
 }

}
// Solid cover also attenuates splash if it lies between the burst and the vehicle.
function coverBlastFactorV11(x,y,v,rocket=true){if(rocket&&world.traceTreeCoverV146?.({x,y},v,0)<=1)return 0;let dx=v.x-x,dy=v.y-y,d2=dx*dx+dy*dy;if(d2<1)return 1;if(world.borders?.length&&borderContactV76(world.borders,{x,y},v,0)<=1)return .25;let midx=(x+v.x)/2,midy=(y+v.y)/2;for(let o of world.nearby(midx,midy,Math.sqrt(d2)/2+(world.routeVersion>=8?180:80))){if(o.shrubV99)continue;if(o.rockEdges117||o.foot115){if(!objectSolidV115(o,x,y,0)&&objectTraceV115(o,{x,y},dx,dy,d2,0)<=1)return .25;if(objectSolidV115(o,x,y,0)&&(x-o.x)*dx+(y-o.y)*dy<0)return .25;continue;}let ox=x-o.x,oy=y-o.y,rr=(o.hitR95??o.r)**2;if(ox*ox+oy*oy<rr){if(ox*dx+oy*dy<0)return .25;continue}let t=clamp(((o.x-x)*dx+(o.y-y)*dy)/d2,0,1);if(t>0&&t<1&&(x+t*dx-o.x)**2+(y+t*dy-o.y)**2<rr)return .25}return 1}

// V13: irregular large boulders with natural weathered faces, cached with the terrain.
function boulderV13(g,o){let {x,y,r}=o,rr=rng(world.seed^Math.floor(x*109+y*433)),base=[],ridge=[],n=9,color=level===6?'#b8886b':level===3?'#bda17d':level===5?'#9db1ba':'#969c87';let rot=rr()*TAU,lean=(rr()-.5)*r*.45,h=r*(.48+rr()*.28);ellipse(g,x+r*.48,y+r*.48,r*1.29,r*.71,'#24352a4c');for(let i=0;i<n;i++){let a=rot+i*TAU/n,rad=r*(.81+rr()*.21);let dx=Math.cos(a)*rad,dy=Math.sin(a)*rad*.83;base.push([x+dx,y+dy]);ridge.push([x+dx*(.58+rr()*.19)+lean,y+dy*.65-h*(.48+rr()*.5)])}poly(g,base,shade(color,.68));for(let i=0;i<n;i++){let j=(i+1)%n,lit=.66+.29*(.5+.5*Math.cos(rot+i*TAU/n+2));poly(g,[base[i],base[j],ridge[j],ridge[i]],shade(color,lit));for(let k=0;k<2;k++){let t=.27+k*.35+rr()*.12,a=base[i],b=base[j],c=ridge[i],d=ridge[j],u=.12+rr()*.2,v=.68+rr()*.2;g.strokeStyle=k?'#d3d6be3f':'#3e49353b';g.lineWidth=.8;g.beginPath();g.moveTo((a[0]*(1-u)+b[0]*u)*(1-t)+(c[0]*(1-u)+d[0]*u)*t,(a[1]*(1-u)+b[1]*u)*(1-t)+(c[1]*(1-u)+d[1]*u)*t);g.lineTo((a[0]*(1-v)+b[0]*v)*(1-t)+(c[0]*(1-v)+d[0]*v)*t,(a[1]*(1-v)+b[1]*v)*(1-t)+(c[1]*(1-v)+d[1]*v)*t);g.stroke()}}let peak=[x+lean-r*.12,y-h-r*.22];poly(g,ridge,shade(color,.97));for(let i=0;i<n;i++){let j=(i+1)%n;poly(g,[ridge[i],ridge[j],peak],shade(color,.92+.28*Math.cos(rot+i*TAU/n+2)))}if(level===5){for(let i=0;i<4;i++)poly(g,[ridge[i],ridge[i+1],peak],'#e1f0f1bb')}else if(level!==3&&level!==6){for(let i=0;i<7;i++){let a=rr()*TAU;ellipse(g,x+Math.cos(a)*r*.67,y+Math.sin(a)*r*.60,r*(.10+rr()*.12),r*.06,'#65794a91')}}}

// V97: reusable ground pallet remains when supplies are depleted; rendering only.
const supplyPadCacheV97=new Map();
function supplyPadV97(kind){if(supplyPadCacheV97.has(kind))return supplyPadCacheV97.get(kind);const c=document.createElement('canvas');c.width=144;c.height=108;const g=c.getContext('2d');g.scale(3,3);g.translate(24,18);
 ellipse(g,2,5,21,13,'#15292345');g.fillStyle='#35403b';g.beginPath();g.roundRect(-19,-13,38,26,3);g.fill();
 const gr=g.createLinearGradient(0,-12,0,12);gr.addColorStop(0,'#8e9990');gr.addColorStop(.5,'#65756b');gr.addColorStop(1,'#49564f');g.fillStyle=gr;g.beginPath();g.roundRect(-17,-11,34,22,2);g.fill();
 g.strokeStyle='#b1b8a17a';g.lineWidth=.8;g.stroke();for(let x=-13;x<=13;x+=6){g.fillStyle='#283b354d';g.fillRect(x,-9,1.3,18);g.fillStyle='#c1c9b343';g.fillRect(x+1.3,-9,.65,18);}for(let x of [-16,14])for(let y of [-10,8])ellipse(g,x,y,.9,.9,'#c6d1c1');
 g.strokeStyle=supplyColorsV11[kind];g.lineWidth=1.6;for(let x of [-1,1])for(let y of [-1,1]){g.beginPath();g.moveTo(x*16,y*5);g.lineTo(x*16,y*10);g.lineTo(x*10,y*10);g.stroke();}supplyPadCacheV97.set(kind,c);return c;}
function paintSupplyPadV97(g,it){const c=supplyPadV97(it.kind);g.drawImage(c,it.x-24,it.y-18,48,36);if(it.ready)return;
 g.save();g.translate(it.x,it.y);g.lineWidth=1.8;g.strokeStyle='#202e31b0';g.beginPath();g.arc(0,0,8,0,TAU);g.stroke();g.strokeStyle=supplyColorsV11[it.kind];g.globalAlpha=.84;g.beginPath();g.arc(0,0,8,-Math.PI/2,-Math.PI/2+TAU*clamp(1-it.timer/24,0,1));g.stroke();g.globalAlpha=.45;supplyIconV11(g,it.kind,0,0,.65);g.restore();}
