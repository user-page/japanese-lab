/* ============================================================
   TRANG TRÍ GIÁNG SINH — tuyết hai tầng, sao lấp lánh, pháo giấy
   Bật/tắt trong Cài đặt; mặc định "auto": chỉ hiện từ 1/12 đến 6/1.
   Tôn trọng chế độ giảm chuyển động của hệ điều hành.
   ============================================================ */
const xel=id=>document.getElementById(id);
const xrnd=(a,b)=>a+Math.random()*(b-a);
function reducedMotion(){try{return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return false}}
const daysToXmas=()=>{
  const n=new Date(),y=n.getFullYear();
  const t=new Date(y,n.getMonth(),n.getDate());
  let d=new Date(y,11,25);
  if(t>d)d=new Date(y+1,11,25);
  return Math.round((d-t)/864e5);
};
function xmasSeason(){
  const n=new Date(), m=n.getMonth(), d=n.getDate();
  return m===11 || (m===0 && d<=6);
}
function xmasOn(){
  const mode=(typeof S!=="undefined"&&S&&S.xmas)||"auto";
  return mode==="on" || (mode!=="off" && xmasSeason());
}
function applyXmas(){
  const on=xmasOn();
  document.documentElement.setAttribute("data-xmas", on?"1":"0");
  ["sky","deco"].forEach(id=>{const e=xel(id); if(e) e.style.display=on?"":"none";});
  snowUpdate();
}

let SNOW={fc:null,fx:null,bc:null,bx:null,near:[],far:[],stars:[],conf:[],raf:0,w:0,h:0,dp:1,last:0};
const XCOLORS=["#b3242c","#0f6b3d","#c99a3a","#ffffff","#e8c56f","#3fbd86"];
function snowShouldRun(){
  if(!xmasOn())return false;
  if(reducedMotion())return false;
  if(typeof document!=="undefined"&&document.hidden)return false;
  return true;
}
function snowInit(){
  SNOW.fc=xel("snow"); SNOW.bc=xel("stars");
  if(!SNOW.fc||!SNOW.fc.getContext)return;
  SNOW.fx=SNOW.fc.getContext("2d");
  if(SNOW.bc&&SNOW.bc.getContext)SNOW.bx=SNOW.bc.getContext("2d");
  snowResize();
  window.addEventListener("resize",snowResize);
  document.addEventListener("visibilitychange",snowUpdate);
  snowUpdate();
}
function fitCanvas(c,x){
  if(!c||!x)return;
  c.width=Math.round(SNOW.w*SNOW.dp); c.height=Math.round(SNOW.h*SNOW.dp);
  c.style.width=SNOW.w+"px"; c.style.height=SNOW.h+"px";
  x.setTransform(SNOW.dp,0,0,SNOW.dp,0,0);
}
function snowResize(){
  SNOW.w=window.innerWidth; SNOW.h=window.innerHeight;
  SNOW.dp=Math.min(2,window.devicePixelRatio||1);
  fitCanvas(SNOW.fc,SNOW.fx); fitCanvas(SNOW.bc,SNOW.bx);
  snowSeed();
}
function snowSeed(){
  const area=SNOW.w*SNOW.h;
  const nNear=Math.max(8,Math.min(22,Math.round(area/62000)));
  const nFar =Math.max(18,Math.min(48,Math.round(area/25000)));
  const nStar=Math.max(14,Math.min(40,Math.round(area/34000)));
  SNOW.near=[];SNOW.far=[];SNOW.stars=[];
  for(let i=0;i<nNear;i++)SNOW.near.push({x:xrnd(0,SNOW.w),y:xrnd(0,SNOW.h),r:xrnd(2.2,3.6),s:xrnd(26,46),d:xrnd(0,6.28),a:xrnd(.34,.6)});
  for(let i=0;i<nFar;i++) SNOW.far.push({x:xrnd(0,SNOW.w),y:xrnd(0,SNOW.h),r:xrnd(.8,1.8),s:xrnd(11,24),d:xrnd(0,6.28),a:xrnd(.3,.55)});
  for(let i=0;i<nStar;i++)SNOW.stars.push({x:xrnd(0,SNOW.w),y:xrnd(0,SNOW.h*.75),r:xrnd(.7,1.7),p:xrnd(0,6.28),sp:xrnd(.7,1.9)});
}
function confettiBurst(n,cx,cy){
  if(!SNOW.fx||reducedMotion()||!xmasOn())return;
  cx=cx==null?SNOW.w/2:cx; cy=cy==null?SNOW.h*0.32:cy;
  for(let i=0;i<n;i++){
    const ang=xrnd(-Math.PI*0.95,-Math.PI*0.05), sp=xrnd(170,430);
    SNOW.conf.push({x:cx+xrnd(-40,40),y:cy+xrnd(-16,16),vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,
      rot:xrnd(0,6.28),vr:xrnd(-7,7),w:xrnd(4,8),h:xrnd(6,12),
      c:XCOLORS[(Math.random()*XCOLORS.length)|0],t:0,max:xrnd(1.5,2.6)});
  }
  if(!SNOW.raf&&snowShouldRun())SNOW.raf=requestAnimationFrame(snowFrame);
}
function snowFrame(t){
  if(!snowShouldRun()){SNOW.raf=0;snowStop();return}
  const fx=SNOW.fx,bx=SNOW.bx;
  if(!fx){SNOW.raf=0;return}
  const dt=Math.min(60,SNOW.last?t-SNOW.last:16), sec=dt/1000; SNOW.last=t;
  const dark=document.documentElement.getAttribute("data-theme")==="dark";
  if(bx){
    bx.clearRect(0,0,SNOW.w,SNOW.h);
    if(dark)for(const s of SNOW.stars){
      s.p+=s.sp*sec;
      const a=0.22+0.3*(0.5+0.5*Math.sin(s.p));
      bx.beginPath();bx.arc(s.x,s.y,s.r,0,6.2832);
      bx.fillStyle="rgba(255,240,200,"+a.toFixed(2)+")";bx.fill();
    }
    for(const f of SNOW.far){
      f.y+=f.s*sec; f.d+=0.0012*dt; f.x+=Math.sin(f.d)*0.32;
      if(f.y-f.r>SNOW.h){f.y=-4;f.x=xrnd(0,SNOW.w)}
      if(f.x<-8)f.x=SNOW.w+8; else if(f.x>SNOW.w+8)f.x=-8;
      bx.beginPath();bx.arc(f.x,f.y,f.r,0,6.2832);
      bx.fillStyle=dark?"rgba(255,255,255,"+f.a.toFixed(2)+")":"rgba(122,158,186,"+(f.a*0.9).toFixed(2)+")";
      bx.fill();
    }
  }
  fx.clearRect(0,0,SNOW.w,SNOW.h);
  for(const f of SNOW.near){
    f.y+=f.s*sec; f.d+=0.0016*dt; f.x+=Math.sin(f.d)*0.7;
    if(f.y-f.r>SNOW.h){f.y=-6;f.x=xrnd(0,SNOW.w)}
    if(f.x<-10)f.x=SNOW.w+10; else if(f.x>SNOW.w+10)f.x=-10;
    fx.beginPath();fx.arc(f.x,f.y,f.r,0,6.2832);
    fx.fillStyle=dark?"rgba(255,255,255,"+(f.a*0.75).toFixed(2)+")":"rgba(132,166,192,"+(f.a*0.6).toFixed(2)+")";
    fx.fill();
    fx.beginPath();fx.arc(f.x-f.r*0.28,f.y-f.r*0.28,f.r*0.4,0,6.2832);
    fx.fillStyle="rgba(255,255,255,"+(f.a*0.7).toFixed(2)+")";fx.fill();
  }
  if(SNOW.conf.length){
    for(let i=SNOW.conf.length-1;i>=0;i--){
      const c=SNOW.conf[i];
      c.t+=sec; c.vy+=620*sec; c.x+=c.vx*sec; c.y+=c.vy*sec; c.rot+=c.vr*sec; c.vx*=0.995;
      if(c.t>c.max||c.y>SNOW.h+30){SNOW.conf.splice(i,1);continue}
      const a=c.t>c.max-0.55?Math.max(0,(c.max-c.t)/0.55):1;
      fx.save();fx.translate(c.x,c.y);fx.rotate(c.rot);fx.globalAlpha=a;
      fx.fillStyle=c.c;fx.fillRect(-c.w/2,-c.h/2,c.w,c.h*(0.6+0.4*Math.abs(Math.cos(c.rot))));
      fx.restore();
    }
    fx.globalAlpha=1;
  }
  SNOW.raf=requestAnimationFrame(snowFrame);
}
function snowStop(){
  if(SNOW.raf){cancelAnimationFrame(SNOW.raf);SNOW.raf=0}
  SNOW.last=0;
  if(SNOW.fx)SNOW.fx.clearRect(0,0,SNOW.w,SNOW.h);
  if(SNOW.bx)SNOW.bx.clearRect(0,0,SNOW.w,SNOW.h);
  if(SNOW.fc)SNOW.fc.classList.remove("on");
  if(SNOW.bc)SNOW.bc.classList.remove("on");
}
function snowUpdate(){
  if(!SNOW.fc)return;
  if(snowShouldRun()){
    SNOW.fc.classList.add("on");
    if(SNOW.bc)SNOW.bc.classList.add("on");
    if(!SNOW.raf)SNOW.raf=requestAnimationFrame(snowFrame);
  } else snowStop();
}
document.addEventListener("DOMContentLoaded",()=>{ snowInit(); applyXmas(); });
