'use strict';
// V169: graphics only; fixed simulation step and input are independent of quality.
const PROFILES_V22={
 desktop:{label:['Laptop / máy tính','Laptop / desktop'],fps:60,start:1.25,floor:1,high:2.5,budget:3600000,highBudget:5000000,tile:1.5,highTile:1.75,cache:68},
 tablet:{label:['Máy tính bảng','Tablet'],fps:60,start:2.0,floor:1.4,high:2.5,budget:2050000,highBudget:5000000,tile:1.75,highTile:1.75,cache:80},
 phone:{label:['Điện thoại','Phone'],fps:60,start:1.9,floor:1.35,high:2.65,budget:850000,highBudget:2700000,tile:1.5,highTile:1.5,cache:52}
};
function detectProfileV22(coarse,shortSide){return !coarse?'desktop':shortSide>=600?'tablet':'phone'}
const pointer170=matchMedia('(pointer: coarse)');
function qualityProfileV22(){return PROFILES_V22[detectProfileV22(pointer170.matches||(/Android|iPhone|iPad/i.test(navigator.userAgent||'')||(/Mac/i.test(navigator.platform||'')&&(navigator.maxTouchPoints||0)>1)),Math.min(screen.width,screen.height))]}
function qualityFraction169(p,q){return clamp((q-p.floor)/(p.high-p.floor),0,1)}
function emergencyFloor187(p){return Math.max(.85,p.floor*.8)}
function pixelPlanV22(w,h,dpr,quality,p,q){const a=qualityFraction169(p,q),budget=(p===PROFILES_V22.desktop?1300000:p.budget)+(p.highBudget-(p===PROFILES_V22.desktop?1300000:p.budget))*a;return Math.max(.5,Math.min(Math.max(dpr,p===PROFILES_V22.desktop?1.6:dpr),q,Math.sqrt(budget/Math.max(1,w*h))))}
function tileDensityV22(){let p=qualityProfileV22(),a=qualityFraction169(p,qualityScale);return p.tile+(a>=.70?.5:a>=.42?.25:0)}
function tileLimitV22(density){return Math.min(72,Math.max(1,Math.floor(qualityProfileV22().cache*1048576/(4*Math.round(C*density)**2))))}
let qualityResizePending103=false;
let refresh172=60,refreshSamples172=[];
function sampleRefresh172(ms){if(ms<5||ms>19)return;refreshSamples172.push(ms);if(refreshSamples172.length<90)return;const sorted=refreshSamples172.slice().sort((a,b)=>a-b),m=sorted[Math.floor(sorted.length*.25)];refresh172=m<9.4?120:m<12.8?90:60;refreshSamples172=[];}
function rates172(){return refresh172===90?[30,45]:[30,60];}

let qualityWorkV22=0,qualityIntervalV22=0,qualitySamplesV22=0,qualityGoodV22=0,qualityBadV22=0,qualityPersistAt169=0;
function resetQualityV22(){qualityResizePending103=false;qualityWorkV22=qualityIntervalV22=qualitySamplesV22=qualityGoodV22=qualityBadV22=0;qualityCheckAt=performance.now()}
function qualityKey169(){const p=qualityProfileV22();return ['adaptive172',p.label[1],Math.min(screen.width,screen.height),Math.max(screen.width,screen.height),devicePixelRatio||1,navigator.hardwareConcurrency||0,navigator.deviceMemory||0].join(':')}
function loadQuality169(){const p=qualityProfileV22(),s=read(qualityKey169());config.deviceProfile='auto';config.quality='auto';config.fps=s&&[30,45,60].includes(s.fps)?s.fps:60;return s&&Number.isFinite(s.q)?clamp(s.q,emergencyFloor187(p),p.high):p.start}
function saveQuality169(){write(qualityKey169(),{q:qualityScale,fps:config.fps});qualityPersistAt169=performance.now()}
// Fast degradation, conservative recovery; raise FPS before extra detail if feasible.
function qualityDecisionV22(p,q,fps,work,interval,good,bad){let target=1000/fps,slow=work>target*.83||interval>target*1.20,fast=work<target*.56&&interval<target*1.13;bad=slow?bad+1:0;good=fast?good+1:0;let next=q,nextFps=rates172().includes(fps)?fps:rates172().at(-1);const severe=work>target*1.6||interval>target*1.8;
 if(bad>=2||(severe&&bad>=1)){if(q>p.floor+.01)next=Math.max(p.floor,q-(severe?.42:.22));else if(fps>30)nextFps=30;else if(bad>=2)next=Math.max(emergencyFloor187(p),q-.10);else return {next,fps:nextFps,good,bad};bad=good=0}
 else if(good>=8){const higher=rates172().at(-1);if(q<p.floor-.01)next=Math.min(p.floor,q+.10);else if(fps<higher&&work<1000/higher*.55)nextFps=higher;else if(q<p.high-.01)next=Math.min(p.high,q+.13);good=bad=0}
 return {next,fps:nextFps,good,bad};}
function qualitySampleV22(t,interval,work,cost){if(document.hidden)return;const target=1000/config.fps;let a=qualitySamplesV22++===0?1:.10;qualityWorkV22+=(Math.min(work,target*4)-qualityWorkV22)*a;qualityIntervalV22+=(Math.min(interval,target*4)-qualityIntervalV22)*a;
 if(t-qualityCheckAt<900||qualitySamplesV22<8)return;qualityCheckAt=t;const p=qualityProfileV22(),d=qualityDecisionV22(p,qualityScale,config.fps,qualityWorkV22,qualityIntervalV22,qualityGoodV22,qualityBadV22);qualityGoodV22=d.good;qualityBadV22=d.bad;
 if(Math.abs(d.next-qualityScale)>.001||d.fps!==config.fps){let prev=pixelRatioV19(vw,vh),oldDensity=tileDensityV22();qualityScale=d.next;config.fps=d.fps;if(Math.abs(prev-pixelRatioV19(vw,vh))>.005)qualityResizePending103=true;if(world&&oldDensity!==tileDensityV22())world.tileJob103=null;qualityWorkV22=qualityIntervalV22=qualitySamplesV22=0;saveQuality169();}else if(t-qualityPersistAt169>15000&&qualityGoodV22>=2)saveQuality169();}
function applyQualityV22(){qualityScale=loadQuality169();resetQualityV22();resize(true)}
function effectScaleV103(){const p=qualityProfileV22(),min=p===PROFILES_V22.desktop?.45:.24;return min+(1-min)*qualityFraction169(p,qualityScale)}
// New cached architecture finish: roof ridge, subtle wall texture, window frames and stone threshold.
function houseV22(g,o){houseV6(g,o);let {x,y,r,style}=o,urban=level===2||level===7,w=r*1.45,d=r*1.18,h=urban?12+style*5:8+style*1.5,x0=x-w/2,y0=y-d/2,roofY=y0-h,base=roofY+d;g.save();g.lineWidth=.6;
 if(urban&&style!==0){g.strokeStyle='#e6eeea90';g.strokeRect(x0+1,roofY+1,w-1,d-3);g.strokeStyle='#243e4960';g.strokeRect(x0+5,roofY+5,w-10,d-11);for(let i=0;i<2;i++){let xx=x0+8+i*(w-16)/2;g.strokeStyle='#263d46';g.beginPath();g.moveTo(xx+2,roofY+13);g.lineTo(xx+5,roofY+13);g.moveTo(xx+2,roofY+15);g.lineTo(xx+5,roofY+15);g.stroke()}}
 else {let ridge=roofY+d*.48;g.strokeStyle='#fff0cf65';g.beginPath();g.moveTo(x0-2,ridge-1);g.lineTo(x0+w+2,ridge-1);g.stroke();g.strokeStyle='#302e2855';g.beginPath();g.moveTo(x0-2,roofY+d-1);g.lineTo(x0+w+2,roofY+d-1);g.stroke()}
 for(let j=0;j<(urban?Math.max(1,Math.floor(h/9)):1);j++)for(let i=0;i<Math.max(2,Math.floor(w/9));i++){let xx=x0+3+i*9,yy=base+2+j*8;if(yy+5>y0+d)continue;g.strokeStyle='#263d4866';g.strokeRect(xx-.3,yy-.3,6.6,5.6);g.fillStyle='#e4e5d0a0';g.fillRect(xx-.6,yy+5,7.2,.8)}g.fillStyle='#9b917b';g.fillRect(x-5,y0+d+2,10,1.2);g.restore()}

