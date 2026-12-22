'use strict';
// V5: secondary driveable paths follow existing clear navigation corridors.
function segmentDistance2(x,y,a,b){let dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return (x-a.x-t*dx)**2+(y-a.y-t*dy)**2}
// V148: the visible trail shoulders and round junctions must fit the driving envelope.
// Swept 19.15-radius solid clearance includes the 10-unit shoulder allowance; sample
// shoreline at cardinal/diagonal points around every center, plus both offset lanes.
function trailCorridorV147(w,route){
 const r=9.15,outer=r+10,diagonal=outer/Math.sqrt(2);
 const roundSafe=(x,y)=>w.safe(x,y,outer)&&[-1,1].every(a=>[-1,1].every(b=>!w.water(x+a*diagonal,y+b*diagonal)));
 return route.length>1&&route.every((b,i)=>{
  if(!roundSafe(b.x,b.y))return false;
  if(!i)return true;
  const a=route[i-1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<1e-7)return true;
  if(!w.clear(a,b,outer,true))return false;
  const n=Math.ceil(d/4);for(let k=0;k<=n;k++)if(!roundSafe(a.x+dx*k/n,a.y+dy*k/n))return false;
  for(const off of [-10,10]){
   const x=-dy/d*off,y=dx/d*off,p={x:a.x+x,y:a.y+y},q={x:b.x+x,y:b.y+y};
   if(!w.safe(p.x,p.y,r)||!w.clear(p,q,r,true))return false;
   for(let k=1;k<=n;k++)if(!w.safe(p.x+dx*k/n,p.y+dy*k/n,r))return false;
  }return true;
 });
}
function buildTrails(w){const r=rng(w.seed^0xa731e9),pts=w.q.map(k=>({x:(k%NX+.5)*NAV,y:(Math.floor(k/NX)+.5)*NAV})),roads=pts.filter(p=>w.road(p.x,p.y)),trails=[],buckets=new Map();if(w.routeVersion>=4)for(let route of lakesideTrailsV10(w,roads,r)){if(w.routeVersion>=13){const rounded=roundTrailV60(w,route);if(trailCorridorV147(w,rounded))route=rounded;}if(!trailCorridorV147(w,route))continue;trails.push(route);indexTrailV10(route,buckets)}for(let i=0;i<55&&trails.length<10;i++){let a=roads[Math.floor(r()*roads.length)];if(!a)break;let cand=roads.filter(b=>{let d=dist(a,b);return d>350&&d<850&&Math.abs(a.x-b.x)>120&&Math.abs(a.y-b.y)>120});if(!cand.length)continue;let b=cand[Math.floor(r()*cand.length)],raw=[a,...w.path(a,b)];if(dist(raw.at(-1),b)>2)continue;let route=[a];for(let j=0;j<raw.length-1;){let k=Math.min(raw.length-1,j+8);while(k>j+1&&!w.clear(raw[j],raw[k],18,true))k--;route.push(raw[k]);j=k}if(route.length<2||route.some((p,j)=>j&&!w.clear(route[j-1],p,18,true))||!route.some((p,j)=>j&& !w.road((p.x+route[j-1].x)/2,(p.y+route[j-1].y)/2)))continue;if(trails.some(t=>dist(t[0],a)<240))continue;if(w.geometry){const smooth=smoothTrailV8(w,route,r);if(trailCorridorV147(w,smooth))route=smooth;}if(!trailCorridorV147(w,route)){if(trailCorridorV147(w,raw))route=raw;else continue;}trails.push(route);for(let j=1;j<route.length;j++){let a=route[j-1],b=route[j],seg={a,b};for(let x=Math.floor((Math.min(a.x,b.x)-18)/C);x<=Math.floor((Math.max(a.x,b.x)+18)/C);x++)for(let y=Math.floor((Math.min(a.y,b.y)-18)/C);y<=Math.floor((Math.max(a.y,b.y)+18)/C);y++){let k=x+','+y;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(seg)}}}w.trails=trails;w.trailBoundsV75=trails.map(p=>({p,l:Math.min(...p.map(q=>q.x)),r:Math.max(...p.map(q=>q.x)),t:Math.min(...p.map(q=>q.y)),b:Math.max(...p.map(q=>q.y))}));w.trail=(x,y)=>(buckets.get(Math.floor(x/C)+','+Math.floor(y/C))||[]).some(s=>segmentDistance2(x,y,s.a,s.b)<13**2)}
function paintTrails(g,ox,oy){g.save();g.lineJoin='round';g.lineCap='round';let paths=world.trailBoundsV75&&Number.isFinite(ox)&&Number.isFinite(oy)?world.trailBoundsV75.filter(q=>q.r>=ox-18&&q.l<=ox+C+18&&q.b>=oy-18&&q.t<=oy+C+18).map(q=>q.p):world.trails||[];for(let p of paths){line(g,p,level===5?'#829ba2':level===3||level===6?'#98704d':'#80744e',28);line(g,p,level===5?'#c5d3d3':level===3||level===6?'#d4ab76':'#bca676',22);line(g,p,'#e4d6aa65',2);
 // V167: worn wheel tracks, baked into the same trail layer, no new colliders.
 if(p.length>1){for(const side of [-1,1]){const rut=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;return {x:q.x-dy/d*5.5*side,y:q.y+dx/d*5.5*side};});line(g,rut,level===5?'#657f9038':level===3||level===6?'#8c5b3938':'#66583a38',2.8);}}
 }g.restore()}
function paintRoadFinish(g,ox,oy){g.save();for(let y of world.roadsY){if(y<oy-65||y>oy+C+65)continue;for(let x=Math.floor(ox/18)*18;x<ox+C;x+=18){if(world.roadsX.some(a=>Math.abs(x-a)<50))continue;let r=rng(world.seed^Math.imul(x+123,907)^Math.imul(y+11,433));g.fillStyle=r()<.5?'#e0e9df17':'#1a24251b';g.fillRect(x+r()*8,y-32+r()*64,3+r()*9,.8)}for(let v of world.rivers){let x=world.riverX(v,y),l=x-v.width-22,rr=x+v.width+22;g.fillStyle='#d2c9ae';g.fillRect(l,y-54,rr-l,2);g.fillRect(l,y+51,rr-l,2);g.fillStyle='#a5afb0';for(let xx=l;xx<=rr;xx+=24){g.fillRect(xx,y-56,3,8);g.fillRect(xx,y+46,3,8);g.fillStyle='#e6dfc7';g.fillRect(xx,y-56,3,2);g.fillRect(xx,y+46,3,2);g.fillStyle='#a5afb0'}}}g.restore()}
// V80: independent, feathered headlamp beams aligned to each chassis lamp.
const headlampAtlasV80=new Map();
function headlampV80(type){if(headlampAtlasV80.has(type))return headlampAtlasV80.get(type);
 const c=document.createElement('canvas');c.width=360;c.height=240;const g=c.getContext('2d');g.scale(2.5,2.5);g.translate(0,48);
 const f=[18,21,21,21,22,23,24,25][type],b=[9,10,11,12,13,14,14,15][type],x=(f-2.5)*VEHICLE_SCALE;
 for(const y of [(-b+5)*VEHICLE_SCALE,(b-5)*VEHICLE_SCALE]){
  g.save();g.translate(x,y);g.scale(1,.34);let gr=g.createRadialGradient(10,0,0,15,0,115);gr.addColorStop(0,'#fff4c4ab');gr.addColorStop(.21,'#ffefb878');gr.addColorStop(.55,'#ffe1a339');gr.addColorStop(1,'#ffdc9300');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(45,-38,110,-100);g.quadraticCurveTo(148,0,110,100);g.quadraticCurveTo(45,38,0,0);g.fill();g.restore();
  let halo=g.createRadialGradient(x,y,0,x,y,7);halo.addColorStop(0,'#fdf5cdba');halo.addColorStop(1,'#fff3bd00');ellipse(g,x,y,7,7,halo);
 }headlampAtlasV80.set(type,c);return c;}
const headlampClipV94=new WeakMap();
function lampFanV94(w,v){if(!w.traceSolidV76)return null;const old=headlampClipV94.get(v);if(old&&old.world===w&&simTime-old.t>=0&&simTime-old.t<.12&&Math.hypot(old.x-v.x,old.y-v.y)<4&&Math.abs(ad(old.a,v.a))<.045)return old.points;const z=VEHICLE_SIZES_V56[v.type],reach=154*z,points=[];let blocked=false;for(let i=0;i<=18;i++){let a=-.9+1.8*i/18,dx=Math.cos(a)*reach,dy=Math.sin(a)*reach,ca=Math.cos(v.a),sa=Math.sin(v.a),u=w.traceSolidV76(v,{x:v.x+ca*dx-sa*dy,y:v.y+sa*dx+ca*dy},1);if(Number.isFinite(u))blocked=true;let f=Number.isFinite(u)?Math.max(0,u-.012):1;points.push([dx*f/z,dy*f/z]);}const result=blocked?points:null;headlampClipV94.set(v,{world:w,t:simTime,x:v.x,y:v.y,a:v.a,points:result});return result;}
function paintHeadlampV80(g,v){g.save();g.globalAlpha*=daylight188(elapsed).lamps;g.translate(v.x,v.y);g.rotate(v.a);const z=VEHICLE_SIZES_V56[v.type];g.scale(z,z);const fan=world?lampFanV94(world,v):null;if(fan){g.beginPath();g.moveTo(0,0);for(const p of fan)g.lineTo(p[0],p[1]);g.closePath();g.clip();}g.drawImage(headlampV80(v.type),0,-48,144,96);g.restore();}
const carArt5=new Map();
// V90: time-of-day grading cached per sprite, preserving translucent edges and menu previews.
const vehicleLightCacheV90=new WeakMap();
function vehicleLightV90(c,mode){if(!mode)return c;let variants=vehicleLightCacheV90.get(c);if(!variants){variants={};vehicleLightCacheV90.set(c,variants);}if(variants[mode])return variants[mode];const out=document.createElement('canvas');out.width=c.width;out.height=c.height;const a=out.getContext('2d');a.drawImage(c,0,0);a.globalCompositeOperation='source-atop';a.fillStyle=mode==='night'?'#13264b66':'#b88a5624';a.fillRect(0,0,c.width,c.height);a.globalCompositeOperation='source-over';return variants[mode]=out;}
const brightVehicle170=new WeakMap();
function scenicCar5(g,v,dead=false,pulse=null){let k=v.type+':'+(dead?'wreck':v.id==='p'?'player':'enemy')+':'+colorIndexV56(v.colorIndex);if(!carArt5.has(k)){let c=document.createElement('canvas');c.width=288;c.height=160;let a=c.getContext('2d');a.scale(4,4);a.translate(32,20);let f=[18,21,21,21,22,23,24,25][v.type],b=[9,10,11,12,13,14,14,15][v.type],col=dead?'#454b4b':vehicleColorV56(v);let heavy=v.type>=6;
for(let x of [-f*.63,f*.57])for(let y of [-b,b]){a.fillStyle='#141a1c';a.beginPath();a.roundRect(x-6,y-4,12,8,2);a.fill();a.strokeStyle='#64717a';a.lineWidth=.65;for(let q=-4;q<=4;q+=2.5){a.beginPath();a.moveTo(x+q,y-3.2);a.lineTo(x+q-.7,y+3.2);a.stroke()}a.fillStyle='#849198';a.fillRect(x-2,y-1,4,2)}
let contours=[[[ -1,-.60],[-.66,-.90],[.42,-.85],[1,-.34],[1,.34],[.42,.85],[-.66,.90],[-1,.60]], [[-1,-.65],[-.72,-1],[.45,-.88],[1,-.40],[1,.40],[.45,.88],[-.72,1],[-1,.65]], [[-1,-.75],[-.75,-1],[.62,-.96],[1,-.55],[1,.55],[.62,.96],[-.75,1],[-1,.75]], [[-1,-.72],[-.76,-1],[.68,-1],[1,-.58],[1,.58],[.68,1],[-.76,1],[-1,.72]], [[-1,-.92],[-.88,-1],[.76,-1],[1,-.76],[1,.76],[.76,1],[-.88,1],[-1,.92]], [[-1,-1],[-.72,-1],[.6,-.91],[1,-.54],[1,.54],[.6,.91],[-.72,1],[-1,1]], [[-1,-.90],[-.83,-1],[.80,-1],[1,-.76],[1,.76],[.80,1],[-.83,1],[-1,.90]], [[-1,-1],[-.85,-1],[.85,-1],[1,-.87],[1,.87],[.85,1],[-.85,1],[-1,1]]][v.type];let shell=contours.map(([x,y])=>[x*f,y*b]);poly(a,shell,'#12232b','#10191f');let paint=a.createLinearGradient(0,-b,0,b);paint.addColorStop(0,shade(col,1.65));paint.addColorStop(.16,shade(col,1.3));paint.addColorStop(.55,col);paint.addColorStop(1,shade(col,.5));poly(a,contours.map(([x,y])=>[x*(f-1.2),y*(b-1.1)]),paint);
for(let y of [-b+2,b-4]){a.fillStyle=shade(col,.62);a.fillRect(-f+6,y,f*2-13,2);a.fillStyle='#e8f5ee75';a.fillRect(-f+7,y,f*2-17,.6)}let glass=a.createLinearGradient(-11,-b,12,b);glass.addColorStop(0,'#b8e7f3');glass.addColorStop(.23,'#4f8eab');glass.addColorStop(.65,'#142c40');glass.addColorStop(1,'#517686');poly(a,[[-10,-b*.71],[5,-b*.71],[12,-b*.46],[12,b*.46],[5,b*.71],[-10,b*.71],[-13,b*.4],[-13,-b*.4]],dead?'#273235':glass,'#b9cbd07b');poly(a,[[-8,-b*.58],[4,-b*.58],[4,b*.58],[-8,b*.58]],shade(col,.97));a.fillStyle='#e9f6f48b';a.fillRect(-7,-b*.55,10,.7);a.fillStyle=shade(col,.7);a.fillRect(-f+3,-b*.59,5,b*1.18);
if(v.type===1||v.type===2){a.fillStyle='#273840';a.fillRect(-f-1,-b*.92,3,b*1.84);a.fillStyle=shade(col,1.4);a.fillRect(-f-1,-b*.92,1,b*1.84)}if(v.type===4||heavy){for(let y of [-b+2,b-5]){a.fillStyle='#34444a';a.fillRect(-f+4,y,9,3);a.fillStyle='#c1c9c5';a.fillRect(-f+5,y+.5,6,.7)}}
if(!dead){
 // V15: hood panel creases, windshield glints and armored panel fasteners (baked once).
 a.lineWidth=.45;a.strokeStyle='#071b2c85';for(let y of [-b*.58,b*.58]){a.beginPath();a.moveTo(12,y*.75);a.lineTo(f-5,y);a.stroke();a.strokeStyle='#e6f4f299';a.beginPath();a.moveTo(13,y*.75-.7);a.lineTo(f-6,y-.7);a.stroke();a.strokeStyle='#071b2c85';}
 a.strokeStyle='#d7f1ff99';a.lineWidth=.6;a.beginPath();a.moveTo(6,-b*.57);a.lineTo(11,-b*.40);a.stroke();
 if(heavy){for(let y of [-b+2,b-2])for(let x of [-f+6,-f+12,f-9]){a.fillStyle='#18272d';a.beginPath();a.arc(x,y,.9,0,TAU);a.fill();a.fillStyle='#dde3dc';a.fillRect(x-.4,y-.6,.7,.5)}}
}a.fillStyle='#16252d';a.fillRect(f-4,-4,3,8);for(let y=-3;y<=3;y+=2){a.fillStyle='#a7b1b3';a.fillRect(f-4,y,2,.6)}let barrels=heavy?2:1;for(let j=0;j<barrels;j++){let y=barrels===2?-3+j*6:0;a.fillStyle='#253139';a.fillRect(0,y-2.1,f+5,4.2);a.fillStyle='#b2bdbe';a.fillRect(2,y-1.5,f+1,.8);a.fillStyle='#111e26';a.fillRect(f+2,y-2.5,4,5)}if(v.type===5){for(let y of [-b*.55,b*.55]){a.fillStyle='#202c30';a.fillRect(-f+3,y-2,8,4);a.fillStyle='#a3a88b';a.fillRect(-f+4,y-1,5,1)}}if(!dead){for(let y of [-b+3,b-7]){a.fillStyle='#c5efff';a.fillRect(f-4,y,3,4);a.fillStyle='#fff';a.fillRect(f-3,y+.5,1.6,2);a.fillStyle='#ef4c38';a.fillRect(-f+1,y,2,4)}}else{a.strokeStyle='#1a2222';a.lineWidth=1.6;a.beginPath();a.moveTo(-f+4,-b+2);a.lineTo(-3,3);a.lineTo(7,-5);a.lineTo(f-5,b-2);a.stroke()}if(!dead){if(v.type===0){a.fillStyle='#283d42';a.fillRect(-f+3,-b+2,7,b*2-4);a.fillStyle=shade(col,1.4);a.fillRect(-f+4,-b+3,1,b*2-6);}if(v.type===4){a.strokeStyle='#22352b';a.lineWidth=1.3;a.strokeRect(-f+3,-b+2,10,b*2-4);}if(v.type===5){for(let y of [-b+3,b-5]){a.fillStyle='#252e26';a.fillRect(-f+3,y,12,3);a.fillStyle='#b4b58a';a.fillRect(-f+5,y+.5,2,2);}}if(v.type===7){a.fillStyle='#36434a';for(let y of [-b+1,b-5])a.fillRect(-f+3,y,f*2-12,4);}}finishVehicleV23(a,f,b,col,heavy,dead);vehicleFinishV25(a,f,b,col,heavy,dead);vehicleDetailV32(a,v,f,b,col,dead);vehicleFinishV36(a,v,f,b,col,dead);vehicleFinishV47(a,v,f,b,col,dead);vehicleFinishV68(a,v,f,b,col,dead);armorFinishV163(a,v,f,b,col,dead);armorFinishV165(a,v,f,b,col,dead);if(!dead){chassisFinishV75(a,v,f,b,col);chassisFinishV76(a,v,f,b,col);chassisFinishV77(a,v,f,b,col);chassisFinishV78(a,v,f,b,col);chassisFinishV79(a,v,f,b,col);weaponFinishV74(a,f,heavy);chassisFinishV80(a,v,f,b,col);chassisFinishV83(a,v,f,b,col);chassisFinishV84(a,v,f,b,col);chassisFinishV97(a,v,f,b,col);chassisFinishV98(a,v,f,b,col);chassisFinishV101(a,v,f,b,col);chassisFinishV106(a,v,f,b,col);}carArt5.set(k,c)}g.save();g.translate(v.x,v.y);g.rotate(v.a);g.scale(VEHICLE_SIZES_V56[v.type],VEHICLE_SIZES_V56[v.type]);g.drawImage(vehicleShadowV26(v.type>=6),-34*VEHICLE_SCALE,-20*VEHICLE_SCALE,76*VEHICLE_SCALE,50*VEHICLE_SCALE);const sprite=carArt5.get(k);g.drawImage(sprite,-32*VEHICLE_SCALE,-20*VEHICLE_SCALE,72*VEHICLE_SCALE,40*VEHICLE_SCALE);if(pulse&&!pulse.reduced){let bright=brightVehicle170.get(sprite);if(!bright){bright=document.createElement('canvas');bright.width=sprite.width;bright.height=sprite.height;const a=bright.getContext('2d');a.drawImage(sprite,0,0);a.globalCompositeOperation='source-atop';a.fillStyle='#fff';a.fillRect(0,0,bright.width,bright.height);brightVehicle170.set(sprite,bright);}g.save();g.globalAlpha=.22*pulse.wave*pulse.fade;g.drawImage(bright,-32*VEHICLE_SCALE,-20*VEHICLE_SCALE,72*VEHICLE_SCALE,40*VEHICLE_SCALE);g.restore();}if(!dead&&g===ctx){paintWheelTread183(g,v);paintDamageV92(g,v);}if(!dead&&world?.night&&g===ctx){const f=[18,21,21,21,22,23,24,25][v.type],b=[9,10,11,12,13,14,14,15][v.type];for(const y of [-b+5,b-5]){ellipse(g,(f-2.5)*VEHICLE_SCALE,y*VEHICLE_SCALE,2.4*VEHICLE_SCALE,1.8*VEHICLE_SCALE,'#fff3c780');ellipse(g,(f-2.5)*VEHICLE_SCALE,y*VEHICLE_SCALE,1.2*VEHICLE_SCALE,1.1*VEHICLE_SCALE,'#fffce6');}}g.restore();if(!dead&&v.id!=='p'&&v.hp<v.max){const z=VEHICLE_SIZES_V56[v.type],w=24*z,y=v.y-24*z;g.fillStyle='#14222bde';g.fillRect(v.x-w/2,y,w,4);g.fillStyle=v.hp/v.max<=.15?'#f86e59':'#e7a36f';g.fillRect(v.x-w/2+1,y+1,(w-2)*clamp(v.hp/v.max,0,1),2)}}
// Cached understory: low foliage is passable and never masks solid boundaries.
function paintUnderstory(g,ox,oy){if(level===3||level===6||level===5)return;for(const o of world.nearby(ox+C/2,oy+C/2,C/2+75)){if(o.kind!=='tree')continue;let r=rng(world.seed^Math.floor(o.x*211+o.y*43)),count=level===1?13:7;for(let j=0;j<count;j++){let a=r()*TAU,d=o.r+8+r()*25,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d;if(world.road(x,y)||world.trail(x,y)||world.water(x,y)||!world.safe(x,y,3))continue;let z=2+r()*4;ellipse(g,x+1,y+2,z*1.6,z*.85,'#24482e45');for(let k=0;k<3;k++){let xx=x+(k-1)*z*.8,yy=y-(k%2)*z*.45;ellipse(g,xx,yy,z,z*.65,k===1?'#8da95a':'#507942');ellipse(g,xx-z*.2,yy-z*.2,z*.52,z*.29,'#c0cf7865')}}}}
function objectV5(g,o){if(o.kind!=='tree'||!(level===5||o.style===3)||level===3){objectV4(g,o);return}let {x,y,r}=o,rr=rng(world.seed^Math.floor(x*97+y*131)),snow=level===5;ellipse(g,x+r*.5,y+r*.5,r*1.3,r*.59,'#142e2849');g.fillStyle='#68513b';g.fillRect(x-1.8,y-r*.15,3.6,r*.8);for(let k=0;k<6;k++){let yy=y+r*.18-k*r*.29,w=r*(1.08-k*.145),top=yy-r*.88;poly(g,[[x-w,yy+r*.25],[x-w*.55,yy-r*.12],[x,top],[x+w*.56,yy-r*.12],[x+w,yy+r*.25],[x,yy+r*.44]],snow?'#31565a':'#234e37');poly(g,[[x-w,yy+r*.25],[x,top],[x,yy+r*.44]],snow?'#628b8a':'#4f8045');poly(g,[[x-w*.78,yy+r*.11],[x,top],[x+w*.19,yy+r*.08],[x-w*.13,yy+r*.19]],snow?'#dce9e7d9':'#8eac5f90');for(let n=0;n<6;n++){let dx=(rr()-.5)*w*1.4,dy=yy+rr()*.22*r;g.strokeStyle=snow?'#c4e0df78':'#b4c77c50';g.lineWidth=.65;g.beginPath();g.moveTo(x+dx,dy);g.lineTo(x+dx+(dx<0?-2:2),dy+2);g.stroke()}}}

// V74: baked gun sleeve, rim and dark bore. No new per-frame draw calls.
function weaponFinishV74(g,f,heavy){
 g.save();for(const y of heavy?[-3,3]:[0]){
  const sleeve=g.createLinearGradient(0,y-2.1,0,y+2.1);sleeve.addColorStop(0,'#a4b1b2');sleeve.addColorStop(.28,'#53666c');sleeve.addColorStop(.7,'#2a393f');sleeve.addColorStop(1,'#142229');
  g.fillStyle=sleeve;g.fillRect(f-9,y-2.1,5,4.2);g.fillStyle='#b6c4c2';g.fillRect(f-8.8,y-1.9,.7,3.5);
  g.fillStyle='#63777e';g.fillRect(f+4.5,y-2.4,1.5,4.8);g.fillStyle='#10191e';g.fillRect(f+5.3,y-1.25,.9,2.5);
 }g.restore();
}

// V75: fine baked chassis material details, no extra draw calls during driving.
function chassisFinishV75(g,v,f,b,col){
 g.save();const x=-f+4,w=Math.min(8,f*.38),h=Math.min(3,b*.26);
 for(const y of [-b*.61,b*.61]){g.fillStyle='#17252b99';g.fillRect(x,y-h/2,w,h);g.fillStyle='#9daaa788';for(let i=1;i<w-1;i+=1.8)g.fillRect(x+i,y-h/2+.5,.5,h-1);}
 if(v.type>=4){for(const y of [-b*.77,b*.77]){g.strokeStyle=shade(col,.65);g.lineWidth=.45;g.beginPath();g.moveTo(-f+12,y);g.lineTo(-f+17,y);g.stroke();g.fillStyle='#c0cac0aa';g.fillRect(-f+12,y-.8,.65,.65);g.fillRect(-f+16,y-.8,.65,.65);}}g.restore();
}

// Fine static trim: baked into the existing chassis sprite, no extra animation draw calls.
function chassisFinishV76(g,v,f,b,col){
 g.save();
 for(const x of [-f*.63,f*.57])for(const side of [-1,1]){
  const y=side*(b+3.1);g.strokeStyle='#75868a75';g.lineWidth=.42;
  for(let k=-3;k<=3;k+=2){g.beginPath();g.moveTo(x+k-.5,y-.8);g.lineTo(x+k+.5,y+.8);g.stroke();}
 }
 for(const side of [-1,1]){
  let y=side*b*.62;g.fillStyle='#17272c';g.fillRect(f-1.8,y-1.3,1.6,2.6);g.strokeStyle='#a5b0b2';g.lineWidth=.5;g.strokeRect(f-1.8,y-.9,1.2,1.8);
  if(v.type>=4){g.fillStyle=shade(col,.77);g.fillRect(-f+2,y-1,1.8,2);g.fillStyle='#d2d9d485';g.fillRect(-f+2,y-1,.55,2);}
 }g.restore();
}

// V77: small baked bumper recesses and protective side fittings.
function chassisFinishV77(g,v,f,b,col){
 g.save();g.lineCap='round';
 for(const side of [-1,1]){const y=side*b*.68,x=f-5;
  g.fillStyle='#17262c';g.fillRect(x-1.9,y-.9,2.4,1.8);g.fillStyle='#b2c0c08c';g.fillRect(x-1.6,y-.7,1.7,.45);
  if(v.type>=6){g.strokeStyle='#15262d';g.lineWidth=.7;g.beginPath();g.moveTo(-f+7,y);g.lineTo(-f+7,y*.72);g.stroke();g.fillStyle='#b7c4c18a';g.fillRect(-f+6.7,y-.4,.55,.8);}
 }
 g.restore();
}

// V78: baked panel bevels and tow fittings, no dynamic draw calls.
function chassisFinishV78(g,v,f,b,col){
 g.save();for(const side of [-1,1]){const y=side*(b-2.1);
 g.fillStyle=shade(col,.65);g.fillRect(-f+8,y-.7,Math.max(2,f*.29),1.4);
 g.fillStyle='#d6dedc85';g.fillRect(-f+8,y-.7,Math.max(2,f*.29),.38);
 if(v.type>=4){g.strokeStyle='#1d2a31';g.lineWidth=.8;g.strokeRect(-f+3,y-1.1,2.5,2.2);g.fillStyle='#bdc6c8a0';g.fillRect(-f+2.8,y-1.2,.55,2.2);}
 }g.restore();
}

// V79: recessed side panels and fasteners, baked once per chassis/color.
function chassisFinishV79(g,v,f,b,col){
 g.save();for(const side of [-1,1]){const y=side*(b-3.1),x=-f+9,len=Math.max(3,f*.32);
 g.fillStyle='#16282e';g.fillRect(x,y-.8,len,1.6);g.fillStyle=shade(col,1.18);g.fillRect(x+.4,y-.55,len-.8,.5);
 if(v.type>=4){for(let i=0;i<3;i++){let xx=x+1+i*(len-2)/2;g.fillStyle='#17242b';g.fillRect(xx-.4,y-.4,.8,.8);g.fillStyle='#c1c9c2a0';g.fillRect(xx-.25,y-.55,.45,.35);}}
 }g.restore();
}

// V80: embossed hood/roof panels, vents, armoured hatches and recessed wheel hubs.
function chassisFinishV80(g,v,f,b,col){g.save();g.lineJoin='round';
 const heavy=v.type>=6;
 for(const side of [-1,1]){const y=side*b*.70;let gr=g.createLinearGradient(12,y-1.8,12,y+1.8);gr.addColorStop(0,shade(col,1.45));gr.addColorStop(.45,shade(col,.92));gr.addColorStop(1,shade(col,.50));
  poly(g,[[12,y-1.7],[f-5,y-1.2],[f-4,y+.9],[12,y+1.7]],gr,'#172b3366');
  for(let i=0;i<3;i++){g.fillStyle='#18262bba';g.fillRect(13+i*1.8,y-.6,.7,1.2);}
  for(const wx of [-f*.63,f*.57]){const wy=side*(b+1.5);g.fillStyle='#151d20';g.fillRect(wx-2.4,wy-1.15,4.8,2.3);g.fillStyle='#829097';g.fillRect(wx-1.5,wy-.65,3,1.3);g.fillStyle='#c3c8c6';g.fillRect(wx-.8,wy-.6,1.6,.45);}
 }
 if(heavy){for(const side of [-1,1]){let y=side*b*.48;let gr=g.createLinearGradient(0,y-2.2,0,y+2.2);gr.addColorStop(0,shade(col,1.45));gr.addColorStop(1,shade(col,.62));g.fillStyle='#14252b';g.fillRect(-8,y-2.5,10,5);g.fillStyle=gr;g.fillRect(-7.4,y-1.9,8.8,3.8);g.strokeStyle='#b3beb788';g.lineWidth=.5;g.strokeRect(-6.8,y-1.4,7.6,2.8);g.fillStyle='#142329';g.fillRect(-4,y-1.6,1,3.2);}}
 else{g.strokeStyle='#d6e4dd94';g.lineWidth=.65;g.beginPath();g.moveTo(-7,-b*.46);g.lineTo(-7,b*.46);g.stroke();g.strokeStyle='#182b334c';g.beginPath();g.moveTo(-5,-b*.47);g.lineTo(-5,b*.47);g.stroke();}
 g.restore();}

// V83: recessed rear deck and side protection, baked into existing sprites.
function chassisFinishV83(g,v,f,b,col){g.save();g.lineJoin='round';
 const heavy=v.type>=6;
 for(const side of [-1,1]){const y=side*b*.83,x=-f+5,len=heavy?9:7;
  const gr=g.createLinearGradient(x,y-1.4,x,y+1.4);gr.addColorStop(0,shade(col,1.35));gr.addColorStop(.45,shade(col,.78));gr.addColorStop(1,'#18262b');
  poly(g,[[x,y-1.1],[x+len,y-1.1],[x+len+1,y+.7],[x,y+1.1]],gr,'#13212799');
  g.fillStyle='#c1cdc28c';g.fillRect(x+1,y-1,len-1,.45);
  for(let k=0;k<3;k++){g.fillStyle='#18272db0';g.fillRect(x+1+k*2,y-.35,.75,.9);}
 }
 const x=-f+4,w=heavy?7:5,h=b*.65;
 g.fillStyle='#17262c';g.fillRect(x,-h/2,w,h);
 g.strokeStyle=shade(col,1.25);g.lineWidth=.5;g.strokeRect(x+.3,-h/2+.3,w-.6,h-.6);
 for(let y=-h/2+1;y<h/2-.5;y+=1.25){g.fillStyle='#899c9b';g.fillRect(x+1,y,w-2,.35);g.fillStyle='#091719';g.fillRect(x+1,y+.4,w-2,.4);}
 g.restore();}

// V84: chamfered front quarter panels and corner reinforcement, cached with the chassis.
function chassisFinishV84(g,v,f,b,col){g.save();g.lineJoin='round';
 for(const side of [-1,1]){const y=side*(b-3),x=f-10;
  const gr=g.createLinearGradient(x,y-1.5,x,y+1.5);gr.addColorStop(0,shade(col,1.45));gr.addColorStop(.5,shade(col,.95));gr.addColorStop(1,shade(col,.55));
  poly(g,[[x-2,y-1.4],[x+3,y-1.4],[x+5,y],[x+3,y+1.4],[x-2,y+1.4]],gr,'#1c2e33a0');
  g.fillStyle='#d0dbd48c';g.fillRect(x-1,y-1.2,3,.42);
  if(v.type>=4){g.fillStyle='#17252a';ellipse(g,x+2,y,.7,.7,'#17252a');ellipse(g,x+1.9,y-.2,.28,.28,'#d0d8cc');}
 }
 g.restore();}

// V92: damage is legible on the chassis, including a short, localized hit reflection.
function paintDamageV92(g,v){const ratio=clamp(v.hp/v.max,0,1),f=[18,21,21,21,22,23,24,25][v.type]*VEHICLE_SCALE,b=[9,10,11,12,13,14,14,15][v.type]*VEHICLE_SCALE;
 if(ratio>.75&&!(v.hit>0))return;g.save();g.lineCap='round';
 if(ratio<=.75){const count=ratio<=.25?5:ratio<=.5?3:1;for(let i=0;i<count;i++){const x=-f*.56+(i%3)*f*.43,y=(i%2?-1:1)*b*(.67-(i%3)*.07),len=f*(.18+(i%2)*.08);g.strokeStyle=world?.night?'#101923b0':'#202929aa';g.lineWidth=1.25*VEHICLE_SCALE;g.beginPath();g.moveTo(x,y);g.lineTo(x+len*.45,y-1.1*VEHICLE_SCALE);g.lineTo(x+len,y+.6*VEHICLE_SCALE);g.stroke();g.strokeStyle=world?.night?'#94a1a050':'#d9d9cb92';g.lineWidth=.48*VEHICLE_SCALE;g.beginPath();g.moveTo(x,y+.9*VEHICLE_SCALE);g.lineTo(x+len*.45,y-.2*VEHICLE_SCALE);g.stroke();}
  if(ratio<=.25){ellipse(g,-f*.4,0,f*.25,b*.35,'#20252655');}}
 if(v.hit>0){g.globalAlpha=clamp(v.hit/.2,0,1)*.32;ellipse(g,f*.12,-b*.37,f*.5,b*.38,'#ffe6bb');}g.restore();}

// V97: recessed tow points and protective side hardware, baked into each vehicle sprite.
function chassisFinishV97(g,v,f,b,col){g.save();g.lineJoin='round';g.lineCap='round';
 for(const side of [-1,1]){const y=side*(b-2.5),x=-f+2;
  g.fillStyle='#16262b';g.beginPath();g.roundRect(x,y-1.25,3.9,2.5,.65);g.fill();
  g.strokeStyle='#a6b3ad';g.lineWidth=.55;g.beginPath();g.moveTo(x+.7,y-.55);g.lineTo(x+2.8,y-.55);g.lineTo(x+3,y+.55);g.lineTo(x+.7,y+.55);g.stroke();
  if(v.type>=4){const xx=f-7,yy=side*(b-1.1);g.fillStyle='#223138';g.fillRect(xx-3,yy-.7,5,1.4);g.fillStyle=shade(col,1.25);g.fillRect(xx-2.6,yy-.55,4,.38);for(let k=0;k<2;k++)ellipse(g,xx-2+k*3.3,yy,.39,.39,'#a0ada7');}
  else{const xx=7,yy=side*(b*.83);g.fillStyle='#152c34';g.beginPath();g.roundRect(xx-1.3,yy-1.05,2.8,2.1,.55);g.fill();g.fillStyle='#90afbd';g.fillRect(xx-.9,yy-.65,1.9,.55);}
 }g.restore();}

// V98: wheel shoulders and hub fasteners, limited to the exposed tyre strips. Baked once per chassis.
function chassisFinishV98(g,v,f,b,col){g.save();g.lineCap='round';for(const x of [-f*.63,f*.57])for(const side of [-1,1]){const y=side*(b+2.5);g.strokeStyle='#141d20';g.lineWidth=.9;g.beginPath();g.moveTo(x-4.5,y+side*.65);g.lineTo(x+4.5,y+side*.65);g.stroke();g.strokeStyle='#89929682';g.lineWidth=.55;for(let k=-4;k<=4;k+=2){g.beginPath();g.moveTo(x+k,y-side*.85);g.lineTo(x+k+.75,y+side*.45);g.stroke();}g.strokeStyle='#c7d0cb85';g.lineWidth=.55;g.beginPath();g.moveTo(x-4,y-side*1.4);g.lineTo(x-2.8,y-side*1.4);g.stroke();}g.restore();}

// V101: inset service panels and recessed fasteners in baked chassis art.
function chassisFinishV101(g,v,f,b,col){g.save();g.lineCap='round';g.lineJoin='round';
 for(const side of [-1,1]){const y=side*(b-3.6),x=f*.47;
  g.strokeStyle='#17282e99';g.lineWidth=.75;g.beginPath();g.moveTo(x-3,y);g.lineTo(x+5,y);g.lineTo(x+7,y-side*1.7);g.stroke();
  g.strokeStyle='#d0ddd26d';g.lineWidth=.4;g.beginPath();g.moveTo(x-2.5,y-side*.55);g.lineTo(x+4.5,y-side*.55);g.stroke();
  for(const xx of [-f*.61,f*.30]){ellipse(g,xx,y,.95,.8,'#233137');ellipse(g,xx-.15,y-.24,.48,.32,'#b5c4c5');}
 }g.restore();}

// V106: roof materials and glass reflections, baked once.
function chassisFinishV106(g,v,f,b,col){g.save();for(const side of [-1,1]){const yy=side*b*.73;g.fillStyle='#1b2d35';g.fillRect(-f+3,yy-1,3,2);g.fillStyle='#9b8a6c';g.fillRect(-f+3.4,yy-.65,1.8,1.3);g.fillStyle='#e5d6ab80';g.fillRect(-f+3.4,yy-.65,1.5,.4);}
 if(v.type<6){g.strokeStyle='#cde7ef8c';g.lineWidth=.55;for(const side of [-1,1]){g.beginPath();g.moveTo(5,side*b*.63);g.lineTo(9,side*b*.49);g.stroke();}g.strokeStyle='#10232e9c';g.lineWidth=.5;g.beginPath();g.moveTo(-10,-b*.49);g.lineTo(-10,b*.49);g.stroke();}else{for(const side of [-1,1]){const y=side*b*.52,x=-f*.46;g.fillStyle='#1b292f';g.beginPath();g.roundRect(x-2,y-1.6,5,3.2,.7);g.fill();g.strokeStyle='#b2bdba99';g.lineWidth=.5;g.beginPath();g.moveTo(x-1.5,y-1);g.lineTo(x+2.5,y-1);g.stroke();}}g.restore();}

// V107: world-aligned wheel ruts, worn center grass and sparse gravel on dirt paths.
// Static bake only; subsequent road/water passes retain visual priority.
function trailWearV107(g,ox,oy){
 const paths=world.trailBoundsV75?world.trailBoundsV75.filter(q=>q.r>=ox-18&&q.l<=ox+C+18&&q.b>=oy-18&&q.t<=oy+C+18).map(q=>q.p):world.trails||[];
 const dry=level===3||level===6,snow=level===5;g.save();g.lineCap='round';
 for(const p of paths)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.1||Math.max(a.x,b.x)<ox-18||Math.min(a.x,b.x)>ox+C+18||Math.max(a.y,b.y)<oy-18||Math.min(a.y,b.y)>oy+C+18)continue;const ux=dx/d,uy=dy/d,nx=-uy,ny=ux,n=Math.max(1,Math.ceil(d/13));
  for(let j=0;j<n;j++){const t=(j+.5)/n,x=a.x+dx*t,y=a.y+dy*t;if(x<ox-16||x>ox+C+16||y<oy-16||y>oy+C+16||world.road(x,y)||world.water(x,y)||world.edgeKind(x,y))continue;const rr=rng(world.seed^Math.floor(x*521+y*227)^0x107a),len=d/n*.89;
   for(const side of [-1,1]){const xx=x+nx*5.4*side,yy=y+ny*5.4*side;g.strokeStyle=snow?'#71899346':dry?'#8e603b3a':'#78644048';g.lineWidth=2.5;g.beginPath();g.moveTo(xx-ux*len/2,yy-uy*len/2);g.lineTo(xx+ux*len/2,yy+uy*len/2);g.stroke();g.strokeStyle=snow?'#eff9f45c':'#f5dfb544';g.lineWidth=.65;g.beginPath();g.moveTo(xx+nx*side,yy+ny*side);g.lineTo(xx+nx*side+ux*len*.42,yy+ny*side+uy*len*.42);g.stroke();const off=side*(8+rr()*2);let px=x+nx*off,py=y+ny*off,z=.65+rr()*.9;ellipse(g,px+.5,py+.5,z,z*.6,'#3b423338');ellipse(g,px,py,z,z*.55,snow?'#eaf4f4a0':dry?'#e8c69a9a':'#d8cc9b9a');}
   if(!dry&&!snow&&rr()<.45){g.strokeStyle='#78854765';g.lineWidth=.65;g.beginPath();g.moveTo(x,y+1);g.lineTo(x-.8,y-1.8);g.moveTo(x,y+1);g.lineTo(x+1.2,y-1.4);g.stroke();}
  }
 }g.restore();
}

function armorFinishV163(g,v,f,b,col,dead){
 g.save();g.lineWidth=.52;g.lineCap='round';
 for(const side of [-1,1]){
  const y=side*b*.72;
  g.strokeStyle=dead?'#171d20b0':'#12252bb0';g.beginPath();g.moveTo(-f+5,y);g.lineTo(-f+9,y*.88);g.lineTo(-f+15,y*.88);g.stroke();
  if(!dead){g.strokeStyle='#e1e8dc95';g.beginPath();g.moveTo(-f+5,y-.65);g.lineTo(-f+9,y*.88-.65);g.lineTo(-f+14,y*.88-.65);g.stroke();}
  for(const x of [-f+7,f-8]){g.fillStyle='#10191e';g.beginPath();g.arc(x,y,1,0,TAU);g.fill();g.fillStyle=dead?'#69706b':'#c3d0cb';g.beginPath();g.arc(x-.23,y-.25,.48,0,TAU);g.fill();}
  for(const x of [-f*.63,f*.57]){const yy=side*(b+2.5);g.fillStyle='#162128';g.fillRect(x-4.5,yy-.35,9,.7);g.fillStyle='#8a969b';g.fillRect(x-1.3,yy-.45,2.6,.9);}
 }g.restore();
}

// V183: moving tread highlights confined to the exposed outer tyre strip.
function paintWheelTread183(g,v){
 const phase=wheelMotion183.get(v)?.phase||0, f=[18,21,21,21,22,23,24,25][v.type], b=[9,10,11,12,13,14,14,15][v.type], z=VEHICLE_SCALE;
 g.fillStyle=world?.night?'#71818a88':'#8b9a9b99';
 for(const x of [-f*.63,f*.57])for(const side of [-1,1]){
  const y=(side>0?b+2.5:-b-3.7)*z;
  for(let q=-4+phase;q<4;q+=3)g.fillRect((x+q)*z,y,.65*z,1.15*z);
 }
}
