'use strict';
// V29: local, tileable material swatches. Created once, drawn only into static world tiles.
// Coordinates and clipping follow existing world geometry. No new colliders or physics.
const materialCacheV29=new Map();
const landColorsV29=['#719c3c','#427638','#778e69','#c59858','#6f9d42','#b9d1d4','#b47c4e','#708549'];
function materialV29(kind){
 const key=kind+':'+(kind==='land'?level:0);if(materialCacheV29.has(key))return materialCacheV29.get(key);
 const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');const random=rng(429103+(kind==='land'?level:0)*631+kind.charCodeAt(0)*997),im=g.createImageData(N,N),a=im.data,base=kind==='land'?landColorsV29[level]:kind==='road'?'#505963':'#14778f';const rgb=[1,3,5].map(i=>parseInt(base.slice(i,i+2),16));
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){let u=x*TAU/N,v=y*TAU/N,patch=Math.sin(3*u+Math.sin(2*v))*Math.cos(4*v-Math.sin(u)),micro=random()-.5;
  if(kind==='water'){const w=Math.sin(8*u+3*v+2*Math.sin(3*v-u))*.6+Math.sin(5*u-9*v+1.4*Math.sin(2*u+v))*.4;let rim=Math.pow(Math.max(0,w),3),val=patch*9+micro*7; a[i]=clamp(9+val+rim*11,0,255);a[i+1]=clamp(93+val+rim*22,0,255);a[i+2]=clamp(127+val+rim*27,0,255);a[i+3]=160;}
  else{let n=patch*(kind==='road'?7:13)+micro*(kind==='road'?17:25)+Math.sin(23*u+17*v)*(kind==='road'?.6:3)+(kind==='road'?Math.cos(7*u-3*v+Math.sin(2*v))*1.7:0);for(let k=0;k<3;k++)a[i+k]=clamp(rgb[k]+n,0,255);a[i+3]=255;}}
 g.putImageData(im,0,0);
 if(kind==='water'){g.lineCap='round';for(let j=0;j<155;j++){let x=random()*N,y=random()*N,len=7+random()*29,curve=1+random()*4,tilt=(random()-.5)*7,lw=.6+random()*.4;for(let ox of [-N,0,N])for(let oy of [-N,0,N]){if(x+ox<-25||x+ox>N+25||y+oy<-12||y+oy>N+12)continue;let xx=x+ox,yy=y+oy;g.beginPath();g.moveTo(xx-len*.5,yy);g.bezierCurveTo(xx-len*.2,yy-curve,xx+len*.1,yy+curve*.4,xx+len*.5,yy+tilt);g.lineWidth=lw;g.strokeStyle=j%5===0?'#d7fff3c5':j%3===0?'#8de9e65e':'#053e5a36';g.stroke();}}}
 
 // Fine, static foliage rather than evenly spaced large tufts.
 if(kind==='land'&&![3,5,6].includes(level)){for(let i=0;i<2600;i++){let x=random()*N,y=random()*N,sz=1+random()*2.7,colors=['#adc55d7a','#d4dc8855','#345b287e','#1f552d63','#8cb34d85'];g.strokeStyle=colors[i%5];g.lineWidth=.45+random()*.55;g.beginPath();g.moveTo(x,y);g.lineTo(x+(random()-.5)*2,y-sz);g.stroke();}}
 materialCacheV29.set(key,c);return c;
}
function patternV29(g,kind){return g.createPattern(materialV29(kind),'repeat')}
function groundBaseV29(g,x,y){g.fillStyle=patternV29(g,'land');g.fillRect(x,y,C,C)}
function groundFinishV29(g,x,y){g.save();g.globalAlpha=.25;g.fillStyle=patternV29(g,'land');g.fillRect(x,y,C,C);g.restore()}
function roadMaterialV29(g,routes){g.save();g.strokeStyle=patternV29(g,'road');for(const r of routes){roadPathV8(g,r);g.lineWidth=Math.max(1,r.half*2-14);g.stroke();}g.restore()}
function waterMaterialV29(g,x,y){if(world.routeVersion<3)return;g.save();g.fillStyle=patternV29(g,'water');for(const v of world.rivers){if(v.x-v.amp-v.width*1.6>x+C||v.x+v.amp+v.width*1.6<x)continue;let pts=[];for(let yy=y-12;yy<=y+C+12;yy+=6)pts.push([world.riverX(v,yy),yy,riverHalf(v,yy)*.93]);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]-p[2],p[1]):g.moveTo(p[0]-p[2],p[1]));for(let i=pts.length-1;i>=0;i--){let p=pts[i];g.lineTo(p[0]+p[2],p[1])}g.closePath();g.fill()}
 for(const l of world.lakes){if(l.x+l.rx*1.3<x||l.x-l.rx*1.3>x+C||l.y+l.ry*1.3<y||l.y-l.ry*1.3>y+C)continue;lakePathV9(g,l,.94);g.fill()}g.restore()}
// Tall pines use individually shaded sprays instead of flat stacked triangles.
function pineV29(g,o){const {x,y,r}=o,rr=rng(world.seed^Math.floor(x*131+y*337)),snow=level===5,lean=(rr()-.5)*r*.24,h=r*(1.55+rr()*.27),base=y+r*.25;g.save();shadowV25(g,x+r*.55,y+r*.48,r*1.48,r*.8,.35);g.strokeStyle='#6a4d32';g.lineWidth=Math.max(2,r*.105);g.beginPath();g.moveTo(x,base);g.lineTo(x+lean,y-h);g.stroke();
 for(let k=0;k<8;k++){const t=k/8,cx=x+lean*t,cy=y-r*.14-t*h*.86,w=r*(.92-t*.78),height=r*(.54-t*.22);let tips=[];for(let i=0;i<26;i++){let a=i*TAU/26,rad=.76+rr()*.31;tips.push([cx+Math.cos(a)*w*rad,cy+Math.sin(a)*height*.55*rad])}smoothOutlineV27(g,tips);let gr=g.createLinearGradient(cx-w*.65,cy-height,cx+w*.7,cy+height*.4);gr.addColorStop(0,snow?'#b2d1c8':'#a4c96b');gr.addColorStop(.38,snow?'#537d76':'#4f803c');gr.addColorStop(1,snow?'#264d55':'#153f2b');g.fillStyle=gr;g.fill();
  for(let j=0;j<21;j++){let side=j%2===0?-1:1,dx=(.13+rr()*.78)*w*side,dy=(rr()-.45)*height*.52,xx=cx+dx,yy=cy+dy,sz=w*(.16+rr()*.13);let col=snow?(j%3===0?'#e5f3efb0':'#9cbbb398'):(j%4===0?'#23472cbb':j%3===0?'#b9d879a5':'#669b45bb');g.strokeStyle=col;g.lineWidth=Math.max(.75,r*.018);g.lineCap='round';g.beginPath();g.moveTo(xx-side*sz*.7,yy-sz*.3);g.quadraticCurveTo(xx,yy,xx+side*sz,yy+sz*.2);g.moveTo(xx,yy);g.lineTo(xx+side*sz*.4,yy-sz*.32);g.moveTo(xx+side*sz*.22,yy+sz*.06);g.lineTo(xx+side*sz*.65,yy+sz*.46);g.stroke();}
  // V59: layered highlights on cached mature conifers, following each branch tier.
  if(r>=40){let hr=rng(world.seed^Math.floor(x*193+y*479+k*701));g.beginPath();for(let j=0;j<17;j++){let xx=cx+(hr()-.58)*w*1.55,yy=cy+(hr()-.7)*height*.38,z=w*(.035+hr()*.07);g.moveTo(xx-z,yy+z*.32);g.quadraticCurveTo(xx,yy-z*.4,xx+z,yy+z*.17);}g.strokeStyle=snow?'#f0fffa94':'#d6eaa478';g.lineWidth=Math.max(.65,r*.012);g.stroke();}
  if(snow){let xx=cx-w*.22,yy=cy-height*.17;ellipse(g,xx,yy,w*.45,height*.19,'#ecf7f5b0')}

 }
 g.restore();}
