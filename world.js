'use strict';
const W=4320,H=3600,C=360,NAV=60,NX=W/NAV,NY=H/NAV,TAU=Math.PI*2;
const MOBILITY_RADIUS_V113=16;
const MAPS=[['Green Valley','Thung lũng xanh','#779b50','#a6bd70','#3b8fa0',12],['Emerald Forest','Rừng ngọc lục bảo','#426f47','#789c55','#398f91',16],['Liberty City','Thành phố tự do','#7c9390','#a9ad9c','#527f98',20],['Golden Desert','Hoang mạc vàng','#c59b61','#e0bd7a','#38a0a3',24],['Azure Archipelago','Quần đảo xanh','#77a06c','#bfd191','#3fabbc',28],['Frostland','Miền băng tuyết','#b4c9cc','#e5e9e5','#648ba4',32],['Red Canyon','Hẻm núi đỏ','#ad7453','#d49b72','#3d829a',36],['Iron Frontier','Biên giới thép','#6b825c','#acac7c','#4c8e9f',40]];
const TYPES=[['Scout','Trinh sát',1.35,45,40,0,0,'#d4aa57'],['Sport','Thể thao',1.25,60,60,1,0,'#cf5c4c'],['Interceptor','Truy kích',1.15,80,100,2,1,'#b56598'],['Combat','Chiến đấu',1,100,150,3,3,'#4896a6'],['Offroad','Địa hình',.95,110,120,2,3,'#79915a'],['Ambush','Phục kích',.85,85,70,2,8,'#7d8651'],['Firepower','Hỏa lực mạnh',.75,140,200,6,5,'#d08b42'],['Armored','Bọc thép',.6,220,250,8,8,'#78828f']];
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);const ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);const ad=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

// V8: one seeded polyline geometry for visuals, road speed, bridge safety and navigation.
const ROUTE_STEP=20;
function organicRoads(seed,level,roadsX,roadsY,rivers,routeVersion=12){
 const soft=routeVersion>=13;
 const r=rng(seed^0x8d1a9f31), routes=[], riverX=(v,y)=>v.x+Math.sin(y/v.freq+v.phase)*v.amp;
 const smooth=t=>{t=clamp(t,0,1);return soft?t*t*t*(10+t*(-15+6*t)):t*t*(3-2*t)};
 const style=[1,1.14,.73,1.12,1.05,.88,1.15,.92][level];
 function add(axis,half,fn,trim=0){const length=axis==='h'?W:H;let points=[];for(let u=0;u<=length;u+=ROUTE_STEP){let v=fn(u);points.push(axis==='h'?{x:u,y:v}:{x:v,y:u})}if(trim&&axis==='v'){let h=routes.filter(p=>p.axis==='h').at(trim<0?0:-1), best=0,err=Infinity;for(let i=0;i<points.length;i++){let p=points[i],q=h.points[clamp(Math.round(p.x/ROUTE_STEP),0,h.points.length-1)],e=Math.abs(p.y-q.y);if(e<err){err=e;best=i}}if(err<35&&best>4&&best<points.length-5)points=trim<0?points.slice(best):points.slice(0,best+1)}let start=axis==='h'?points[0].x:points[0].y;let xs=points.map(p=>p.x),ys=points.map(p=>p.y);routes.push({axis,half,start,points,minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)})}
 const bridges=[];
 for(let i=0;i<roadsY.length;i++){
  // Align bridge deck with a navigation-cell centre; leave only short straight sections over water.
  let base=roadsY[i]+30, a=(105+r()*115)*style,b=(45+r()*70)*style,phase=r()*TAU,phase2=r()*TAU,f=590+r()*400,f2=290+r()*210;
  if(soft){b*=.72;f2*=1.25;}
  let crossings=rivers.map(v=>({x:riverX(v,base),y:base,span:v.width+85,v}));bridges.push(...crossings);
  add('h',54,x=>{let factor=1;for(let c of crossings)factor=soft?factor*smooth((Math.abs(x-c.x)-c.span)/460):Math.min(factor,smooth((Math.abs(x-c.x)-c.span)/270));return base+factor*Math.min(1,(base-95)/(a+b),(H-95-base)/(a+b))*(a*Math.sin(x/f+phase)+b*Math.sin(x/f2+phase2))});
 }
 // Longitudinal routes sit within dry corridors, following river bends rather than crossing water.
 let sorted=[...rivers].sort((a,b)=>a.x-b.x), groups=Array.from({length:sorted.length+1},()=>[]);
 for(let x of roadsX)groups[sorted.filter(v=>x>v.x).length].push(x);
 for(let j=0;j<groups.length;j++)for(let i=0;i<groups[j].length;i++){
  let n=groups[j].length, frac=(i+.5)/n, phase=r()*TAU,p2=r()*TAU, f=410+r()*490, f2=220+r()*180;
  add('v',43,y=>{let lo=j?riverX(sorted[j-1],y)+sorted[j-1].width+112:100,hi=j<sorted.length?riverX(sorted[j],y)-sorted[j].width-112:W-100;
   let sway=(.18*Math.sin(y/f+phase)+(soft?.045:.07)*Math.sin(y/(soft?f2*1.25:f2)+p2))*style/n;return lo+(hi-lo)*clamp(frac+sway,.07,.93)},i>0&&r()<(level===2?.4:.85)?(r()<.5?-1:1):0);
 }
 function near(x,y,extra=0,axis=null){for(let route of routes){if(axis&&route.axis!==axis)continue;let limit=route.half+extra;if(x<route.minX-limit||x>route.maxX+limit||y<route.minY-limit||y>route.maxY+limit)continue;
  let u=route.axis==='h'?x:y, cross=route.axis==='h'?y:x, ps=route.points,k=clamp(Math.floor((u-route.start)/ROUTE_STEP),0,ps.length-2);let cv=route.axis==='h'?'y':'x', t=clamp((u-route.start)/ROUTE_STEP-k,0,1), center=ps[k][cv]*(1-t)+ps[k+1][cv]*t;
  if(Math.abs(cross-center)>limit*2+25)continue;
  // Exact point-to-segment distance; bounded search because the route is monotone on its axis.
  let radius=Math.ceil(limit/ROUTE_STEP)+1;
  for(let i=Math.max(0,k-radius);i<=Math.min(ps.length-2,k+radius);i++){let a=ps[i],b=ps[i+1],dx=b.x-a.x,dy=b.y-a.y,z=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1);if((x-a.x-z*dx)**2+(y-a.y-z*dy)**2<limit*limit)return true}
 }return false}
 return {routes,bridges,near};
}
function lakeRadius(l,a){return l.shape? .90+.07*Math.sin(a*3+l.shape[0])+.035*Math.cos(a*5+l.shape[1])+.025*Math.sin(a*2+l.shape[2]):1}
function lakeContains(l,x,y){let dx=(x-l.x)/l.rx,dy=(y-l.y)/l.ry;return l.shape?Math.hypot(dx,dy)<lakeRadius(l,Math.atan2(dy,dx)):dx*dx+dy*dy<1}
function riverHalf(v,y){return v.bankPhase===undefined?v.width:v.width*(.79+.13*Math.sin(y/v.bankFreq+v.bankPhase)+.08*Math.sin(y/(v.bankFreq*.43)+v.bankPhase2))}
// V17: deterministic irregular natural border. The same sampled profile drives physics and art.
const EDGE_STEP=24;
function naturalBordersV17(seed,level){
 const r=rng(seed^0x17b0de25),types=[['forest','river','cliff','forest'],['forest','forest','river','cliff'],['river','cliff','forest','river'],['cliff','abyss','cliff','river'],['sea','sea','cliff','forest'],['cliff','forest','abyss','river'],['abyss','cliff','river','abyss'],['forest','cliff','river','abyss']][level],shift=Math.floor(r()*4),edges=[];
 for(let side=0;side<4;side++){let kind=types[(side+shift)%4],length=side%2?H:W,phase=r()*TAU,p2=r()*TAU,p3=r()*TAU,base=kind==='sea'?210:kind==='forest'?160:kind==='river'?155:170,points=[];for(let u=0;u<=length;u+=EDGE_STEP){let depth=clamp(base+46*Math.sin(u/(240+rFixed(side)*50)+phase)+26*Math.sin(u/105+p2)+11*Math.sin(u/49+p3),95,265);points.push(depth)}
  const e={side,kind,length,points,max:Math.max(...points),features:[]};
  for(let u=12;u<length;u+=kind==='forest'?18:32){let jitter=(r()-.5)*18,uu=clamp(u+jitter,0,length),d=edgeDepthV17(e,uu),size=kind==='forest'?15+r()*17:8+r()*13;for(let j=0;j<(kind==='forest'?3:2);j++)e.features.push({u:uu+(r()-.5)*10,d:d*(.16+j*.29+r()*.15),r:size*(.7+r()*.4),style:Math.floor(r()*5)})}edges.push(e);
 }
 // Impassable land takes precedence in overlapping corners, matching paint order.
 return edges.sort((a,b)=>Number(edgeSolidV17(a.kind))-Number(edgeSolidV17(b.kind))||a.side-b.side);
 function rFixed(i){return (i+1)*.27}
}
function edgeSolidV17(kind){return kind==='forest'||kind==='cliff'}
function edgeDepthV17(e,u){let i=clamp(Math.floor(u/EDGE_STEP),0,e.points.length-2),t=clamp(u/EDGE_STEP-i,0,1);return e.points[i]*(1-t)+e.points[i+1]*t}
function edgeCoordV17(e,u,d){return e.side===0?{x:u,y:d}:e.side===1?{x:W-d,y:u}:e.side===2?{x:u,y:H-d}:{x:d,y:u}}
function edgeKindV17(edges,x,y,rad=0){if(!edges.length)return null;if(x>280+rad&&x<W-280-rad&&y>280+rad&&y<H-280-rad)return null;let kind=null;for(let e of edges){let u=e.side%2?y:x,d=e.side===0?y:e.side===1?W-x:e.side===2?H-y:x;if(d<=edgeDepthV17(e,u)+rad)kind=e.kind}return kind}
// V76: exact first segment contact with circular collision shapes and piecewise-linear borders.
function circleContactV76(a,dx,dy,len2,x,y,r){
 const ox=a.x-x,oy=a.y-y,c=ox*ox+oy*oy-r*r;
 if(c<=0)return 0;if(len2<=0)return Infinity;
 const dot=ox*dx+oy*dy,disc=dot*dot-len2*c;
 if(dot>=0||disc<0)return Infinity;
 const u=c/(-dot+Math.sqrt(disc));return u<=1?u:Infinity;
}
// V117: the rock ground polygon follows the same seeded base as the painter.
function rockFootV117(o,seed,lv){const {x,y,r}=o;let rr,n,rot=0,lo,span,sy,skip=0;
 if(o.scaleV27===3){rr=rng(seed^Math.floor(x*109+y*433));rot=rr()*TAU;rr();rr();n=12;lo=.80;span=.21;sy=.79;skip=2;}
 else if(r>=18){rr=rng(seed^Math.floor(x*109+y*433));rot=rr()*TAU;rr();rr();n=14;lo=.82;span=.18;sy=.82;skip=2;}
 else if([1,3,5,6,7].includes(lv)&&o.style<=2){rr=rng(seed^Math.floor(x*917+y*131));n=10;lo=.78;span=.2;sy=.78;}
 else{rr=rng(seed^Math.floor(x*143+y*73));n=9;lo=.83;span=.17;sy=.81;}
 const points=[];for(let i=0;i<n;i++){const a=rot+i*TAU/n,k=r*(lo+rr()*span);points.push({x:x+Math.cos(a)*k,y:y+Math.sin(a)*k*sy});for(let j=0;j<skip;j++)rr();}
 return points;
}
function rockHullV117(points){const ps=points.slice().sort((a,b)=>a.x-b.x||a.y-b.y),cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);let lo=[],hi=[];for(const p of ps){while(lo.length>1&&cross(lo.at(-2),lo.at(-1),p)<=0)lo.pop();lo.push(p);}for(const p of ps.slice().reverse()){while(hi.length>1&&cross(hi.at(-2),hi.at(-1),p)<=0)hi.pop();hi.push(p);}return lo.slice(0,-1).concat(hi.slice(0,-1));}
function rockNearestV117(o,x,y){let best=Infinity,px=x,py=y,inside=true;for(const e of o.rockEdges117){const ax=x-e.x,ay=y-e.y,u=clamp(ax*e.ux+ay*e.uy,0,e.len),qx=e.x+e.ux*u,qy=e.y+e.uy*u,d=(x-qx)**2+(y-qy)**2;if(ax*e.nx+ay*e.ny>1e-8)inside=false;if(d<best){best=d;px=qx;py=qy;}}return {x:px,y:py,d:inside?0:Math.sqrt(best),inside};}
function rockTraceV117(o,a,dx,dy,len2,rad,depart){const q=rockNearestV117(o,a.x,a.y);if(q.inside)return 0;if(q.d<=rad+1e-8){if(depart&&rad-q.d<=.05&&(a.x-q.x)*dx+(a.y-q.y)*dy>=-1e-9)return Infinity;return 0;}let best=Infinity;
 for(const e of o.rockEdges117){const ax=a.x-e.x,ay=a.y-e.y,d0=ax*e.nx+ay*e.ny,dv=dx*e.nx+dy*e.ny;if(dv<0&&d0>=rad){const t=(rad-d0)/dv,u=(ax+dx*t)*e.ux+(ay+dy*t)*e.uy;if(t>=0&&t<=1&&u>=0&&u<=e.len)best=Math.min(best,t);}if(rad>0)best=Math.min(best,circleContactV76(a,dx,dy,len2,e.x,e.y,rad));}return best;}
// V115: rectangular ground footprint, independent of projected roof and shadow.
function objectDistanceV115(o,x,y){if(o.rockEdges117)return rockNearestV117(o,x,y).d;if(o.foot115){const q=o.foot115;return Math.hypot(Math.max(0,Math.abs(x-o.x)-q.x),Math.max(0,Math.abs(y-o.y)-q.y));}return Math.max(0,Math.hypot(x-o.x,y-o.y)-(o.hitR95??o.r));}
function objectSolidV115(o,x,y,rad){if(o.rockEdges117){if((x-o.x)**2+(y-o.y)**2>(o.bound117+rad)**2)return false;const q=rockNearestV117(o,x,y);return q.inside||q.d<rad;}if(o.foot115){const q=o.foot115,dx=Math.abs(x-o.x)-q.x,dy=Math.abs(y-o.y)-q.y;if(dx<0&&dy<0)return true;return Math.max(0,dx)**2+Math.max(0,dy)**2<rad*rad;}const r=rad+(o.hitR95??o.r);return (x-o.x)**2+(y-o.y)**2<r*r;}
function rectTraceV115(a,dx,dy,x,y,hx,hy){let lo=0,hi=1;for(const [p,d,c,h] of [[a.x,dx,x,hx],[a.y,dy,y,hy]]){if(Math.abs(d)<1e-12){if(Math.abs(p-c)>h)return Infinity;continue;}let u=(c-h-p)/d,v=(c+h-p)/d;if(u>v)[u,v]=[v,u];lo=Math.max(lo,u);hi=Math.min(hi,v);if(lo>hi)return Infinity;}return lo;}
function objectTraceRawV122(o,a,dx,dy,len2,rad,depart=false){if(o.rockEdges117){if(circleContactV76(a,dx,dy,len2,o.x,o.y,o.bound117+rad)>1)return Infinity;return rockTraceV117(o,a,dx,dy,len2,rad,depart);}if(!o.foot115){const r=(o.hitR95??o.r)+rad,ox=a.x-o.x,oy=a.y-o.y,c=ox*ox+oy*oy-r*r;if(depart&&c<=1e-7&&c>=-r*.10&&ox*dx+oy*dy>=0)return Infinity;return circleContactV76(a,dx,dy,len2,o.x,o.y,r);}
 const {x:hx,y:hy}=o.foot115,px=clamp(a.x,o.x-hx,o.x+hx),py=clamp(a.y,o.y-hy,o.y+hy),ox=a.x-px,oy=a.y-py,c=ox*ox+oy*oy-rad*rad;
 if(depart&&rad>0&&c<=1e-7&&c>=-rad*.10&&ox*dx+oy*dy>=0)return Infinity;
 let best=Math.min(rectTraceV115(a,dx,dy,o.x,o.y,hx+rad,hy),rectTraceV115(a,dx,dy,o.x,o.y,hx,hy+rad));if(rad>0)for(const sx of [-1,1])for(const sy of [-1,1])best=Math.min(best,circleContactV76(a,dx,dy,len2,o.x+sx*hx,o.y+sy*hy,rad));return best;
}
// V122: a pure tangency is not a blocked drive step. Keep the exact contact for real penetration.
// The microscopic tolerance only classifies contact; the collision footprint stays unchanged.
function objectTraceV115(o,a,dx,dy,len2,rad,depart=false){
 const u=objectTraceRawV122(o,a,dx,dy,len2,rad,depart);
 if(!depart||rad<=1e-7||u>1||objectSolidV115(o,a.x,a.y,rad))return u;
 return objectTraceRawV122(o,a,dx,dy,len2,rad-1e-7,false)>1?Infinity:u;
}
function borderContactRawV122(edges,a,b,rad,depart=false,escapeRadius=rad){
 const min=10+rad,maxX=W-min,maxY=H-min,dx=b.x-a.x,dy=b.y-a.y;
 // Optional navigation margin may be exited, but never move deeper into it.
 const inner=10+escapeRadius;
 if(a.x<inner||a.x>W-inner||a.y<inner||a.y>H-inner)return 0;
 if(a.x<min&&(!depart||dx<0)||a.x>maxX&&(!depart||dx>0)||a.y<min&&(!depart||dy<0)||a.y>maxY&&(!depart||dy>0))return 0;
 let best=1/0;
 if(b.x<min&&a.x>=min)best=Math.min(best,(min-a.x)/dx);if(b.x>maxX&&a.x<=maxX)best=Math.min(best,(maxX-a.x)/dx);
 if(b.y<min&&a.y>=min)best=Math.min(best,(min-a.y)/dy);if(b.y>maxY&&a.y<=maxY)best=Math.min(best,(maxY-a.y)/dy);
 if(Math.min(a.x,b.x)>280+rad&&Math.max(a.x,b.x)<W-280-rad&&Math.min(a.y,b.y)>280+rad&&Math.max(a.y,b.y)<H-280-rad)return best;
 for(const e of edges){if(!edgeSolidV17(e.kind))continue;
  const u0=e.side%2?a.y:a.x,u1=e.side%2?b.y:b.x,du=u1-u0;
  const d0=e.side===0?a.y:e.side===1?W-a.x:e.side===2?H-a.y:a.x,d1=e.side===0?b.y:e.side===1?W-b.x:e.side===2?H-b.y:b.x;
  if(Math.min(d0,d1)>280+rad)continue;
  const gap=t=>d0+(d1-d0)*t-edgeDepthV17(e,u0+du*t)-rad;
  let prev=0,g0=gap(0);if(g0<=0&&(!depart||g0<-(rad-escapeRadius)-.05))return 0;
  const cuts=[];if(du!==0){for(let k=Math.floor(Math.min(u0,u1)/EDGE_STEP)+1;k*EDGE_STEP<Math.max(u0,u1);k++){let t=(k*EDGE_STEP-u0)/du;if(t>0&&t<1)cuts.push(t);}if(du<0)cuts.reverse();}
  cuts.push(1);for(const t of cuts){if(prev>best)break;const g1=gap(t);if(g0<=0&&depart&&g1>=g0){prev=t;g0=g1;continue;}if(g1<=0){best=Math.min(best,g0<=0?prev:prev+(t-prev)*g0/(g0-g1));break;}prev=t;g0=g1;}
 }return best;
}
// Same distinction for a natural edge that only touches a segment at a polyline vertex.
function borderContactV76(edges,a,b,rad,depart=false,escapeRadius=rad){
 const u=borderContactRawV122(edges,a,b,rad,depart,escapeRadius);
 if(!depart||rad<=1e-7||u>1||escapeRadius!==rad)return u;
 return borderContactRawV122(edges,a,b,rad-1e-7,true,rad-1e-7)>1?Infinity:u;
}
function makeWorld(seed,level,routeVersion=8,legacyV85=false){const r=rng(seed),m=MAPS[level], roadsY=[420,1320,2220,3120].map(y=>y+Math.floor((r()-.5)*240/60)*60), roadsX=[300,1020,1740,2580,3300,4020].map(x=>x+Math.floor((r()-.5)*180/60)*60),rivers=(level===4?[1450,2850]:[2160]).map(x=>({x:x+(r()-.5)*250,amp:95+r()*145,phase:r()*TAU,freq:540+r()*400,width:level===4?125:level===6?105:75+r()*30}));if(routeVersion>=4){let wr=rng(seed^0x472ac3);for(let v of rivers){v.width*=1.23;v.bankPhase=wr()*TAU;v.bankPhase2=wr()*TAU;v.bankFreq=240+wr()*260}}const geometry=routeVersion>=2?organicRoads(seed,level,roadsX,roadsY,rivers,routeVersion):null;const lakes=[];for(let i=0;i<(routeVersion>=3?36:level===1||level===5?8:level===3?3:5)&&(routeVersion<3||lakes.length<(level===1||level===5?4:level===3?2:3));i++){let x=500+r()*(W-1000),y=250+r()*(H-500);if(geometry?geometry.near(x,y,220):roadsX.some(v=>Math.abs(v-x)<250)||roadsY.some(v=>Math.abs(v-y)<220))continue;let l={x,y,rx:90+r()*80,ry:65+r()*70};if(routeVersion>=3){let lr=rng(seed^Math.floor(x*237+y*71));l.shape=[lr()*TAU,lr()*TAU,lr()*TAU];if(lakes.some(o=>Math.hypot(x-o.x,y-o.y)<Math.max(l.rx,l.ry)+Math.max(o.rx,o.ry)+30)||geometry.near(x,y,Math.max(l.rx,l.ry)*1.04+18)||rivers.some(v=>Math.abs(x-(v.x+Math.sin(y/v.freq+v.phase)*v.amp))<v.width+l.rx+80))continue}lakes.push(l)}const borders=routeVersion>=7?naturalBordersV17(seed,level):[],edgeKind=(x,y,rad=0)=>edgeKindV17(borders,x,y,rad);const edgeWarnings=[];if(borders.length&&geometry){for(let rt of geometry.routes){for(let i=1;i<rt.points.length;i++){let a=rt.points[i-1],b=rt.points[i],ka=edgeKind(a.x,a.y),kb=edgeKind(b.x,b.y);if(Boolean(ka)===Boolean(kb))continue;let k=ka||kb;if(edgeSolidV17(k))continue;let step=ka?1:-1,idx=clamp((ka?i:i-1)+step*2,0,rt.points.length-1),p=rt.points[idx],q=rt.points[clamp(idx-step,0,rt.points.length-1)];if(edgeKind(p.x,p.y)||dist(p,q)<1)continue;edgeWarnings.push({x:p.x,y:p.y,a:ang(p,q),half:rt.half})}}}let solidGrid42=null,treeCoverGrid146=null;const objects=[],buckets=new Map(),key=(x,y)=>Math.floor(x/C)+','+Math.floor(y/C);const riverX=(v,y)=>v.x+Math.sin(y/v.freq+v.phase)*v.amp;const bridgeAt=(x,y,extra=0)=>geometry?geometry.near(x,y,extra,'h'):roadsY.some(v=>Math.abs(y-v)<57+extra);const bridge=(y,v=rivers[0])=>bridgeAt(riverX(v,y),y);function water(x,y){let e=edgeKind(x,y);if(e)return !edgeSolidV17(e);return (!bridgeAt(x,y)&&rivers.some(v=>Math.abs(x-riverX(v,y))<riverHalf(v,y)))||lakes.some(v=>lakeContains(v,x,y))}function road(x,y){if(edgeKind(x,y))return false;if(geometry)return geometry.near(x,y);return roadsY.some(v=>Math.abs(y-v)<54)||roadsX.some(v=>Math.abs(x-v)<43)}function nearby(x,y,rad=40){let arr=[];for(let i=Math.floor((x-rad)/C);i<=Math.floor((x+rad)/C);i++)for(let j=Math.floor((y-rad)/C);j<=Math.floor((y+rad)/C);j++){const b=buckets.get(i+','+j);if(b)arr.push(...b)}return arr}function solid(x,y,rad=16){if(x<rad+10||x>W-rad-10||y<rad+10||y>H-rad-10)return true;if(edgeSolidV17(edgeKind(x,y,rad)))return true;if(solidGrid42&&rad>=0&&rad<=40){let b=solidGrid42.get(Math.floor(x/90)+','+Math.floor(y/90));if(b)for(const o of b){if(o.shrubV99)continue;if(objectSolidV115(o,x,y,rad))return true;}return false;}let reach=rad+(routeVersion>=8?180:routeVersion>=5?80:55);for(let i=Math.floor((x-reach)/C);i<=Math.floor((x+reach)/C);i++)for(let j=Math.floor((y-reach)/C);j<=Math.floor((y+reach)/C);j++){let b=buckets.get(i+','+j);if(!b)continue;for(let o of b){if(o.shrubV99)continue;if(objectSolidV115(o,x,y,rad))return true;}}return false}function traceSolidV76(a,b,rad=2,depart=false,escapeRadius=rad){
 let best=borderContactV76(borders,a,b,rad,depart,escapeRadius);if(best===0)return 0;
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy,seen=new Set();
 const check=o=>{if(o.shrubV99||seen.has(o))return;seen.add(o);
 // Leave only the initial optional margin, not other obstacles or the physical core.
 if(escapeRadius<rad&&objectSolidV115(o,a.x,a.y,rad)&&!objectSolidV115(o,a.x,a.y,escapeRadius)){
  const q=o.rockEdges117?rockNearestV117(o,a.x,a.y):o.foot115?{x:clamp(a.x,o.x-o.foot115.x,o.x+o.foot115.x),y:clamp(a.y,o.y-o.foot115.y,o.y+o.foot115.y)}:o;
  if((a.x-q.x)*dx+(a.y-q.y)*dy>=0)return;
 }
 const u=objectTraceV115(o,a,dx,dy,len2,rad,depart);if(u<best)best=u;};
 if(rad<=40&&rad>=0&&solidGrid42){
  for(let i=Math.floor(Math.min(a.x,b.x)/90);i<=Math.floor(Math.max(a.x,b.x)/90);i++)for(let j=Math.floor(Math.min(a.y,b.y)/90);j<=Math.floor(Math.max(a.y,b.y)/90);j++){const cell=solidGrid42.get(i+','+j);if(cell)for(const o of cell)check(o);}
 }else for(const o of objects)check(o);
 return best;
}
// V146: actual trees provide full crown-width combat cover, independently of trunk-only driving.
function traceTreeCoverV146(a,b,rad=0){
 const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy,seen=new Set();let best=Infinity;
 const check=o=>{if(seen.has(o))return;seen.add(o);const u=circleContactV76(a,dx,dy,len2,o.x,o.y,o.r+rad);if(u<best)best=u;};
 if(treeCoverGrid146&&rad<=8){for(let i=Math.floor(Math.min(a.x,b.x)/90);i<=Math.floor(Math.max(a.x,b.x)/90);i++)for(let j=Math.floor(Math.min(a.y,b.y)/90);j<=Math.floor(Math.max(a.y,b.y)/90);j++){const cell=treeCoverGrid146.get(i+','+j);if(cell)for(const o of cell)check(o);}}
 else for(const o of objects)if(o.kind==='tree'&&!o.shrubV99)check(o);
 return best;
}
function traceWeaponV146(a,b,rad=2){return Math.min(traceSolidV76(a,b,rad),traceTreeCoverV146(a,b,rad));}
function safe(x,y,rad=18){return !solid(x,y,rad)&&!water(x,y)&&!water(x-rad,y)&&!water(x+rad,y)&&!water(x,y-rad)&&!water(x,y+rad)}const city=level===2||level===7,forest=level===1||level===5;let centers=Array.from({length:8},()=>({x:250+r()*(W-500),y:250+r()*(H-500)}));const natural=routeVersion>=3, nr=rng(seed^0x9aa75), groves=natural?Array.from({length:forest?(routeVersion>=4?30:24):17},()=>({x:180+nr()*(W-360),y:180+nr()*(H-360),r:140+nr()*230})):[];const settlements=natural?Array.from({length:city?14:level===0?9:5},()=>{let rt=geometry.routes[Math.floor(nr()*geometry.routes.length)],pt=rt.points[Math.floor((.1+nr()*.8)*rt.points.length)];return {x:pt.x,y:pt.y,r:180+nr()*130}}):[];
for(let i=0;i<(forest?(routeVersion>=4?2700:2300):city?1850:1450);i++){let x=60+r()*(W-120),y=60+r()*(H-120);if(natural&&nr()<(routeVersion>=4?(forest?.78:.69):.62)){let c=groves[Math.floor(nr()*groves.length)],a=nr()*TAU,d=Math.sqrt(nr())*c.r;x=clamp(c.x+Math.cos(a)*d,60,W-60);y=clamp(c.y+Math.sin(a)*d,60,H-60)}if(natural&&!forest&&nr()<(city?.27:.12)){let c=settlements[Math.floor(nr()*settlements.length)],a=nr()*TAU,d=Math.sqrt(nr())*c.r;x=clamp(c.x+Math.cos(a)*d,60,W-60);y=clamp(c.y+Math.sin(a)*d,60,H-60)}let near=centers.some(p=>Math.hypot(x-p.x,y-p.y)<320),kind=city&&near?'house':(!forest&&near&&r()<.45?'house':(level===3||level===6)?(r()<.8?'rock':'tree'):r()<.14?'rock':'tree'),rad=kind==='house'?27+r()*15:kind==='rock'?16+r()*15:12+r()*11;if(natural){let village=settlements.some(c=>Math.hypot(x-c.x,y-c.y)<c.r);kind=village&&!forest&&nr()<(city?.84:.47)&&geometry.near(x,y,160)?'house':(level===3||level===6)?(nr()<.77?'rock':'tree'):nr()<.13?'rock':'tree';rad=kind==='house'?25+nr()*16:kind==='rock'?15+nr()*17:10+nr()*16}if((geometry?geometry.near(x,y,rad+14):road(x,y)||roadsY.some(v=>Math.abs(y-v)<rad+70)||roadsX.some(v=>Math.abs(x-v)<rad+55))||!safe(x,y,rad+9))continue;const o={x,y,r:rad,kind,style:Math.floor(r()*5),h:20+r()*40};objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o)}
// V11: natural, substantial cover distributed across the map; preserve old save geometry.
if(routeVersion>=5){const cr=rng(seed^0x1178c0),zones=Array.from({length:18},()=>({x:180+cr()*(W-360),y:180+cr()*(H-360)}));let added=0;for(let i=0;i<2400&&added<140;i++){let z=zones[Math.floor(cr()*zones.length)],a=cr()*TAU,d=70+cr()*310,x=clamp(z.x+Math.cos(a)*d,100,W-100),y=clamp(z.y+Math.sin(a)*d,100,H-100);let kind=level===3||level===6?'rock':city?(cr()<.68?'house':'rock'):cr()<.53?'tree':'rock',rad=kind==='tree'?31+cr()*13:kind==='house'?42+cr()*17:37+cr()*21;if(geometry.near(x,y,rad+32)||!safe(x,y,rad+25))continue;let ok=true;for(let k=0;k<12;k++){let a=k*TAU/12;if(water(x+Math.cos(a)*(rad+12),y+Math.sin(a)*(rad+12))){ok=false;break}}if(!ok)continue;const o={x,y,r:rad,kind,style:Math.floor(cr()*5),h:60+cr()*45,cover:true};objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);added++}}
// V13: more substantial cover, biased toward open pockets rather than dense groves.
if(routeVersion>=6){const cr=rng(seed^0x13c0a7);let added=0;for(let i=0;i<3600&&added<75;i++){let x=100+cr()*(W-200),y=100+cr()*(H-200),kind=level===3||level===6?'rock':city?(cr()<.55?'house':'rock'):(cr()<.48?'tree':'rock'),rad=kind==='house'?44+cr()*15:kind==='tree'?34+cr()*13:39+cr()*19;
if(geometry.near(x,y,rad+34)||!safe(x,y,rad+23))continue;
if(objects.some(o=>o.cover&&Math.hypot(x-o.x,y-o.y)<rad+o.r+66))continue;
let ok=true;for(let k=0;k<16;k++){let a=k*TAU/16;if(water(x+Math.cos(a)*(rad+18),y+Math.sin(a)*(rad+18))){ok=false;break}}if(!ok)continue;
const o={x,y,r:rad,kind,style:Math.floor(cr()*5),h:64+cr()*44,cover:true,coverV13:true};objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);added++}}
// V27: 3x linear dimensions, not merely a visual overlay. Repack the world at the original map size.
if(routeVersion>=8){
 const source=objects.slice(), rr=rng(seed^0x27a41e);objects.length=0;buckets.clear();
 const reserve=25;
 function place(o){let rad=o.r*3,x=o.x,y=o.y,margin=rad+reserve;
  if(!safe(x,y,margin)||edgeKind(x,y,margin)||geometry.near(x,y,margin+10))return false;
  // Check the entire perimeter, plus conservative lake and river clearance.
  if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)+margin+5))return false;
  for(let yy=y-margin;yy<=y+margin;yy+=12){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+10))return false;}
  for(let i=0;i<32;i++){let a=i*TAU/32;if(water(x+Math.cos(a)*margin,y+Math.sin(a)*margin)||edgeKind(x+Math.cos(a)*margin,y+Math.sin(a)*margin))return false;}
  const n={...o,r:rad,h:o.h*3,baseR:o.r,scaleV27:3};objects.push(n);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(n);return true;
 }
 // Keep architectural landmarks and giant natural cover, then fill open pockets with smaller original varieties.
 for(let o of source.filter(o=>o.kind==='house'))place(o);
 for(let o of source.filter(o=>o.cover&&o.kind!=='house'))place(o);
 for(let o of source.filter(o=>!o.cover&&o.kind!=='house'))place(o);
 // A separate seeded fill is needed because the original candidates were sized for smaller objects.
 const target=forest?180:city?145:130;
 for(let i=0;i<2200&&objects.length<target;i++){
  let x=160+rr()*(W-320),y=160+rr()*(H-320),kind=level===3||level===6?(rr()<.78?'rock':'tree'):rr()<.22?'rock':'tree';
  if(city&&rr()<.33&&geometry.near(x,y,190))kind='house';
  let rad=kind==='house'?25+rr()*16:kind==='rock'?15+rr()*17:10+rr()*16;
  place({x,y,r:rad,kind,style:Math.floor(rr()*5),h:20+rr()*40,cover:true});
 }
}
// V41: keep all existing landmarks; add three younger trees per original interior tree.
// Independent seed preserves legacy saves and the original random stream.
if(routeVersion>=9){
 const original=objects.filter(o=>o.kind==='tree'),target=original.length*3,rr=rng(seed^0x41f07e57);let added=0;
 // V43: reserve space for mature cover before packing younger trees. Scatter across open land.
 if(routeVersion>=10){
  const lr=rng(seed^0x43c0ffee), matureTarget=Math.ceil(original.length*2);let placed=0;
  for(let i=0;i<Math.max(6000,matureTarget*130)&&placed<matureTarget;i++){
   let x=110+lr()*(W-220),y=110+lr()*(H-220),rad=i<matureTarget*3?50+lr()*22:40+lr()*15,margin=rad+30;
   if(edgeKind(x,y,margin)||geometry.near(x,y,margin+8)||!safe(x,y,margin))continue;
   if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)+margin+5))continue;
   let dry=true;for(let yy=y-margin;yy<=y+margin;yy+=12){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+12)){dry=false;break;}}if(!dry)continue;
   let o={x,y,r:rad,h:rad*2.8,kind:'tree',style:Math.floor(lr()*5),baseR:rad/3,scaleV27:3,woodlandV41:true,matureV43:true,variant:Math.floor(lr()*4)};
   objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);placed++;
  }
 }

 // V51: reserve additional mature shelter before the younger-tree fill. Prioritize open ground.
 if(routeVersion>=11){
  const sr=rng(seed^0x51c0ffee), target=[140,170,115,95,130,170,100,120][level];
  const candidates=[];
  for(let gy=150;gy<H-140;gy+=135)for(let gx=150;gx<W-140;gx+=135){
   let x=gx+(sr()-.5)*100,y=gy+(sr()-.5)*100,rad=46+sr()*20;
   let near=nearby(x,y,480),gap=480;
   for(let o of near)if(o.r>=40)gap=Math.min(gap,Math.hypot(x-o.x,y-o.y)-o.r);
   candidates.push({x,y,rad,score:gap+sr()*65});
  }
  candidates.sort((a,b)=>b.score-a.score);let placed=0;
  function shelter(x,y,rad){let margin=rad+14;
   if(edgeKind(x,y,margin+5)||geometry.near(x,y,rad+9)||!safe(x,y,margin))return false;
   if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)*1.08+margin+8))return false;
   for(let yy=y-margin;yy<=y+margin;yy+=10){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+14))return false;}
   const o={x,y,r:rad,h:rad*2.8,kind:'tree',style:Math.floor(sr()*5),baseR:rad/3,scaleV27:3,woodlandV41:true,matureV43:true,shelterV51:true,variant:Math.floor(sr()*4)};
   objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);return true;
  }
  for(let c of candidates){if(placed>=target)break;if(shelter(c.x,c.y,c.rad))placed++;}
  // Fill missed open pockets with a second, independently seeded pass; never weaken clearances.
  for(let i=0;i<6000&&placed<target;i++){let x=110+sr()*(W-220),y=110+sr()*(H-220),rad=40+sr()*10;if(shelter(x,y,rad))placed++;}
 }

 // V55: add more giant shelter trees in open lanes and escape pockets.
 if(routeVersion>=12){
  const gr=rng(seed^0x55f0cafe),target=[46,62,36,28,42,64,32,40][level],candidates=[];
  for(let gy=170;gy<H-160;gy+=120)for(let gx=170;gx<W-160;gx+=120){
   let x=gx+(gr()-.5)*92,y=gy+(gr()-.5)*92,rad=48+gr()*24,near=nearby(x,y,520),gap=520,giants=0;
   for(let o of near){let d=Math.hypot(x-o.x,y-o.y)-o.r;gap=Math.min(gap,d);if(o.kind==='tree'&&o.r>=40)giants++;}
   let roadBias=geometry.near(x,y,260)&&!geometry.near(x,y,125)?55:0;
   candidates.push({x,y,rad,score:Math.max(-40,gap)+roadBias-giants*22+gr()*40});
  }
  candidates.sort((a,b)=>b.score-a.score);let placed=0;
  function giant(x,y,rad){let margin=rad+18;
   if(edgeKind(x,y,margin+6)||geometry.near(x,y,rad+10)||!safe(x,y,margin))return false;
   if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)*1.08+margin+8))return false;
   for(let yy=y-margin;yy<=y+margin;yy+=10){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+14))return false;}
   if(nearby(x,y,360).some(o=>o.kind==='tree'&&o.r>=52&&Math.hypot(x-o.x,y-o.y)<rad+o.r+82))return false;
   const o={x,y,r:rad,h:rad*2.95,kind:'tree',style:Math.floor(gr()*5),baseR:rad/3,scaleV27:3,woodlandV41:true,matureV43:true,shelterV51:true,giantV55:true,variant:Math.floor(gr()*4)};
   objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);return true;
  }
  for(let c of candidates){if(placed>=target)break;if(giant(c.x,c.y,c.rad))placed++;}
  for(let i=0;i<7000&&placed<target;i++){let x=120+gr()*(W-240),y=120+gr()*(H-240),rad=46+gr()*18;if(giant(x,y,rad))placed++;}
  const promoteTarget=[22,30,18,12,20,32,14,18][level];let promoted=0;
  const candidates2=objects.filter(o=>o.kind==='tree'&&!o.matureV43&&!o.giantV55&&o.r>=18).sort((a,b)=>(gr()-.5)||b.r-a.r);
  for(let o of candidates2){if(promoted>=promoteTarget)break;let near=nearby(o.x,o.y,260),gap=220;
   for(let p of near)if(p!==o)gap=Math.min(gap,Math.hypot(o.x-p.x,o.y-p.y)-p.r-o.r);
   let newRad=Math.min(60,o.r+Math.min(20,Math.max(0,gap)*.42)+8);if(newRad<40)continue;
   if(geometry.near(o.x,o.y,newRad+6)||edgeKind(o.x,o.y,newRad+6))continue;
   if(lakes.some(l=>Math.hypot(o.x-l.x,o.y-l.y)<Math.max(l.rx,l.ry)+newRad+6))continue;
   if(rivers.some(v=>Math.abs(o.x-riverX(v,o.y))<riverHalf(v,o.y)+newRad+12))continue;
   o.r=newRad;o.h=newRad*2.9;o.baseR=o.baseR||o.r/3;o.scaleV27=3;o.woodlandV41=true;o.matureV43=true;o.shelterV51=true;if(newRad>=52)o.giantV55=true;o.variant=Math.floor(gr()*4);promoted++;
  }
 }

// V86: denser landmark cover requested after live playtesting.
if(routeVersion>=13&&!legacyV85){
 if(!city&&![3,6].includes(level)){
  const tr=rng(seed^0x86aa5511),target=[56,82,0,0,48,58,0,44][level]||0;let placed=0;
  function giantTree86(x,y,rad){let margin=rad+18;if(edgeKind(x,y,margin+6)||geometry.near(x,y,rad+10)||!safe(x,y,margin))return false;
   if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)*1.08+margin+8))return false;
   for(let yy=y-margin;yy<=y+margin;yy+=10){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+14))return false;}
   if(nearby(x,y,340).some(o=>o.kind==='tree'&&o.r>=50&&Math.hypot(x-o.x,y-o.y)<rad+o.r+74))return false;
   const o={x,y,r:rad,h:rad*2.95,kind:'tree',style:Math.floor(tr()*5),baseR:rad/3,scaleV27:3,woodlandV41:true,matureV43:true,shelterV51:true,giantV55:true,variant:Math.floor(tr()*4),extraV86:true};objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);return true;}
  for(let i=0;i<9000&&placed<target;i++){let x=130+tr()*(W-260),y=130+tr()*(H-260),rad=48+tr()*20;if(giantTree86(x,y,rad))placed++;}
 }
 if(level===3||level===6){
  const rr=rng(seed^0x86bb6612),target=level===3?54:38;let placed=0;
  function hugeRock86(x,y,rad){let margin=rad+16;if(edgeKind(x,y,margin+5)||geometry.near(x,y,rad+24)||!safe(x,y,margin))return false;
   if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)+margin+8))return false;
   for(let yy=y-margin;yy<=y+margin;yy+=10){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+14))return false;}
   if(nearby(x,y,280).some(o=>o.kind==='rock'&&Math.hypot(x-o.x,y-o.y)<rad+o.r+70))return false;
   const o={x,y,r:rad,h:72+rr()*58,kind:'rock',style:Math.floor(rr()*5),cover:true,extraV86:true};objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);return true;}
  for(let i=0;i<10000&&placed<target;i++){let roadPocket=rr()<.72,x=roadPocket?160+rr()*(W-320):120+rr()*(W-240),y=roadPocket?160+rr()*(H-320):120+rr()*(H-240),rad=54+rr()*24;if(hugeRock86(x,y,rad))placed++;}
 }
}


 const anchors=original.length?original:groves;
 for(let i=0;i<Math.max(5000,target*150)&&added<target;i++){
  let a=anchors[Math.floor(rr()*anchors.length)],theta=rr()*TAU,d=45+rr()*230;
  let clustered=i<target*45&&rr()<.83,x=clustered?a.x+Math.cos(theta)*d:90+rr()*(W-180),y=clustered?a.y+Math.sin(theta)*d:90+rr()*(H-180);
  // Large originals remain unchanged; mixed-age woodland fills their surroundings.
  let rad=i<target*12?20+rr()*15:i<target*40?15+rr()*10:10+rr()*8, margin=rad+(i<target*40?30:23);
  if(x<margin+20||y<margin+20||x>W-margin-20||y>H-margin-20||edgeKind(x,y,margin)||geometry.near(x,y,rad+30)||!safe(x,y,margin))continue;
  if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)+margin+5))continue;
  if(rivers.some(v=>Math.abs(x-riverX(v,y))<riverHalf(v,y)+margin*1.55+15))continue;
  // Leave at least a vehicle-width gap and a continuous free route along paved roads.
  let o={x,y,r:rad,h:rad*2.8,kind:'tree',style:Math.floor(rr()*5),baseR:rad/3,scaleV27:3,woodlandV41:true,variant:Math.floor(rr()*4)};
  objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);added++;
 }
}
// V87: enlarge real cover by replacing small vegetation in a limited radius, without narrowing paved roads.
if(routeVersion>=14){
 const dry=level===3||level===6, rr=rng(seed^0x87c0a7), target=[32,42,22,34,30,42,26,24][level];
 const candidates=objects.filter(o=>dry?(o.kind==='rock'&&o.r<54||o.kind==='tree'&&o.r<40):(o.kind==='tree'&&o.r<48)).map(o=>({x:o.x,y:o.y,priority:rr(),base:o}));
 for(let i=0;i<1400;i++)candidates.push({x:130+rr()*(W-260),y:130+rr()*(H-260),priority:1+rr(),base:null});
 candidates.sort((a,b)=>a.priority-b.priority);let added=0;
 for(const c of candidates){if(added>=target)break;let {x,y}=c;if(c.base&&!objects.includes(c.base))continue;
  for(const rad of dry?[68+rr()*12,56+rr()*8]:[62+rr()*9,49+rr()*8]){
   const margin=rad+24;if(x<margin+15||x>W-margin-15||y<margin+15||y>H-margin-15||edgeKind(x,y,margin)||geometry.near(x,y,rad+24))continue;
   if(lakes.some(l=>Math.hypot(x-l.x,y-l.y)<Math.max(l.rx,l.ry)*1.08+margin+8))continue;
   let dryLand=true;for(let yy=y-margin;yy<=y+margin;yy+=10){let dx=Math.sqrt(Math.max(0,margin*margin-(yy-y)**2));if(rivers.some(v=>Math.abs(x-riverX(v,yy))<riverHalf(v,yy)+dx+14)){dryLand=false;break;}}if(!dryLand)continue;
   const overlaps=nearby(x,y,320).filter(o=>Math.hypot(x-o.x,y-o.y)<rad+o.r+24);
   if(overlaps.length>4||overlaps.some(o=>o.kind==='house'||o.r>=(dry?54:48)||(!dry&&o.kind!=='tree')))continue;
   for(const o of overlaps){objects.splice(objects.indexOf(o),1);const a=buckets.get(key(o.x,o.y));a.splice(a.indexOf(o),1);}
   const o={x,y,r:rad,h:rad*(dry?1.25:2.95),kind:dry?'rock':'tree',style:Math.floor(rr()*5),baseR:rad/3,scaleV27:3,cover:true,extraV87:true};
   if(!dry)Object.assign(o,{woodlandV41:true,matureV43:true,shelterV51:true,giantV55:true,variant:Math.floor(rr()*4)});
   objects.push(o);let k=key(x,y);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(o);added++;break;
  }
 }
}
// Index every object by its expanded physical extent, not its center. Queries <=40 are exact.
// Physical footprint is smaller than the projected canopy, roof or shadow. Keep placement spacing unchanged.
// V114: baseR is an art scaling parameter, not trunk radius. Only the trunk and roots are solid.
if(routeVersion>=15)for(const o of objects){
 if(o.kind==='tree')o.hitR95=Math.max(4.5,o.r*(o.giantV55?.25:o.matureV43?.24:.22));
 else {o.hitR95=o.r*(o.kind==='rock'?.82:.94);if(o.kind==='house')o.foot115={x:o.r*.725,y:o.r*.59};}
}
// Small non-mature vegetation is low undergrowth, without any rigid collision.
if(routeVersion>=17)for(const o of objects)if(o.kind==='tree'&&o.r<=30&&!o.matureV43&&!o.giantV55){o.shrubV99=true;o.hitR95=0;}
// Build once, keeping the broad phase conservative for the full polygon.
if(routeVersion>=17)for(const o of objects)if(o.kind==='rock'){const ps=rockHullV117(rockFootV117(o,seed,level));o.rockEdges117=ps.map((p,i)=>{const q=ps[(i+1)%ps.length],len=dist(p,q),ux=(q.x-p.x)/len,uy=(q.y-p.y)/len;return {...p,len,ux,uy,nx:uy,ny:-ux};});o.bound117=Math.max(...ps.map(p=>dist(p,o)));}
solidGrid42=new Map();for(const o of objects){if(o.shrubV99)continue;let r=(o.bound117??o.hitR95??o.r)+40;for(let i=Math.floor((o.x-r)/90);i<=Math.floor((o.x+r)/90);i++)for(let j=Math.floor((o.y-r)/90);j<=Math.floor((o.y+r)/90);j++){let k=i+','+j;if(!solidGrid42.has(k))solidGrid42.set(k,[]);solidGrid42.get(k).push(o);}}
treeCoverGrid146=new Map();for(const o of objects){if(o.kind!=='tree'||o.shrubV99)continue;const r=o.r+8;for(let i=Math.floor((o.x-r)/90);i<=Math.floor((o.x+r)/90);i++)for(let j=Math.floor((o.y-r)/90);j<=Math.floor((o.y+r)/90);j++){const k=i+','+j;if(!treeCoverGrid146.has(k))treeCoverGrid146.set(k,[]);treeCoverGrid146.get(k).push(o);}}
// Shallow pools are independent of the deep-water hazard query. Seeded, spatially indexed.
const puddles=[],puddleGrid99=new Map(),puddleKey99=(x,y)=>Math.floor(x/80)+','+Math.floor(y/80);
if(routeVersion>=17){const pr=rng(seed^0x99a73f),target=[230,260,200,105,250,155,115,210][level];for(let i=0;i<target*20&&puddles.length<target;i++){const x=45+pr()*(W-90),y=45+pr()*(H-90),rx=3+pr()*1.6,ry=rx*(.55+pr()*.33);if(edgeKind(x,y,12)||!safe(x,y,12)||rivers.some(v=>Math.abs(x-riverX(v,y))<riverHalf(v,y)+12)||puddleGrid99.has(puddleKey99(x,y)))continue;const o={x,y,rx,ry,a:pr()*TAU,variant:Math.floor(pr()*4)};puddles.push(o);puddleGrid99.set(puddleKey99(x,y),o);}}
function nearbyPuddles99(x,y,rad=20){const out=[];for(let i=Math.floor((x-rad)/80);i<=Math.floor((x+rad)/80);i++)for(let j=Math.floor((y-rad)/80);j<=Math.floor((y+rad)/80);j++){const o=puddleGrid99.get(i+','+j);if(o)out.push(o);}return out;}

const nav=new Uint8Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)nav[j*NX+i]=safe(i*NAV+NAV/2,j*NAV+NAV/2,routeVersion>=15?MOBILITY_RADIUS_V113:18)?1:0;function cell(p){return clamp(Math.floor(p.y/NAV),0,NY-1)*NX+clamp(Math.floor(p.x/NAV),0,NX-1)}function point(k){return {x:(k%NX+.5)*NAV,y:(Math.floor(k/NX)+.5)*NAV}}const nbCache=new Array(nav.length);function neighbors(k){if(nbCache[k])return nbCache[k];let x=k%NX,y=Math.floor(k/NX),a=[];if(x)a.push(k-1);if(x<NX-1)a.push(k+1);if(y)a.push(k-NX);if(y<NY-1)a.push(k+NX);return nbCache[k]=a.filter(n=>nav[n]&&(routeVersion>=16?clear(point(k),point(n),MOBILITY_RADIUS_V113,true):safe((point(n).x+point(k).x)/2,(point(n).y+point(k).y)/2,MOBILITY_RADIUS_V113)))}let start=cell({x:roadsX[0],y:roadsY[0]});if(routeVersion>=9){let best=Infinity;for(let k=0;k<nav.length;k++)if(nav[k]){let p=point(k);if(!road(p.x,p.y))continue;let d=Math.hypot(p.x-W/2,p.y-H/2);if(d<best){best=d;start=k;}}}if(!nav[start])start=nav.findIndex(v=>v);const q=[start],seen=new Uint8Array(nav.length);seen[start]=1;for(let i=0;i<q.length;i++)for(const n of neighbors(q[i]))if(!seen[n]){seen[n]=1;q.push(n)}for(let i=0;i<nav.length;i++)nav[i]=seen[i];function pick(avoid=[],min=70){for(let i=0;i<500;i++){const p=point(q[Math.floor(r()*q.length)]);if(avoid.every(a=>dist(p,a)>min))return p}return point(q[Math.floor(r()*q.length)])}// V116: nearest connected waypoint, not merely nearest grid center. Search local rings first.
function nearest(p,rad=MOBILITY_RADIUS_V113){const k=cell(p),cx=k%NX,cy=Math.floor(k/NX);let best=-1,d=Infinity;for(let ring=0;ring<=6;ring++){for(let y=Math.max(0,cy-ring);y<=Math.min(NY-1,cy+ring);y++)for(let x=Math.max(0,cx-ring);x<=Math.min(NX-1,cx+ring);x++){if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==ring)continue;const n=y*NX+x;if(!nav[n])continue;const z=point(n),v=(z.x-p.x)**2+(z.y-p.y)**2;if(v>=d||!clear(p,z,rad,true))continue;best=n;d=v;}if(best>=0&&Math.sqrt(d)<ring*NAV)return best;}return best;}
function clear(a,b,rad=0,avoidWater=false,shoreRadius=rad){const radius=Math.max(0,rad),shore=Math.max(radius,shoreRadius),d=dist(a,b),n=Math.max(1,Math.ceil(d/(routeVersion>=16&&avoidWater&&d<=120?6:12)));
 const physical=avoidWater&&Number.isInteger(a.type)&&typeof driveRadiusV113==='function'?Math.min(radius,driveRadiusV113(a)):radius;
 const escape=routeVersion>=16&&physical<radius&&solid(a.x,a.y,radius)&&!solid(a.x,a.y,physical);
 if(routeVersion>=16&&traceSolidV76(a,b,radius,avoidWater,escape?physical:radius)<=1)return false;
 // V123: an actual vehicle already on dry ground inside a shore clearance margin may
 // leave that margin. A probe that was dry (or has become dry) must stay dry.
 // Grid/path endpoints without a vehicle retain the original conservative rule.
 const shoreMask=(x,y)=>(water(x-shore,y)?1:0)|(water(x+shore,y)?2:0)|(water(x,y-shore)?4:0)|(water(x,y+shore)?8:0);
 let wet=avoidWater&&Number.isInteger(a.type)&&!water(a.x,a.y)?shoreMask(a.x,a.y):0;
 if(avoidWater&&water(a.x,a.y))return false;
 for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
  if(routeVersion<16&&solid(x,y,radius))return false;
  if(avoidWater){if(water(x,y))return false;const mask=shoreMask(x,y);if(mask&~wet)return false;wet=mask;}
 }return true;}
// V128: diagonal links are allowed only after an exact swept-clearance test.
// Leave the cardinal flood-fill and its seeded spawn/trail order intact.
const diagonalCacheV128=new Array(nav.length);
function routeNeighborsV128(k){
 if(routeVersion<17)return neighbors(k);
 if(diagonalCacheV128[k])return diagonalCacheV128[k];
 const x=k%NX,y=Math.floor(k/NX),a=neighbors(k).filter(n=>nav[n]);
 for(const dy of [-1,1])for(const dx of [-1,1]){const xx=x+dx,yy=y+dy;if(xx<0||xx>=NX||yy<0||yy>=NY)continue;const n=yy*NX+xx;if(nav[n]&&clear(point(k),point(n),MOBILITY_RADIUS_V113,true))a.push(n);}
 return diagonalCacheV128[k]=a;
}
function coarsePathV129(a,b){const directRad=Number.isInteger(a.type)&&typeof driveRadiusV113==='function'?Math.max(13,driveRadiusV113(a)+2):MOBILITY_RADIUS_V113;if(clear(a,b,directRad,true)&&safe(b.x,b.y,directRad))return [b];if(!safe(b.x,b.y,directRad))return [];const s=nearest(a,directRad),t=nearest(b,directRad);if(s<0||t<0)return [];if(s===t)return [point(s),{x:b.x,y:b.y}];const prev=new Int32Array(nav.length).fill(-1),cost=new Float32Array(nav.length).fill(Infinity),heap=[],closed=new Uint8Array(nav.length),tx=t%NX,ty=Math.floor(t/NX);const heuristic=k=>Math.hypot((k%NX-tx)*NAV,(Math.floor(k/NX)-ty)*NAV)/NAV;function push(k,f){let i=heap.length;heap.push({k,f});while(i){let p=(i-1)>>1;if(heap[p].f<=f)break;heap[i]=heap[p];i=p}heap[i]={k,f}}function pop(){let top=heap[0],end=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=end.f)break;heap[i]=heap[c];i=c}heap[i]=end}return top.k}cost[s]=0;push(s,heuristic(s));while(heap.length){let k=pop();if(closed[k])continue;closed[k]=1;if(k===t){let out=[];while(k!==s&&k>=0){out.push(point(k));k=prev[k]}out.reverse();if(!out.length||!clear(a,out[0],directRad,true))out.unshift(point(s));if(out.length>1&&clear(a,out[1],directRad,true))out.shift();if(dist(out.at(-1),b)>1e-6)out.push({x:b.x,y:b.y});return out}for(const n of routeNeighborsV128(k)){if(closed[n])continue;let c=cost[k]+Math.hypot(n%NX-k%NX,Math.floor(n/NX)-Math.floor(k/NX));if(c<cost[n]){cost[n]=c;prev[n]=k;push(n,c+heuristic(n))}}}return []}
// V129: a short-range fine search recovers bends that fall between 60-unit grid centers.
// The coarse graph remains the normal path; scenery and seeded spawn/trail generation stay unchanged.
function path(a,b){
 const coarse=coarsePathV129(a,b);
 const directDistance=dist(a,b);
 if(routeVersion<17||!Number.isInteger(a.type)||directDistance>320||directDistance<1e-6||coarse.length===1)return coarse;
 let length=0,last=a;for(const z of coarse){length+=dist(last,z);last=z;}
 const rad=Math.max(13,driveRadiusV113(a)+2);
 if(narrowPassageV139({clear,safe,water},a,b,rad))return [{x:b.x,y:b.y}];
 const tryFine=!coarse.length||length>directDistance*1.18+14;
 if(!tryFine)return coarse;
 const fine=localPassageV129(a,b,rad,safe,clear);
 if(!fine.length){
  const narrowWorld={safe,clear,water,nearby},physical=driveRadiusV113(a)+.25;
  let alternative=localNarrowRouteV141(narrowWorld,a,b,rad);
  if(!alternative.length&&physical<rad){
   const safeNarrow=(x,y,r)=>safe(x,y,r)&&[[-rad,0],[rad,0],[0,-rad],[0,rad]].every(([dx,dy])=>!water(x+dx,y+dy));
   const clearNarrow=(p,q,r)=>clear(p,q,r,true,rad);
   alternative=localPassageV129(a,b,physical,safeNarrow,clearNarrow).map((p,i,all)=>i<all.length-1?{...p,precision141:true}:p);
  }
  if(!alternative.length)return coarse;
  let lengthAlt=0,from=a;for(const p of alternative){lengthAlt+=dist(from,p);from=p;}
  return !coarse.length||lengthAlt<length?alternative:coarse;
 }
 let fl=0;last=a;for(const z of fine){fl+=dist(last,z);last=z;}
 return !coarse.length||fl+1e-6<length?fine:coarse;
}
return {seed,level,m,routeVersion,legacyV85,borders,edgeKind,edgeWarnings,geometry,roadsX,roadsY,rivers,lakes,riverX,riverHalf,bridge,bridgeAt,water,road,objects,nearby,puddles,nearbyPuddles99,solid,traceSolidV76,traceTreeCoverV146,traceWeaponV146,safe,nav,q,pick,path,clear,night:false,dusk:false,dawn:false,cache:new Map(),queue:[]}}
// V139: relax only the optional solid planning margin, never the drive footprint or shore margin.
function narrowPassageV139(w,a,b,normal){
 const r=driveRadiusV113(a)+.25;
 if(dist(a,b)>320||r>=normal||w.clear(a,b,normal,true))return 0;
 if(!w.safe(b.x,b.y,r)||[[-normal,0],[normal,0],[0,-normal],[0,normal]].some(([x,y])=>w.water(b.x+x,b.y+y)))return 0;
 return w.clear(a,b,r,true,normal)?r:0;
}
// V140: use the physical margin for a verified two-leg corner only if ordinary routing failed.
function routeLegClearV140(w,a,b,normal){return w.clear(a,b,normal,true)||!!narrowPassageV139(w,a,b,normal);}
function narrowCornerV140(w,a,b,normal){
 if(dist(a,b)>320)return [];
 const r=driveRadiusV113(a)+.25;
 if(r>=normal)return [];
 const safe=(q)=>w.safe(q.x,q.y,r)&&[[-normal,0],[normal,0],[0,-normal],[0,normal]].every(([x,y])=>!w.water(q.x+x,q.y+y));
 if(!safe(b))return [];
 for(const q of [{x:b.x,y:a.y},{x:a.x,y:b.y}]){
  if(dist(a,q)<1e-6||dist(q,b)<1e-6||!safe(q))continue;
  if(w.clear(a,q,r,true,normal)&&w.clear(q,b,r,true,normal))return [q,{x:b.x,y:b.y}];
 }
 return [];
}
// V141: a narrow offset passage may require two turns rather than a single L.
// Try bounded, obstacle-aligned three-leg routes only after existing searches fail.
function localNarrowRouteV141(w,a,b,normal){
 const corner=narrowCornerV140(w,a,b,normal);if(corner.length)return corner;
 const r=driveRadiusV113(a)+.25,d=dist(a,b);if(d>320||r>=normal)return [];
 const safe=q=>w.safe(q.x,q.y,r)&&[[-normal,0],[normal,0],[0,-normal],[0,normal]].every(([x,y])=>!w.water(q.x+x,q.y+y));
 if(!safe(b))return [];
 const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},obs=w.nearby(mid.x,mid.y,d/2+100).filter(o=>!o.shrubV99);
 let best=[],score=Infinity;
 for(const axis of ['x','y']){
  const other=axis==='x'?'y':'x',lo=Math.min(a[axis],b[axis])-24,hi=Math.max(a[axis],b[axis])+24;
  const bounds=[];for(const o of obs){const extent=o.foot115?.[axis]??o.bound117??o.hitR95??o.r;if(!Number.isFinite(extent))continue;bounds.push({v:o[axis]-extent-r,side:-1},{v:o[axis]+extent+r,side:1});}
  const candidates=[mid[axis],a[axis],b[axis]];
  const inRange=x=>x>=lo&&x<=hi;
  for(const edge of bounds)if(inRange(edge.v))candidates.push(edge.v+edge.side*.12);
  bounds.sort((u,v)=>u.v-v.v);
  for(let i=0;i<bounds.length;i++)if(bounds[i].side===1&&inRange(bounds[i].v))for(let j=i+1;j<bounds.length&&bounds[j].v-bounds[i].v<=8;j++)if(bounds[j].side===-1)candidates.push((bounds[i].v+bounds[j].v)/2);
  const ordered=[...new Set(candidates.filter(inRange))].sort((u,v)=>Math.abs(u-mid[axis])-Math.abs(v-mid[axis])).slice(0,48);
  for(const v of ordered){const q={[axis]:v,[other]:a[other]},z={[axis]:v,[other]:b[other]};const n=dist(a,q)+dist(q,z)+dist(z,b);
   if(n>=score-1e-6||n>d*2.5+48||!safe(q)||!safe(z))continue;
   if(!w.clear(a,q,r,true,normal)||!w.clear(q,z,r,true,normal)||!w.clear(z,b,r,true,normal))continue;
   // Prefer the center of a tight corridor over an equally short edge-hugging path.
   let margin=0;for(const extra of [.25,.5,1]){if(!w.safe(q.x,q.y,r+extra)||!w.safe(z.x,z.y,r+extra)||!w.clear(a,q,r+extra,true,normal)||!w.clear(q,z,r+extra,true,normal)||!w.clear(z,b,r+extra,true,normal))break;margin=extra;}
   const value=n+4*(1-margin);if(value>=score-1e-6)continue;score=value;best=[{...q,precision141:true},{...z,precision141:true},{x:b.x,y:b.y}].filter((p,i,all)=>dist(p,i?all[i-1]:a)>1e-6);
  }
 }
 return best;
}
// Bounded fine A* anchored at the actual vehicle position. Every edge uses the same
// swept solid and shore-clearance checks as the main graph. Never shrink the physical footprint.
function localPassageV129(a,b,rad,safe,clear){
 if(dist(a,b)>320||!safe(b.x,b.y,rad))return [];
 if(clear(a,b,rad,true))return [{x:b.x,y:b.y}];
 const step=10,pad=90,minX=Math.floor(Math.min(0,b.x-a.x)/step)-pad/step,maxX=Math.ceil(Math.max(0,b.x-a.x)/step)+pad/step,
 minY=Math.floor(Math.min(0,b.y-a.y)/step)-pad/step,maxY=Math.ceil(Math.max(0,b.y-a.y)/step)+pad/step;
 const width=maxX-minX+1,height=maxY-minY+1,count=width*height,start=-minY*width-minX;
 const cost=new Float64Array(count).fill(Infinity),prev=new Int32Array(count).fill(-1),closed=new Uint8Array(count),valid=new Int8Array(count),open=[];
 const point=k=>({x:a.x+(k%width+minX)*step,y:a.y+(Math.floor(k/width)+minY)*step});
 const h=k=>dist(point(k),b);
 cost[start]=0;open.push({k:start,f:h(start)});
 let expanded=0;
 while(open.length&&expanded<1100){
  let best=0;for(let i=1;i<open.length;i++)if(open[i].f<open[best].f)best=i;
  const {k}=open[best];open[best]=open[open.length-1];open.pop();if(closed[k])continue;closed[k]=1;expanded++;
  const p=k===start?a:point(k);
  if(dist(p,b)<=step*2.1&&clear(p,b,rad,true)){
   const route=[{x:b.x,y:b.y}];let at=k;while(at!==start&&at>=0){route.push(point(at));at=prev[at];}if(at!==start)return [];route.reverse();
   // Remove unnecessary intermediate points, but keep the same verified clearance.
   const out=[];let from=a,i=0;while(i<route.length){let j=Math.min(route.length-1,i+7);while(j>i&&!clear(from,route[j],rad,true))j--;if(!clear(from,route[j],rad,true))return [];from=route[j];out.push(from);i=j+1;}return out;
  }
  const x=k%width,y=Math.floor(k/width);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;let xx=x+dx,yy=y+dy;if(xx<0||xx>=width||yy<0||yy>=height)continue;const n=yy*width+xx;if(closed[n])continue;
   const z=point(n),g=cost[k]+step*Math.hypot(dx,dy);if(g>=cost[n])continue;
   if(!valid[n])valid[n]=safe(z.x,z.y,rad)?1:-1;if(valid[n]<0||!clear(p,z,rad,true))continue;
   cost[n]=g;prev[n]=k;open.push({k:n,f:g+h(n)});
  }
 }
 // V138: a narrow right-angle bend can fall between every column of the
 // start-anchored grid. Try the two exact endpoint-aligned corners only
 // after the bounded search fails; retain the identical clearance checks.
 for(const q of [{x:b.x,y:a.y},{x:a.x,y:b.y}]){
  if(dist(a,q)<1e-6||dist(q,b)<1e-6)continue;
  if(safe(q.x,q.y,rad)&&clear(a,q,rad,true)&&clear(q,b,rad,true))return [q,{x:b.x,y:b.y}];
 }
 return [];
}
// V31: plan the entire starting formation before creating any vehicle.
// No unchecked fallback to an occupied or nearby cell. Existing saves bypass planning.
const START_DISTANCE_V31=1200, ENEMY_SPACING_V31=120;
function shelteredStartV95(w,count){
 const rr=rng(w.seed^0x952d439),points=w.q.map(k=>({x:(k%NX+.5)*NAV,y:(Math.floor(k/NX)+.5)*NAV})).filter(p=>w.safe(p.x,p.y,26));
 for(let i=points.length-1;i>0;i--){let j=Math.floor(rr()*(i+1));[points[i],points[j]]=[points[j],points[i]];}
 const starts=points.filter(p=>p.x>=360&&p.x<=W-360&&p.y>=360&&p.y<=H-360&&!w.geometry.near(p.x,p.y,28)&&!w.trail?.(p.x,p.y)&&w.safe(p.x,p.y,MOBILITY_RADIUS_V113));
 for(const start of starts){
  const cover=w.nearby(start.x,start.y,260).filter(o=>o.r>=32&&dist(start,o)-(o.hitR95??o.r)<=120&&dist(start,o)>(o.hitR95??o.r)+17);if(!cover.length)continue;
  const offset=rr()*TAU;let heading=null;for(let i=0;i<16;i++){let a=offset+i*TAU/16,q={x:start.x+Math.cos(a)*240,y:start.y+Math.sin(a)*240};if(w.clear(start,q,17,true)){heading=a;break;}}if(heading===null)continue;
  let selected=[];for(const q of points){if(dist(start,q)<START_DISTANCE_V31||selected.some(v=>dist(v,q)<ENEMY_SPACING_V31))continue;selected.push(q);if(selected.length===count)break;}if(selected.length!==count)continue;
  const nearDistance=Math.min(...selected.map(q=>dist(q,start)));
  if(selected.filter(q=>dist(q,start)<=nearDistance+1e-6).some(q=>{const dx=q.x-start.x,dy=q.y-start.y,d2=dx*dx+dy*dy;return w.clear(start,q)||!cover.some(o=>objectTraceV115(o,start,dx,dy,d2,0)<1);}))continue;
  return {player:{...start,a:heading},enemies:selected};
 }return null;
}
function planSpawnV31(w,count){if(w.routeVersion>=15)return shelteredStartV95(w,count);
 const rr=rng(w.seed^0x31af72d9), points=w.q.map(k=>({x:(k%NX+.5)*NAV,y:(Math.floor(k/NX)+.5)*NAV})).filter(p=>w.safe(p.x,p.y,26));
 for(let i=points.length-1;i>0;i--){let j=Math.floor(rr()*(i+1));[points[i],points[j]]=[points[j],points[i]];}
 const starts=points.filter(p=>p.x>=420&&p.x<=W-420&&p.y>=420&&p.y<=H-420&&w.safe(p.x,p.y,38));
 if(w.routeVersion>=10){ // Prefer random starts with nearby substantial cover; retain a checked fallback.
  const nearCover=p=>w.nearby(p.x,p.y,240).some(o=>{
   if(o.kind!=='tree'||o.r<40)return false;let d=dist(p,o);if(d-o.r>120)return false;
   if(w.routeVersion<11)return true;
   // A shelter must be reachable, not merely close across a wall or a river.
   let t=(d-o.r-23)/Math.max(d,1);if(t<=0)return true;
   return w.clear(p,{x:p.x+(o.x-p.x)*t,y:p.y+(o.y-p.y)*t},20,true);
  });
  const sheltered=starts.filter(nearCover),open=starts.filter(p=>!nearCover(p));starts.splice(0,starts.length,...sheltered,...open);
 }
 // A clear initial heading lets the driver leave without immediately hitting a wall.
 for(let start of starts.slice(0,64)){
  let angle=null,offset=Math.floor(rr()*8);
  for(let i=0;i<8;i++){let a=((i+offset)%8)*TAU/8, q={x:start.x+Math.cos(a)*120,y:start.y+Math.sin(a)*120};if(w.clear(start,q,22,true)){angle=a;break;}}
  if(angle===null)continue;
  let selected=[];
  for(let q of points){if((q.x-start.x)**2+(q.y-start.y)**2<START_DISTANCE_V31**2)continue;if(selected.some(v=>(v.x-q.x)**2+(v.y-q.y)**2<ENEMY_SPACING_V31**2))continue;selected.push(q);if(selected.length===count)return {player:{...start,a:angle},enemies:selected};}
 }
 return null;
}
if(typeof module!=='undefined')module.exports={planSpawnV31,START_DISTANCE_V31,ENEMY_SPACING_V31,makeWorld,MAPS,TYPES,W,H,lakeRadius,lakeContains,riverHalf,naturalBordersV17,edgeDepthV17,edgeCoordV17,edgeSolidV17};
