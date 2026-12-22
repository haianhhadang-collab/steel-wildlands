'use strict';
// V21: finite, local resupply decisions. Health has precedence when critically damaged;
// when no weapon has ammunition, choose usable ammunition rather than repair.
function chooseSupplyV21(e,empty,low,rangedOnly=false){
 let best=null,score=Infinity,repair=null,repairDist=Infinity;
 for(const it of items){
  if(!it.ready)continue;
  if(rangedOnly&&it.kind>=2){if(low&&it.kind===3){let d=dist(e,it);if(d<repairDist){repairDist=d;repair=it;}}continue;}
  const health=it.kind===3;
  if(health?(!low||empty):!(e.caps[it.kind]>0&&e.ammo[it.kind]<(empty?e.caps[it.kind]:e.caps[it.kind]*.25)))continue;
  let d=dist(e,it),s=d+(health?0:low&&!empty?260:0);if(e.ai==='supply'&&e.goal&&dist(e.goal,it)<1)s-=Math.min(65,d*.25);
  // Prefer nearby usable supplies; avoid repeated path searches in the decision loop.
  if(s<score){score=s;best=it;}
 }
 return best||repair;
}
// V81: a bounded shortlist of usable supplies, with soft congestion penalties.
// A spent crate is a fallback only when no matching ready crate remains.
// V83: transient per-vehicle progress monitor, without changing saved data.
const supplyProgressV83=new WeakMap();
function supplyKeyV83(it){return `${it.kind}:${it.x}:${it.y}`;}
// V84: measure remaining distance along the active route as well as straight-line progress.
// Only trust a route that actually belongs to this supply target.
function supplyRouteRemainingV84(e,crate){
 const path=e.path;if(!Array.isArray(path)||!path.length||!e.routeGoal47||dist(e.routeGoal47,crate)>12)return Infinity;
 let d=0,prev=e;for(const q of path){d+=dist(prev,q);prev=q;}return d+dist(prev,crate);
}
function supplyRetryV83(e){
 let st=supplyProgressV83.get(e);if(!st||st.world!==world){st={world,blocked:new Map(),key:null};supplyProgressV83.set(e,st);}
 for(const [k,t] of st.blocked)if(t<=elapsed)st.blocked.delete(k);
 const target=e.supplyTarget81,crate=target&&items.find(it=>supplyKeyV83(it)===supplyKeyV83(target));
 if(!crate){st.key=null;return st.blocked;}
 const key=supplyKeyV83(crate),d=dist(e,crate),route=supplyRouteRemainingV84(e,crate),waiting=!crate.ready&&d<=28&&world.clear(e,crate,0,true);
 if(st.key!==key||waiting){st.key=key;st.best=d;st.bestRoute=route;st.path=e.path;st.since=elapsed;}
 else{
  // V85: a newly computed route may be longer or shorter without any movement.
  // Rebase its distance, but never reset the stall timer solely because of replanning.
  if(st.path!==e.path){st.path=e.path;st.bestRoute=route;}
  if(d<st.best-24||route<st.bestRoute-24&&Number.isFinite(st.bestRoute)){
   st.best=Math.min(st.best,d);st.bestRoute=Math.min(st.bestRoute,route);st.since=elapsed;
  }else{
   if(!Number.isFinite(st.bestRoute)&&Number.isFinite(route))st.bestRoute=route;
   if(elapsed-st.since>=8){st.blocked.set(key,elapsed+12);st.key=null;}
  }
 }
 return st.blocked;
}
// V173: rank usable crates by reachable path length, readiness and observed pressure.
// Two expensive route probes per decision, reuse the selected path immediately.
const supplyPlan173=new WeakMap();
// V176: do not camp on a spent crate in a recently observed dangerous area.
// Uses remembered observation only; never reads the hidden player's position.
function unsafeSpent176(e,it){
 return !it.ready&&it.timer>2.5&&pressuredV81(e)&&e.lastSeen&&
  dist(it,e.lastSeen)<220&&combatSightV146(e.lastSeen,it);
}
function safeSupplyShelter178(e){
 return !!(e.lastSeen&&dist(e,e.lastSeen)>=155&&!combatSightV146(e.lastSeen,e)&&world.safe(e.x,e.y,driveRadiusV113(e)+.25));
}
function safeSupplyWait173(e){
 if(!pressuredV81(e)||!e.lastSeen||safeSupplyShelter178(e))return null;
 const rad=Math.max(13,driveRadiusV113(e)+2),away=ang(e.lastSeen,e);
 if(e.goal&&!e.supplyTarget81&&dist(e,e.goal)>25&&dist(e.goal,e.lastSeen)>dist(e,e.lastSeen)&&!combatSightV146(e.lastSeen,e.goal)&&routeLegClearV140(world,e,e.goal,rad)&&!recoveryBlockerV167(e,e.goal))return e.goal;
 let best=null,bestScore=Infinity;
 for(const offset of [0,.7,-.7,1.4,-1.4]){
  const a=away+offset,q={x:e.x+Math.cos(a)*100,y:e.y+Math.sin(a)*100};
  if(!world.safe(q.x,q.y,rad)||!routeLegClearV140(world,e,q,rad)||recoveryBlockerV167(e,q))continue;
  // Prefer verified shelter from the last observed position; never use hidden player coordinates.
  const score=(combatSightV146(e.lastSeen,q)?110:0)+Math.abs(offset)*20;
  if(score<bestScore){best=q;bestScore=score;}
 }return best;
}
function chooseSupplyV81(e,mode){
 supplyPlan173.delete(e);
 const blocked=supplyRetryV83(e),candidates=[],rad=Math.max(13,driveRadiusV113(e)+2);
 for(const it of items){
  if(mode==='health'?it.kind!==3:it.kind>1||e.ammo[it.kind]>=Math.ceil(e.caps[it.kind]*.65))continue;
  const key=supplyKeyV83(it);if(blocked.has(key)||unsafeSpent176(e,it))continue;
  const d=dist(e,it);let penalty=0;
  if(pressuredV81(e)&&e.lastSeen){const here=dist(e,e.lastSeen),there=dist(it,e.lastSeen);penalty+=Math.max(0,here-there)*.85+Math.max(0,200-there)*.65;}
  // A safe crate about to respawn can be more useful than a distant ready one.
  const soon=!it.ready&&it.timer<=2.5&&!(pressuredV81(e)&&e.lastSeen&&dist(it,e.lastSeen)<220&&combatSightV146(e.lastSeen,it));
  if(!it.ready)penalty+=Math.max(0,it.timer)*95+(soon?35:180);
  if(e.supplyTarget81&&dist(e.supplyTarget81,it)<1&&it.ready)penalty-=Math.min(55,d*.20);
  for(const ally of enemies){if(ally===e||!ally.alive||ally.ai!=='supply'||!ally.supplyTarget81||ally.supplyTarget81.kind!==it.kind||dist(ally.supplyTarget81,it)>=1)continue;
   const ad=dist(ally,it),ah=ally.hp/ally.max,eh=e.hp/e.max;
   // A lower-need vehicle yields its preferred target to a nearby urgent claimant;
   // not a hard reservation, so the only reachable crate remains usable.
   const urgent=it.kind===3?ah<eh-.06:rangedEmptyV81(ally)&&!rangedEmptyV81(e);
   const selfUrgent=it.kind===3?eh<ah-.06:rangedEmptyV81(e)&&!rangedEmptyV81(ally);
   if(urgent&&ad<=d+180)penalty+=360;
   else if(!selfUrgent&&(ad<d*.85||(Math.abs(ad-d)<10&&ally.id<e.id)))penalty+=220;
  }
  candidates.push({it,d,penalty,soon,cost:d+penalty});
 }
 let probes=0;
 for(const pool of [candidates.filter(c=>c.it.ready||c.soon),candidates.filter(c=>!c.it.ready&&!c.soon)]){
  pool.sort((a,b)=>a.cost-b.cost);let best=null,score=Infinity;
  for(const c of pool.slice(0,6)){
   if(c.cost>=score)break;let path=null,length=Infinity;
   if(routeLegClearV140(world,e,c.it,rad)){path=[{x:c.it.x,y:c.it.y}];length=c.d;}
   else if(e.routeGoal47&&dist(e.routeGoal47,c.it)<1&&e.path.length&&!e.failedRouteV77&&routeLegClearV140(world,e,e.path[0],rad)){
    path=e.path;length=supplyRouteRemainingV84(e,c.it);
   }else if(probes<2){probes++;path=world.path(e,c.it);if(!path.length||dist(path.at(-1),c.it)>1){blocked.set(supplyKeyV83(c.it),elapsed+8);continue;}length=0;let prev=e;for(const q of path){length+=dist(prev,q);prev=q;}}
   if(!path||!Number.isFinite(length))continue;
   let value=length+c.penalty;if(value<score){score=value;best={it:c.it,path};}
  }
  if(best){supplyPlan173.set(e,best);return best.it;}
 }
 return null;
}
// Deterministic natural details are generated once into each static tile.
// World-space seed and padded sampling keep patterns aligned across tile seams.
function naturalGroundV21(g,ox,oy){
 const dry=level===3||level===6,snow=level===5;
 g.save();g.lineCap='round';
 for(let j=Math.floor((oy-20)/52);j<=Math.floor((oy+C+20)/52);j++)for(let i=Math.floor((ox-20)/52);i<=Math.floor((ox+C+20)/52);i++){
  let r=rng(world.seed^Math.imul(i+193,21893)^Math.imul(j+83,73243)),x=i*52+r()*52,y=j*52+r()*52;
  if(r()<.42||!world.safe(x,y,5)||world.road(x,y)||world.trail(x,y))continue;
  let size=5+r()*9;
  if(dry||snow){
   let gr=g.createRadialGradient(x-size*.2,y-size*.2,0,x,y,size);gr.addColorStop(0,snow?'#f4ffff85':'#e9ca9b85');gr.addColorStop(1,snow?'#dce7ed00':'#80543c00');ellipse(g,x,y,size,size*.55,gr);
   g.strokeStyle=snow?'#6d8f9b42':'#80593b48';g.lineWidth=.8;g.beginPath();g.moveTo(x-size*.5,y);g.quadraticCurveTo(x,y-size*.36,x+size*.72,y-size*.08);g.stroke();continue;
  }
  ellipse(g,x,y,size,size*.62,'#375b2830');
  for(let k=0;k<5;k++){
   let xx=x+(r()-.5)*size*1.5,yy=y+(r()-.5)*size*.85;
   if(world.road(xx,yy)||world.water(xx,yy)||world.trail(xx,yy))continue;
   let len=3+r()*5;g.strokeStyle=k%2?'#d0df8f9a':'#315e3690';g.lineWidth=.8;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx-1,yy-len*.6,xx+(r()-.5)*5,yy-len);g.stroke();
   if(k===2&&r()<.46){ellipse(g,xx,yy-len,1.8,1.6,level===1?'#e4d0ed':'#f5e8bf');ellipse(g,xx,yy-len,.65,.65,'#c5a34d');}
  }
 }
 g.restore();
}
// Prioritize missing visible tiles nearest to the player; keep a small fallback cache.
// Fallbacks are cached in world coordinates so slow frames do not rebuild them repeatedly.
function previewWorld172(){
 if(world.preview172)return world.preview172;
 const d=.72,c=document.createElement('canvas');c.width=Math.round(W*d);c.height=Math.round(H*d);const g=c.getContext('2d',{alpha:false});g.scale(c.width/W,c.height/H);
 g.fillStyle=patternV29(g,'land');g.fillRect(0,0,W,H);
 for(const v of world.rivers){const pts=[];for(let y=-12;y<=H+12;y+=12)pts.push({x:world.riverX(v,y),y});line(g,pts,level===5?'#c5d9d8':'#b7b08a',v.width*2+15);riverBandV10(g,v,pts,world.m[4]);}
 for(const l of world.lakes){lakeFillV9(g,l,1.06,'#acb18a');lakeFillV9(g,l,1,world.m[4]);}
 for(const path of world.trails||[])line(g,path,level===5?'#c5d3d3':'#bca676',22);
 if(world.geometry){for(const r of world.geometry.routes){line(g,r.points,'#bcb594',r.half*2+12);line(g,r.points,'#505963',r.half*2);g.setLineDash([15,16]);line(g,r.points,'#ded8b4',1.5);g.setLineDash([]);}for(const b of world.geometry.bridges){for(const side of [-1,1]){g.fillStyle='#c4c0a9';g.fillRect(b.x-b.v.width-35,b.y+side*51-2,b.v.width*2+70,4);}}}else{for(const y of world.roadsY){g.fillStyle='#505963';g.fillRect(0,y-45,W,90);}for(const x of world.roadsX)for(let y=0;y<H;y+=8)if(!world.water(x,y))g.fillRect(x-39,y,78,8);}
 for(const o of [...world.objects].sort((a,b)=>a.y-b.y)){if(o.shrubV99){ellipse(g,o.x,o.y,o.r,o.r*.6,'#547b41');continue;}objectDraw(g,{...o,style:Math.abs(o.style||0)%5});}
 paintBordersV17(g,0,0,W,H,true,true);paintEdgeWarningsV17(g,0,0,W,H);world.preview172=c;return c;
}
function fallbackTileV21(ix,iy){const cache=world.fallbackTilesV21||(world.fallbackTilesV21=new Map()),key=ix+','+iy;if(cache.has(key))return cache.get(key);const c=document.createElement('canvas'),density=qualityProfileV22().tile;c.width=c.height=Math.round(C*density);const g=c.getContext('2d',{alpha:false});g.scale(density,density);g.translate(-ix*C,-iy*C);drawTerrainFallback(g,ix,iy);cache.set(key,c);return c;}
function readyTile172(c){return c?.complete172===true&&c.density169>=tileDensityV22();}
function trimTerrain169(visible){
 const budget=(qualityProfileV22().cache+24)*1048576,groups=[world.fallbackTilesV21,world.mobileTreeAtlas170,world.coverSprites,world.artSpritesV30?.entries,world.woodlandAtlasV41?.entries,world.cache].filter(Boolean);
 const size=v=>{const c=v?.c||v;return (c?.width||0)*(c?.height||0)*4;};let bytes=size(world.preview172);for(const m of groups)for(const v of m.values())bytes+=size(v);
 for(const m of groups){for(const [k,v] of m){if(bytes<=budget)break;if((m===world.cache||m===world.fallbackTilesV21)&&visible.has(k))continue;bytes-=size(v);m.delete(k);if(m===world.artSpritesV30?.entries)world.artSpritesV30.bytes=Math.max(0,world.artSpritesV30.bytes-(v.bytes||0));}}
 world.cacheBytes172=bytes;
}
function paintVisibleTilesV21(left,top,right,bottom,z){
 const tiles=[];for(let y=Math.max(0,Math.floor(top/C));y<=Math.min(Math.ceil(H/C)-1,Math.floor(bottom/C));y++)for(let x=Math.max(0,Math.floor(left/C));x<=Math.min(Math.ceil(W/C)-1,Math.floor(right/C));x++){const key=x+','+y;tiles.push({x,y,key,d:(x*C+C/2-player.x)**2+(y*C+C/2-player.y)**2});}
 world.visibleTileCount103=tiles.length;world.visibleKeys169=new Set(tiles.map(t=>t.key));const preview=previewWorld172();
 // First frame only: prepare local high-quality fallback images; never repeat in the live loop.
 if(!world.initialArt172){world.initialArt172=true;for(const t of tiles)fallbackTileV21(t.x,t.y);}
 const missing=tiles.filter(t=>!world.cache.has(t.key)).sort((a,b)=>Number(!!world.fallbackTilesV21?.has(a.key))-Number(!!world.fallbackTilesV21?.has(b.key))||a.d-b.d);
 const stale=tiles.filter(t=>world.cache.has(t.key)&&!readyTile172(world.cache.get(t.key))).sort((a,b)=>a.d-b.d);
 const job=world.tileJob103;if(missing.length&&job&&!world.visibleKeys169.has(job.ix+','+job.iy))world.tileJob103=null;
 if(!world.tileJob103){const t=missing[0];if(t)queueTileV103(t.x,t.y);else{prefetchScenery(left,top,right,bottom);if(!world.tileJob103&&stale.length)queueTileV103(stale[0].x,stale[0].y);}}
 for(const t of tiles){let c=world.cache.get(t.key)||world.fallbackTilesV21?.get(t.key);if(c){if(world.cache.has(t.key)){world.cache.delete(t.key);world.cache.set(t.key,c);}drawTileV11(ctx,c,t.x,t.y,left,top,z);}else{const a=scale*z,x0=Math.round((t.x*C-left)*a),y0=Math.round((t.y*C-top)*a),x1=Math.round(((t.x+1)*C-left)*a),y1=Math.round(((t.y+1)*C-top)*a);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(preview,t.x*C*preview.width/W,t.y*C*preview.height/H,C*preview.width/W,C*preview.height/H,x0,y0,x1-x0,y1-y0);ctx.restore();}}
 trimTerrain169(world.visibleKeys169);
}

// V65: seeded, stratified supplies. All candidates belong to the connected nav component.
// Alternate roadside and woodland preference, without making either a hard requirement.
function placeSuppliesV65(w,vehicles){
 const rr=rng(w.seed^0x65a19e37),out=[],pool=w.q.map(k=>({x:(k%NX+.5)*NAV,y:(Math.floor(k/NX)+.5)*NAV})).filter(p=>w.safe(p.x,p.y,26)&&vehicles.every(v=>dist(p,v)>=55)).map(p=>({...p,road:w.road(p.x,p.y),jitter:rr()*110}));
 const spacing=p=>out.every(v=>dist(p,v)>=75);
 for(let cell=0;cell<16;cell++){let cx=(cell%4+.5)*W/4,cy=(Math.floor(cell/4)+.5)*H/4;
  for(let j=0;j<4;j++){let kind=(j+cell)%4,road=(kind+cell)%2===0,tx=cx+(j%2-.5)*W/8,ty=cy+(Math.floor(j/2)-.5)*H/8;let best=null,score=Infinity;
   for(let p of pool){let own=Math.floor(p.x/(W/4))===cell%4&&Math.floor(p.y/(H/4))===Math.floor(cell/4);let d=Math.hypot(p.x-tx,p.y-ty)+(p.road===road?0:180)+p.jitter+(own?0:3000);if(d<score&&spacing(p)){best=p;score=d;}}
   if(best)out.push({x:best.x,y:best.y,id:cell*4+j,kind,ready:true,timer:0});
  }
 }return out;
}

// One world-scoped cooperative detailed tile job. The previous world is never resumed.
function queueTileV103(ix,iy){if(!world||readyTile172(world.cache.get(ix+','+iy)))return;const j=world.tileJob103;if(!j)world.tileJob103={ix,iy,density:tileDensityV22(),steps:bakeStepsV103(ix,iy)};}
function runTileWorkV103(budget){const w=world,j=w?.tileJob103;if(!j)return;if(j.density!==tileDensityV22()||readyTile172(w.cache.get(j.ix+','+j.iy))){w.tileJob103=null;return;}if(budget<.4)return;const end=performance.now()+budget;let n=0;do{if(j.steps.next().done){w.tileJob103=null;break;}}while(++n<8&&performance.now()<end);}
