'use strict';
// V18: bounded art only; V17 geometry, collision and seed stay exactly unchanged.
function spanV18(e,l,t,r,b,pad=80){return [Math.max(0,(e.side%2?t:l)-pad),Math.min(e.length,(e.side%2?b:r)+pad)]}
function atV18(e,u,f){u=clamp(u,0,e.length);return edgeCoordV17(e,u,edgeDepthV17(e,u)*f)}
// World-aligned sampling prevents adjacent tile bakes from using different rock strata vertices.
function edgeSamplesV70(e,u0,u1,step=8){let lo=Math.max(0,Math.floor(u0/step)*step),hi=Math.min(e.length,Math.ceil(u1/step)*step),out=[];for(let u=lo;u<hi;u+=step)out.push(u);out.push(hi);return out;}
function stripV18(g,e,u0,u1,f0,f1,col){let a=[],b=[];for(const u of edgeSamplesV70(e,u0,u1)){a.push(atV18(e,u,f0(u)));b.push(atV18(e,u,f1(u)))}poly(g,a.concat(b.reverse()).map(p=>[p.x,p.y]),col)}
function detailEdgeV18(g,e,l,t,r,b){const [lo,hi]=spanV18(e,l,t,r,b),k=e.kind,snow=level===5,dry=level===3||level===6;
 if(k==='cliff'||k==='abyss'){
  const abyss=k==='abyss',base=abyss?(dry?'#a97b62':'#89958e'):dry?'#bc8965':snow?'#b9c9cc':'#9ca69a';
  // A continuous uneven rock face, with shadowed recesses and sediment shelves.
  const f=(u,j)=>1-j*.14+Math.sin(u*.025+j*.82)*.024+Math.sin(u*.074+j*.41)*.011;
  for(let j=0;j<6;j++){let col=shade(base,(abyss?[1.08,.81,.65,.48,.34,.24]:[1.12,.82,.98,.64,.85,.60])[j]);stripV18(g,e,lo,hi,u=>Math.min(1,f(u,j)),u=>Math.max(.09,f(u,j+1)),col);let pts=[];for(const u of edgeSamplesV70(e,lo,hi,8))pts.push(atV18(e,u,clamp(f(u,j+1),0,1)));if(pts.length>1)line(g,pts,j%2?'#142c3350':'#ead8bc65',j===0?1.8:1);}
  // Broad fractured rock facets; clipped by the existing edge silhouette and cached in terrain tiles.
  for(let i=Math.floor((lo-45)/44);i<=Math.ceil((hi+45)/44);i++){
   let rr=rng(world.seed^Math.imul(i+1701,72353)^Math.imul(e.side+7,11777)),u=i*44+rr()*18;
   if(u<0||u>e.length)continue;let w=13+rr()*17,top=.91+rr()*.06,mid=.67+rr()*.13,bot=.39+rr()*.17;
   let a=atV18(e,u-w,top-.04),b=atV18(e,u+w*.65,top),c=atV18(e,u+w*.27,mid),d=atV18(e,u-w*.58,bot),q=atV18(e,u+w*.8,bot+.04);
   poly(g,[a,b,c,d].map(p=>[p.x,p.y]),snow?'#ecf5eb20':dry?'#f5d1a224':'#e1dfb924');
   poly(g,[b,q,d,c].map(p=>[p.x,p.y]),abyss?'#0d1e2c32':'#253a3430');
   line(g,[a,b,c],snow?'#f1f8ed50':'#e6c8a342',.9);
   line(g,[c,d],'#1b2b2b65',1.2);
  }
  for(let i=Math.floor(lo/26);i<=Math.ceil(hi/26);i++){let rr=rng(world.seed^Math.imul(i+1,71237)^Math.imul(e.side+2,9989)),u=i*26+rr()*17;if(u<0||u>e.length)continue;let d=rr()*.22+.73,deep=d-(.15+rr()*.39),w=7+rr()*18;let a=atV18(e,u-w,d),b=atV18(e,u+w,d-.04),c=atV18(e,u+w*.4,deep),q=atV18(e,u-w*.45,deep+.04);poly(g,[a,b,c,q].map(p=>[p.x,p.y]),abyss?'#16263239':'#25333038');let crack=[atV18(e,u,d+.07),atV18(e,u-w*.22,d-.08),atV18(e,u+w*.2,d-.16),atV18(e,u-w*.12,deep)];line(g,crack,'#202c2c80',.8+rr()*1.3);if(rr()<.66){let p=atV18(e,u-w*.8,.95-rr()*.12);ellipse(g,p.x,p.y,2+rr()*6,1.2+rr()*3,snow?'#e4f0eeb0':dry?'#e7b17d80':'#688851a0')}}
 }else if(k==='sea'||k==='river'){
  // Irregular wet sand / gravel and underwater shoals follow the shared shoreline.
  for(let i=Math.floor(lo/17);i<=Math.ceil(hi/17);i++){let rr=rng(world.seed^Math.imul(i+7,32479)^Math.imul(e.side+4,8513)),u=i*17+rr()*12;if(u<0||u>e.length)continue;let p=atV18(e,u,.97+rr()*.025);ellipse(g,p.x,p.y,1.1+rr()*4,1+rr()*2,k==='sea'?'#a58c606f':'#72846591');let q=atV18(e,u,.76+rr()*.13);ellipse(g,q.x,q.y,4+rr()*9,2+rr()*5,'#b8e0b82c');}
 }else if(k==='forest'){
  // Small irregular understory pockets along the forest edge; entirely inside solid belt.
  for(let i=Math.floor(lo/22);i<=Math.ceil(hi/22);i++){let rr=rng(world.seed^Math.imul(i+9,52379)^Math.imul(e.side+1,1567)),u=i*22+rr()*16;if(u<0||u>e.length)continue;let p=atV18(e,u,.94+rr()*.045),rad=4+rr()*8;ellipse(g,p.x+2,p.y+2,rad,rad*.65,'#20382255');for(let j=0;j<5;j++){let a=rr()*TAU,d=rr()*rad;ellipse(g,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,2+rr()*4,2+rr()*3,snow?'#c8d8d7bb':['#6c9a49','#8aaf58','#3c6b37'][j%3])}}
 }
}
// River mouths only where the river actually reaches an abyss, never a fake waterfall on land.
function fallsV18(w){if(w.falls18)return w.falls18;const out=[];for(let e of w.borders||[]){if(e.kind!=='abyss'||e.side%2)continue;for(let v of w.rivers){let y=e.side===0?e.max:H-e.max,u=w.riverX(v,y);for(let i=0;i<12;i++){let p=atV18(e,u,1);y=p.y;u=w.riverX(v,y)}let a=atV18(e,u,1),inside=atV18(e,u,1.08); // atV18 permits f >1
 let lip=atV18(e,u,.98);if(w.edgeKind(lip.x,lip.y)!=='abyss')continue;
 if(!w.water(inside.x,inside.y)||w.edgeKind(inside.x,inside.y))continue;
 out.push({e,u,width:riverHalf(v,y)*.84});}}
 return w.falls18=out;
}
function animateEdgesV18(g,l,t,r,b){if(!world.borders?.length)return;const low=config.quality==='low'||(config.quality==='auto'&&scale<.85);for(let e of world.borders){if(!edgeVisibleV17(e,l,t,r,b)||!['sea','river','abyss'].includes(e.kind))continue;let [lo,hi]=spanV18(e,l,t,r,b,35);g.save();g.beginPath();edgePathV17(g,e);g.clip();for(let other of world.borders){if(other===e||!edgeSolidV17(other.kind)||!edgeVisibleV17(other,l,t,r,b))continue;g.beginPath();g.rect(-10,-10,W+20,H+20);edgePathV17(g,other);g.clip('evenodd')}if(e.kind!=='abyss'){
  const step=low?96:48;for(let i=Math.floor(lo/step);i<=Math.ceil(hi/step);i++){let rr=rng(world.seed^Math.imul(i+3,31517)^e.side),u=i*step+rr()*step*.6;if(u<0||u>e.length)continue;let phase=simTime*.32+i*.27+rr(),f=.69+.25*(phase-Math.floor(phase)),len=8+rr()*20,pts=[];for(let j=-2;j<=2;j++)pts.push(atV18(e,u+j*len/2,f+Math.sin(j*.9+i)*.008));line(g,pts,`rgba(235,255,246,${.12+.22*Math.sin((phase%1)*Math.PI)})`,e.kind==='sea'?1.4:1.1)}
 }else for(let fall of fallsV18(world)){if(fall.e!==e||fall.u+fall.width<lo||fall.u-fall.width>hi)continue;let u=fall.u,w=fall.width;
  // A tapered, ragged curtain with soft outer veils, not a rectangular patch.
  const curtain=(fraction,opacity)=>{let a=[],b=[];for(let j=0;j<=14;j++){let f=1-j*.053,half=w*fraction*(.86+.14*Math.cos(j*.35)+.10*Math.sin(j*.8+u)),shift=Math.sin(j*.22)*w*.06;a.push(atV18(e,u+shift-half,f));b.push(atV18(e,u+shift+half,f))}let start=atV18(e,u,1),end=atV18(e,u,.25),gr=g.createLinearGradient(start.x,start.y,end.x,end.y);gr.addColorStop(0,`rgba(72,157,174,${opacity*.74})`);gr.addColorStop(.25,`rgba(162,218,218,${opacity})`);gr.addColorStop(.75,`rgba(95,161,180,${opacity*.65})`);gr.addColorStop(1,'rgba(118,182,188,0)');poly(g,a.concat(b.reverse()).map(p=>[p.x,p.y]),gr)};
  curtain(1.1,.30);curtain(.93,.59);curtain(.75,.36);
  for(let i=0;i<(low?8:17);i++){let rr=rng(world.seed^Math.imul(i+9,19333)^Math.floor(u)),x=u+(rr()-.5)*w*1.45,f=1-((simTime*.9+rr())%1)*.66,pts=[atV18(e,x,f),atV18(e,x+Math.sin(i)*2,Math.max(.3,f-.10))];line(g,pts,i%3?'#d8f5ed60':'#f4fffa9a',.8+rr()*1.7)}
  for(let i=0;i<(low?5:12);i++){let rr=rng(world.seed^Math.imul(i+3,33223)),p=atV18(e,u+(rr()-.5)*w*1.9,.27+Math.sin(simTime*1.4+i)*.045);ellipse(g,p.x,p.y,4+rr()*10,3+rr()*6,'#c2e4de22')}
 }g.restore()}}
