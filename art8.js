 'use strict';
// Road art follows the exact sampled centreline used by world.road and world.water.
function roadPathV8(g,route){g.beginPath();for(let i=0;i<route.points.length;i++){let p=route.points[i];if(i)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y)}}
// V87: rounded concave corners of the UNION of two roads, not circles along their centrelines.
function junctionsV87(geometry){if(geometry.junctions87)return geometry.junctions87;const out=[];const cross=(a,b)=>a.x*b.y-a.y*b.x;
 for(const h of geometry.routes.filter(r=>r.axis==='h'))for(const v of geometry.routes.filter(r=>r.axis==='v')){
  for(let i=1;i<h.points.length;i++){const a=h.points[i-1],b=h.points[i],u={x:b.x-a.x,y:b.y-a.y};let k=Math.floor((a.y-v.start)/ROUTE_STEP);for(let j=Math.max(1,k-4);j<=Math.min(v.points.length-1,k+5);j++){
   const c=v.points[j-1],d=v.points[j],w={x:d.x-c.x,y:d.y-c.y},z={x:c.x-a.x,y:c.y-a.y},det=cross(u,w);if(Math.abs(det)<1e-6)continue;
   let t=cross(z,w)/det,f=cross(z,u)/det;if(t<0||t>=1||f<(j===1?-1.5:0)||f>(j===v.points.length-1?2.5:1)||f===1&&j<v.points.length-1)continue;
   const x=a.x+t*u.x,y=a.y+t*u.y,hu=Math.hypot(u.x,u.y),vu=Math.hypot(w.x,w.y);if(out.some(q=>q.h===h&&q.v===v&&Math.hypot(q.x-x,q.y-y)<50))continue;
   if(world.edgeKind(x,y)||world.water(x,y))continue;
   out.push({x,y,h,v,u:{x:u.x/hu,y:u.y/hu},w:{x:w.x/vu,y:w.y/vu},up:y-v.minY>45,down:v.maxY-y>45});
  }}
 }return geometry.junctions87=out;}
function roadFilletsV87(g,routes,delta,color,ox,oy){g.fillStyle=color;for(const q of junctionsV87(world.geometry)){if(q.x<ox-180||q.x>ox+C+180||q.y<oy-180||q.y>oy+C+180||!routes.includes(q.h)||!routes.includes(q.v))continue;
 const {x,y,u,w}=q,det=u.x*w.y-u.y*w.x,hw=q.h.half+delta/2,vw=q.v.half+delta/2;
 for(const a of [-1,1])for(const b of [-1,1]){if(b<0&&!q.up||b>0&&!q.down)continue;
 // In a skew junction, solve for the intersection of the two offset edges.
 const along=a*vw/Math.abs(det),across=b*hw/Math.abs(det),px=x+u.x*along+w.x*across,py=y+u.y*along+w.y*across;
 const r=34;g.beginPath();g.moveTo(px,py);g.lineTo(px+u.x*a*r,py+u.y*a*r);g.quadraticCurveTo(px,py,px+w.x*b*r,py+w.y*b*r);g.closePath();g.fill();}
 }}
// V61: closely sampled offset lines, clipped at junctions; dash phase follows distance.
function roadMarkingsV61(geometry,r){const result=[];for(const sign of [0,-1,1]){
 const ps=r.points.map((p,i)=>{const a=r.points[Math.max(0,i-1)],b=r.points[Math.min(r.points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;return {x:p.x-sign*dy/len*(r.half-7),y:p.y+sign*dx/len*(r.half-7)};});
 const spans=[];let span=null,offset=0;const clear=p=>!geometry.near(p.x,p.y,(sign?35:15),r.axis==='h'?'v':'h');
 function sample(p,d){if(clear(p)){if(!span)span={offset:d,points:[]};const a=span.points.at(-2),b=span.points.at(-1);if(a&&b&&Math.abs((b.x-a.x)*(p.y-b.y)-(b.y-a.y)*(p.x-b.x))<1e-7)span.points[span.points.length-1]=p;else span.points.push(p);}else if(span){if(span.points.length>1)spans.push(span);span=null;}}
 if(ps.length)sample(ps[0],0);for(let i=1;i<ps.length;i++){const a=ps[i-1],b=ps[i],len=dist(a,b),n=Math.max(1,Math.ceil(len/4));for(let j=1;j<=n;j++){let t=j/n;sample({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},offset+len*t);}offset+=len;}
 if(span&&span.points.length>1)spans.push(span);result.push({sign,spans});
 }return result;}
function paintRoadsV8(g,ox,oy,fast=false){const routes=world.geometry.routes.filter(r=>r.maxX+120>=ox&&r.minX-120<=ox+C&&r.maxY+120>=oy&&r.minY-120<=oy+C);g.save();g.lineJoin='round';g.lineCap='round';
 const shoulder=level===5?'#b3c4c8':level===3||level===6?'#bca482':'#bcb594';
 for(const [color,delta] of [[shoulder,12],['#354650',2],['#75808a',-4],['#505963',-13]]){for(const r of routes){roadPathV8(g,r);g.strokeStyle=color;g.lineWidth=r.half*2+delta;g.stroke()}roadFilletsV87(g,routes,delta,color,ox,oy)}
 roadMaterialV29(g,routes);roadFilletsV87(g,routes,-14,patternV29(g,'road'),ox,oy);if(!fast){for(const r of routes){if(!r.markings61)r.markings61=roadMarkingsV61(world.geometry,r);
  for(let m of r.markings61){g.strokeStyle=m.sign?'#d2d5c975':'#ded8b4';g.lineWidth=m.sign?1.3:2;g.setLineDash(m.sign?[]:[15,16]);for(let span of m.spans){g.lineDashOffset=-span.offset;roadPathV8(g,{points:span.points});g.stroke()}g.setLineDash([]);g.lineDashOffset=0;}
 }}
 for(const b of world.geometry.bridges){let {x,y,v}=b;if(x+v.width+40<ox||x-v.width-40>ox+C||y+70<oy||y-70>oy+C)continue;let l=x-v.width-35,r=x+v.width+35;for(let side of [-1,1]){let yy=y+side*51;g.fillStyle='#172e3959';g.fillRect(l+2,yy+2,r-l,7);g.fillStyle='#364955';g.fillRect(l,yy-3,r-l,6);g.fillStyle='#d9cdb4';g.fillRect(l,yy-2,r-l,2.7);if(!fast)for(let xx=l;xx<=r;xx+=24){g.fillStyle='#7f8075';g.fillRect(xx,yy-4,5,9);g.fillStyle='#ece3ce';g.fillRect(xx,yy-5,4,6);g.fillStyle='#fff1b6';g.fillRect(xx+1,yy-4,2,2)}}}
 if(!fast)bridgeFinishV32(g,ox,oy);
 g.restore();}
function bridgeLightsV8(g,l,t,r,b){g.save();for(let s of world.geometry.bridges){let {x,y,v}=s;if(x+v.width<l||x-v.width>r||y+60<t||y-60>b)continue;for(let xx=x-v.width;xx<x+v.width;xx+=48)for(let side of [-1,1]){let yy=y+side*51,gr=g.createRadialGradient(xx,yy,0,xx,yy,23);gr.addColorStop(0,'#ffe9b56b');gr.addColorStop(1,'#ffe9b500');ellipse(g,xx,yy,23,17,gr);ellipse(g,xx,yy,2.6,2.6,'#fff4c5')}}g.restore()}
// V60: round individual bends independently. Accept only tested, clear paths.
function roundTrailV60(w,route){
 if(route.length<3)return route;
 const out=[route[0]],rad=22;
 for(let i=1;i<route.length-1;i++){
  const a=route[i-1],b=route[i],c=route[i+1],ab=dist(a,b),bc=dist(b,c);
  let chosen=null;
  const turn=Math.abs(ad(ang(a,b),ang(b,c)));
  if(ab>1&&bc>1&&turn>.12)for(let factor of [.44,.30,.18,.10]){
   const cut=Math.min(ab*factor,bc*factor,96),u={x:b.x+(a.x-b.x)*cut/ab,y:b.y+(a.y-b.y)*cut/ab},v={x:b.x+(c.x-b.x)*cut/bc,y:b.y+(c.y-b.y)*cut/bc};
   const ps=[u];for(let j=1;j<=8;j++){let t=j/8,z=1-t;ps.push({x:z*z*u.x+2*z*t*b.x+t*t*v.x,y:z*z*u.y+2*z*t*b.y+t*t*v.y});}
   if(w.clear(out.at(-1),u,rad,true)&&ps.every((p,j)=>!j||w.clear(ps[j-1],p,rad,true))&&w.clear(v,c,rad,true)){chosen=ps;break;}
  }
  if(chosen)out.push(...chosen);else out.push(b);
 }
 out.push(route.at(-1));
 return out.every((p,i)=>!i||w.clear(out[i-1],p,18,true))?out:route;
}
function smoothTrailV8(w,route,r){let valid=ps=>ps.every((p,i)=>!i||w.clear(ps[i-1],p,18,true));let out=w.routeVersion>=13?roundTrailV60(w,route):route;
 // Round corners using Chaikin; retain original endpoints; only adopt safe geometry.
 for(let n=0;n<(w.routeVersion>=13?0:2);n++){let a=[out[0]];for(let i=1;i<out.length;i++){let p=out[i-1],q=out[i];a.push({x:p.x*.75+q.x*.25,y:p.y*.75+q.y*.25},{x:p.x*.25+q.x*.75,y:p.y*.25+q.y*.75})}a.push(out.at(-1));if(valid(a))out=a;else break}
 // Add a smooth lateral arc on straight, open paths; retain original if no safe bend fits.
 if(route.length===2){let a=route[0],b=route[1],d=dist(a,b),dx=(b.x-a.x)/d,dy=(b.y-a.y)/d;for(let amp of [65,-65,32,-32]){let ps=[];for(let i=0;i<=12;i++){let t=i/12,s=amp*Math.sin(Math.PI*t);ps.push({x:a.x+(b.x-a.x)*t-dy*s,y:a.y+(b.y-a.y)*t+dx*s})}if(valid(ps)){out=ps;break}}}return out}
function mapBackgroundV8(w,h){let key=w+','+h;if(!world.mapArt)world.mapArt=new Map();const cache=world.mapArt;if(cache.has(key)){let c=cache.get(key);cache.delete(key);cache.set(key,c);return c;}let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');g.scale(w/W,h/H);
 g.fillStyle=world.m[2];g.fillRect(0,0,W,H);for(let v of world.rivers){let pts=[],step=world.geometry?40:60;for(let y=0;y<=H;y+=step)pts.push({x:world.riverX(v,y),y});riverBandV10(g,v,pts,world.m[4]);}for(let lake of world.lakes)lakeFillV9(g,lake,1,world.m[4]);for(let p of world.trails||[])line(g,p,'#a89570',20);
 if(world.geometry){for(let r of world.geometry.routes)line(g,r.points,'#d4cdb4',r.half*.94);}else{for(let y of world.roadsY){g.fillStyle='#c4c4ab';g.fillRect(0,y-23,W,46)}for(let x of world.roadsX){g.fillStyle='#c4c4ab';for(let y=0;y<H;y+=30)if(!world.water(x,y+15))g.fillRect(x-20,y,40,30)}}
 if(world.routeVersion>=9){for(const o of world.objects){if(o.shrubV99)continue;if(o.kind==='tree'){g.fillStyle='#244e354f';}else if(o.kind==='rock'&&o.r>=40){g.fillStyle=level===3||level===6?'#77573dbb':'#4d5351bb';}else if(o.kind==='house'){g.fillStyle='#564b43aa';}else continue;g.beginPath();if(o.kind==='house')g.rect(o.x-o.r*.65,o.y-o.r*.65,o.r*1.3,o.r*1.3);else g.arc(o.x,o.y,o.r,0,TAU);g.fill();}}
 paintBordersV17(g,0,0,W,H,true,true);cache.set(key,c);while(cache.size>3)cache.delete(cache.keys().next().value);return c;}
