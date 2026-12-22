'use strict';
// Deterministic, cached artwork. No additional physical objects or network assets.
function poly(g,pts,fill,stroke){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.65;g.stroke()}}
function paintTerrain(g,ox,oy){let r=rng(world.seed^Math.imul(ox+71,127)^Math.imul(oy+97,379));for(let i=0;i<420;i++){let x=ox+r()*C,y=oy+r()*C;if(world.road(x,y)||world.water(x,y))continue;let h=1+r()*2.5;g.fillStyle=r()<.5?'#ffffff13':'#19362316';g.fillRect(x,y,h*2,h*.65)}
for(let j=Math.floor((oy-35)/42);j<=Math.floor((oy+C+35)/42);j++)for(let i=Math.floor((ox-35)/42);i<=Math.floor((ox+C+35)/42);i++){let rr=rng(world.seed^Math.imul(i+50,19181)^Math.imul(j+51,21317)),x=i*42+rr()*42,y=j*42+rr()*42;if(world.road(x,y)||world.water(x,y))continue;let sz=3+rr()*6;if(level===3||level===6){if(rr()<.35){g.strokeStyle='#74523928';g.lineWidth=1;g.beginPath();g.ellipse(x,y,sz*2,sz*.55,-.15,0,Math.PI);g.stroke()}continue}if(level===5){ellipse(g,x,y,sz,sz*.4,'#f5ffff48');continue}for(let n=0;n<4;n++){let dx=(rr()-.5)*sz*2,dy=(rr()-.5)*sz;g.strokeStyle=n%2?'#d6d98d85':'#386b3655';g.lineWidth=.8;g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx-1.5,y+dy-4-rr()*4);g.stroke()}if(rr()<.17)ellipse(g,x,y-5,1.4,1.2,rr()<.5?'#f7d58d':'#f5e9dc')}}
function paintRoadDetails(g,ox,oy){g.save();for(let y of world.roadsY){if(y<oy-80||y>oy+C+80)continue;for(let x=Math.floor(ox/34)*34;x<ox+C;x+=34){if(world.rivers.some(v=>Math.abs(x-world.riverX(v,y))<v.width+30))continue;g.fillStyle='#d0c5a46e';g.fillRect(x,y-58,15,2);g.fillRect(x,y+56,15,2);g.fillStyle='#202b3024';g.fillRect(x,y-24,19,1);g.fillRect(x,y+24,19,1)}}for(let x of world.roadsX)for(let y of world.roadsY){if(x<ox-60||x>ox+C+60||y<oy-60||y>oy+C+60||world.rivers.some(v=>Math.abs(x-world.riverX(v,y))<v.width+65))continue;g.fillStyle='#647176';g.fillRect(x-37,y-43,74,86);g.fillStyle='#e7dfbcad';for(let n=-27;n<=27;n+=9){g.fillRect(x+n,y-48,5,11);g.fillRect(x+n,y+37,5,11)}g.strokeStyle='#c9c9b45e';g.lineWidth=1;g.strokeRect(x-35,y-35,70,70)}g.restore()}
function scenicObject(g,o){let {x,y,r,style,kind}=o;if(kind==='tree'&&level!==3){let pal=level===5?['#254c54','#41777b','#729f9d']:['#254c2a','#46773a','#81aa51'];g.save();ellipse(g,x+r*.65,y+r*.58,r*1.28,r*.55,'#112b2449');g.fillStyle='#5a4431';g.fillRect(x-2,y-r*.15,4,r*.65);let rr=rng(world.seed^Math.floor(x*97+y*131));if(level===5||style===3){for(let k=0;k<5;k++){let yy=y-r*.12-k*r*.31,w=r*(1.02-k*.15);poly(g,[[x-w,yy+r*.35],[x,yy-r*.95],[x+w,yy+r*.35],[x,yy+r*.52]],pal[0]);poly(g,[[x-w,yy+r*.35],[x,yy-r*.95],[x,yy+r*.52]],pal[1]);poly(g,[[x-w*.72,yy+r*.13],[x,yy-r*.95],[x-w*.08,yy+r*.26]],level===5?'#8cb4b35e':'#a3bc6b52');if(level===5)poly(g,[[x-w*.65,yy+r*.02],[x,yy-r*.95],[x+w*.47,yy-r*.09],[x,yy+r*.12]],'#e1f0efb8')}}else{for(let k=0;k<9;k++){let a=k*2.4,rad=r*(.12+rr()*.47),xx=x+Math.cos(a)*rad,yy=y-r*.47+Math.sin(a)*rad*.75,sz=r*(.43+rr()*.22);let gr=g.createRadialGradient(xx-sz*.3,yy-sz*.4,1,xx,yy,sz);gr.addColorStop(0,pal[2]);gr.addColorStop(.5,pal[1]);gr.addColorStop(1,pal[0]);ellipse(g,xx,yy,sz,sz*.8,gr)}for(let k=0;k<13;k++){let a=rr()*TAU,rad=rr()*r*.7;ellipse(g,x+Math.cos(a)*rad,y-r*.57+Math.sin(a)*rad*.63,1.6+rr()*2,1.2,'#d0df8355')}}g.restore();return}
objectDraw(g,o);if(kind==='house'){let w=r*1.35,h=r*1.2;g.save();g.strokeStyle='#172c343d';g.lineWidth=.8;for(let k=0;k<5;k++){let yy=y-h/2-9+k*h/9;g.beginPath();g.moveTo(x-w/2,yy);g.lineTo(x+w/2,yy);g.stroke()}g.fillStyle='#393e3c';g.fillRect(x-3,y+h/2+1,6,10);g.fillStyle='#d6d0b7';g.fillRect(x-5,y+h/2+10,10,3);g.restore()}else if(kind==='rock'){g.save();g.strokeStyle='#ede3c64d';g.lineWidth=1;g.beginPath();g.moveTo(x-r*.55,y-r*.6);g.lineTo(x+r*.18,y-r*.27);g.lineTo(x+r*.37,y+r*.23);g.stroke();g.restore()}}
const carArt=new Map();function scenicCar(g,v,dead=false){let k=v.type+':'+(dead?'wreck':v.id==='p'?'player':'enemy')+':'+world.night;if(!carArt.has(k)){let c=document.createElement('canvas');c.width=192;c.height=112;let a=c.getContext('2d');a.scale(3,3);a.translate(28,18);let heavy=v.type>=6,L=heavy?47:39,B=heavy?27:23,col=dead?'#474a46':v.id==='p'?'#36a8d9':TYPES[v.type][7];let f=L/2,b=B/2;
for(let x of [-f*.63,f*.55])for(let y of [-b*.93,b*.93]){a.fillStyle='#141b20';a.beginPath();a.roundRect(x-6,y-4.2,13,8.4,2);a.fill();a.fillStyle='#46515a';for(let i=-4;i<6;i+=3)a.fillRect(x+i,y-3.3,1.2,6.6)}
poly(a,[[-f,-b+3],[-f+6,-b],[f-6,-b],[f,-b+4],[f,b-4],[f-6,b],[-f+6,b],[-f,-b+2]],'#13232b');let gr=a.createLinearGradient(0,-b,0,b);gr.addColorStop(0,shade(col,1.65));gr.addColorStop(.25,col);gr.addColorStop(.6,shade(col,.9));gr.addColorStop(1,shade(col,.43));poly(a,[[-f+1,-b+3],[-f+7,-b+1],[f-6,-b+1],[f-1,-b+5],[f-1,b-5],[f-6,b-1],[-f+7,b-1],[-f+1,b-3]],gr,'#14232a');
poly(a,[[-f+5,-b+3],[-f+5,b-3],[-7,b-3],[-7,-b+3]],shade(col,.73));let glass=a.createLinearGradient(-8,-b,12,b);glass.addColorStop(0,'#c0e4f0');glass.addColorStop(.26,'#376780');glass.addColorStop(.55,'#142d40');glass.addColorStop(1,'#395362');poly(a,[[-7,-b*.72],[6,-b*.7],[12,-b*.48],[12,b*.48],[6,b*.7],[-7,b*.72],[-11,b*.45],[-11,-b*.45]],dead?'#303b3c':glass,'#b5c4c55c');poly(a,[[-7,-b*.6],[3,-b*.6],[3,b*.6],[-7,b*.6]],shade(col,.91));a.fillStyle='#e0edee55';a.fillRect(-6,-b*.57,8,1);a.fillStyle='#15232b';a.fillRect(f-4,-4,3,8);for(let i=-3;i<=3;i+=2){a.fillStyle='#87949b';a.fillRect(f-4,i,2,.7)}a.fillStyle='#26353d';a.fillRect(0,-3.4,heavy?25:21,6.8);a.fillStyle='#9aa8aa';a.fillRect(3,-2.6,heavy?21:17,1.2);a.fillStyle='#18232a';a.fillRect(heavy?22:18,-4,4,8);if(heavy){for(let y of [-b+3,b-5]){a.fillStyle='#343c40';a.fillRect(-f+4,y,10,2);a.fillStyle='#b3c0bf';a.fillRect(-f+5,y,7,.7)}}if(!dead){for(let y of [-b+3,b-7]){a.fillStyle='#cff3ff';a.fillRect(f-4,y,3.2,4);a.fillStyle='#f8fbff';a.fillRect(f-3,y+.4,2,1.6);a.fillStyle='#ef5035';a.fillRect(-f+1,y,2.3,4)}}else{a.strokeStyle='#161c1d';a.lineWidth=1.5;a.beginPath();a.moveTo(-f+4,-b+2);a.lineTo(-3,2);a.lineTo(7,-4);a.lineTo(f-5,b-2);a.stroke()}carArt.set(k,c)}g.save();g.translate(v.x,v.y);g.rotate(v.a);ellipse(g,4,5,v.type>=6?28:24,16,'#101e286b');if(world.night&&!dead){let gr=g.createLinearGradient(18,0,116,0);gr.addColorStop(0,'#fff5ba80');gr.addColorStop(1,'#fff2b000');poly(g,[[18,-9],[118,-39],[118,39],[18,9]],gr)}g.drawImage(carArt.get(k),-28,-18,64,112/3);if(v.hit>0&&!dead)ellipse(g,0,0,18,10,'#ffffff45');g.restore();if(!dead&&v.id!=='p'&&v.hp<v.max){g.fillStyle='#14222b';g.fillRect(v.x-17,v.y-26,34,4);g.fillStyle='#e78061';g.fillRect(v.x-16,v.y-25,32*v.hp/v.max,2)}}
function paintWater(g,l,t,r,b){g.save();g.lineWidth=1;for(let lake of world.lakes){if(lake.x+lake.rx<l||lake.x-lake.rx>r||lake.y+lake.ry<t||lake.y-lake.ry>b)continue;g.save();lakePathV9(g,lake,.975);g.clip();for(let i=0;i<Math.round(18*effectScaleV103());i++){let x=lake.x+Math.sin(i*8.2)*lake.rx*.85,y=lake.y+Math.cos(i*3.1)*lake.ry*.85;let w=9+5*Math.sin(simTime*1.5+i);g.strokeStyle=i%4===0?'#d9faf2a0':'#d3eeec42';g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-2+Math.sin(simTime+i)*2,x+w,y);g.stroke()}g.restore()}g.restore()}
// V3: themed, deterministic micro-landscapes, cached per chunk; no new colliders.
function paintLandscape(g,ox,oy){
 const dry=level===3||level===6,snow=level===5,urban=level===2||level===7;
 for(let j=Math.floor((oy-100)/120);j<=Math.floor((oy+C+100)/120);j++)for(let i=Math.floor((ox-100)/120);i<=Math.floor((ox+C+100)/120);i++){
  const r=rng(world.seed^Math.imul(i+214,81277)^Math.imul(j+91,39239)),x=i*120+r()*120,y=j*120+r()*120;
  if(world.road(x,y)||world.water(x,y))continue;
  let rx=35+r()*40,ry=18+r()*28;
  let gr=g.createRadialGradient(x-rx*.25,y-ry*.35,0,x,y,rx);
  gr.addColorStop(0,snow?'#f8ffff75':dry?'#f6db9e66':urban?'#d3d6a94a':'#d8ed8270');gr.addColorStop(.55,snow?'#edfaff2a':dry?'#cba06635':'#b1cc5b35');gr.addColorStop(1,'#00000000');ellipse(g,x,y,rx,ry,gr);
  if(dry){for(let n=0;n<5;n++){g.strokeStyle=n%2?'#80583b30':'#fff0c04c';g.lineWidth=1.6;g.beginPath();g.ellipse(x,y+n*5-10,rx*(.6+n*.07),ry*.22,-.2,Math.PI*.12,Math.PI*.85);g.stroke()}}
  else if(snow){for(let n=0;n<6;n++){let xx=x+(r()-.5)*rx,yy=y+(r()-.5)*ry;ellipse(g,xx,yy,3+r()*6,1.4,'#faffff9e')}}
  else{for(let n=0;n<12;n++){let xx=x+(r()-.5)*rx*1.5,yy=y+(r()-.5)*ry*1.5;if(world.road(xx,yy)||world.water(xx,yy))continue;let s=2+r()*2.5;ellipse(g,xx+1,yy+1,s*1.2,s*.6,'#29482735');ellipse(g,xx,yy,s,s*.65,r()<.5?'#789b46':'#a7bf60');if(r()<.25){ellipse(g,xx,yy-1,1.5,1.3,level===4?'#f6b3c6':'#f3e2a4')}}}
 }
}
function paintBanks(g,ox,oy){
 const dry=level===3||level===6,snow=level===5;
 for(const v of world.rivers){if(v.x+v.amp+v.width+55<ox||v.x-v.amp-v.width-55>ox+C)continue;for(let y=Math.floor((oy-35)/23)*23;y<oy+C+35;y+=23){
  for(const side of [-1,1]){let r=rng(world.seed^Math.imul(y+32,8971)^Math.imul(Math.round(v.x)+side,751)),yy=y+(r()-.5)*19,hw=riverHalf(v,yy),x=world.riverX(v,yy)+side*(hw+4+r()*19);
  if(x<ox-35||x>ox+C+35||world.bridgeAt(world.riverX(v,yy),yy,21)||world.road(x,yy)||world.edgeKind?.(x,yy))continue;
  if(r()<.58){let rx=3+r()*8,ry=rx*(.53+r()*.24),col=snow?'#c9d9dc':dry?'#b4a084':'#989e88',pts=[];for(let n=0;n<7;n++){let a=n*TAU/7,z=.78+r()*.25;pts.push([x+Math.cos(a)*rx*z,yy+Math.sin(a)*ry*z])}ellipse(g,x+2,yy+2,rx*1.12,ry*.91,'#21382b55');let gr=g.createLinearGradient(x-rx,yy-ry,x+rx,yy+ry);gr.addColorStop(0,shade(col,1.32));gr.addColorStop(.55,col);gr.addColorStop(1,shade(col,.66));poly(g,pts,gr);g.strokeStyle=snow?'#f3ffffa0':dry?'#ead4ab88':'#dce3c38c';g.lineWidth=.6;g.beginPath();g.moveTo(pts[4][0],pts[4][1]);g.lineTo(pts[5][0],pts[5][1]);g.lineTo(pts[6][0],pts[6][1]);g.stroke();}
  else if(!dry&&!snow){for(let n=0;n<5;n++){let xx=x+(r()-.5)*9,y1=yy+(r()-.5)*6;if(world.water(xx,y1)||world.road(xx,y1))continue;g.strokeStyle=n%2?'#b6c56b':'#4b713c';g.lineWidth=.7+r()*.7;g.beginPath();g.moveTo(xx,y1);g.quadraticCurveTo(xx+side*2,y1-4,xx+side*(1+r()*5),y1-5-r()*9);g.stroke()}}
  }
 }}
}
// V170: mobile landscape art uses a small number of shaded forms, not flat silhouettes.
function mobileArt170(){return qualityProfileV22()!==PROFILES_V22.desktop;}
function drawMobileObject170(g,o){
 const {x,y,r}=o,rr=rng(world.seed^Math.floor(x*367+y*719));
 if(o.shrubV99){paintShrubV99(g,o);return;}
 if(o.kind==='house'){if(o.scaleV27===3)objectV27(g,o);else objectV9(g,o);return;}
 if(o.kind==='rock'){if(o.scaleV27===3)stoneV30(g,o);else if(r>=18)boulderV25(g,o);else rockV6(g,o);return;}
 if(level===3||level===4&&o.style%2===0){palmV35(g,o);return;}
 if(level===5||o.style===3){objectV5(g,o);return;}
 // Detailed irregular foliage from the original art pipeline, rasterized once per atlas variant.
 leafTreeV30(g,{...o,style:(o.style||0)%5},true);
}
// Reuse a small, high-resolution tree atlas per world; precise object centers and sizes are retained.
function mobileObject170(g,o){
 if(o.kind!=='tree'||o.shrubV99){drawMobileObject170(g,o);return;}
 const density=Math.min(2,tileDensityV22()),r=o.r>65?76:o.r>43?54:36,pad=r*3,key=(o.style||0)+':'+((Math.abs(Math.floor(o.x*17+o.y*31)))%2)+':'+r+':'+density,cache=world.mobileTreeAtlas170||(world.mobileTreeAtlas170=new Map());
 let c=cache.get(key);if(c){cache.delete(key);cache.set(key,c);}
 if(!c){c=document.createElement('canvas');c.width=c.height=Math.round(pad*2*density);let a=c.getContext('2d');a.scale(density,density);const v=Number(key.split(':')[1])*137;a.translate(pad-v,pad-v);drawMobileObject170(a,{...o,x:v,y:v,r});cache.set(key,c);}
 const k=o.r/r;g.drawImage(c,o.x-pad*k,o.y-pad*k,pad*2*k,pad*2*k);
}
// Static and fallback tiles use the same object geometry/art on mobile, avoiding abrupt silhouette changes.
function* mobileTileSteps170(g,ox,oy,detail){
 groundBaseV29(g,ox,oy);yield;terrainV4(g,ox,oy,true);yield;
 if(detail){meadowV9(g,ox,oy,true);yield;naturalGroundV21(g,ox,oy);yield;groundFinishV23(g,ox,oy);yield;landLightV40(g,ox,oy);yield;}
 paintTrails(g,ox,oy);yield;waterV9(g,ox,oy);yield;waterMaterialV29(g,ox,oy);yield;if(detail){waterFinishV24(g,ox,oy);yield;waterDepthV31(g,ox,oy);yield;}
 if(world.geometry){paintRoadsV8(g,ox,oy,false);yield;roadWearV80(g,ox,oy);yield;}else{paintRoadsV8Legacy170(g,ox,oy);yield;}
 if(detail){paintBanks(g,ox,oy);yield;bankDetailV109(g,ox,oy);yield;}
 paintPuddlesV99(g,ox,oy);yield;
 for(const o of tileObjectsV27(ox,oy)){mobileObject170(g,o);yield;}
 paintBordersV17(g,ox,oy,ox+C,oy+C,true,true);yield;paintEdgeWarningsV17(g,ox,oy,ox+C,oy+C);
}
function paintRoadsV8Legacy170(g,x,y){for(const yy of world.roadsY){g.fillStyle='#657278';g.fillRect(x,yy-50,C,100);}for(const xx of world.roadsX){g.fillStyle='#657278';for(let yy=y;yy<y+C;yy+=8)if(!world.water(xx,yy))g.fillRect(xx-39,yy,78,8);}}
function drawTerrainFallback(g,ix,iy){const job=mobileTileSteps170(g,ix*C,iy*C,false);while(!job.next().done){}}
function prefetchScenery(l,t,r,b){
 if(state!=='play')return;
 const speed=Math.abs(player.v),dir=Math.sign(player.v),dx=Math.cos(player.a)*dir,dy=Math.sin(player.a)*dir;
 // Pad/phone retain crisp tiles. Predict the viewport roughly 0.8 seconds ahead and include a modest safety margin.
 const margin=speed<8?24:Math.min(150,36+speed*.34),lead=Math.min(C,speed*.8);
 const nl=Math.min(l,l+dx*lead)-margin,nr=Math.max(r,r+dx*lead)+margin,nt=Math.min(t,t+dy*lead)-margin,nb=Math.max(b,b+dy*lead)+margin;
 let candidates=[];
 for(let iy=Math.max(0,Math.floor(nt/C));iy<=Math.min(Math.ceil(H/C)-1,Math.floor(nb/C));iy++)for(let ix=Math.max(0,Math.floor(nl/C));ix<=Math.min(Math.ceil(W/C)-1,Math.floor(nr/C));ix++){
  let key=ix+','+iy,x=(ix+.5)*C,y=(iy+.5)*C;if(world.cache.has(key)||world.visibleKeys169?.has(key))continue;
  const forward=(x-player.x)*dx+(y-player.y)*dy;candidates.push({ix,iy,score:Math.hypot(x-player.x,y-player.y)-forward*.6});
 }
 candidates.sort((a,b)=>a.score-b.score);if(candidates.length)queueTileV103(candidates[0].ix,candidates[0].iy);
}
// V80: soft textured cached puffs. No per-frame gradient generation or new particles.
const puffAtlasV80=new Map();
function puffV80(color){if(puffAtlasV80.has(color))return puffAtlasV80.get(color);const c=document.createElement('canvas');c.width=c.height=80;const g=c.getContext('2d');
 for(let i=0;i<7;i++){let a=i*2.39996,x=40+Math.cos(a)*(i?13:0),y=40+Math.sin(a)*(i?11:0),r= i?21:29;let gr=g.createRadialGradient(x-3,y-4,0,x,y,r);gr.addColorStop(0,color+'a8');gr.addColorStop(.45,color+'62');gr.addColorStop(1,color+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
 puffAtlasV80.set(color,c);return c;}
function groundPuffAllowedV94(w,x,y,dust){return !w.water(x,y)&&!w.solid(x,y,0)&&(!dust||!w.road(x,y)&&!puddleAtV100(w,x,y));}
// V111: short-lived world-space dust/spray stamps; never drag an existing plume with a car.
const motionByWorldV111=new WeakMap();
function recordMotionV111(v,nx,ny){
 if(config.quality==='low'||!player||v!==player&&dist(v,player)>700||Math.abs(v.v)<60)return;
 const dx=nx-v.x,dy=ny-v.y,len=Math.hypot(dx,dy);if(len<.01)return;
 let st=motionByWorldV111.get(world);if(!st){st={last:new WeakMap(),marks:[]};motionByWorldV111.set(world,st);}
 const prev=st.last.get(v);if(prev&&simTime-prev.t<.16&&Math.hypot(nx-prev.x,ny-prev.y)<15)return;
 st.last.set(v,{x:nx,y:ny,t:simTime});
 const d=bodyRadius(v)+5,x=nx-d*dx/len,y=ny-d*dy/len,strength=clamp(Math.abs(v.v)/180,.35,1);
 const phone=qualityProfileV22()===PROFILES_V22.phone,cap=phone?30:72;
 if(groundPuffAllowedV94(world,x,y,true))st.marks.push({x,y,t:simTime,strength});
 if(st.marks.length>cap)st.marks.splice(0,st.marks.length-cap);
}
function paintMotionV111(g,l,t,r,b){
 const st=motionByWorldV111.get(world);if(!st||config.quality==='low')return;
 g.save();for(const m of st.marks){const age=simTime-m.t,p=age/.78;if(p<0||p>=1||m.x<l-24||m.x>r+24||m.y<t-24||m.y>b+24)continue;
 const c=puffV80(level===5?'#eef8f4':level===3||level===6?'#d8bb8c':'#c4c29b'),rx=5+p*10,ry=rx*.72;
 g.globalAlpha=.48*m.strength*(1-p)*Math.min(1,p*10+.18);g.drawImage(c,m.x-rx+p*2,m.y-ry-p*2,rx*2,ry*2);
 }g.restore();
}
function paintVehicleMotion(g,l,t,r,b){if(config.quality==='low')return;paintMotionV111(g,l,t,r,b);for(const v of [player,...enemies]){if(!v.alive||v.x<l-65||v.x>r+65||v.y<t-65||v.y>b+65)continue;const smoking=v.hp<v.max*.5;if(!smoking)continue;const ca=Math.cos(v.a),sa=Math.sin(v.a),radius=bodyRadius(v);g.save();
 if(smoking){let damage=clamp((.5-v.hp/v.max)/.5,0,1),severe=damage>.5,n=Math.max(1,Math.round((2+damage)*effectScaleV103())),c=puffV80(severe?'#283332':'#69726b');for(let i=0;i<n;i++){let k=(simTime*1.25+i/n+v.type*.13)%1,rx=4+k*(5+3*damage),ry=4+k*(4+3*damage);g.globalAlpha=(1-k)*(.12+.55*damage)*Math.min(1,damage*5);const drift=smokeDriftV91(v,k,simTime);let x=v.x-ca*radius*.65+drift.x,y=v.y-sa*radius*.65+drift.y;g.drawImage(c,x-rx,y-ry,rx*2,ry*2);}}g.restore();}}

// V91: cosmetic surface response, locked to the world rather than the screen.
function smokeDriftV91(v,k,t){const motion=state==='ending'||state==='won'||state==='lost'?0:clamp(v.v/210,-1,1),d=k*23;return {x:-Math.cos(v.a)*motion*d+Math.sin(t*.3)*k*5,y:-Math.sin(v.a)*motion*d-k*19};}
function vehicleDrawOrderV91(live,dead,visible,w){return live.filter(v=>v.alive&&visible(v)).map(v=>({v,dead:false})).concat(dead.filter(v=>visible(v)&&!w.water(v.x,v.y)).map(v=>({v,dead:true}))).sort((a,b)=>a.v.y-b.v.y);}

// V92: bounded cosmetic tyre traces following actual movement, never part of a save or AI.
const tracksByWorldV92=new WeakMap();
// Cosmetic wheel phase is derived from actual chassis travel, not wall-clock
// time or requested throttle. Stationary wheels retain their last phase.
const wheelMotion183=new WeakMap();
function wheelTravel183(v){
 const old=wheelMotion183.get(v),phase=old?.phase||0;
 const dx=old?v.x-old.x:0,dy=old?v.y-old.y:0,d=Math.hypot(dx,dy);
 const signed=d>0.001&&d<45?dx*Math.cos(v.a)+dy*Math.sin(v.a):0;
 const next={x:v.x,y:v.y,phase:((phase+signed)%3+3)%3};wheelMotion183.set(v,next);return next.phase;
}
function recordTracksV92(v){
 wheelTravel183(v);
 if(!world||!world.road||!world.water||!world.solid)return;
 let st=tracksByWorldV92.get(world);if(config.quality==='low'||Math.abs(v.v)<28||v!==player&&(!player||dist(v,player)>950)){st?.last.delete(v);return;}
 if(!st){st={last:new WeakMap(),marks:[]};tracksByWorldV92.set(world,st);}
 const old=st.last.get(v),now={x:v.x,y:v.y,a:v.a,dir:Math.sign(v.v)};
 if(old&&old.dir===now.dir&&Math.hypot(v.x-old.x,v.y-old.y)<9)return;
 st.last.set(v,now);if(!old||old.dir!==now.dir||Math.hypot(v.x-old.x,v.y-old.y)>38)return;
 if(world.road(v.x,v.y)||world.road(old.x,old.y)||world.water(v.x,v.y)||world.water(old.x,old.y))return;
 const z=VEHICLE_SCALE*VEHICLE_SIZES_V56[v.type],off=([9,10,11,12,13,14,14,15][v.type]-1)*z,axle=[18,21,21,21,22,23,24,25][v.type]*z*.58;
 const wheel=(p,side)=>({x:p.x-Math.cos(p.a)*axle*now.dir-Math.sin(p.a)*side*off,y:p.y-Math.sin(p.a)*axle*now.dir+Math.cos(p.a)*side*off});
 for(const sign of [-1,1]){const a=wheel(old,sign),b=wheel(now,sign),len=Math.hypot(b.x-a.x,b.y-a.y);if(len<1||len>44)continue;
  let valid=!(world.traceSolidV76?.(a,b,3)<=1);for(let i=0;valid&&i<=4;i++){let x=a.x+(b.x-a.x)*i/4,y=a.y+(b.y-a.y)*i/4;if(world.water(x,y)||world.road(x,y)||world.solid(x,y,3)||puddleAtV100(world,x,y)){valid=false;break;}}
  if(valid)st.marks.push({x:a.x,y:a.y,u:b.x,w:b.y,t:simTime,width:Math.max(1.5,z*3)});
 }
 if(st.marks.length>640)st.marks.splice(0,st.marks.length-640);
}
function paintTracksV92(g,l,t,r,b){const st=tracksByWorldV92.get(world);if(!st||config.quality==='low')return;
 const phone=qualityProfileV22()===PROFILES_V22.phone,marks=st.marks;g.save();g.lineCap='round';
 const start=Math.max(0,marks.length-Math.round(240*effectScaleV103()));for(let i=start;i<marks.length;i++){const m=marks[i],age=simTime-m.t;if(age<0||age>18||Math.max(m.x,m.u)<l||Math.min(m.x,m.u)>r||Math.max(m.y,m.w)<t||Math.min(m.y,m.w)>b)continue;
  g.globalAlpha=(1-age/18)*.34;g.strokeStyle=level===5?'#698797':level===3||level===6?'#755131':'#3b5332';g.lineWidth=m.width;g.beginPath();g.moveTo(m.x,m.y);g.lineTo(m.u,m.w);g.stroke();
  g.globalAlpha*=.6;g.strokeStyle=level===5?'#f0f8f8':level===3||level===6?'#f0d39d':'#bac28b';g.lineWidth=.65;g.beginPath();const dx=m.u-m.x,dy=m.w-m.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;g.moveTo(m.x+nx*m.width*.48,m.y+ny*m.width*.48);g.lineTo(m.u+nx*m.width*.48,m.w+ny*m.width*.48);g.stroke();
 }g.restore();}

// V93: cosmetic burnt ground and cooling wrecks. No additional damage or physics.
const scorchAtlasV93=new Map();
function scorchSpriteV93(type){let c=scorchAtlasV93.get(type);if(c)return c;c=document.createElement('canvas');c.width=128;c.height=96;const g=c.getContext('2d');const rr=rng(0x93ba17+type);for(let i=0;i<12;i++){let x=64+(rr()-.5)*48,y=48+(rr()-.5)*31,rad=12+rr()*21,gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,'#201b1970');gr.addColorStop(.45,'#30292345');gr.addColorStop(1,'#30292300');g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2);}scorchAtlasV93.set(type,c);return c;}
function paintWreckScarsV93(g,visible){if(config.quality==='low')return;for(const w of wrecks){if(!visible(w)||world.water(w.x,w.y))continue;const z=VEHICLE_SCALE*VEHICLE_SIZES_V56[w.type];g.save();g.translate(w.x,w.y);g.rotate(w.a);g.drawImage(scorchSpriteV93(w.type),-43*z,-32*z,86*z,64*z);g.restore();}}
function paintWreckSmokeV93(g,visible){if(config.quality==='low')return;const time=simTime,c=puffV80('#333a38');let budget=Math.round(28*effectScaleV103());g.save();for(const w of wrecks){if(budget<=0)break;if(!visible(w)||!Number.isFinite(w.burnAt93)||world.water(w.x,w.y))continue;const age=time-w.burnAt93;if(age<0||age>=22)continue;const fade=Math.min(1,age*2)*(1-age/22);for(let i=0;i<3&&budget>0;i++,budget--){let p=(age*.65+i/3)%1,rx=5+p*11,ry=4+p*10,x=w.x-Math.cos(w.a)*4+Math.sin(time*.4+i)*p*8,y=w.y-Math.sin(w.a)*4-p*33;g.globalAlpha=fade*(1-p)*.59;g.drawImage(c,x-rx,y-ry,rx*2,ry*2);}}g.restore();}

// V99 — low, flexible ground cover; no tall trunk or opaque foreground overlay.
function paintShrubV99(g,o){const {x,y,r}=o,rr=rng(world.seed^Math.floor(x*637+y*223)^0x9941),dry=level===3||level===6,snow=level===5;
 const pal=dry?['#665c3b','#93834b','#c1ae73']:snow?['#435f56','#718c7d','#d0e1d7']:['#294732','#50773f','#9bb66b'];
 g.save();ellipse(g,x+2,y+2,r*.91,r*.59,'#243b2638');ellipse(g,x,y,r*.63,r*.39,pal[0]);
 const clusters=Array.from({length:12},()=>{let a=rr()*TAU,d=r*.66*Math.sqrt(rr());return {x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.62,z:r*(.16+rr()*.19),a}}).sort((a,b)=>a.y-b.y);
 for(const c of clusters){let {x:xx,y:yy,z,a}=c;ellipse(g,xx+.6,yy+1,z,z*.72,pal[0]);for(let i=0;i<3;i++){let ang=a+i*2.1,px=xx+Math.cos(ang)*z*.3,py=yy+Math.sin(ang)*z*.21;g.save();g.translate(px,py);g.rotate(ang*.5);ellipse(g,0,0,z*.77,z*.42,pal[1]);ellipse(g,-z*.18,-z*.16,z*.49,z*.20,pal[2]);g.strokeStyle=pal[0]+'88';g.lineWidth=.35;g.beginPath();g.moveTo(-z*.52,0);g.lineTo(z*.52,0);g.stroke();g.restore();}}
 for(let i=0;i<5;i++){let a=rr()*TAU,d=r*.7*rr(),xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.6;ellipse(g,xx,yy,.8+rr()*.7,.6,pal[2]);}g.restore();}
function puddleShapeV100(g,rx,ry,k=1,variant=0){g.beginPath();for(let i=0;i<=24;i++){let a=i*TAU/24,d=k*(1+.065*Math.sin(a*3+variant)+.035*Math.cos(a*5+variant));let x=Math.cos(a)*rx*d,y=Math.sin(a)*ry*d;i?g.lineTo(x,y):g.moveTo(x,y);}g.closePath();}
function paintPuddlesV99(g,ox,oy){if(!world.nearbyPuddles99)return;for(const p of world.nearbyPuddles99(ox+C/2,oy+C/2,C/2+12)){if(p.x<ox-10||p.x>ox+C+10||p.y<oy-10||p.y>oy+C+10)continue;g.save();g.translate(p.x,p.y);g.rotate(p.a);const {rx,ry}=p,k=p.variant||0;
 puddleShapeV100(g,rx,ry,1.3,k);g.fillStyle=level===5?'#819ca17a':'#534b3466';g.fill();puddleShapeV100(g,rx,ry,1.12,k);g.fillStyle=level===5?'#c5d9d6':'#827e61';g.fill();
 const gr=g.createLinearGradient(0,-ry,0,ry);gr.addColorStop(0,level===5?'#c4e1e4':'#b3cfcb');gr.addColorStop(.38,'#779da4');gr.addColorStop(.67,'#426d77');gr.addColorStop(1,'#566e68');puddleShapeV100(g,rx,ry,1,k);g.fillStyle=gr;g.fill();g.save();g.clip();g.strokeStyle='#d9eee8ba';g.lineWidth=.48;g.beginPath();g.moveTo(-rx*.72,-ry*.25);g.quadraticCurveTo(-rx*.1,-ry*.78,rx*.65,-ry*.38);g.moveTo(-rx*.23,ry*.25);g.quadraticCurveTo(rx*.1,ry*.06,rx*.55,ry*.22);g.stroke();const rr=rng(world.seed^Math.floor(p.x*431+p.y*137));for(let j=0;j<5;j++){let a=rr()*TAU,d=.75+rr()*.22;ellipse(g,Math.cos(a)*rx*d,Math.sin(a)*ry*d,.25+rr()*.35,.18,level===5?'#d7e9e7a0':'#c3b78b91');}g.restore();g.restore();}}
// Contact effects are bounded and never alter HP, velocity, weapons, or pathfinding.
const surfaceEntriesV100=new WeakMap();
function puddlePointV100(p,x,y,extra=0){let dx=x-p.x,dy=y-p.y,c=Math.cos(p.a||0),s=Math.sin(p.a||0);return {x:(dx*c+dy*s)/(p.rx+extra),y:(-dx*s+dy*c)/(p.ry+extra)};}
function puddleAtV100(w,x,y){return !!w.nearbyPuddles99?.(x,y,8).some(p=>{let q=puddlePointV100(p,x,y);return q.x*q.x+q.y*q.y<=1;});}
function surfaceContactV99(v,nx,ny){if(!world?.nearbyPuddles99)return;const a={x:v.x,y:v.y},dx=nx-a.x,dy=ny-a.y,d2=dx*dx+dy*dy,rad=bodyRadius(v);if(d2<1e-8)return;recordMotionV111(v,nx,ny);const old=surfaceEntriesV100.get(v),prior=old?.world===world?old.active:new Set(),active=new Set(),hits=[];
 function examine(o,wet){let u,inside;if(wet){const p=puddlePointV100(o,a.x,a.y,rad),q=puddlePointV100(o,nx,ny,rad),ex=q.x-p.x,ey=q.y-p.y;u=circleContactV76(p,ex,ey,ex*ex+ey*ey,0,0,1);inside=q.x*q.x+q.y*q.y<=1;}else{const r=o.r*.62+rad;u=circleContactV76(a,dx,dy,d2,o.x,o.y,r);inside=(nx-o.x)**2+(ny-o.y)**2<=r*r;}if(inside)active.add(o);if(u<=1&&!prior.has(o))hits.push({o,wet,u});}
 const reach=rad+Math.sqrt(d2)+30;for(const o of world.nearbyPuddles99(nx,ny,reach))examine(o,true);for(const o of world.nearby(nx,ny,reach))if(o.shrubV99)examine(o,false);surfaceEntriesV100.set(v,{world,active});
 if(Math.abs(v.v)<15||config.quality==='low')return;hits.sort((a,b)=>a.u-b.u||Number(b.wet)-Number(a.wet));for(const {o,wet} of hits.slice(0,2)){if(fx.length>=100)break;fx.push({x:o.x,y:o.y,a:Math.atan2(dy,dx),r:20,t:0,life:wet?.42:.32,kind:wet?'shallow99':'leaves99',strength101:clamp(Math.abs(v.v)/145,.16,1),size101:wet?o.rx:o.r,puddle109:wet?o:null});}}
function paintSurfaceContactV99(g,f){const p=clamp(f.t/f.life,0,1),wet=f.kind==='shallow99',strength=f.strength101??.7,size=f.size101??(wet?4:15),spread=wet?Math.min(1,size/4):Math.min(1.3,size/15);g.save();g.globalAlpha=(1-p)*(.45+.43*strength);g.lineCap='round';for(let i=0;i<7;i++){const a=f.a+Math.PI+(i-3)*.39,d=(1+p*(5+i%3*3))*(.45+.55*strength)*spread,x=f.x+Math.cos(a)*d,y=f.y+Math.sin(a)*d-3*strength*Math.sin(p*Math.PI);if(wet){g.strokeStyle=i%2?'#e2f1ed':'#9bc0c8';g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*2,y+Math.sin(a)*2);g.stroke();}else ellipse(g,x,y,1.6,.85,i%2?'#b0b16d':'#567d43');}g.restore();}

// V109: wheel-generated expanding surface rings stay within the actual puddle shape.
function paintWheelRipplesV109(g,l,t,r,b){if(config.quality==='low')return;for(const f of fx){const o=f.puddle109;if(f.kind!=='shallow99'||!o||o.x<l-8||o.x>r+8||o.y<t-8||o.y>b+8)continue;const phase=clamp(f.t/f.life,0,1);g.save();g.translate(o.x,o.y);g.rotate(o.a||0);puddleShapeV100(g,o.rx,o.ry,1,o.variant||0);g.clip();g.strokeStyle='#d9f4ef';g.lineWidth=.55;for(let i=0;i<2;i++){const k=phase*1.1-i*.26;if(k<=0||k>=1)continue;g.globalAlpha=(1-k)*(.28+.35*(f.strength101??.7));g.beginPath();g.ellipse(0,0,.25+k*o.rx,.2+k*o.ry,0,0,TAU);g.stroke();}g.restore();}}

// Static shoreline vegetation and mineral deposits. No new solid objects.
function bankDetailV109(g,ox,oy){const snow=level===5,dry=level===3||level===6;
 const mark=(x,y)=>{if(x<ox-12||x>ox+C+12||y<oy-12||y>oy+C+12||world.water(x,y)||world.road(x,y)||world.trail(x,y)||world.edgeKind?.(x,y,5)||world.solid(x,y,5))return;
  // Each mark has an independent seed, preserving continuity across tile seams.
  const rr=rng(world.seed^Math.floor(x*173+y*819)^0x109);
  const z=3+rr()*3;if(snow||dry){ellipse(g,x+1,y+1,z,z*.48,'#343f3940');ellipse(g,x,y,z*.85,z*.43,snow?'#b1c6cb':'#af8d68');ellipse(g,x+z*.35,y+z*.15,z*.4,z*.16,snow?'#788f9b70':'#69523e66');ellipse(g,x-1,y-1,z*.43,z*.21,snow?'#effafa':'#d8bd8d');return;}
  ellipse(g,x,y+1,z*1.1,z*.36,'#3a4a383a');g.lineCap='round';for(let i=0;i<5;i++){const dx=(rr()-.5)*z*1.6,h=3+rr()*8;g.strokeStyle=i%2?'#a4b66b':'#4b6941';g.lineWidth=.7+rr()*.45;g.beginPath();g.moveTo(x+dx*.35,y);g.quadraticCurveTo(x+dx*.5,y-h*.65,x+dx,y-h);g.stroke();if(i%3===0)ellipse(g,x+dx,y-h,.8,1.7,'#9b8055');}}
 g.save();for(const v of world.rivers){if(v.x+v.amp+v.width*2<ox-22||v.x-v.amp-v.width*2>ox+C+22)continue;for(let y=Math.floor((oy-20)/43)*43;y<oy+C+20;y+=43){const rr=rng(world.seed^Math.imul(y+131,12547)^Math.floor(v.x*31));for(const side of [-1,1]){const yy=y+rr()*16,x=world.riverX(v,yy)+side*(riverHalf(v,yy)+8+rr()*8);if(world.bridgeAt(x,yy,10))continue;mark(x,yy);}}}
 for(const l of world.lakes){if(l.x+l.rx+24<ox||l.x-l.rx-24>ox+C||l.y+l.ry+24<oy||l.y-l.ry-24>oy+C)continue;const rr=rng(world.seed^Math.floor(l.x*317+l.y*601));const n=Math.max(12,Math.round(TAU*Math.max(l.rx,l.ry)/34));for(let i=0;i<n;i++){const a=(i+rr()*.4)*TAU/n,k=lakeRadius(l,a),x=l.x+Math.cos(a)*(l.rx*k+9+rr()*5),y=l.y+Math.sin(a)*(l.ry*k+9+rr()*5);mark(x,y);}}g.restore();}
