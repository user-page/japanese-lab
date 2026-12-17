/* ============================================================
   ĐUA RANK ONLINE — đồng bộ điểm XP qua Firebase (Auth + Firestore)
   Dùng collection "players_jp" nên không lẫn với English Lab.
   Tự tắt và trang vẫn chạy bình thường nếu chưa cấu hình, hoặc
   khi môi trường chặn mạng (ví dụ bản artifact trên Claude).
   ============================================================ */
const FB={state:"off",api:null,auth:null,db:null,user:null,rows:[],err:"",busy:false,lastPush:0};
const SDK_LOCAL="./vendor/firebase.js";
const SDK_CDN="https://www.gstatic.com/firebasejs/11.1.0/";
const COL="players_jp";

function fbConfigured(){ const c=window.FIREBASE_CONFIG; return !!(c&&c.apiKey&&c.projectId&&c.appId); }
function cloudAllowed(){ return (S&&S.cloud)==="on"; }
function fbShutdown(){
  try{ if(FB.auth&&FB.api&&FB.user) FB.api.signOut(FB.auth); }catch(e){}
  clearTimeout(SYNC.timer); FB.state="off"; FB.user=null; FB.rows=[]; FB.api=null; FB.auth=null; FB.db=null;
}
async function fbInit(){
  if(!cloudAllowed()){ FB.state="disabled"; return FB.state; }   /* chưa cho phép: không nạp SDK, không gọi mạng */
  if(FB.state!=="off"&&FB.state!=="disabled") return FB.state;
  if(!fbConfigured()){ FB.state="unconfigured"; return FB.state; }
  FB.state="loading";
  try{
    let mod=null;
    try{ mod=await import(new URL(SDK_LOCAL,document.baseURI).href); }
    catch(e1){
      const [app,auth,fs]=await Promise.all([
        import(SDK_CDN+"firebase-app.js"), import(SDK_CDN+"firebase-auth.js"), import(SDK_CDN+"firebase-firestore.js")]);
      mod=Object.assign({},app,auth,fs);
    }
    FB.api=mod;
    const a=FB.api.initializeApp(window.FIREBASE_CONFIG);
    FB.auth=FB.api.getAuth(a); FB.db=FB.api.getFirestore(a); FB.state="ready";
    FB.api.onAuthStateChanged(FB.auth,u=>{
      FB.user=u||null;
      if(u){ S.online={uid:u.uid,email:u.email||"",name:u.displayName||USER}; save();
        fbSync({}).then(()=>{ CLOUD_PROFILES=null; fbPush(true).then(()=>fbLoad()); }); }
      if(S.page==="rank") PAGES.rank();
    });
  }catch(e){ FB.state="blocked"; FB.err=(e&&e.message)||String(e); }
  return FB.state;
}
function fbErrVi(e){
  const c=(e&&e.code)||"";
  const m={"auth/invalid-email":"Email không hợp lệ.","auth/missing-password":"Chưa nhập mật khẩu.",
  "auth/weak-password":"Mật khẩu phải từ 6 ký tự trở lên.","auth/email-already-in-use":"Email này đã có tài khoản — hãy chọn Đăng nhập.",
  "auth/invalid-credential":"Email hoặc mật khẩu không đúng.","auth/wrong-password":"Mật khẩu không đúng.",
  "auth/user-not-found":"Chưa có tài khoản với email này.","auth/too-many-requests":"Thử quá nhiều lần, chờ ít phút rồi thử lại.",
  "auth/network-request-failed":"Không kết nối được mạng.",
  "auth/unauthorized-domain":"Tên miền này chưa được cho phép trong Firebase → Authentication → Settings → Authorized domains.",
  "permission-denied":"Firestore Rules đang chặn thao tác này (hãy dán lại tệp firestore.rules)."};
  return m[c]||((e&&e.message)||"Có lỗi xảy ra.");
}
function cleanName(n){ return String(n||"").trim().slice(0,24); }
async function fbSignUp(){
  const em=($("#fbEmail").value||"").trim(), pw=$("#fbPass").value||"", nm=cleanName($("#fbName").value||USER);
  if(nm.length<2) return toast("Tên hiển thị cần ít nhất 2 ký tự");
  FB.busy=true; FB.err=""; PAGES.rank();
  try{
    const r=await FB.api.createUserWithEmailAndPassword(FB.auth,em,pw);
    await FB.api.updateProfile(r.user,{displayName:nm});
    S.online={uid:r.user.uid,email:em,name:nm}; save();
    toast("Đã tạo tài khoản online cho "+nm);
  }catch(e){ FB.err=fbErrVi(e); }
  FB.busy=false; PAGES.rank();
}
async function fbSignIn(){
  const em=($("#fbEmail").value||"").trim(), pw=$("#fbPass").value||"";
  FB.busy=true; FB.err=""; PAGES.rank();
  try{ await FB.api.signInWithEmailAndPassword(FB.auth,em,pw); toast("Đã đăng nhập bảng xếp hạng"); }
  catch(e){ FB.err=fbErrVi(e); }
  FB.busy=false; PAGES.rank();
}
async function fbReset(){
  const em=($("#fbEmail").value||"").trim();
  if(!em) return toast("Nhập email trước rồi bấm lại");
  try{ await FB.api.sendPasswordResetEmail(FB.auth,em); toast("Đã gửi email đặt lại mật khẩu"); }
  catch(e){ FB.err=fbErrVi(e); PAGES.rank(); }
}
async function fbSignOut(){
  try{ await FB.api.signOut(FB.auth) }catch(e){}
  FB.user=null; FB.rows=[]; S.online=null; save(); toast("Đã đăng xuất khỏi bảng xếp hạng"); PAGES.rank();
}
function fbPayload(){
  const t=totalAnswered();
  return {
    name:cleanName((S.online&&S.online.name)||USER),
    xp:Math.max(0,Math.round(S.xp||0)),
    week:Math.max(0,Math.round(weekXP())),
    streak:Math.max(0,Math.round(S.streak.n||0)),
    acc:t.t?Math.round(t.c/t.t*100):0,
    answered:Math.max(0,Math.round(t.t||0)),
    mastered:masteredCount(),
    badges:Object.keys(S.badges||{}).length,
    level:String((S.exam&&S.exam.target)||S.lv||"N3").slice(0,4),
    updatedAt:FB.api.serverTimestamp()
  };
}
async function fbPush(force){
  if(FB.state!=="ready"||!FB.user) return false;
  const now=Date.now();
  if(!force&&now-FB.lastPush<20000) return false;
  FB.lastPush=now;
  try{ await FB.api.setDoc(FB.api.doc(FB.db,COL,FB.user.uid),fbPayload()); return true; }
  catch(e){ FB.err=fbErrVi(e); return false; }
}
async function fbLoad(){
  if(FB.state!=="ready") return;
  try{
    const q=FB.api.query(FB.api.collection(FB.db,COL),FB.api.orderBy("xp","desc"),FB.api.limit(50));
    const snap=await FB.api.getDocs(q);
    FB.rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())); FB.err="";
  }catch(e){ FB.err=fbErrVi(e); }
  if(S.page==="rank") PAGES.rank();
}
async function fbRefresh(){ FB.busy=true; PAGES.rank(); await fbPush(true); await fbLoad(); FB.busy=false; PAGES.rank(); }
function fbAfterSession(){ if(FB.state==="ready"&&FB.user){ fbPush(true).then(()=>fbLoad()); syncSoon(); } }

/* ---------- giao diện tab Toàn cầu ---------- */
function viewOnline(){
  if(!cloudAllowed())
    return '<div class="card" style="margin-top:12px"><b style="font-size:15px">Trang đang chạy hoàn toàn trong máy bạn</b>'+
      '<p class="muted" style="margin-top:6px">Chưa có bất kỳ kết nối nào được gửi đi. Nếu bật, trang sẽ liên lạc với ba địa chỉ của Google: '+
      '<span class="jp">identitytoolkit.googleapis.com</span> (đăng nhập), <span class="jp">securetoken.googleapis.com</span> (làm mới phiên) và '+
      '<span class="jp">firestore.googleapis.com</span> (lưu tiến độ). Nội dung gửi đi chỉ gồm dữ liệu học của bạn: XP, lịch ôn, sổ lỗi, lịch sử buổi học.</p>'+
      '<p class="muted">Nếu đây là máy công ty, hãy hỏi bộ phận IT trước khi bật.</p>'+
      '<button class="btn" onclick="S.cloud=\'on\';save();fbInit().then(()=>render());toast(\'Đã cho phép kết nối Firebase\')">Bật kết nối đám mây</button>'+
      ' <button class="btn out" onclick="go(\'settings\')">Xem lại trong Cài đặt</button></div>';
  if(FB.state==="off"){ fbInit().then(()=>{ if(S.page==="rank") PAGES.rank(); }); }
  if(FB.state==="unconfigured")
    return '<div class="warnbox" style="margin-top:12px"><b>Chưa bật đua rank online.</b> Trang đang chạy hoàn toàn trong máy bạn. '+
      'Để so điểm với người ở máy khác, dán cấu hình Firebase vào tệp <b>firebase-config.js</b> (hướng dẫn trong README).</div>';
  if(FB.state==="loading") return '<div class="card" style="margin-top:12px">Đang kết nối máy chủ…</div>';
  if(FB.state==="blocked")
    return '<div class="warnbox" style="margin-top:12px"><b>Không kết nối được máy chủ ở bản này.</b> '+
      'Bản artifact trên Claude chặn kết nối ra ngoài, nên bảng xếp hạng toàn cầu chỉ chạy trên trang web bạn tự host '+
      '(GitHub Pages hoặc Netlify). Mọi phần khác vẫn hoạt động bình thường.'+
      (FB.err?'<div class="muted" style="margin-top:7px">Chi tiết: '+esc(FB.err)+'</div>':"")+'</div>';
  if(!FB.user){
    return '<div class="card" style="margin-top:12px"><b style="font-size:15px">Đăng nhập để đua rank online</b>'+
      '<p class="muted" style="margin-top:5px">Tài khoản online tách riêng với tài khoản trong máy. Điểm của tài khoản <b>'+esc(USER)+'</b> sẽ được đồng bộ lên bảng chung sau khi đăng nhập.</p>'+
      (FB.err?'<div class="fb ng" style="margin-top:10px">'+esc(FB.err)+'</div>':"")+
      '<div style="margin-top:12px"><label class="muted">Tên hiển thị</label><input class="inp" id="fbName" value="'+esc(USER)+'" maxlength="24"></div>'+
      '<div style="margin-top:8px"><label class="muted">Email</label><input class="inp" id="fbEmail" type="email" placeholder="ban@example.com"></div>'+
      '<div style="margin-top:8px"><label class="muted">Mật khẩu (từ 6 ký tự)</label><input class="inp" id="fbPass" type="password" placeholder="••••••"></div>'+
      '<div class="wrap" style="margin-top:14px">'+
      '<button class="btn" onclick="fbSignIn()"'+(FB.busy?" disabled":"")+'>Đăng nhập</button>'+
      '<button class="btn sec" onclick="fbSignUp()"'+(FB.busy?" disabled":"")+'>Tạo tài khoản mới</button>'+
      '<button class="btn out" onclick="fbReset()">Quên mật khẩu</button></div>'+
      '<p class="muted" style="margin-top:10px">Tên hiển thị sẽ công khai với mọi người xem bảng xếp hạng — nên dùng biệt danh. Email không hiển thị cho ai.</p></div>';
  }
  const rows=FB.rows.slice(), mine=rows.findIndex(r=>r.id===FB.user.uid);
  let h='<div class="wrap" style="margin:12px 0;align-items:center">'+
    '<span class="chip ok">🌐 '+esc((S.online&&S.online.name)||USER)+'</span>'+
    '<span class="chip">hạng '+(mine>=0?mine+1:"—")+' / '+rows.length+'</span>'+
    '<button class="btn out" onclick="fbRefresh()"'+(FB.busy?" disabled":"")+'>'+(FB.busy?"Đang đồng bộ…":"Đồng bộ lại")+'</button>'+
    '<button class="btn out" onclick="fbSignOut()">Đăng xuất</button></div>';
  if(FB.err) h+='<div class="fb ng" style="margin-bottom:10px">'+esc(FB.err)+'</div>';
  if(!rows.length) return h+'<div class="card">Chưa có ai trên bảng. Học một phiên rồi bấm Đồng bộ lại để xuất hiện.</div>';
  h+='<div class="ilist">';
  rows.forEach((r,i)=>{
    const me=r.id===FB.user.uid, rr=rankOf(r.xp||0).r;
    h+='<div class="item" style="cursor:default'+(me?';border-color:var(--ai)':"")+'">'+
      '<span style="width:34px;font-weight:700;color:var(--tx3)">'+(i===0?"🥇":i===1?"🥈":i===2?"🥉":"#"+(i+1))+'</span>'+
      '<div style="flex:1"><div class="ttl" style="font-size:14px">'+esc(r.name||"(không tên)")+(me?' <span class="chip ai">bạn</span>':"")+'</div>'+
      '<div class="sub">'+rr.i+' '+esc(rr.n)+' · '+(r.level||"")+' · '+(r.answered||0)+' câu · 🔥 '+(r.streak||0)+' ngày · '+(r.acc||0)+'% đúng</div></div>'+
      '<div style="text-align:right"><b>'+(r.xp||0).toLocaleString("vi-VN")+'</b><div class="muted">XP</div></div></div>';
  });
  h+='</div><p class="muted" style="margin-top:10px">Bảng hiện 50 người điểm cao nhất, cập nhật khi bạn kết thúc một phiên học hoặc bấm Đồng bộ lại.</p>';
  return h;
}


/* ============================================================
   SAO LƯU TIẾN ĐỘ LÊN ĐÁM MÂY (tùy chọn, cần đăng nhập Firebase)
   Lưu toàn bộ hồ sơ: XP, lịch ôn SRS, sổ lỗi, lịch sử buổi học.
   Mỗi tài khoản Firebase giữ một bản sao lưu cho mỗi hồ sơ trong máy.
   ============================================================ */
const BCOL="backups_jp";
function backupPayload(){
  const copy=JSON.parse(JSON.stringify(S));
  if(copy.log&&copy.log.length>600) copy.log=copy.log.slice(-600);   // giữ 600 câu gần nhất cho gọn
  return JSON.stringify(copy);
}
function fmtBytes(n){ return n>=1048576?(n/1048576).toFixed(2)+" MB":Math.round(n/1024)+" KB"; }
async function fbBackupUp(){
  if(FB.state!=="ready"||!FB.user) return toast("Hãy đăng nhập ở mục Xếp hạng → Toàn cầu trước");
  const data=backupPayload();
  if(data.length>900000) return toast("Dữ liệu quá lớn ("+fmtBytes(data.length)+") — hãy dùng Xuất JSON trong Cài đặt");
  FB.busy=true; PAGES.account();
  try{
    await FB.api.setDoc(FB.api.doc(FB.db,BCOL,FB.user.uid+"__"+USER),
      {owner:FB.user.uid, profile:USER, data:data, size:data.length, at:FB.api.serverTimestamp()});
    S.backup={at:new Date().toISOString().slice(0,16).replace("T"," "), by:(S.online&&S.online.email)||""};
    save(); toast("Đã sao lưu "+fmtBytes(data.length)+" lên đám mây");
  }catch(e){ toast("Sao lưu lỗi: "+fbErrVi(e)); }
  FB.busy=false; PAGES.account();
}
async function fbBackupDown(){
  if(FB.state!=="ready"||!FB.user) return toast("Hãy đăng nhập ở mục Xếp hạng → Toàn cầu trước");
  FB.busy=true; PAGES.account();
  try{
    const snap=await FB.api.getDoc(FB.api.doc(FB.db,BCOL,FB.user.uid+"__"+USER));
    if(!snap.exists()){ toast("Chưa có bản sao lưu nào cho hồ sơ "+USER); }
    else{
      const d=snap.data();
      if(!confirm("Khôi phục bản sao lưu ("+fmtBytes(d.size||0)+") vào hồ sơ \""+USER+"\"?\nTiến độ hiện tại của hồ sơ này sẽ bị ghi đè.")){ FB.busy=false; return PAGES.account(); }
      const r=JSON.parse(d.data);
      S=Object.assign(clone(DEFAULT), r); save(); applyPrefs(); toast("Đã khôi phục tiến độ từ đám mây");
      FB.busy=false; return go("dash");
    }
  }catch(e){ toast("Khôi phục lỗi: "+fbErrVi(e)); }
  FB.busy=false; PAGES.account();
}

/* ============================================================
   ĐỒNG BỘ GIỮA CÁC THIẾT BỊ
   Nguyên tắc: KHÔNG bao giờ ghi đè mù. Mỗi lần đồng bộ sẽ tải bản
   trên đám mây về, HỢP NHẤT với bản trong máy rồi đẩy kết quả lên.
   Các số liệu chỉ tăng (XP, số câu đúng, số lần ôn) nên hợp nhất
   bằng cách lấy giá trị lớn hơn — học ở máy nào cũng không mất.
   ============================================================ */
const SYNC={busy:false, at:"", err:"", timer:0, auto:true};
function syncId(u){ return FB.user.uid+"__"+(u||USER); }
function hhmm(){ const n=new Date(); return String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0"); }
const maxN=(a,b)=>Math.max(a||0,b||0);

function mergeState(a,b){
  if(!b) return a; if(!a) return b;
  const m=JSON.parse(JSON.stringify(a));
  /* XP: hợp nhất theo từng ngày rồi lấy tổng lớn nhất */
  m.xpHist=Object.assign({},b.xpHist||{});
  for(const d in (a.xpHist||{})) m.xpHist[d]=maxN(a.xpHist[d],(b.xpHist||{})[d]);
  let sum=0; for(const d in m.xpHist) sum+=m.xpHist[d]||0;
  m.xp=Math.max(maxN(a.xp,b.xp), sum);
  /* thống kê theo cấp và kỹ năng: bộ đếm chỉ tăng */
  m.stats=JSON.parse(JSON.stringify(b.stats||{}));
  for(const lv in (a.stats||{})){ m.stats[lv]=m.stats[lv]||{};
    for(const k in a.stats[lv]){ const x=a.stats[lv][k], y=(m.stats[lv][k]||{});
      m.stats[lv][k]={c:maxN(x.c,y.c), t:maxN(x.t,y.t)}; } }
  /* lịch ôn SRS: giữ thẻ đã ôn nhiều lần hơn, hòa thì giữ hạn xa hơn */
  m.srs=Object.assign({},b.srs||{});
  for(const k in (a.srs||{})){
    const x=a.srs[k], y=m.srs[k];
    if(!y) m.srs[k]=x;
    else m.srs[k]=(x.reps>y.reps)?x:(y.reps>x.reps)?y:((x.due||0)>=(y.due||0)?x:y);
  }
  /* sổ lỗi: gộp, cùng một câu thì lấy số lần sai lớn hơn và ngày mới hơn */
  const em={}; [].concat(b.errors||[],a.errors||[]).forEach(e=>{
    const k=e.key+"|"+e.q, o=em[k];
    em[k]= o? Object.assign({},o,{n:maxN(o.n,e.n), date:(o.date>e.date?o.date:e.date)}) : e;
  });
  m.errors=Object.values(em).sort((x,y)=>(y.date||"").localeCompare(x.date||"")).slice(0,400);
  /* lịch sử buổi học: gộp theo ngày+giờ+loại, bỏ trùng */
  const sm={}; [].concat(b.sessions||[],a.sessions||[]).forEach(x=>{ sm[x.d+"|"+x.t+"|"+x.k+"|"+x.n]=x; });
  m.sessions=Object.values(sm).sort((x,y)=>(y.d+y.t).localeCompare(x.d+x.t)).slice(0,300);
  /* nhật ký từng câu */
  const lg=[].concat(b.log||[],a.log||[]); m.log=lg.slice(-800);
  /* huy hiệu: giữ ngày đạt sớm nhất */
  m.badges=Object.assign({},b.badges||{});
  for(const k in (a.badges||{})){ const o=m.badges[k]; m.badges[k]= o? (o<a.badges[k]?o:a.badges[k]) : a.badges[k]; }
  /* ghi chú (bài đọc đã làm, số câu chính tả/xếp câu đúng) */
  m.notes=Object.assign({},b.notes||{});
  for(const k in (a.notes||{})){
    const x=a.notes[k], y=m.notes[k];
    if(y==null) m.notes[k]=x;
    else if(typeof x==="number") m.notes[k]=maxN(x,y);
    else if(x&&x.pct!=null) m.notes[k]=(maxN(x.pct,y.pct)===x.pct?x:y);
    else if(k==="dictDone"||k==="orderDone") m.notes[k]=Object.assign({},y,x);
    else m.notes[k]=x;
  }
  /* chuỗi ngày học và mục tiêu hôm nay: lấy theo ngày gần nhất */
  const la=(a.streak||{}).last||"", lb=(b.streak||{}).last||"";
  m.streak = la===lb ? {last:la,n:maxN((a.streak||{}).n,(b.streak||{}).n)} : (la>lb? a.streak : b.streak);
  const da=(a.daily||{}).date||"", db=(b.daily||{}).date||"";
  m.daily = da===db ? {date:da,done:maxN((a.daily||{}).done,(b.daily||{}).done),bonus:maxN((a.daily||{}).bonus,(b.daily||{}).bonus)}
                    : (da>db? a.daily : b.daily);
  /* ngày tạo hồ sơ: lấy sớm nhất; mục tiêu và ngày thi: ưu tiên máy đang dùng */
  m.created = (a.created&&b.created)? (a.created<b.created?a.created:b.created) : (a.created||b.created||"");
  m.goal = a.goal||b.goal||20;
  m.exam = (a.exam&&a.exam.date)? a.exam : (b.exam||a.exam);
  return m;
}

async function fbSync(opts){
  opts=opts||{};
  if(FB.state!=="ready"||!FB.user){ if(opts.manual) toast("Hãy đăng nhập ở Xếp hạng → Toàn cầu trước"); return false; }
  if(SYNC.busy) return false;
  SYNC.busy=true; SYNC.err="";
  if(opts.manual&&S.page==="account") PAGES.account();
  try{
    const ref=FB.api.doc(FB.db,BCOL,syncId());
    const snap=await FB.api.getDoc(ref);
    let pulled=0;
    if(snap.exists()){
      let cloud=null; try{ cloud=JSON.parse(snap.data().data) }catch(e){}
      if(cloud){ S=mergeState(S,cloud); pulled=1; }
    }
    const payload=backupPayload();
    if(payload.length>950000) throw new Error("Dữ liệu quá lớn để đồng bộ ("+fmtBytes(payload.length)+")");
    await FB.api.setDoc(ref,{owner:FB.user.uid, profile:USER, data:payload, size:payload.length,
      at:FB.api.serverTimestamp(), device:(navigator.platform||"")+" · "+hhmm()});
    SYNC.at=hhmm();
    S.backup={at:new Date().toISOString().slice(0,16).replace("T"," "), by:(S.online&&S.online.email)||""};
    save(); applyPrefs();
    if(opts.manual) toast(pulled?"Đã đồng bộ hai chiều ("+fmtBytes(payload.length)+")":"Đã tải tiến độ lên đám mây");
    if(["account","dash","history","progress"].includes(S.page)) render();
  }catch(e){
    SYNC.err=(e&&e.code)?fbErrVi(e):((e&&e.message)||String(e));
    if(opts.manual) toast("Đồng bộ lỗi: "+SYNC.err);
  }
  SYNC.busy=false;
  if(S.page==="account") PAGES.account();
  return true;
}
/* gọi sau mỗi buổi học, dồn lại tối đa 15 giây một lần */
function syncSoon(){
  if(!SYNC.auto||FB.state!=="ready"||!FB.user) return;
  clearTimeout(SYNC.timer);
  SYNC.timer=setTimeout(()=>fbSync({}),15000);
}
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&SYNC.auto&&FB.user){ clearTimeout(SYNC.timer); fbSync({}); } });

/* lấy tiến độ từ một hồ sơ khác trên đám mây (khi đổi máy, đặt tên khác) */
async function fbPullFrom(profile){
  if(FB.state!=="ready"||!FB.user) return;
  if(!confirm("Hợp nhất tiến độ của hồ sơ \""+profile+"\" trên đám mây vào hồ sơ \""+USER+"\" ở máy này?\nDữ liệu hiện có sẽ được giữ, hai bên cộng gộp."))return;
  SYNC.busy=true; PAGES.account();
  try{
    const snap=await FB.api.getDoc(FB.api.doc(FB.db,BCOL,syncId(profile)));
    if(!snap.exists()) toast("Không tìm thấy bản sao lưu đó");
    else{
      localStorage.setItem(skey()+"::bak", JSON.stringify(S));   /* giữ một bản dự phòng trong máy */
      S=mergeState(S, JSON.parse(snap.data().data)); save(); applyPrefs();
      toast("Đã hợp nhất tiến độ từ hồ sơ "+profile);
    }
  }catch(e){ toast("Lỗi: "+fbErrVi(e)); }
  SYNC.busy=false; PAGES.account();
}
async function fbListProfiles(){
  if(FB.state!=="ready"||!FB.user) return [];
  try{
    const q=FB.api.query(FB.api.collection(FB.db,BCOL),FB.api.where("owner","==",FB.user.uid));
    const snap=await FB.api.getDocs(q);
    return snap.docs.map(d=>({profile:d.data().profile||"(không tên)", size:d.data().size||0}));
  }catch(e){ SYNC.err=fbErrVi(e); return []; }
}
let CLOUD_PROFILES=null;
async function loadCloudProfiles(){ CLOUD_PROFILES=await fbListProfiles(); if(S.page==="account") PAGES.account(); }

function viewBackup(){
  if(!fbConfigured()) return "";
  if(!cloudAllowed())
    return '<h2>Đồng bộ giữa các thiết bị</h2><div class="card">'+
      '<p class="muted" style="margin-top:0">Đang ở chế độ <b>chỉ trong máy</b>: trang không gửi dữ liệu đi đâu cả. '+
      'Muốn đồng bộ máy tính với điện thoại thì bật kết nối trong <b>Cài đặt → Kết nối mạng</b>; '+
      'không bật thì vẫn sao lưu tay được bằng Cài đặt → Xuất tiến độ (JSON).</p>'+
      '<button class="btn out" onclick="go(\'settings\')">Mở Cài đặt →</button></div>';
  if(FB.state==="off"){ fbInit().then(()=>{ if(S.page==="account") PAGES.account(); }); }
  const signed=FB.state==="ready"&&FB.user;
  if(!signed)
    return '<h2>Đồng bộ giữa các thiết bị</h2><div class="card">'+
      '<p class="muted" style="margin-top:0">Hiện tiến độ chỉ nằm trong trình duyệt này. Đăng nhập một lần ở mục '+
      '<b>Xếp hạng → 🌐 Toàn cầu</b>, sau đó máy tính và điện thoại sẽ tự hợp nhất tiến độ với nhau: '+
      'XP, lịch ôn SRS, sổ lỗi và lịch sử buổi học.</p>'+
      '<button class="btn" onclick="go(\'rank\')">Đăng nhập để bật đồng bộ →</button></div>';
  if(CLOUD_PROFILES===null) loadCloudProfiles();
  const others=(CLOUD_PROFILES||[]).filter(p=>p.profile!==USER);
  return '<h2>Đồng bộ giữa các thiết bị</h2><div class="card">'+
    '<div class="row" style="flex-wrap:wrap;gap:8px"><span class="chip ok">☁ '+esc((S.online&&S.online.email)||"")+'</span>'+
    (S.backup&&S.backup.at?'<span class="chip">Lần gần nhất: '+esc(S.backup.at)+'</span>':'<span class="chip warn">Chưa đồng bộ lần nào</span>')+
    (SYNC.busy?'<span class="chip ai">Đang đồng bộ…</span>':"")+'</div>'+
    '<p class="muted" style="margin:10px 0">Tiến độ của hồ sơ <b>'+esc(USER)+'</b> được hợp nhất hai chiều: '+
    'máy nào học thêm thì bên kia nhận đủ, không bên nào bị ghi đè. Tự chạy sau mỗi buổi học và khi bạn rời trang.</p>'+
    (SYNC.err?'<div class="fb ng" style="margin-bottom:10px">'+esc(SYNC.err)+'</div>':"")+
    '<div class="wrap"><button class="btn" onclick="fbSync({manual:1})"'+(SYNC.busy?" disabled":"")+'>⟳ Đồng bộ ngay</button>'+
    '<button class="btn out" onclick="SYNC.auto=!SYNC.auto;toast(SYNC.auto?\'Đã bật đồng bộ tự động\':\'Đã tắt đồng bộ tự động\');PAGES.account()">'+
    (SYNC.auto?"Tự động: Bật":"Tự động: Tắt")+'</button></div>'+
    (others.length?'<hr class="hr"><h3 style="margin-top:0">Hồ sơ khác trên đám mây</h3>'+
      '<p class="muted" style="margin-top:0">Đổi máy và đặt tên hồ sơ khác? Kéo tiến độ cũ về đây:</p>'+
      '<div class="ilist">'+others.map(p=>'<div class="item" style="cursor:default"><div style="flex:1">'+
        '<div class="ttl" style="font-family:var(--f);font-size:14px">'+esc(p.profile)+'</div>'+
        '<div class="sub">'+fmtBytes(p.size)+'</div></div>'+
        '<button class="btn out" onclick="fbPullFrom(\''+esc(p.profile).replace(/'/g,"")+'\')">Hợp nhất về đây</button></div>').join("")+'</div>'
      :"")+
    '</div>';
}
