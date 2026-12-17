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
async function fbInit(){
  if(FB.state!=="off") return FB.state;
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
      if(u){ S.online={uid:u.uid,email:u.email||"",name:u.displayName||USER}; save(); fbPush(true).then(()=>fbLoad()); }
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
function fbAfterSession(){ if(FB.state==="ready"&&FB.user) fbPush(true).then(()=>fbLoad()); }

/* ---------- giao diện tab Toàn cầu ---------- */
function viewOnline(){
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
function viewBackup(){
  if(!fbConfigured()) return "";
  if(FB.state==="off"){ fbInit().then(()=>{ if(S.page==="account") PAGES.account(); }); }
  const signed=FB.state==="ready"&&FB.user;
  return '<h2>Sao lưu đám mây</h2><div class="card">'+
    (signed
      ? '<p class="muted" style="margin-top:0">Đang đăng nhập bằng <b>'+esc((S.online&&S.online.email)||"")+'</b>. '+
        'Bản sao lưu gồm XP, lịch ôn SRS, sổ lỗi và lịch sử buổi học của hồ sơ <b>'+esc(USER)+'</b>.</p>'+
        (S.backup&&S.backup.at?'<div class="chip ok" style="margin-bottom:10px">Lần sao lưu gần nhất: '+esc(S.backup.at)+'</div>':
          '<div class="chip warn" style="margin-bottom:10px">Chưa sao lưu lần nào</div>')+
        '<div class="wrap"><button class="btn" onclick="fbBackupUp()"'+(FB.busy?" disabled":"")+'>⬆ Sao lưu ngay</button>'+
        '<button class="btn out" onclick="fbBackupDown()"'+(FB.busy?" disabled":"")+'>⬇ Khôi phục về máy này</button></div>'
      : '<p class="muted" style="margin-top:0">Đăng nhập ở mục <b>Xếp hạng → 🌐 Toàn cầu</b> rồi quay lại đây để sao lưu tiến độ lên đám mây, '+
        'mở máy khác hoặc điện thoại là khôi phục lại được.</p>'+
        '<button class="btn out" onclick="go(\'rank\')">Tới trang Xếp hạng →</button>')+
    '</div>';
}
