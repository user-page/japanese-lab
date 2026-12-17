// JAPANESE LAB - JLPT MASTER : core
const GRAMMAR = [].concat(window.GRAMMAR_N3||[], window.GRAMMAR_N2||[], window.GRAMMAR_N1||[], window.GRAMMAR_EXTRA||[]);
const COMPARE = window.COMPARE||[];
const VOCAB = [].concat(window.VOCAB||[], window.VOCAB_EXTRA||[]);
const KANJI = [].concat(window.KANJI||[], window.KANJI_EXTRA||[]);
const READING = [].concat(window.READING_N3||[], window.READING_N2||[], window.READING_N1||[], window.READING_EXTRA||[]);
const ORDER = window.ORDER||[];
const DICT = window.DICTATION||[];
const LEVELS = ["N3","N2","N1"];
const SKILLS = {grammar:"文法 Ngữ pháp", vocab:"語彙 Từ vựng", kanji:"漢字 Kanji", reading:"読解 Đọc hiểu"};
const SKILL2 = {listening:"聴解 Nghe", order:"組み立て Xếp câu", dictation:"書き取り Chính tả"};
const DAY = 864e5;

const DEFAULT = {
  lv:"N3", theme:"light", furi:true, page:"dash",
  goal:20, daily:{date:null,done:0,bonus:0}, streak:{last:null,n:0},
  srs:{}, stats:{}, errors:[], log:[], notes:{}, sessions:[], backup:{at:"",by:""},
  xp:0, xpHist:{}, badges:{}, online:null, exam:{date:"",target:"N3"}, created:"", xmas:"auto", cloud:"off"
};
/* ---- nhiều tài khoản trên cùng một máy ---- */
const UKEY="jlab.users", AKEY="jlab.active";
function users(){ try{ return JSON.parse(localStorage.getItem(UKEY)||"[]")||[] }catch(e){ return [] } }
function setUsers(a){ try{ localStorage.setItem(UKEY, JSON.stringify(a)) }catch(e){} }
let USER = "";
function skey(u){ return "jlab.v1::"+(u||USER||"default") }
function bootUsers(){
  let list=users();
  const legacy=localStorage.getItem("jlab.v1");
  if(!list.length && legacy){                       /* dữ liệu từ bản cũ chưa có hồ sơ: giữ lại, đặt tên mặc định */
    list=["Tôi"]; setUsers(list);
    try{ localStorage.setItem(skey("Tôi"), legacy) }catch(e){}
    try{ localStorage.setItem(AKEY,"Tôi") }catch(e){}
  }
  const act=localStorage.getItem(AKEY);
  USER = (act && list.includes(act)) ? act : "";     /* rỗng = chưa chọn, sẽ hiện màn hình nhập tên */
}
function pickUser(name,isNew){
  const n=String(name||"").trim().slice(0,24);
  if(n.length<2){ toast("Tên cần ít nhất 2 ký tự"); return false; }
  const list=users();
  if(isNew&&list.includes(n)){ toast("Tên này đã có, đang mở hồ sơ cũ"); }
  if(!list.includes(n)){ list.push(n); setUsers(list); }
  try{ localStorage.setItem(AKEY,n) }catch(e){}
  USER=n; S=load(); if(!S.created){ S.created=today(); }
  if(!S.exam||!S.exam.target) S.exam={date:"",target:S.lv||"N3"};
  save(); document.body.classList.remove("gate"); applyPrefs(); go("dash");
  toast("Chào "+n+"! Tiến độ sẽ lưu riêng cho tên này.");
  return true;
}
function renameUser(oldName,newName){
  const n=String(newName||"").trim().slice(0,24);
  if(n.length<2) return toast("Tên cần ít nhất 2 ký tự");
  if(n===oldName) return toast("Tên mới trùng tên cũ");
  const list=users();
  if(list.includes(n)) return toast("Đã có hồ sơ tên này");
  try{
    const raw=localStorage.getItem(skey(oldName));
    if(raw) localStorage.setItem(skey(n),raw);
    const bak=localStorage.getItem(skey(oldName)+"::bak");
    if(bak) localStorage.setItem(skey(n)+"::bak",bak);
    localStorage.removeItem(skey(oldName)); localStorage.removeItem(skey(oldName)+"::bak");
  }catch(e){}
  setUsers(list.map(u=>u===oldName?n:u));
  if(USER===oldName){ try{ localStorage.setItem(AKEY,n) }catch(e){} USER=n; S=load(); }
  save(); paintUser(); PAGES.account(); toast("Đã đổi tên thành "+n);
}
function signOutUser(){
  try{ localStorage.removeItem(AKEY) }catch(e){}
  if(typeof fbShutdown==="function"&&(S.cloud||"off")==="on") fbShutdown();
  USER=""; showGate();
}
function showGate(){
  document.body.classList.add("gate");
  const list=users();
  $("#view").innerHTML=`<div class="study" style="max-width:460px;padding-top:18px">
    <div style="text-align:center;margin-bottom:20px">
      <div class="jp" style="font-size:40px;line-height:1.2">日本語ラボ</div>
      <h1 style="margin-top:6px">Japanese Lab</h1>
      <p class="lead">Luyện JLPT N3 · N2 · N1. Nhập tên để tiến độ, lịch ôn và sổ lỗi được lưu riêng cho bạn.</p>
    </div>
    ${list.length?`<div class="card" style="margin-bottom:14px">
      <h3 style="margin-top:0">Tiếp tục học</h3>
      <div class="ilist">${list.map(u=>{const st=userState(u)||{};const r=rankOf(st.xp||0).r;
        return `<button class="item" data-u="${esc(u)}"><span style="font-size:22px">${r.i}</span>
          <div style="flex:1"><div class="ttl" style="font-family:var(--f);font-size:15px">${esc(u)}</div>
          <div class="sub">${esc(r.n)} · ${(st.xp||0).toLocaleString("vi-VN")} XP · chuỗi ${st.streak?st.streak.n:0} ngày</div></div>
          <span class="muted" style="font-size:17px">›</span></button>`}).join("")}</div></div>`:""}
    <div class="card">
      <h3 style="margin-top:0">${list.length?"Hoặc tạo hồ sơ mới":"Bắt đầu"}</h3>
      <label class="muted">Tên của bạn</label>
      <input class="inp" id="gName" maxlength="24" placeholder="ví dụ: Linh" autocomplete="off">
      <div style="margin-top:12px"><label class="muted">Cấp đang nhắm tới</label>
        <select class="inp" id="gLv"><option>N3</option><option>N2</option><option>N1</option></select></div>
      <button class="btn big" id="gGo" style="width:100%;margin-top:14px">Vào học →</button>
      <p class="muted" style="margin-top:10px">Tên chỉ lưu trong trình duyệt này, không gửi đi đâu cả. Đổi người học bất cứ lúc nào ở trang Tài khoản.</p>
    </div></div>`;
  $$("[data-u]").forEach(b=>b.onclick=()=>pickUser(b.dataset.u,false));
  const go1=()=>{ const lv=$("#gLv").value; if(pickUser($("#gName").value,true)){ S.lv=lv; S.exam={date:(S.exam||{}).date||"",target:lv}; save(); go("dash"); } };
  $("#gGo").onclick=go1;
  $("#gName").onkeydown=e=>{ if(e.key==="Enter") go1(); };
  $("#gName").focus();
}
function switchUser(u){
  if(!users().includes(u)) return;
  try{ localStorage.setItem(AKEY, u) }catch(e){}
  USER = u; S = load(); applyPrefs(); go("dash"); toast("Đang học với tài khoản " + u);
}
function userState(u){
  try{ const r = JSON.parse(localStorage.getItem(skey(u))||"null"); return r? Object.assign(clone(DEFAULT), r) : null }catch(e){ return null }
}
const clone = o=>JSON.parse(JSON.stringify(o));
let S = null;  // nạp trong init() sau khi chọn tài khoản
function load(){
  try{ const r = JSON.parse(localStorage.getItem(skey())||"null"); if(r) return Object.assign(clone(DEFAULT), r);}catch(e){}
  const d = clone(DEFAULT); d.created = today(); return d;
}
function save(){ try{ localStorage.setItem(skey(), JSON.stringify(S)); }catch(e){} }
function today(){ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function stat(lv,sk){ S.stats[lv]=S.stats[lv]||{}; S.stats[lv][sk]=S.stats[lv][sk]||{c:0,t:0}; return S.stats[lv][sk]; }
function pct(o){ return o.t? Math.round(o.c/o.t*100):0; }

/* ---------- helpers ---------- */
const $ = s=>document.querySelector(s);
const $$ = s=>document.querySelectorAll("#view "+s);
const esc = s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a,n){return shuffle(a).slice(0,n);}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2000);}
function fmtDays(d){ if(d<1) return Math.max(1,Math.round(d*24*60))+" phút"; if(d<30) return Math.round(d)+" ngày"; return (d/30).toFixed(1)+" tháng"; }

/* ---------- streak & daily ---------- */
function touchDaily(n){
  const t=today();
  if(S.daily.date!==t){ S.daily={date:t,done:0}; }
  S.daily.done+=n;
  if(S.streak.last!==t){
    const y=new Date(Date.now()-DAY); const ys=y.getFullYear()+"-"+String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0");
    S.streak.n = (S.streak.last===ys)? S.streak.n+1 : 1;
    S.streak.last=t;
  }
  save();
}

/* ---------- SRS (Anki-like SM2 rút gọn) ---------- */
function srsGet(k){ return S.srs[k]; }
function srsRate(key, q, meta){ // q: 0 again,1 hard,2 good,3 easy
  const now=Date.now();
  let c = S.srs[key] || {int:0, ease:2.5, reps:0, lapses:0, due:now, type:meta&&meta.type, id:meta&&meta.id, lv:meta&&meta.lv};
  if(q===0){ c.lapses++; c.reps=0; c.int=0; c.ease=Math.max(1.3,c.ease-0.2); c.due=now+10*60*1000; }
  else{
    if(q===1){ c.ease=Math.max(1.3,c.ease-0.15); c.int = c.int? c.int*1.2 : 0.7; }
    else if(q===2){ c.int = c.int? c.int*c.ease : 1; }
    else { c.ease+=0.15; c.int = c.int? c.int*c.ease*1.3 : 3; }
    c.reps++; c.due = now + c.int*DAY;
  }
  if(meta){c.type=meta.type;c.id=meta.id;c.lv=meta.lv;}
  S.srs[key]=c; save(); return c;
}
function srsPreview(key,q){
  const c=S.srs[key]||{int:0,ease:2.5};
  if(q===0) return "10 phút";
  if(q===1) return fmtDays(c.int?c.int*1.2:0.7);
  if(q===2) return fmtDays(c.int?c.int*c.ease:1);
  return fmtDays(c.int?c.int*c.ease*1.3:3);
}
function dueList(lv){
  const now=Date.now(); const out=[];
  for(const k in S.srs){ const c=S.srs[k]; if(c.due<=now && (!lv||!c.lv||c.lv===lv)) out.push(Object.assign({key:k},c)); }
  return out.sort((a,b)=>a.due-b.due);
}

/* ---------- error bank ---------- */
function logError(e){
  const ex = S.errors.find(x=>x.key===e.key && x.q===e.q);
  if(ex){ ex.n++; ex.date=today(); ex.user=e.user; }
  else { S.errors.unshift(Object.assign({n:1,date:today()},e)); }
  if(S.errors.length>400) S.errors.length=400;
  save();
}
const KIND={quiz:"Luyện tập",review:"Ôn tập SRS",reading:"Đọc hiểu",listening:"Nghe hiểu",
  dictation:"Chính tả",order:"Sắp xếp câu",flash:"Flashcard",mock:"Thi thử"};
function logSession(k,o){
  S.sessions=S.sessions||[];
  const n=new Date();
  S.sessions.unshift(Object.assign({d:today(),
    t:String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0"),
    k:k, lv:S.lv, n:0, ok:0, xp:0, min:1, title:""}, o));
  if(S.sessions.length>300) S.sessions.length=300;
  save();
  if(typeof syncSoon==="function") syncSoon();   /* hẹn đồng bộ lên đám mây nếu đang đăng nhập */
}
function recordAnswer(kind, lv, ok){ const s=stat(lv,kind); s.t++; if(ok)s.c++; S.log.push({d:today(),k:kind,lv,ok:ok?1:0}); if(S.log.length>2000)S.log.shift(); }

/* ============ QUESTION GENERATORS ============ */
function gQGrammar(g){
  const q = g.quiz[Math.floor(Math.random()*g.quiz.length)];
  const order = shuffle(q.o.map((t,i)=>({t,i})));
  return {kind:"grammar", lv:g.lv, srsKey:"g:"+g.id, meta:{type:"grammar",id:g.id,lv:g.lv},
    title:g.jp, hint:"Chọn đáp án đúng · 文法", q:q.q, o:order.map(x=>x.t), a:order.findIndex(x=>x.i===q.a), e:q.e,
    link:{page:"grammar",id:g.id}};
}
function gQCompare(c){
  const q = c.quiz[Math.floor(Math.random()*c.quiz.length)];
  const order = shuffle(q.o.map((t,i)=>({t,i})));
  return {kind:"grammar", lv:c.lv, srsKey:"c:"+c.id, meta:{type:"compare",id:c.id,lv:c.lv},
    title:c.title, hint:"So sánh ngữ pháp gần nghĩa", q:q.q, o:order.map(x=>x.t), a:order.findIndex(x=>x.i===q.a), e:q.e,
    link:{page:"compare",id:c.id}};
}
function opts4(correct, cands, fill){
  const out=[String(correct)];
  for(const c of shuffle(cands.map(String))){ if(out.length>=4) break; if(!out.includes(c)) out.push(c); }
  if(fill){ for(const c of shuffle(fill.map(String))){ if(out.length>=4) break; if(!out.includes(c)) out.push(c); } }
  const o=shuffle(out); return {o, a:o.indexOf(String(correct))};
}
function vPool(v){ return VOCAB.filter(x=>x!==v && (x.lv===v.lv||x.cat===v.cat)); }
function gQVocab(v, mode){
  const modes = mode? [mode] : ["mean","def","ctx","pos"].concat(v.syn&&v.syn.length?["syn"]:[]).concat(v.col&&v.col.length?["col"]:[]);
  const m = modes[Math.floor(Math.random()*modes.length)];
  const pool = vPool(v); let q,o,a,e;
  const base={kind:"vocab", lv:v.lv, srsKey:"v:"+v.w, meta:{type:"vocab",id:v.w,lv:v.lv}, title:v.w, link:{page:"vocab",id:v.w}};
  if(m==="mean"){
    ({o,a}=opts4(v.vi, pool.map(x=>x.vi), VOCAB.map(x=>x.vi)));
    q=v.w+"（"+v.r+"）"; e="【"+v.w+"】"+v.vi+" — "+v.jp;
    return Object.assign(base,{hint:"Nghĩa tiếng Việt của từ này là gì? · 語彙",q,o,a,e});
  }
  if(m==="def"){
    ({o,a}=opts4(v.w, pool.map(x=>x.w), VOCAB.map(x=>x.w)));
    q="「"+v.jp+"」— この意味の言葉はどれですか。"; e="【"+v.w+"】("+v.r+") "+v.vi;
    return Object.assign(base,{hint:"Đọc định nghĩa tiếng Nhật, chọn từ đúng · 言い換え",q,o,a,e});
  }
  if(m==="ctx"){
    const sent=v.ex.j.replace(v.w,"（　　）");
    ({o,a}=opts4(v.w, pool.map(x=>x.w), VOCAB.map(x=>x.w)));
    q=sent; e=v.ex.j+"\n→ "+v.ex.v;
    return Object.assign(base,{hint:"Chọn từ hợp nhất với ngữ cảnh · 文脈",q,o,a,e});
  }
  if(m==="syn"){
    const s=v.syn[0]; ({o,a}=opts4(s, pool.map(x=>x.w).filter(x=>x!==s), VOCAB.map(x=>x.w).filter(x=>x!==s&&x!==v.w)));
    q="「"+v.w+"」に意味が最も近い言葉はどれですか。"; e="「"+v.w+"」≒「"+s+"」（"+v.vi+"）";
    return Object.assign(base,{hint:"Từ đồng nghĩa · 類義語",q,o,a,e});
  }
  if(m==="col"){
    const c=v.col[0]; ({o,a}=opts4(c, pool.filter(x=>x.col&&x.col.length).map(x=>x.col[0]), VOCAB.filter(x=>x.col&&x.col.length).map(x=>x.col[0])));
    q="「"+v.w+"」と自然に一緒に使われるのはどれですか。"; e="よく使う形：「"+(v.col||[]).join("」「")+"」";
    return Object.assign(base,{hint:"Cụm từ hay đi cùng · コロケーション",q,o,a,e});
  }
  ({o,a}=opts4(v.pos, [...new Set(VOCAB.map(x=>x.pos))].filter(x=>x!==v.pos), ["名","動I","動II","イ形","ナ形","副","接続"]));
  return Object.assign(base,{hint:"Từ loại · 品詞",q:"「"+v.w+"」の品詞はどれですか。",o,a,e:"【"+v.w+"】"+v.pos+" / "+v.vi});
}
function gQKanji(k, mode){
  const pool=KANJI.filter(x=>x!==k);
  const modes = mode? [mode] : ["read","mean","conf","word"];
  const m = modes[Math.floor(Math.random()*modes.length)];
  const base={kind:"kanji", lv:k.lv, srsKey:"k:"+k.k, meta:{type:"kanji",id:k.k,lv:k.lv}, title:k.k, link:{page:"kanji",id:k.k}};
  const w = k.words[Math.floor(Math.random()*k.words.length)];
  if(m==="read"){
    const {o,a}=opts4(w.r, pool.map(x=>x.words[0].r), KANJI.flatMap(x=>x.words.map(y=>y.r)));
    return Object.assign(base,{a,hint:"Chọn cách đọc đúng · 読み方",q:"「"+w.w+"」の読み方はどれですか。",o,e:"【"+w.w+"】"+w.r+" = "+w.v});
  }
  if(m==="word"){
    const {o,a}=opts4(w.w, pool.map(x=>x.words[0].w), KANJI.flatMap(x=>x.words.map(y=>y.w)));
    return Object.assign(base,{a,hint:"Từ nào đọc là như vậy? · 表記",q:"「"+w.r+"」を漢字で書くとどれですか。",o,e:"【"+w.w+"】"+w.r+" = "+w.v});
  }
  if(m==="conf" && k.conf && k.conf.length){
    const {o,a}=opts4(k.k, k.conf, KANJI.map(x=>x.k));
    return Object.assign(base,{a,hint:"Phân biệt chữ dễ nhầm · 形の似た漢字",q:"「"+w.w.replace(k.k,"＿")+"」の＿に入る漢字はどれですか。（"+w.v+"）",o,e:k.note+"　→ 【"+w.w+"】"+w.r});
  }
  const right=k.hv+" – "+k.mean;
  const {o,a}=opts4(right, pool.map(x=>x.hv+" – "+x.mean), KANJI.map(x=>x.hv+" – "+x.mean));
  return Object.assign(base,{a,hint:"Âm Hán Việt & nghĩa · 意味",q:"漢字「"+k.k+"」の意味はどれですか。",o,e:"【"+k.k+"】"+k.hv+"／音:"+(k.on.join("・")||"—")+"／訓:"+(k.kun.join("・")||"—")});
}

/* ---------- build sets ---------- */
function lvItems(lv){
  return { g:GRAMMAR.filter(x=>x.lv===lv), c:COMPARE.filter(x=>x.lv===lv), v:VOCAB.filter(x=>x.lv===lv), k:KANJI.filter(x=>x.lv===lv), r:READING.filter(x=>x.lv===lv) };
}
function buildMixed(lv,n){
  const I=lvItems(lv); const out=[];
  const gs=pick(I.g,Math.ceil(n*0.4)), vs=pick(I.v,Math.ceil(n*0.35)), ks=pick(I.k,Math.ceil(n*0.15)), cs=pick(I.c,Math.max(1,Math.round(n*0.1)));
  gs.forEach(g=>out.push(gQGrammar(g))); vs.forEach(v=>out.push(gQVocab(v))); ks.forEach(k=>out.push(gQKanji(k))); cs.forEach(c=>out.push(gQCompare(c)));
  return shuffle(out).slice(0,n);
}
function buildWeak(lv,n){
  // adaptive: ưu tiên mục đã sai (error bank) + mục SRS đến hạn + điểm yếu theo kỹ năng
  const out=[]; const seen=new Set();
  S.errors.filter(e=>!e.lv||e.lv===lv).slice(0,30).forEach(e=>{
    if(seen.has(e.key))return; seen.add(e.key);
    const q=qFromKey(e.key); if(q) out.push(q);
  });
  dueList(lv).forEach(c=>{ if(seen.has(c.key))return; seen.add(c.key); const q=qFromKey(c.key); if(q) out.push(q); });
  if(out.length<n) out.push(...buildMixed(lv,n-out.length));
  return out.slice(0,n);
}
function qFromKey(key){
  const [t,...rest]=key.split(":"); const id=rest.join(":");
  if(t==="g"){const g=GRAMMAR.find(x=>x.id===id); return g?gQGrammar(g):null;}
  if(t==="c"){const c=COMPARE.find(x=>x.id===id); return c?gQCompare(c):null;}
  if(t==="v"){const v=VOCAB.find(x=>x.w===id); return v?gQVocab(v):null;}
  if(t==="k"){const k=KANJI.find(x=>x.k===id); return k?gQKanji(k):null;}
  return null;
}

/* ============ QUIZ RUNNER ============ */
let Q = null;
function startQuiz(items,opts){
  opts=opts||{};
  if(!items.length){ toast("Chưa có câu hỏi phù hợp"); return; }
  Q={items, i:0, ok:0, wrong:[], title:opts.title||"Luyện tập", srs:opts.srs!==false, t0:Date.now(), limit:opts.limit||0, back:opts.back||S.page, xp0:S.xp||0, kind:opts.kind||"quiz"};
  if(opts.focus){ document.body.classList.add("focusing"); startFocusTimer(opts.limit); }
  S.page="quiz"; renderQuiz();
}
function renderQuiz(){
  if(!Q) return go("dash");
  if(Q.i>=Q.items.length) return renderQuizDone();
  const it=Q.items[Q.i];
  $("#view").innerHTML=`
  <div class="study">
    <div class="qmeta">
      <span class="chip ai">${esc(it.lv||S.lv)}</span>
      <span class="chip">${esc(Q.title)}</span>
      <div class="qprog bar"><i style="width:${Q.i/Q.items.length*100}%"></i></div>
      <span class="muted">${Q.i+1}/${Q.items.length}</span>
      <button class="btn out" id="qquit">Thoát</button>
    </div>
    <div class="qcard">
      <p class="qhint">${esc(it.hint||"")}</p>
      <p class="qtext">${esc(it.q).replace(/\n/g,"<br>")}</p>
      <div class="opts" id="opts">
        ${it.o.map((o,i)=>`<button class="opt" data-i="${i}"><span class="num">${i+1}</span><span>${esc(o)}</span></button>`).join("")}
      </div>
      <div id="fb"></div>
    </div>
  </div>`;
  $("#qquit").onclick=()=>{ if(Q.i>0) renderQuizDone(); else { exitFocus(); go(Q.back); } };
  $$("#opts .opt").forEach(b=>b.onclick=()=>answer(+b.dataset.i));
}
function answer(i){
  const it=Q.items[Q.i], ok=i===it.a;
  $$("#opts .opt").forEach((b,j)=>{
    b.disabled=true;
    if(j===it.a) b.classList.add("right");
    else if(j===i) b.classList.add("wrong");
    else b.classList.add("dim");
  });
  if(ok) Q.ok++; else Q.wrong.push(it);
  recordAnswer(it.kind, it.lv||S.lv, ok);
  touchDaily(1);
  addXP(ok ? xpFor(it.lv||S.lv) : 2, ok ? "đúng" : "đã thử");
  if(!ok) logError({key:it.srsKey, kind:it.kind, lv:it.lv, q:it.q, opts:it.o, user:it.o[i], ans:it.o[it.a], exp:it.e, link:it.link});
  const fb=$("#fb");
  fb.innerHTML=`<div class="fb ${ok?"ok":"ng"}">
    <b>${ok?"✓ Chính xác":"✗ Chưa đúng — đáp án: "+esc(it.o[it.a])}</b>
    <div class="jp">${esc(it.e||"").replace(/\n/g,"<br>")}</div>
    ${it.link?`<div style="margin-top:8px"><button class="btn out" id="golink">Xem bài học đầy đủ →</button></div>`:""}
  </div>
  ${Q.srs?`<div class="srs">
    ${[["Again","Làm lại",0],["Hard","Khó",1],["Good","Tốt",2],["Easy","Dễ",3]].map(([a,b,q])=>
      `<button data-q="${q}">${a}<small>${b} · ${srsPreview(it.srsKey,q)}</small></button>`).join("")}
  </div>`:`<div style="margin-top:14px"><button class="btn" id="nextq">Tiếp theo →</button></div>`}`;
  if(it.link) $("#golink").onclick=()=>{ Q.pause=true; openDetail(it.link); };
  if(Q.srs) $$(".srs button").forEach(b=>b.onclick=()=>{ srsRate(it.srsKey,+b.dataset.q,it.meta); nextQ(); });
  else $("#nextq").onclick=nextQ;
}
function nextQ(){ Q.i++; renderQuiz(); }
function renderQuizDone(){
  const n=Q.i||Q.items.length, acc=n?Math.round(Q.ok/n*100):0;
  const mins=Math.max(1,Math.round((Date.now()-Q.t0)/60000));
  if(!Q.logged&&n){ Q.logged=1; logSession(Q.kind,{n:n,ok:Q.ok,xp:(S.xp||0)-(Q.xp0||0),min:mins,title:Q.title,lv:Q.items[0]&&Q.items[0].lv||S.lv}); }
  const wrong=Q.wrong;
  $("#view").innerHTML=`<div class="study">
    <div class="card" style="text-align:center">
      <div style="font-family:var(--jp);font-size:34px;margin-bottom:4px">${acc>=80?"お疲れさま！":"もう一息！"}</div>
      <p class="muted" style="margin-top:0">Hoàn thành ${Q.ok}/${n} câu · ${mins} phút</p>
      <div class="grid g3" style="margin:18px 0">
        <div class="stat"><div class="n">${acc}%</div><div class="l">Độ chính xác</div></div>
        <div class="stat"><div class="n">${Q.ok}</div><div class="l">Câu đúng</div></div>
        <div class="stat"><div class="n">${wrong.length}</div><div class="l">Vào sổ lỗi</div></div>
      </div>
      <div class="wrap" style="justify-content:center">
        <button class="btn" id="again">Luyện tiếp 10 câu</button>
        ${wrong.length?`<button class="btn shu" id="redo">Làm lại ${wrong.length} câu sai</button>`:""}
        <button class="btn out" id="home">Về Dashboard</button>
      </div>
    </div>
    ${wrong.length?`<h2>Các câu đã sai</h2>${wrong.map(w=>`<div class="card" style="margin-bottom:8px">
      <div class="jp" style="font-size:15px">${esc(w.q)}</div>
      <div class="muted" style="margin-top:6px">Đáp án đúng: <b class="jp omark">${esc(w.o[w.a])}</b></div>
      <div style="font-size:13px;margin-top:6px" class="jp">${esc(w.e||"")}</div></div>`).join("")}`:""}
  </div>`;
  if(acc>=80&&n>=5&&typeof confettiBurst==="function") setTimeout(()=>confettiBurst(60),250);
  $("#again").onclick=()=>startQuiz(buildMixed(S.lv,10),{title:"Luyện tập nhanh"});
  if(wrong.length)$("#redo").onclick=()=>startQuiz(shuffle(wrong),{title:"Làm lại câu sai"});
  $("#home").onclick=()=>{exitFocus();go("dash");};
  exitFocus();
  checkBadges();
  if(typeof fbAfterSession==="function") fbAfterSession();
}

/* ---------- focus mode ---------- */
let focusTimer=null;
function startFocusTimer(min){
  clearInterval(focusTimer);
  if(!min){ $("#ftime").textContent="∞"; return; }
  let left=min*60;
  const tick=()=>{ $("#ftime").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
    if(left--<=0){ clearInterval(focusTimer); toast("Hết giờ phiên tập trung!"); renderQuizDone(); } };
  tick(); focusTimer=setInterval(tick,1000);
}
function exitFocus(){ clearInterval(focusTimer); document.body.classList.remove("focusing"); }

/* ============ ROUTER ============ */
const PAGES={};
function go(p,arg){ S.page=p; save(); render(arg); window.scrollTo(0,0); }
function openDetail(l){ go(l.page, l.id); }
function render(arg){
  if(!USER) return showGate();
  paintUser();
  document.querySelectorAll(".nav button").forEach(b=>b.classList.toggle("on", b.dataset.p===S.page));
  const f=PAGES[S.page]||PAGES.dash; f(arg);
  $("#lvsel").value=S.lv;
}

/* ============ DASHBOARD ============ */
PAGES.quiz = ()=>renderQuiz();
PAGES.dash = ()=>{
  const lv=S.lv, I=lvItems(lv);
  const due=dueList(lv).length;
  const done=S.daily.date===today()?S.daily.done:0;
  const g=stat(lv,"grammar"),v=stat(lv,"vocab"),k=stat(lv,"kanji"),r=stat(lv,"reading");
  const studied=t=>Object.values(S.srs).filter(c=>c.type===t&&c.lv===lv).length;
  const weak=[["grammar",g],["vocab",v],["kanji",k],["reading",r]].filter(x=>x[1].t>=4).sort((a,b)=>pct(a[1])-pct(b[1]));
  const cmpWeak = S.errors.filter(e=>e.key.startsWith("c:")).length;
  $("#view").innerHTML=`
  <div class="topbar">
    <div><h1>学習ダッシュボード<span class="jpsub">Bảng điều khiển học tập</span></h1>
    <p class="lead">Mục tiêu hôm nay: <b>${done}/${S.goal}</b> câu · Chuỗi ngày học: <b>${S.streak.n} 日</b></p>
    ${typeof xmasOn==="function"&&xmasOn()?`<div style="margin-top:8px"><span class="xchip">🎄 Còn ${daysToXmas()} ngày đến Giáng sinh</span></div>`:""}</div>
    <div class="wrap">
      <button class="btn big" id="startToday">今日の学習を始める</button>
      <button class="btn sec big" id="quick5">⚡ 5 phút</button>
    </div>
  </div>
  <div class="grid g4">
    <div class="card stat"><div class="n">${done}</div><div class="l">Câu hôm nay</div>
      <div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,done/S.goal*100)}%"></i></div></div>
    <div class="card stat"><div class="n" style="color:var(--shu)">${due}</div><div class="l">Thẻ đến hạn</div>
      <div style="margin-top:8px"><button class="btn out" id="goReview">Ôn ngay →</button></div></div>
    <div class="card stat"><div class="n">${S.streak.n}</div><div class="l">Chuỗi ngày học</div>
      <div class="muted" style="margin-top:6px">${rankOf(S.xp||0).r.i} ${esc(rankOf(S.xp||0).r.n)} · ${(S.xp||0).toLocaleString("vi-VN")} XP</div></div>
    <div class="card stat"><div class="n">${S.errors.length}</div><div class="l">Lỗi đã ghi</div>
      <div style="margin-top:8px"><button class="btn out" id="goErr">Xem sổ lỗi →</button></div></div>
  </div>

  <h2>Tiến độ theo kỹ năng <span class="chip ai">${lv}</span></h2>
  <div class="grid g2">
    ${[["grammar",g,I.g.length,"文法"],["vocab",v,I.v.length,"語彙"],["kanji",k,I.k.length,"漢字"],["reading",r,I.r.length,"読解"]].map(([key,o,tot,jp])=>`
      <div class="card">
        <div class="row"><b>${esc(SKILLS[key])}</b><span class="sp"></span>
          <span class="chip ${!o.t?"":pct(o)>=80?"ok":pct(o)>=60?"warn":"shu"}">${o.t?pct(o)+"%":"chưa học"}</span></div>
        <div class="bar ${!o.t?"":pct(o)>=80?"ok":pct(o)>=60?"warn":"shu"}" style="margin:10px 0 6px"><i style="width:${pct(o)}%"></i></div>
        <div class="muted">${o.c}/${o.t} câu đúng · đã tiếp xúc ${studied(key==="grammar"?"grammar":key)}/${tot} mục</div>
        <div style="margin-top:10px"><button class="btn out" data-go="${key}">Luyện ${jp} →</button></div>
      </div>`).join("")}
  </div>

  <div class="grid g2" style="margin-top:14px">
    <div class="card">
      <h3 style="margin-top:0">🎯 Điểm yếu & gợi ý thích ứng</h3>
      ${weak.length? `<ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.9">
        ${weak.slice(0,2).map(w=>`<li>Kỹ năng <b>${esc(SKILLS[w[0]])}</b> đang ở ${pct(w[1])}% → nên luyện thêm.</li>`).join("")}
        ${cmpWeak?`<li>Bạn hay nhầm các cặp ngữ pháp gần nghĩa → vào <b>So sánh ngữ pháp</b>.</li>`:""}
        ${pct(r)&&pct(r)<60?`<li>Đọc hiểu dưới 60% → bắt đầu bằng bài 短文 ở chế độ Học.</li>`:""}
      </ul>`:`<p class="muted">Hãy làm khoảng 5–10 câu để hệ thống phân tích điểm mạnh/yếu của bạn.</p>`}
      <div class="wrap" style="margin-top:12px">
        <button class="btn" id="weakDrill">Luyện đúng chỗ yếu (12 câu)</button>
        ${pct(g)>=85&&g.t>=20&&lv!=="N1"?`<button class="btn out" id="levelUp">Thử sức ${lv==="N3"?"N2":"N1"} →</button>`:""}
      </div>
    </div>
    <div class="card">
      <h3 style="margin-top:0">🏆 Thử thách hôm nay – 今日のチャレンジ</h3>
      <p class="muted" style="margin-top:0">10 câu trộn ngữ pháp · từ vựng · kanji, có tính giờ 10 phút, chế độ tập trung.</p>
      <button class="btn shu" id="challenge">Bắt đầu thử thách</button>
      <hr class="hr">
      <h3 style="margin:0 0 8px">🕘 Buổi học gần đây</h3>
      ${(S.sessions||[]).length?`<div style="margin-bottom:12px">${(S.sessions||[]).slice(0,3).map(x=>
        `<div class="row" style="font-size:12.5px;margin-bottom:5px"><span class="muted" style="width:72px">${esc(dayLabel(x.d).slice(0,8))} ${esc(x.t||"")}</span>
         <span style="flex:1">${esc(KIND[x.k]||x.k)}</span>
         <span class="muted">${x.ok}/${x.n}${x.xp?` · +${x.xp} XP`:""}</span></div>`).join("")}
        <button class="btn out" data-go="history" style="margin-top:4px">Xem toàn bộ lịch sử →</button></div>`
        :`<p class="muted" style="margin-top:0">Chưa có buổi nào. Học xong một phiên là nó hiện ở đây.</p>`}
      <h3 style="margin:0 0 8px">🧩 Dạng bài khác</h3>
      <div class="wrap" style="margin-bottom:12px">
        <button class="btn out" data-go="order">文の組み立て · Sắp xếp câu</button>
        <button class="btn out" data-go="dictation">書き取り · Chính tả</button>
      </div>
      <h3 style="margin:0 0 8px">📖 Bài đọc gợi ý</h3>
      ${I.r.slice(0,2).map(p=>`<button class="item" data-rd="${p.id}"><span class="chip ai">${p.type}</span><div><div class="ttl">${esc(p.title)}</div><div class="sub">${esc(p.topic)} · ~${Math.round(p.time/60)} phút</div></div></button>`).join("")}
    </div>
  </div>`;
  $("#startToday").onclick=()=>{ const b=dailyBonus(); if(b){ addXP(b,"điểm thưởng ngày"); toast("+"+b+" XP thưởng đăng nhập · chuỗi "+(S.streak.n||1)+" ngày"); } startQuiz(buildWeak(lv,S.goal),{title:"Học hôm nay"}); };
  $("#quick5").onclick=()=>startQuiz(buildMixed(lv,8),{title:"Luyện nhanh",focus:true,limit:5});
  $("#challenge").onclick=()=>startQuiz(buildMixed(lv,10),{title:"今日のチャレンジ",focus:true,limit:10});
  $("#weakDrill").onclick=()=>startQuiz(buildWeak(lv,12),{title:"Luyện điểm yếu"});
  $("#goReview").onclick=()=>go("review"); $("#goErr").onclick=()=>go("errors");
  const lu=$("#levelUp"); if(lu) lu.onclick=()=>{ S.lv=lv==="N3"?"N2":"N1"; save(); go("dash"); toast("Đã chuyển sang "+S.lv); };
  $$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
  $$("[data-rd]").forEach(b=>b.onclick=()=>go("reading",b.dataset.rd));
};

/* ============ GRAMMAR LAB ============ */
let gFilter="";
PAGES.grammar = (id)=>{
  if(id) return grammarDetail(id);
  const list=GRAMMAR.filter(g=>g.lv===S.lv && (!gFilter || (g.jp+g.vi+g.yomi+g.jpdef).toLowerCase().includes(gFilter.toLowerCase())));
  $("#view").innerHTML=`
  <div class="topbar">
    <div><h1>文法マスター<span class="jpsub">Làm chủ ngữ pháp</span></h1>
    <p class="lead">${list.length} mẫu ngữ pháp ${S.lv} · mỗi mẫu có giải thích Việt–Nhật, cách chia, sắc thái, lỗi thường gặp và bài tập</p></div>
    <div class="wrap">
      <button class="btn" id="drillAll">Luyện toàn bộ ${S.lv}</button>
      <button class="btn out" id="toCmp">So sánh mẫu gần nghĩa</button>
    </div>
  </div>
  <input class="inp" id="gq" placeholder="Tìm mẫu ngữ pháp, nghĩa tiếng Việt…" value="${esc(gFilter)}" style="margin-bottom:14px">
  <div class="ilist">
    ${list.map(g=>{const c=S.srs["g:"+g.id];return `<button class="item" data-id="${g.id}">
      <span class="chip ai">${g.lv}</span>
      <div style="flex:1"><div class="ttl">${esc(g.jp)}</div><div class="sub">${esc(g.vi)}</div></div>
      ${c?`<span class="chip ${c.due<=Date.now()?"shu":"ok"}">${c.due<=Date.now()?"đến hạn ôn":"đã học"}</span>`:""}
    </button>`}).join("")||`<div class="empty">Không tìm thấy mẫu nào.</div>`}
  </div>`;
  const q=$("#gq"); q.oninput=()=>{gFilter=q.value; const p=q.selectionStart; PAGES.grammar(); const n=$("#gq"); n.focus(); n.setSelectionRange(p,p);};
  $("#drillAll").onclick=()=>startQuiz(shuffle(GRAMMAR.filter(g=>g.lv===S.lv).map(gQGrammar)).slice(0,15),{title:"文法 "+S.lv});
  $("#toCmp").onclick=()=>go("compare");
  $$(".item[data-id]").forEach(b=>b.onclick=()=>go("grammar",b.dataset.id));
};
function grammarDetail(id){
  const g=GRAMMAR.find(x=>x.id===id); if(!g) return go("grammar");
  const sims=(g.sim||[]).map(s=>GRAMMAR.find(x=>x.id===s)).filter(Boolean);
  const cmps=COMPARE.filter(c=>c.id.includes(g.id.replace(/^n\d-/,""))||c.items.some(i=>i.replace(/[〜～]/g,"")===g.jp.replace(/[〜～]/g,"")));
  $("#view").innerHTML=`<div class="detail">
    <button class="btn out" id="back" style="margin-bottom:14px">← Danh sách ngữ pháp</button>
    <div class="dhead"><div><div class="dtitle">${esc(g.jp)}</div><div class="muted jp">${esc(g.yomi)}</div></div>
      <span class="chip ai">${g.lv}</span><span class="chip">${esc(g.reg.split("，")[0].split(",")[0])}</span></div>
    <p style="font-size:15.5px;margin:10px 0 18px"><b>${esc(g.vi)}</b></p>
    <dl class="dgrid">
      <dt>意味（日本語）</dt><dd class="jp">${esc(g.jpdef)}</dd>
      <dt>接続 Cách chia</dt><dd class="jp"><b>${esc(g.form)}</b></dd>
      <dt>Sắc thái & cách dùng</dt><dd>${esc(g.nuance)}</dd>
      <dt>Ngữ cảnh hay gặp</dt><dd>${esc(g.ctx)}</dd>
      <dt>Văn phong</dt><dd>${esc(g.reg)}</dd>
    </dl>
    <h2>例文 · Câu ví dụ</h2>
    ${g.ex.map(e=>`<div class="ex"><div class="j">${esc(e.j)}</div><div class="f fur">${esc(e.f)}</div><div class="v">${esc(e.v)}</div></div>`).join("")}
    <h2>⚠ Lỗi thường gặp</h2>
    <div class="warnbox jp">${esc(g.mis)}</div>
    ${sims.length?`<h2>Mẫu gần nghĩa</h2><div class="ilist">${sims.map(s=>`<button class="item" data-id="${s.id}"><span class="chip">${s.lv}</span><div><div class="ttl">${esc(s.jp)}</div><div class="sub">${esc(s.vi)}</div></div></button>`).join("")}</div>`:""}
    ${cmps.length?`<div style="margin-top:12px">${cmps.map(c=>`<button class="btn out" data-cmp="${c.id}">📊 Bảng so sánh: ${esc(c.title)}</button>`).join(" ")}</div>`:""}
    <h2>練習 · Bài tập</h2>
    <button class="btn" id="drill">Làm ${g.quiz.length} câu về mẫu này</button>
  </div>`;
  $("#back").onclick=()=>go("grammar");
  $("#drill").onclick=()=>startQuiz(g.quiz.map(()=>gQGrammar(g)),{title:g.jp,back:"grammar"});
  $$(".item[data-id]").forEach(b=>b.onclick=()=>go("grammar",b.dataset.id));
  $$("[data-cmp]").forEach(b=>b.onclick=()=>go("compare",b.dataset.cmp));
}

/* ============ COMPARE ============ */
PAGES.compare = (id)=>{
  if(id){ const c=COMPARE.find(x=>x.id===id); if(c) return compareDetail(c); }
  const list=COMPARE.filter(c=>c.lv===S.lv);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>類似文法の比較<span class="jpsub">So sánh ngữ pháp gần nghĩa</span></h1>
    <p class="lead">Không chỉ nói “hai mẫu giống nhau” — mỗi bảng chỉ rõ <b>khi nào dùng được mẫu này mà không dùng được mẫu kia</b>.</p></div>
    <button class="btn" id="drillCmp">Luyện phân biệt (10 câu)</button></div>
  <div class="ilist">${list.map(c=>`<button class="item" data-id="${c.id}"><span class="chip shu">${c.lv}</span>
    <div><div class="ttl">${esc(c.title)}</div><div class="sub">${c.rows.length} tiêu chí · ${c.wrong.length} lỗi điển hình · ${c.quiz.length} câu luyện</div></div></button>`).join("")||`<div class="empty">Cấp ${S.lv} chưa có bảng so sánh. Hãy chọn cấp khác.</div>`}
  </div>
  ${COMPARE.filter(c=>c.lv!==S.lv).length?`<h2>Cấp độ khác</h2><div class="ilist">${COMPARE.filter(c=>c.lv!==S.lv).map(c=>`<button class="item" data-id="${c.id}"><span class="chip">${c.lv}</span><div><div class="ttl">${esc(c.title)}</div></div></button>`).join("")}</div>`:""}`;
  $("#drillCmp").onclick=()=>startQuiz(shuffle(COMPARE.map(gQCompare)).slice(0,10),{title:"Phân biệt ngữ pháp"});
  $$(".item[data-id]").forEach(b=>b.onclick=()=>go("compare",b.dataset.id));
};
function compareDetail(c){
  $("#view").innerHTML=`<div class="detail">
    <button class="btn out" id="back" style="margin-bottom:14px">← Tất cả bảng so sánh</button>
    <h1 class="jp">${esc(c.title)}</h1>
    <div class="tblwrap"><table class="cmp"><thead><tr><th></th>${c.items.map(i=>`<th class="jp">${esc(i)}</th>`).join("")}</tr></thead>
    <tbody>${c.rows.map(r=>`<tr><td>${esc(r.k)}</td>${r.v.map(v=>`<td class="jp">${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <h2>🔑 Cách quyết định nhanh</h2>
    <div class="card">${esc(c.decide)}</div>
    <h2>✗ Lỗi điển hình</h2>
    ${c.wrong.map(w=>`<div class="card" style="margin-bottom:8px">
      <div class="jp"><span class="xmark">×</span> ${esc(w.bad)}</div>
      <div class="jp" style="margin-top:4px"><span class="omark">○</span> ${esc(w.good)}</div>
      <div class="muted" style="margin-top:7px">${esc(w.why)}</div></div>`).join("")}
    <h2>練習</h2><button class="btn" id="drill">Luyện ${c.quiz.length} câu phân biệt</button>
  </div>`;
  $("#back").onclick=()=>go("compare");
  $("#drill").onclick=()=>startQuiz(c.quiz.map(()=>gQCompare(c)),{title:c.title,back:"compare"});
}

/* ============ VOCAB LAB ============ */
let vCat="すべて", vq="";
PAGES.vocab = (id)=>{
  if(id){ const v=VOCAB.find(x=>x.w===id); if(v) return vocabDetail(v); }
  const all=VOCAB.filter(v=>v.lv===S.lv);
  const cats=["すべて"].concat([...new Set(all.map(v=>v.cat))]);
  const list=all.filter(v=>(vCat==="すべて"||v.cat===vCat)&&(!vq||(v.w+v.r+v.vi+v.jp).toLowerCase().includes(vq.toLowerCase())));
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>語彙マスター<span class="jpsub">Từ vựng theo chủ đề</span></h1>
    <p class="lead">${all.length} từ ${S.lv} theo 12 chủ đề · có định nghĩa tiếng Nhật, đồng/trái nghĩa, collocation</p></div>
    <div class="wrap">
      <button class="btn" id="fc">🃏 Flashcard</button>
      <select class="inp" id="vmode" style="width:auto">
        <option value="">Chế độ luyện: trộn</option>
        <option value="mean">Nghĩa tiếng Việt</option>
        <option value="def">Định nghĩa tiếng Nhật</option>
        <option value="ctx">Điền vào ngữ cảnh</option>
        <option value="syn">Đồng nghĩa</option>
        <option value="col">Collocation</option>
      </select>
      <button class="btn sec" id="drillV">Luyện 12 câu</button>
    </div></div>
  <div class="wrap" style="margin-bottom:12px">${cats.map(c=>`<button class="chip ${c===vCat?"ai":""}" data-cat="${esc(c)}" style="cursor:pointer">${esc(c)}</button>`).join("")}</div>
  <input class="inp" id="vqi" placeholder="Tìm từ, cách đọc hoặc nghĩa…" value="${esc(vq)}" style="margin-bottom:14px">
  <div class="ilist">${list.map(v=>`<button class="item" data-w="${esc(v.w)}">
    <div style="flex:1"><div class="ttl">${esc(v.w)} <span class="fur">${esc(v.r)}</span></div>
    <div class="sub">${esc(v.vi)} · <span class="muted">${esc(v.pos)}</span></div></div>
    <span class="chip">${esc(v.cat)}</span></button>`).join("")||`<div class="empty">Không có từ phù hợp.</div>`}</div>`;
  const i=$("#vqi"); i.oninput=()=>{vq=i.value;const p=i.selectionStart;PAGES.vocab();const n=$("#vqi");n.focus();n.setSelectionRange(p,p);};
  $$("[data-cat]").forEach(b=>b.onclick=()=>{vCat=b.dataset.cat;PAGES.vocab();});
  $$("[data-w]").forEach(b=>b.onclick=()=>go("vocab",b.dataset.w));
  $("#drillV").onclick=()=>{const m=$("#vmode").value; startQuiz(pick(list.length?list:all,12).map(v=>gQVocab(v,m||null)),{title:"語彙 "+S.lv});};
  $("#fc").onclick=()=>flashcards(list.length?list:all);
};
function vocabDetail(v){
  $("#view").innerHTML=`<div class="detail">
    <button class="btn out" id="back" style="margin-bottom:14px">← Danh sách từ vựng</button>
    <div class="dhead"><div><div class="dtitle">${esc(v.w)}</div><div class="muted jp">${esc(v.r)}</div></div>
      <span class="chip ai">${v.lv}</span><span class="chip">${esc(v.pos)}</span><span class="chip">${esc(v.cat)}</span></div>
    <p style="font-size:16px"><b>${esc(v.vi)}</b></p>
    <dl class="dgrid">
      <dt>日本語の定義</dt><dd class="jp">${esc(v.jp)}</dd>
      <dt>類義語</dt><dd class="jp">${v.syn&&v.syn.length?esc(v.syn.join("、")):"—"}</dd>
      <dt>対義語</dt><dd class="jp">${v.ant&&v.ant.length?esc(v.ant.join("、")):"—"}</dd>
      <dt>よく使う形</dt><dd class="jp">${v.col&&v.col.length?esc(v.col.join("　/　")):"—"}</dd>
    </dl>
    <h2>例文</h2>
    <div class="ex"><div class="j">${esc(v.ex.j)}</div><div class="f fur">${esc(v.ex.f)}</div><div class="v">${esc(v.ex.v)}</div></div>
    <div class="wrap" style="margin-top:16px"><button class="btn" id="drill">Luyện từ này</button>
    <button class="btn out" id="addsrs">+ Thêm vào lịch ôn SRS</button></div></div>`;
  $("#back").onclick=()=>go("vocab");
  $("#drill").onclick=()=>startQuiz([gQVocab(v),gQVocab(v,"ctx"),gQVocab(v,"def")],{title:v.w,back:"vocab"});
  $("#addsrs").onclick=()=>{srsRate("v:"+v.w,2,{type:"vocab",id:v.w,lv:v.lv});toast("Đã thêm vào lịch ôn");};
}
function flashcards(list){
  let i=0, flipped=false; const cards=shuffle(list);
  const draw=()=>{
    const v=cards[i];
    $("#view").innerHTML=`<div class="study">
      <div class="qmeta"><span class="chip ai">${v.lv}</span><div class="qprog bar"><i style="width:${i/cards.length*100}%"></i></div>
        <span class="muted">${i+1}/${cards.length}</span><button class="btn out" id="x">Thoát</button></div>
      <div class="qcard" style="text-align:center;min-height:260px;display:flex;flex-direction:column;justify-content:center;cursor:pointer" id="card">
        <div class="jp" style="font-size:42px;font-weight:600">${esc(v.w)}</div>
        ${flipped?`<div class="fur" style="font-size:15px;margin-top:6px">${esc(v.r)}</div>
          <div style="font-size:18px;margin-top:12px"><b>${esc(v.vi)}</b></div>
          <div class="jp muted" style="margin-top:8px">${esc(v.jp)}</div>
          <div class="ex" style="text-align:left;margin-top:16px"><div class="j">${esc(v.ex.j)}</div><div class="v">${esc(v.ex.v)}</div></div>`
         :`<div class="muted" style="margin-top:16px">Chạm để lật thẻ · Active Recall</div>`}
      </div>
      ${flipped?`<div class="srs">${[["Again",0],["Hard",1],["Good",2],["Easy",3]].map(([a,q])=>`<button data-q="${q}">${a}<small>${srsPreview("v:"+v.w,q)}</small></button>`).join("")}</div>`:""}
    </div>`;
    $("#card").onclick=()=>{flipped=!flipped;draw();};
    $("#x").onclick=()=>go("vocab");
    $$(".srs button").forEach(b=>b.onclick=()=>{
      srsRate("v:"+v.w,+b.dataset.q,{type:"vocab",id:v.w,lv:v.lv}); touchDaily(1);
      i++; flipped=false;
      if(i>=cards.length){ logSession("flash",{n:cards.length,ok:cards.length,xp:0,lv:S.lv,title:"Flashcard từ vựng"});
        toast("Xong bộ thẻ!");go("vocab");} else draw();
    });
  };
  S.page="fc"; PAGES.fc=draw; draw();
}

/* ============ KANJI LAB ============ */
PAGES.kanji = (id)=>{
  if(id){ const k=KANJI.find(x=>x.k===id); if(k) return kanjiDetail(k); }
  const list=KANJI.filter(k=>k.lv===S.lv);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>漢字マスター<span class="jpsub">Hán tự – đọc và phân biệt</span></h1>
    <p class="lead">${list.length} chữ ${S.lv} · ưu tiên nhận mặt chữ trong TỪ và CÂU, kèm chữ dễ nhầm</p></div>
    <div class="wrap">
      <select class="inp" id="kmode" style="width:auto">
        <option value="">Chế độ: trộn</option><option value="read">Kanji → cách đọc</option>
        <option value="word">Cách đọc → Kanji</option><option value="conf">Phân biệt chữ giống nhau</option>
        <option value="mean">Nghĩa & Hán Việt</option></select>
      <button class="btn" id="drillK">Luyện 12 câu</button></div></div>
  <div class="ilist">${list.map(k=>`<button class="item" data-k="${esc(k.k)}">
    <span class="kcell jp">${esc(k.k)}</span>
    <div style="flex:1"><div class="ttl" style="font-size:14px">${esc(k.hv)} · ${esc(k.mean)}</div>
      <div class="sub jp">音 ${esc(k.on.join("・")||"—")}　訓 ${esc(k.kun.join("・")||"—")}</div></div>
    ${k.conf&&k.conf.length?`<span class="chip warn jp">似 ${esc(k.conf.join(""))}</span>`:""}</button>`).join("")||`<div class="empty">Cấp này chưa có chữ nào.</div>`}</div>`;
  $$("[data-k]").forEach(b=>b.onclick=()=>go("kanji",b.dataset.k));
  $("#drillK").onclick=()=>{const m=$("#kmode").value;startQuiz(pick(list.length?list:KANJI,12).map(k=>gQKanji(k,m||null)),{title:"漢字 "+S.lv});};
};
function kanjiDetail(k){
  $("#view").innerHTML=`<div class="detail">
    <button class="btn out" id="back" style="margin-bottom:14px">← Danh sách kanji</button>
    <div class="dhead"><div class="jp" style="font-size:76px;line-height:1">${esc(k.k)}</div>
      <div><div style="font-size:19px"><b>${esc(k.hv)}</b></div><div class="muted">${esc(k.mean)}</div>
      <div class="wrap" style="margin-top:8px"><span class="chip ai">${k.lv}</span>
      <span class="chip jp">音 ${esc(k.on.join("・")||"—")}</span><span class="chip jp">訓 ${esc(k.kun.join("・")||"—")}</span></div></div></div>
    <h2>この漢字を使う語 · Từ chứa kanji</h2>
    <div class="ilist">${k.words.map(w=>`<div class="item" style="cursor:default"><div style="flex:1">
      <div class="ttl">${esc(w.w)} <span class="fur">${esc(w.r)}</span></div><div class="sub">${esc(w.v)}</div></div></div>`).join("")}</div>
    <h2>例文</h2>
    <div class="ex"><div class="j">${esc(k.ex.j)}</div><div class="f fur">${esc(k.ex.f)}</div><div class="v">${esc(k.ex.v)}</div></div>
    ${k.conf&&k.conf.length?`<h2>⚠ 形の似た漢字 · Chữ dễ nhầm</h2>
      <div class="warnbox"><div class="jp" style="font-size:30px;letter-spacing:.18em;margin-bottom:8px">${esc(k.conf.join(" "))}</div>${esc(k.note)}</div>`:""}
    <div class="wrap" style="margin-top:16px"><button class="btn" id="drill">Luyện chữ này</button></div></div>`;
  $("#back").onclick=()=>go("kanji");
  $("#drill").onclick=()=>startQuiz([gQKanji(k,"read"),gQKanji(k,"word"),gQKanji(k,k.conf&&k.conf.length?"conf":"mean")],{title:k.k,back:"kanji"});
}

/* ============ READING LAB ============ */
const CONNECTORS={
 "しかし":"逆接 – nhưng (đảo chiều lập luận)","だが":"逆接 – nhưng","ところが":"逆接 – thế mà (ngoài dự đoán)",
 "一方":"対比 – mặt khác (so sánh hai vế)","むしろ":"転換 – trái lại, đúng hơn là","つまり":"換言 – tức là (tóm lại ý trên)",
 "したがって":"順接 – do đó (kết luận logic)","そのため":"因果 – vì vậy","だから":"因果 – nên","また":"並列 – ngoài ra",
 "さらに":"添加 – hơn nữa (mức cao hơn)","ただ":"補足 – có điều (bổ sung hạn chế)","もっとも":"部分否定 – dẫu vậy, có điều",
 "なぜなら":"理由 – bởi vì","たとえば":"例示 – ví dụ","結局":"帰結 – rốt cuộc","確かに":"譲歩 – đúng là (sẽ có しかし theo sau)",
 "ところで":"転換 – nhân tiện","もちろん":"譲歩 – tất nhiên","実は":"展開 – thực ra","こうした":"指示 – những ~ như thế"
};
let rdType="すべて";
PAGES.reading=(id)=>{
  if(id){ const p=READING.find(x=>x.id===id); if(p) return reader(p); }
  const all=READING.filter(p=>p.lv===S.lv);
  const types=["すべて"].concat([...new Set(all.map(p=>p.type))]);
  const list=all.filter(p=>rdType==="すべて"||p.type===rdType);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>読解マスター<span class="jpsub">Đọc hiểu kiểu JLPT</span></h1>
    <p class="lead">Bài đọc nguyên bản mô phỏng đề thi: có bẫy sai thật, giải thích từng phương án, tô sáng câu căn cứ và bản dịch đầy đủ sau khi nộp.</p></div></div>
  <div class="wrap" style="margin-bottom:14px">${types.map(t=>`<button class="chip ${t===rdType?"ai":""}" data-t="${esc(t)}" style="cursor:pointer">${esc(t)}</button>`).join("")}</div>
  <div class="ilist">${list.map(p=>{const h=S.notes["rd:"+p.id];return `<button class="item" data-pid="${p.id}">
    <span class="chip shu">${esc(p.type)}</span>
    <div style="flex:1"><div class="ttl">${esc(p.title)}</div>
      <div class="sub">${esc(p.topic)} · ${p.qs.length} câu hỏi · ~${Math.round(p.time/60)} phút · ${p.text.join("").length} chữ</div></div>
    ${h?`<span class="chip ${h.pct>=75?"ok":"warn"}">${h.pct}%</span>`:""}</button>`}).join("")||`<div class="empty">Cấp này chưa có bài đọc.</div>`}</div>
  <div class="card" style="margin-top:18px">
    <h3 style="margin-top:0">3 chế độ luyện đọc</h3>
    <div class="grid g3">
      <div><b>学習モード</b><div class="muted">Không áp lực thời gian, có hỗ trợ từ vựng – ngữ pháp, giải thích chi tiết.</div></div>
      <div><b>試験モード</b><div class="muted">Đếm ngược như phòng thi, không gợi ý, không bản dịch cho tới khi nộp bài.</div></div>
      <div><b>精読モード</b><div class="muted">Tách câu, đánh số, tô sáng liên từ và phân tích quan hệ logic của lập luận.</div></div>
    </div></div>`;
  $$("[data-t]").forEach(b=>b.onclick=()=>{rdType=b.dataset.t;PAGES.reading();});
  $$("[data-pid]").forEach(b=>b.onclick=()=>go("reading",b.dataset.pid));
};
function reader(p){
  let mode="learn", answers={}, submitted=false, left=p.time, tmr=null, hi=null, rdT0=Date.now();
  const body=()=>{
    const full=p.text.join("");
    const draw=()=>{
      const passage = mode==="intensive"? intensiveHTML(p) : p.text.map(t=>{
        let h=esc(t);
        if(submitted&&hi!=null){ const s=p.qs[hi].supp; if(t.includes(s)) h=esc(t).replace(esc(s),"<mark>"+esc(s)+"</mark>"); }
        return "<p>"+h+"</p>";
      }).join("");
      $("#view").innerHTML=`
      <div class="topbar"><div><h1 style="font-size:20px" class="jp">${esc(p.title)}</h1>
        <p class="lead">${esc(p.type)} · ${esc(p.topic)} · ${p.lv}</p></div>
        <div class="wrap">
          <div class="seg">${[["learn","学習"],["exam","試験"],["intensive","精読"]].map(([m,l])=>`<button data-m="${m}" class="${mode===m?"on":""}">${l}</button>`).join("")}</div>
          ${mode==="exam"?`<span class="timer ${left<60?"red":""}" id="tm">${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}</span>`:""}
          <button class="btn out" id="back">← Danh sách</button>
        </div></div>
      <div class="rdlayout">
        <div>
          <div class="card"><div class="passage">${passage}</div></div>
          ${mode==="learn"&&!submitted?`
            <details class="acc"><summary>📘 Hỗ trợ từ vựng (${p.vocab.length})</summary><div class="body">
              ${p.vocab.map(v=>`<div style="margin-bottom:6px"><b class="jp">${esc(v.w)}</b> <span class="fur">${esc(v.r)}</span> — ${esc(v.v)}</div>`).join("")}</div></details>
            <details class="acc"><summary>📐 Ngữ pháp trong bài (${p.gram.length})</summary><div class="body">
              ${p.gram.map(g=>`<div style="margin-bottom:6px"><b class="jp">${esc(g.g)}</b> — ${esc(g.v)}</div>`).join("")}</div></details>`:""}
          ${submitted?resultBlock(p,answers):""}
        </div>
        <div class="rdq">
          ${p.qs.map((q,qi)=>`
            <div style="margin-bottom:18px" data-q="${qi}">
              <div class="qn">問${qi+1}　${esc(q.q)}</div>
              <div class="opts">${q.o.map((o,oi)=>{
                let cls="opt"; if(submitted){ if(oi===q.a)cls+=" right"; else if(answers[qi]===oi)cls+=" wrong"; else cls+=" dim"; }
                else if(answers[qi]===oi) cls+=" right";
                return `<button class="${cls}" data-qi="${qi}" data-oi="${oi}" ${submitted?"disabled":""}>
                  <span class="num">${oi+1}</span><span>${esc(o)}</span></button>
                  ${submitted?`<div class="optexp ${oi===q.a?"r":""}">${oi===q.a?"◎ ":"× "}${esc(q.exps[oi])}</div>`:""}`;
              }).join("")}</div>
              ${submitted?`<div class="optexp" style="margin-top:8px"><b>Loại bẫy:</b> ${esc(q.trap)}</div>
                <button class="btn out" data-hi="${qi}" style="margin-top:8px;font-size:12px;padding:5px 10px">🔦 Tô sáng câu căn cứ</button>`:""}
            </div>`).join("")}
          ${!submitted?`<button class="btn" id="submit" style="width:100%">提出する · Nộp bài (${Object.keys(answers).length}/${p.qs.length})</button>`:
            `<button class="btn sec" id="retry" style="width:100%">Làm lại bài này</button>`}
        </div>
      </div>`;
      $$("[data-m]").forEach(b=>b.onclick=()=>{
        mode=b.dataset.m; clearInterval(tmr);
        if(mode==="exam"&&!submitted){ left=p.time; tmr=setInterval(()=>{ left--; const e=$("#tm"); if(e){e.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0"); e.classList.toggle("red",left<60);} if(left<=0){clearInterval(tmr);toast("Hết giờ – tự động nộp bài");submit();} },1000); }
        draw();
      });
      $("#back").onclick=()=>{clearInterval(tmr);go("reading");};
      $$("[data-qi]").forEach(b=>b.onclick=()=>{ answers[+b.dataset.qi]=+b.dataset.oi; draw(); });
      $$("[data-hi]").forEach(b=>b.onclick=()=>{ hi=+b.dataset.hi; draw(); const mk=document.querySelector("mark"); if(mk&&mk.scrollIntoView)mk.scrollIntoView({block:"center",behavior:"smooth"}); });
      const sb=$("#submit"); if(sb) sb.onclick=submit;
      const rb=$("#retry"); if(rb) rb.onclick=()=>{answers={};submitted=false;hi=null;left=p.time;draw();};
    };
    const submit=()=>{
      if(Object.keys(answers).length<p.qs.length && !confirm("Bạn chưa trả lời hết. Vẫn nộp bài?")) return;
      submitted=true; clearInterval(tmr);
      let ok=0;
      p.qs.forEach((q,qi)=>{ const good=answers[qi]===q.a; if(good)ok++;
        recordAnswer("reading",p.lv,good);
        srsRate("r:"+p.id+":"+qi, good?2:0, {type:"reading",id:p.id,lv:p.lv});
        if(!good) logError({key:"r:"+p.id+":"+qi,kind:"reading",lv:p.lv,q:"【"+p.title+"】問"+(qi+1)+" "+q.q,opts:q.o,user:q.o[answers[qi]]||"(bỏ trống)",ans:q.o[q.a],exp:q.exps[q.a]+" ｜ Căn cứ: "+q.supp,link:{page:"reading",id:p.id}});
      });
      touchDaily(p.qs.length);
      if(ok) addXP(ok*xpFor(p.lv),"đọc hiểu");
      logSession("reading",{n:p.qs.length,ok:ok,xp:ok*xpFor(p.lv),lv:p.lv,title:p.title,
        min:Math.max(1,Math.round((Date.now()-(rdT0||Date.now()))/60000))});
      S.notes["rd:"+p.id]={pct:Math.round(ok/p.qs.length*100),date:today()}; save();
      draw();
    };
    draw();
  };
  S.page="rd"; PAGES.rd=body; body();
}
function intensiveHTML(p){
  return p.text.map(par=>{
    const sents=par.split(/(?<=。)/).filter(Boolean);
    return `<div style="margin-bottom:14px">${sents.map((s,i)=>{
      let h=esc(s); let notes=[];
      for(const c in CONNECTORS){ if(s.startsWith(c)||s.includes("、"+c)){ h=h.replace(c,'<mark>'+c+'</mark>'); notes.push(c+"：" +CONNECTORS[c]); } }
      return `<div style="display:flex;gap:10px;margin-bottom:9px">
        <span class="muted" style="flex:none;width:22px;text-align:right">${i+1}</span>
        <div><div>${h}</div>${notes.length?`<div class="muted" style="font-size:11.5px;margin-top:2px">↳ ${esc(notes.join(" / "))}</div>`:""}</div></div>`;
    }).join("")}</div>`;
  }).join("");
}
function resultBlock(p,answers){
  const ok=p.qs.filter((q,i)=>answers[i]===q.a).length, acc=Math.round(ok/p.qs.length*100);
  return `<div class="card" style="margin-top:14px">
    <div class="row"><b>結果 · Kết quả</b><span class="sp"></span><span class="chip ${acc>=75?"ok":acc>=50?"warn":"shu"}">${ok}/${p.qs.length} · ${acc}%</span></div>
    <div class="bar ${acc>=75?"ok":"shu"}" style="margin-top:10px"><i style="width:${acc}%"></i></div>
    <p class="muted" style="margin-bottom:0">${acc>=75?"Tốt — bạn đã bám được căn cứ trong bài.":acc>=50?"Hãy đọc kỹ phần giải thích từng phương án và loại bẫy bên phải.":"Hãy chuyển sang 精読モード để tách câu và phân tích lại lập luận."}</p>
  </div>
  <details class="acc" open><summary>🇻🇳 Bản dịch tiếng Việt đầy đủ</summary><div class="body trans">${p.trans.map(t=>"<p>"+esc(t)+"</p>").join("")}</div></details>
  <details class="acc"><summary>📘 Từ vựng (${p.vocab.length})</summary><div class="body">${p.vocab.map(v=>`<div style="margin-bottom:6px"><b class="jp">${esc(v.w)}</b> <span class="fur">${esc(v.r)}</span> — ${esc(v.v)}</div>`).join("")}</div></details>
  <details class="acc"><summary>📐 Ngữ pháp (${p.gram.length})</summary><div class="body">${p.gram.map(g=>`<div style="margin-bottom:6px"><b class="jp">${esc(g.g)}</b> — ${esc(g.v)}</div>`).join("")}</div></details>`;
}

/* ============ LISTENING LAB (Web Speech API) ============ */
const LISTENING = [].concat(window.LISTENING||[], window.LISTENING_EXTRA||[]);
let jaVoice=null, speakRate=1;
function loadVoices(){ const vs=speechSynthesis.getVoices?speechSynthesis.getVoices():[]; jaVoice=vs.find(v=>/ja[-_]JP/i.test(v.lang))||vs.find(v=>/Japanese|日本/i.test(v.name))||null; }
if(window.speechSynthesis){ loadVoices(); speechSynthesis.onvoiceschanged=loadVoices; }
function speak(text){
  if(!window.speechSynthesis) return toast("Trình duyệt không hỗ trợ đọc tiếng Nhật");
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text.replace(/／/g,"。 "));
  u.lang="ja-JP"; u.rate=speakRate; if(jaVoice)u.voice=jaVoice;
  speechSynthesis.speak(u);
}
PAGES.listening=()=>{
  const list=LISTENING.filter(l=>l.lv===S.lv);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>聴解<span class="jpsub">Nghe hiểu</span></h1>
    <p class="lead">Bài nghe phát bằng giọng đọc tiếng Nhật của trình duyệt. Có chỉnh tốc độ, nghe lại; transcript chỉ hiện sau khi trả lời.</p></div></div>
  ${!jaVoice?`<div class="warnbox" style="margin-bottom:14px">Thiết bị chưa có giọng đọc tiếng Nhật. Trên iOS/Android hãy tải gói giọng nói tiếng Nhật trong phần cài đặt, hoặc dùng máy tính có giọng ja-JP. Bạn vẫn có thể đọc transcript để luyện.</div>`:""}
  <div class="ilist">${list.map(l=>`<button class="item" data-l="${l.id}"><span class="chip shu">${esc(l.type)}</span>
    <div><div class="ttl">${esc(l.q)}</div><div class="sub">${l.lv} · ${l.script.length} chữ</div></div></button>`).join("")||`<div class="empty">Cấp này chưa có bài nghe.</div>`}</div>`;
  $$("[data-l]").forEach(b=>b.onclick=()=>listenItem(LISTENING.find(x=>x.id===b.dataset.l)));
};
function listenItem(l){
  let picked=null, done=false, exam=true;
  const draw=()=>{
    $("#view").innerHTML=`<div class="study">
      <div class="qmeta"><span class="chip ai">${l.lv}</span><span class="chip">${esc(l.type)}</span><div class="sp"></div>
        <button class="btn out" id="back">← Danh sách</button></div>
      <div class="qcard">
        <div class="wrap" style="margin-bottom:16px">
          <button class="btn" id="play">▶ 再生 Nghe</button>
          <button class="btn out" id="replay">↻ Nghe lại</button>
          <div class="seg">${[0.7,0.85,1].map(r=>`<button data-r="${r}" class="${speakRate===r?"on":""}">${r===1?"標準":"×"+r}</button>`).join("")}</div>
        </div>
        <p class="qtext">${esc(l.q)}</p>
        <div class="opts">${l.o.map((o,i)=>{
          let c="opt"; if(done){ if(i===l.a)c+=" right"; else if(i===picked)c+=" wrong"; else c+=" dim"; }
          return `<button class="${c}" data-i="${i}" ${done?"disabled":""}><span class="num">${i+1}</span><span>${esc(o)}</span></button>`;}).join("")}</div>
        ${done?`<div class="fb ${picked===l.a?"ok":"ng"}"><b>${picked===l.a?"✓ Chính xác":"✗ Đáp án: "+esc(l.o[l.a])}</b><div class="jp">${esc(l.e)}</div></div>
          <details class="acc" open><summary>📝 スクリプト Transcript</summary><div class="body jp" style="line-height:2">${esc(l.script).replace(/／/g,"<br>")}</div></details>
          <details class="acc"><summary>📘 Từ vựng</summary><div class="body">${l.vocab.map(v=>`<div><b class="jp">${esc(v.w)}</b> <span class="fur">${esc(v.r)}</span> — ${esc(v.v)}</div>`).join("")}</div></details>
          <button class="btn" id="next" style="margin-top:12px">Bài nghe khác →</button>`:
          `<p class="muted" style="margin-top:14px">試験モード: transcript sẽ hiện sau khi bạn chọn đáp án.</p>`}
      </div></div>`;
    $("#back").onclick=()=>go("listening");
    $("#play").onclick=()=>speak(l.script); $("#replay").onclick=()=>speak(l.script);
    $$("[data-r]").forEach(b=>b.onclick=()=>{speakRate=+b.dataset.r;draw();});
    $$(".opt[data-i]").forEach(b=>b.onclick=()=>{
      picked=+b.dataset.i; done=true; const ok=picked===l.a;
      recordAnswer("listening",l.lv,ok); touchDaily(1);
      if(ok) addXP(xpFor(l.lv),"nghe hiểu");
      logSession("listening",{n:1,ok:ok?1:0,xp:ok?xpFor(l.lv):0,lv:l.lv,title:l.type});
      srsRate("l:"+l.id, ok?2:0, {type:"listening",id:l.id,lv:l.lv});
      if(!ok) logError({key:"l:"+l.id,kind:"listening",lv:l.lv,q:"【聴解】"+l.q,opts:l.o,user:l.o[picked],ans:l.o[l.a],exp:l.e,link:{page:"listening"}});
      draw();
    });
    const n=$("#next"); if(n)n.onclick=()=>go("listening");
  };
  S.page="li"; PAGES.li=draw; draw();
}

/* ============ MOCK TEST 模擬試験 ============ */
PAGES.mock=()=>{
  const I=lvItems(S.lv);
  const h=(S.notes["mock:"+S.lv]||[]);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>模擬試験<span class="jpsub">Thi thử JLPT – ${S.lv}</span></h1>
    <p class="lead">Đề luyện tạo tự động theo cấu trúc JLPT. <b>Điểm ở đây là điểm luyện tập, không phải điểm quy đổi chính thức của JLPT.</b></p></div></div>
  <div class="grid g2">
    <div class="card"><h3 style="margin-top:0">Đề đầy đủ (rút gọn)</h3>
      <p class="muted">言語知識（文字・語彙）10 câu · 言語知識（文法）10 câu · 読解 1 bài · tính giờ 25 phút.</p>
      <button class="btn big" id="full">Bắt đầu đề đầy đủ</button></div>
    <div class="card"><h3 style="margin-top:0">Luyện từng phần</h3>
      <div class="wrap">
        <button class="btn out" data-sec="moji">文字・語彙 (12)</button>
        <button class="btn out" data-sec="bunpou">文法 (12)</button>
        <button class="btn out" data-sec="dokkai">読解 (1 bài)</button>
        <button class="btn out" data-sec="choukai">聴解 (${LISTENING.filter(l=>l.lv===S.lv).length})</button>
        <button class="btn out" data-sec="order">文の組み立て (${ORDER.filter(o=>o.lv===S.lv).length})</button>
        <button class="btn out" data-sec="dict">書き取り (${DICT.filter(d=>d.lv===S.lv).length})</button>
      </div></div>
  </div>
  ${h.length?`<h2>Lịch sử làm đề</h2><div class="ilist">${h.slice(0,8).map(x=>`<div class="item" style="cursor:default"><span class="chip ${x.pct>=60?"ok":"shu"}">${x.pct}%</span>
    <div><div class="ttl" style="font-size:14px">${esc(x.name)}</div><div class="sub">${x.date} · ${x.ok}/${x.n} câu</div></div></div>`).join("")}</div>`:""}
  <div class="card" style="margin-top:16px"><h3 style="margin-top:0">Cấu trúc kỳ thi JLPT thật</h3>
    <div class="tblwrap"><table class="cmp"><thead><tr><th>Môn</th><th>N3</th><th>N2</th><th>N1</th></tr></thead><tbody>
      <tr><td>言語知識（文字・語彙）</td><td>30 phút</td><td colspan="2" style="text-align:center">gộp với 文法・読解</td></tr>
      <tr><td>言語知識（文法）・読解</td><td>70 phút</td><td>105 phút</td><td>110 phút</td></tr>
      <tr><td>聴解</td><td>40 phút</td><td>50 phút</td><td>55 phút</td></tr>
      <tr><td>Điểm đạt tổng</td><td>95/180</td><td>90/180</td><td>100/180</td></tr>
      <tr><td>Điểm liệt từng phần</td><td colspan="3" style="text-align:center">mỗi phần phải đạt tối thiểu 19/60</td></tr>
    </tbody></table></div>
    <p class="muted" style="margin-bottom:0">Thời lượng và điểm chuẩn tham khảo theo cấu trúc JLPT hiện hành; hãy kiểm tra lại trên trang chính thức jlpt.jp trước kỳ thi.</p></div>`;
  $("#full").onclick=()=>{
    const qs=shuffle([].concat(pick(I.v,10).map(v=>gQVocab(v)),pick(I.g,7).map(gQGrammar),pick(I.c,3).map(gQCompare),pick(I.k,3).map(k=>gQKanji(k))));
    startQuiz(qs,{title:"模擬試験 "+S.lv,focus:true,limit:25,srs:false,kind:"mock"});
  };
  $$("[data-sec]").forEach(b=>b.onclick=()=>{
    const s=b.dataset.sec;
    if(s==="moji") startQuiz(shuffle([].concat(pick(I.v,8).map(v=>gQVocab(v)),pick(I.k,4).map(k=>gQKanji(k)))),{title:"文字・語彙",srs:false,focus:true,limit:12});
    if(s==="bunpou") startQuiz(shuffle([].concat(pick(I.g,9).map(gQGrammar),pick(I.c,3).map(gQCompare))),{title:"文法",srs:false,focus:true,limit:12});
    if(s==="dokkai"){ const p=pick(I.r,1)[0]; p?go("reading",p.id):toast("Chưa có bài đọc cho cấp này"); }
    if(s==="choukai") go("listening");
    if(s==="order") go("order");
    if(s==="dict") go("dictation");
  });
};

/* ============ REVIEW CENTER ============ */
PAGES.review=()=>{
  const due=dueList(null), dueLv=dueList(S.lv);
  const byType=t=>due.filter(c=>c.type===t).length;
  const total=Object.keys(S.srs).length;
  const upcoming=Object.values(S.srs).filter(c=>c.due>Date.now()).sort((a,b)=>a.due-b.due).slice(0,6);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>復習センター<span class="jpsub">Ôn tập theo lặp lại ngắt quãng</span></h1>
    <p class="lead">Hệ thống tự xếp lịch ôn theo mức độ bạn nhớ (Again / Hard / Good / Easy), ưu tiên thứ hay quên.</p></div>
    <button class="btn big" id="start" ${due.length?"":"disabled"}>Ôn ${due.length} thẻ đến hạn</button></div>
  <div class="grid g4">
    <div class="card stat"><div class="n" style="color:var(--shu)">${due.length}</div><div class="l">Đến hạn hôm nay</div></div>
    <div class="card stat"><div class="n">${total}</div><div class="l">Tổng thẻ đang học</div></div>
    <div class="card stat"><div class="n">${dueLv.length}</div><div class="l">Đến hạn ở cấp ${S.lv}</div></div>
    <div class="card stat"><div class="n">${Object.values(S.srs).filter(c=>c.reps>=4).length}</div><div class="l">Đã nhớ vững (≥4 lần)</div></div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3 style="margin-top:0">Phân loại thẻ đến hạn</h3>
      ${[["grammar","文法 Ngữ pháp"],["compare","比較 Cặp dễ nhầm"],["vocab","語彙 Từ vựng"],["kanji","漢字 Kanji"],["reading","読解 Đọc hiểu"],["listening","聴解 Nghe"],["order","組み立て Xếp câu"],["dictation","書き取り Chính tả"]].map(([t,l])=>
        `<div class="row" style="margin-bottom:8px"><span style="width:160px;font-size:13px">${l}</span>
         <div class="bar" style="flex:1"><i style="width:${due.length?byType(t)/due.length*100:0}%"></i></div>
         <b style="width:28px;text-align:right">${byType(t)}</b></div>`).join("")}
      <div class="wrap" style="margin-top:12px">
        ${["grammar","vocab","kanji"].map(t=>`<button class="btn out" data-t="${t}" ${byType(t)?"":"disabled"}>Chỉ ôn ${t}</button>`).join("")}
      </div></div>
    <div class="card"><h3 style="margin-top:0">Lịch ôn sắp tới</h3>
      ${upcoming.length?upcoming.map(c=>{const d=Math.ceil((c.due-Date.now())/DAY);
        return `<div class="row" style="margin-bottom:7px;font-size:13px"><span class="chip">${esc(c.type||"?")}</span>
        <span class="jp">${esc(c.id||"")}</span><span class="sp"></span><span class="muted">sau ${d<1?"<1":d} ngày</span></div>`}).join("")
        :`<p class="muted">Chưa có thẻ nào. Hãy học vài mục ở Ngữ pháp / Từ vựng / Kanji.</p>`}
      <hr class="hr"><h3 style="margin:0 0 8px">Cách hệ thống xếp lịch</h3>
      <p class="muted" style="margin:0">Again → 10 phút · Hard → khoảng cách ×1,2 · Good → ×hệ số nhớ · Easy → ×hệ số ×1,3. Sai nhiều lần thì hệ số giảm, thẻ quay lại sớm hơn.</p></div>
  </div>`;
  const st=$("#start"); if(due.length) st.onclick=()=>runReview(due);
  $$("[data-t]").forEach(b=>b.onclick=()=>runReview(due.filter(c=>c.type===b.dataset.t)));
};
function runReview(cards){
  const qs=cards.map(c=>qFromKey(c.key)).filter(Boolean);
  if(!qs.length) return toast("Các thẻ này là bài đọc/nghe — hãy mở lại bài tương ứng");
  startQuiz(shuffle(qs),{title:"復習 Ôn tập",back:"review",kind:"review"});
}

/* ============ ERROR BANK ============ */
PAGES.errors=()=>{
  const list=S.errors;
  const byKind=k=>list.filter(e=>e.kind===k).length;
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>間違いノート<span class="jpsub">Sổ ghi lỗi</span></h1>
    <p class="lead">Mọi câu sai đều được lưu kèm đáp án bạn chọn, đáp án đúng, giải thích và số lần sai.</p></div>
    <div class="wrap"><button class="btn" id="drill" ${list.length?"":"disabled"}>Luyện lại từ lỗi (12 câu)</button>
    <button class="btn out" id="clear" ${list.length?"":"disabled"}>Xóa sổ lỗi</button></div></div>
  <div class="grid g4">${[["grammar","文法"],["vocab","語彙"],["kanji","漢字"],["reading","読解"]].map(([k,l])=>
    `<div class="card stat"><div class="n">${byKind(k)}</div><div class="l">${l}</div></div>`).join("")}</div>
  <h2>Lỗi lặp lại nhiều nhất</h2>
  ${list.filter(e=>e.n>1).length?`<div class="ilist">${list.filter(e=>e.n>1).sort((a,b)=>b.n-a.n).slice(0,5).map(e=>
    `<div class="item" style="cursor:default"><span class="chip shu">×${e.n}</span><div><div class="ttl" style="font-size:14px">${esc(e.q)}</div>
    <div class="sub">Đúng: <b>${esc(e.ans)}</b></div></div></div>`).join("")}</div>`:`<p class="muted">Chưa có lỗi nào lặp lại. Tốt!</p>`}
  <h2>Tất cả (${list.length})</h2>
  ${list.length?list.slice(0,60).map((e,i)=>`<details class="acc"><summary><span class="chip">${esc(e.kind)}</span>
      <span class="jp" style="flex:1;font-weight:500">${esc(e.q.slice(0,58))}${e.q.length>58?"…":""}</span>
      <span class="muted" style="font-size:11px">${e.date}${e.n>1?" · sai "+e.n+" lần":""}</span></summary>
    <div class="body">
      <div class="jp" style="margin-bottom:8px">${esc(e.q)}</div>
      <div style="font-size:13px"><span class="xmark">✗</span> Bạn chọn: <span class="jp">${esc(e.user)}</span></div>
      <div style="font-size:13px"><span class="omark">✓</span> Đáp án: <span class="jp"><b>${esc(e.ans)}</b></span></div>
      <div class="optexp" style="margin-top:8px">${esc(e.exp||"")}</div>
      <div class="wrap" style="margin-top:10px">
        <button class="btn out" data-re="${i}">Luyện lại câu này</button>
        ${e.link?`<button class="btn out" data-lk="${i}">Xem bài học</button>`:""}
        <button class="btn out" data-del="${i}">Đã nắm vững – xóa</button></div>
    </div></details>`).join(""):`<div class="empty">Sổ lỗi đang trống. Hãy làm vài bài luyện tập.</div>`}`;
  $("#drill").onclick=()=>{const qs=S.errors.slice(0,20).map(e=>qFromKey(e.key)).filter(Boolean); qs.length?startQuiz(shuffle(qs).slice(0,12),{title:"Luyện lại lỗi",back:"errors"}):toast("Các lỗi này thuộc bài đọc/nghe — hãy mở lại bài đó");};
  $("#clear").onclick=()=>{ if(confirm("Xóa toàn bộ sổ lỗi?")){S.errors=[];save();PAGES.errors();} };
  $$("[data-re]").forEach(b=>b.onclick=()=>{const q=qFromKey(S.errors[+b.dataset.re].key); q?startQuiz([q],{title:"Sửa lỗi",back:"errors"}):toast("Hãy mở lại bài đọc/nghe tương ứng");});
  $$("[data-lk]").forEach(b=>b.onclick=()=>openDetail(S.errors[+b.dataset.lk].link));
  $$("[data-del]").forEach(b=>b.onclick=()=>{S.errors.splice(+b.dataset.del,1);save();PAGES.errors();});
};

/* ============ PROGRESS ============ */
PAGES.progress=()=>{
  const days=[...Array(14)].map((_,i)=>{const d=new Date(Date.now()-(13-i)*DAY);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");});
  const perDay=days.map(d=>S.log.filter(l=>l.d===d).length);
  const mx=Math.max(10,...perDay);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>JLPT 進捗<span class="jpsub">Theo dõi tiến độ</span></h1>
    <p class="lead">Theo dõi riêng từng cấp N3 / N2 / N1 và từng kỹ năng.</p></div></div>
  <div class="card"><h3 style="margin-top:0">Hoạt động 14 ngày gần đây</h3>
    <div style="display:flex;gap:5px;align-items:flex-end;height:120px">
      ${perDay.map((n,i)=>`<div style="flex:1;text-align:center">
        <div title="${days[i]}: ${n} câu" style="background:${n?"var(--ai)":"var(--bg3)"};height:${Math.max(3,n/mx*100)}px;border-radius:4px"></div>
        <div class="muted" style="font-size:9.5px;margin-top:4px">${days[i].slice(5)}</div></div>`).join("")}
    </div></div>
  ${LEVELS.map(lv=>{
    const sk=["grammar","vocab","kanji","reading","listening","order","dictation"].map(k=>[k,stat(lv,k)]);
    const tot=sk.reduce((a,x)=>a+x[1].t,0), ok=sk.reduce((a,x)=>a+x[1].c,0);
    const I=lvItems(lv);
    const cov=t=>Object.values(S.srs).filter(c=>c.type===t&&c.lv===lv).length;
    return `<div class="card" style="margin-top:14px">
      <div class="row"><h3 style="margin:0">${lv}</h3><span class="chip ${lv===S.lv?"ai":""}">${lv===S.lv?"đang học":""}</span>
        <span class="sp"></span><span class="muted">${ok}/${tot} câu đúng · ${tot?Math.round(ok/tot*100):0}%</span></div>
      <div class="grid g2" style="margin-top:12px">
        ${sk.map(([k,o])=>`<div><div class="row" style="font-size:12.5px"><span>${esc(SKILLS[k]||SKILL2[k]||k)}</span><span class="sp"></span>
          <span class="muted">${o.t?pct(o)+"%":"—"}</span></div>
          <div class="bar ${pct(o)>=80?"ok":pct(o)>=60?"warn":"shu"}" style="margin-top:4px"><i style="width:${pct(o)}%"></i></div></div>`).join("")}
      </div>
      <div class="muted" style="margin-top:12px">Độ phủ nội dung: 文法 ${cov("grammar")}/${I.g.length} · 語彙 ${cov("vocab")}/${I.v.length} · 漢字 ${cov("kanji")}/${I.k.length} · 読解 ${Object.keys(S.notes).filter(k=>k.startsWith("rd:")&&READING.find(p=>p.id===k.slice(3)&&p.lv===lv)).length}/${I.r.length} bài</div>
      ${tot>=20&&ok/tot>=0.85&&lv!=="N1"?`<div class="warnbox" style="margin-top:12px">Bạn đã đạt ${Math.round(ok/tot*100)}% ở ${lv} với đủ số câu — hệ thống khuyên bắt đầu tiếp xúc ${lv==="N3"?"N2":"N1"}.</div>`:""}
    </div>`}).join("")}`;
};

/* ============ SETTINGS ============ */
PAGES.settings=()=>{
  $("#view").innerHTML=`<div class="topbar"><div><h1>設定<span class="jpsub">Cài đặt & dữ liệu</span></h1></div></div>
  <div class="grid g2">
    <div class="card"><h3 style="margin-top:0">Học tập</h3>
      <label class="muted">Mục tiêu mỗi ngày (số câu)</label>
      <input class="inp" id="goal" type="number" min="5" max="200" value="${S.goal}" style="margin:6px 0 14px">
      <div class="row"><input type="checkbox" id="furi" ${S.furi?"checked":""}><label for="furi">Hiện furigana / cách đọc kana</label></div>
      <div class="row" style="margin-top:8px"><input type="checkbox" id="dark" ${S.theme==="dark"?"checked":""}><label for="dark" style="text-transform:none;font-weight:500;font-size:13.5px;letter-spacing:0;margin:0">Chế độ tối (Dark Mode)</label></div>
      <div style="margin-top:12px"><label class="muted">Kết nối mạng</label>
      <select class="inp" id="cloudSel">
        <option value="off" ${(S.cloud||"off")==="off"?"selected":""}>Chỉ trong máy — không gọi ra ngoài</option>
        <option value="on" ${S.cloud==="on"?"selected":""}>Cho phép Firebase (đồng bộ + xếp hạng)</option>
      </select>
      <p class="muted" style="margin-top:6px">${(S.cloud||"off")==="off"
        ? "Đang ở chế độ chỉ-trong-máy: trang không gửi bất kỳ dữ liệu nào đi đâu cả. Đồng bộ và bảng xếp hạng tắt."
        : "Khi bật, trang kết nối tới identitytoolkit.googleapis.com (đăng nhập), securetoken.googleapis.com (làm mới phiên) và firestore.googleapis.com (lưu tiến độ). Chỉ gửi dữ liệu học của bạn."}</p></div>
      <div style="margin-top:12px"><label class="muted">Trang trí Giáng sinh</label>
      <select class="inp" id="xmasSel">
        <option value="auto" ${(S.xmas||"auto")==="auto"?"selected":""}>Tự động (1/12 – 6/1)</option>
        <option value="on" ${S.xmas==="on"?"selected":""}>Luôn bật</option>
        <option value="off" ${S.xmas==="off"?"selected":""}>Tắt</option>
      </select></div>
    </div>
    <div class="card"><h3 style="margin-top:0">Dữ liệu</h3>
      <p class="muted">Tiến độ của tài khoản <b>${esc(USER)}</b> — gồm XP, lịch ôn SRS, sổ lỗi và <b>lịch sử ${(S.sessions||[]).length} buổi học</b> — lưu riêng trong trình duyệt này.
      Xóa dữ liệu trình duyệt hoặc đổi tên miền là mất, nên hãy xuất file định kỳ${S.backup&&S.backup.at?` (sao lưu đám mây gần nhất: ${esc(S.backup.at)})`:""}.</p>
      <div class="wrap"><button class="btn out" id="exp">⬇ Xuất tiến độ (JSON)</button>
        <button class="btn out" id="expv">⬇ Xuất từ vựng (CSV)</button>
        <label class="btn out" style="cursor:pointer">⬆ Nhập JSON<input type="file" id="imp" accept=".json" hidden></label>
        <button class="btn out" id="reset" style="color:var(--shu)">Xóa toàn bộ dữ liệu</button></div>
    </div>
  </div>
  <div class="card" style="margin-top:14px"><h3 style="margin-top:0">Về nội dung</h3>
    <p class="muted" style="margin:0">Toàn bộ câu hỏi và bài đọc trong ứng dụng là <b>nội dung luyện tập nguyên bản</b> được soạn theo đặc trưng và độ khó của đề JLPT, <b>không phải đề thi JLPT chính thức</b> và không sao chép giáo trình có bản quyền. Điểm số hiển thị là điểm luyện tập, không phải điểm quy đổi chính thức.</p>
    <hr class="hr">
    <div class="muted">Kho dữ liệu hiện có: ${GRAMMAR.length} mẫu ngữ pháp · ${COMPARE.length} bảng so sánh · ${VOCAB.length} từ vựng · ${KANJI.length} kanji · ${READING.length} bài đọc · ${LISTENING.length} bài nghe · ${ORDER.length} câu sắp xếp · ${DICT.length} câu chính tả.</div></div>`;
  $("#goal").onchange=e=>{S.goal=Math.max(5,+e.target.value||20);save();toast("Đã lưu mục tiêu");};
  $("#furi").onchange=e=>{S.furi=e.target.checked;applyPrefs();save();};
  $("#dark").onchange=e=>{S.theme=e.target.checked?"dark":"light";applyPrefs();save();};
  $("#cloudSel").onchange=e=>{
    S.cloud=e.target.value; save();
    if(S.cloud==="off"){ if(typeof fbShutdown==="function") fbShutdown(); toast("Đã tắt mọi kết nối ra ngoài"); }
    else { toast("Đã cho phép kết nối Firebase"); if(typeof fbInit==="function") fbInit(); }
    PAGES.settings();
  };
  $("#xmasSel").onchange=e=>{S.xmas=e.target.value;save();applyPrefs();PAGES.settings();toast(xmasOn()?"Đã bật trang trí Giáng sinh":"Đã tắt trang trí");};
  $("#exp").onclick=()=>dl("jlab-progress-"+today()+".json",JSON.stringify(S,null,1));
  $("#expv").onclick=()=>dl("jlab-vocab.csv","﻿"+["word,reading,level,pos,category,vietnamese,japanese_def,example"].concat(
    VOCAB.map(v=>[v.w,v.r,v.lv,v.pos,v.cat,v.vi,v.jp,v.ex.j].map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(","))).join("\n"));
  $("#imp").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{try{S=Object.assign(clone(DEFAULT),JSON.parse(r.result));save();applyPrefs();go("dash");toast("Đã nhập dữ liệu");}catch(x){toast("File không hợp lệ");}};r.readAsText(f);};
  $("#reset").onclick=()=>{if(confirm("Xóa toàn bộ tiến độ, sổ lỗi và lịch ôn của tài khoản \""+USER+"\"?\nCác tài khoản khác trên máy này không bị ảnh hưởng.")){
    try{localStorage.removeItem(skey())}catch(e){}
    S=clone(DEFAULT); S.created=today(); save(); applyPrefs(); go("dash"); toast("Đã xóa dữ liệu của "+USER);}};
};
function dl(name,txt){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain;charset=utf-8"}));a.download=name;a.click();}

/* ============ INIT ============ */
function paintUser(){
  const e=$("#whoami"); if(!e) return;
  const r=rankOf(S.xp||0);
  e.innerHTML='<span style="font-size:15px">'+r.r.i+'</span><span style="overflow:hidden;text-overflow:ellipsis">'+esc(USER)+
    '</span><span class="xp">'+(S.xp||0).toLocaleString("vi-VN")+' XP</span>';
  e.onclick=()=>go("account");
  const b=$("#dueBadge"); if(b){ const n=dueList(null).length; b.textContent=n?String(n):""; }
}
function applyPrefs(){
  document.documentElement.dataset.theme=S.theme;
  if(typeof applyXmas==="function") applyXmas();
  document.body.classList.toggle("hidefur",!S.furi);
  const t=$("#themeBtn"); if(t)t.textContent=S.theme==="dark"?"☀":"☾";
}
function bindChrome(){
  document.querySelectorAll(".nav button").forEach(b=>b.onclick=()=>{exitFocus();go(b.dataset.p);});
}
function init(){
  bootUsers();
  if(!USER){ S = clone(DEFAULT); applyPrefs(); bindChrome(); showGate(); return; }
  S = load(); if(!S.created){ S.created = today(); save(); }
  bindChrome();
  $("#lvsel").onchange=e=>{S.lv=e.target.value;save();go(S.page==="quiz"?"dash":S.page);};
  $("#themeBtn").onclick=()=>{S.theme=S.theme==="dark"?"light":"dark";applyPrefs();save();};
  $("#furiBtn").onclick=()=>{S.furi=!S.furi;applyPrefs();save();toast(S.furi?"Đã hiện furigana":"Đã ẩn furigana");};
  $("#furiBtn").style.opacity=S.furi?"1":".5";
  $("#fexit").onclick=()=>{exitFocus();go("dash");};
  document.addEventListener("keydown",e=>{
    if(S.page!=="quiz"||!Q) return;
    const n=parseInt(e.key); const opts=$$("#opts .opt");
    if(n>=1&&n<=opts.length&&!opts[0].disabled) opts[n-1].click();
    if(e.key==="Enter"){ const nx=$("#nextq"); if(nx)nx.click(); }
  });
  applyPrefs(); paintUser();
  if(["quiz","fc","rd","li","dict","ord"].includes(S.page)) S.page="dash";
  render();
}
document.addEventListener("DOMContentLoaded",init);

/* ============ MENU "THÊM" (dùng trên điện thoại) ============ */
const MORE=[
  {p:"compare",  i:"比", n:"So sánh ngữ pháp", d:"Phân biệt các mẫu gần nghĩa"},
  {p:"kanji",    i:"漢", n:"Kanji",            d:"Âm đọc, Hán Việt, chữ dễ nhầm"},
  {p:"listening",i:"聴", n:"Nghe hiểu",        d:"Nghe và chọn đáp án, có transcript"},
  {p:"order",    i:"組", n:"Sắp xếp câu",      d:"Dạng 文の組み立て của JLPT"},
  {p:"dictation",i:"書", n:"Chính tả",         d:"Nghe rồi gõ lại câu"},
  {p:"errors",   i:"誤", n:"Sổ lỗi",           d:"Mọi câu đã làm sai, luyện lại"},
  {p:"mock",     i:"試", n:"Thi thử",          d:"Đề mô phỏng theo cấu trúc JLPT"},
  {p:"history",  i:"履", n:"Lịch sử đã học",   d:"Nhật ký từng buổi, xuất CSV"},
  {p:"progress", i:"進", n:"Tiến độ",          d:"Thống kê theo cấp và kỹ năng"},
  {p:"rank",     i:"位", n:"Xếp hạng",         d:"XP, bậc và bảng xếp hạng"},
  {p:"account",  i:"人", n:"Tài khoản",        d:"Hồ sơ, huy hiệu, mục tiêu thi"},
  {p:"settings", i:"設", n:"Cài đặt",          d:"Giao diện, mục tiêu, sao lưu"}
];
PAGES.more=()=>{
  const due=dueList(null).length;
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>メニュー<span class="jpsub">Tất cả phần luyện</span></h1>
    <p class="lead">${GRAMMAR.length} mẫu ngữ pháp · ${VOCAB.length} từ · ${KANJI.length} kanji · ${READING.length} bài đọc${due?` · <b>${due} thẻ đến hạn ôn</b>`:""}</p></div></div>
  <div class="ilist">${MORE.map(m=>`<button class="item mi" data-m="${m.p}">
    <span class="ic">${m.i}</span>
    <div style="flex:1"><div class="ttl" style="font-family:var(--f);font-size:15px">${esc(m.n)}</div>
      <div class="sub">${esc(m.d)}</div></div>
    <span class="muted" style="font-size:17px">›</span></button>`).join("")}</div>`;
  $$("[data-m]").forEach(b=>b.onclick=()=>go(b.dataset.m));
};

/* ============ LỊCH SỬ HỌC ============ */
let hFilter="all";
function dayLabel(d){
  const t=today();
  const y=new Date(Date.now()-DAY);
  const ys=y.getFullYear()+"-"+String(y.getMonth()+1).padStart(2,"0")+"-"+String(y.getDate()).padStart(2,"0");
  if(d===t) return "Hôm nay";
  if(d===ys) return "Hôm qua";
  const [Y,M,D]=d.split("-"); return D+"/"+M+"/"+Y;
}
PAGES.history=()=>{
  const all=(S.sessions||[]);
  const list=all.filter(x=>hFilter==="all"||x.k===hFilter);
  const sum=list.reduce((a,x)=>({n:a.n+(x.n||0),ok:a.ok+(x.ok||0),xp:a.xp+(x.xp||0),min:a.min+(x.min||0)}),{n:0,ok:0,xp:0,min:0});
  const days=[...new Set(list.map(x=>x.d))];
  const byDay={}; list.forEach(x=>{(byDay[x.d]=byDay[x.d]||[]).push(x)});
  const kinds=[["all","Tất cả"]].concat(Object.keys(KIND).filter(k=>all.some(x=>x.k===k)).map(k=>[k,KIND[k]]));
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>学習履歴<span class="jpsub">Lịch sử đã học</span></h1>
    <p class="lead">${all.length} buổi đã ghi · lưu riêng cho tài khoản <b>${esc(USER)}</b></p></div>
    <div class="wrap">
      <button class="btn out" id="csv" ${all.length?"":"disabled"}>⬇ Xuất CSV</button>
      <button class="btn out" id="toProg">Xem tiến độ →</button></div></div>
  <div class="grid g4">
    <div class="card stat"><div class="n">${list.length}</div><div class="l">Buổi học</div></div>
    <div class="card stat"><div class="n">${sum.n}</div><div class="l">Câu đã làm</div></div>
    <div class="card stat"><div class="n">${sum.n?Math.round(sum.ok/sum.n*100):0}%</div><div class="l">Tỉ lệ đúng</div></div>
    <div class="card stat"><div class="n">${sum.min>=60?(sum.min/60).toFixed(1)+"h":sum.min+"′"}</div><div class="l">Thời gian học</div></div>
  </div>
  <div class="wrap" style="margin:16px 0 12px">
    <div class="seg">${kinds.map(([k,l])=>`<button data-k="${k}" class="${hFilter===k?"on":""}">${esc(l)}</button>`).join("")}</div>
  </div>
  ${days.length?days.map(d=>{
    const rows=byDay[d];
    const t=rows.reduce((a,x)=>({n:a.n+(x.n||0),ok:a.ok+(x.ok||0),xp:a.xp+(x.xp||0),min:a.min+(x.min||0)}),{n:0,ok:0,xp:0,min:0});
    return `<h2 style="margin-bottom:8px">${esc(dayLabel(d))}
      <span class="chip">${t.n} câu · ${t.n?Math.round(t.ok/t.n*100):0}% · ${t.min}′${t.xp?` · +${t.xp} XP`:""}</span></h2>
    <div class="ilist">${rows.map(x=>{
      const acc=x.n?Math.round(x.ok/x.n*100):0;
      return `<div class="item" style="cursor:default">
        <span class="muted" style="width:42px;font-variant-numeric:tabular-nums">${esc(x.t||"")}</span>
        <div style="flex:1;min-width:0">
          <div class="ttl" style="font-family:var(--f);font-size:14.5px">${esc(KIND[x.k]||x.k)}${x.title?` · <span class="muted" style="font-weight:500">${esc(String(x.title).slice(0,38))}</span>`:""}</div>
          <div class="sub">${x.n} câu · ${x.ok} đúng · ${x.min}′${x.xp?` · +${x.xp} XP`:""}</div></div>
        <span class="chip ${acc>=80?"ok":acc>=60?"warn":"shu"}">${acc}%</span>
        <span class="chip ai">${esc(x.lv||"")}</span></div>`}).join("")}</div>`}).join("")
    :`<div class="empty">Chưa có buổi nào được ghi. Lịch sử bắt đầu được lưu từ lúc bạn học buổi tiếp theo.</div>`}`;
  $$("[data-k]").forEach(b=>b.onclick=()=>{hFilter=b.dataset.k;PAGES.history();});
  $("#toProg").onclick=()=>go("progress");
  const c=$("#csv"); if(all.length) c.onclick=()=>dl("jlab-lich-su-"+USER+"-"+today()+".csv",
    "\ufeff"+["ngay,gio,loai,cap,so_cau,so_dung,ti_le,phut,xp,ghi_chu"].concat(
      all.map(x=>[x.d,x.t,KIND[x.k]||x.k,x.lv,x.n,x.ok,(x.n?Math.round(x.ok/x.n*100):0)+"%",x.min,x.xp,x.title||""]
        .map(v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"').join(","))).join("\n"));
};

/* ============ XP · BẬC · HUY HIỆU ============ */
const RANKS=[
  {n:"入門 Nhập môn",   i:"🌱", min:0},
  {n:"初級 Sơ cấp",     i:"🥉", min:500},
  {n:"中級 Trung cấp",  i:"🥈", min:1500},
  {n:"中上級 Khá",      i:"🥇", min:3500},
  {n:"上級 Thượng cấp", i:"💎", min:7000},
  {n:"達人 Đạt nhân",   i:"💠", min:12000},
  {n:"師範 Sư phạm",    i:"🔥", min:20000},
  {n:"名人 Danh nhân",  i:"👑", min:35000}
];
function rankOf(xp){
  xp=Math.max(0,xp||0); let r=RANKS[0],next=null;
  for(let i=0;i<RANKS.length;i++){ if(xp>=RANKS[i].min){r=RANKS[i];next=RANKS[i+1]||null} }
  const span=next?next.min-r.min:1, done=next?xp-r.min:span;
  return {r, next, pct:next?Math.max(0,Math.min(100,Math.round(done/span*100))):100, need:next?next.min-xp:0};
}
function xpFor(lv){ return lv==="N1"?16 : lv==="N2"?13 : 10; }
function addXP(n,label){
  if(!n) return 0; n=Math.round(n);
  const before=rankOf(S.xp||0).r.n;
  S.xp=(S.xp||0)+n;
  const d=today(); S.xpHist=S.xpHist||{}; S.xpHist[d]=(S.xpHist[d]||0)+n;
  save();
  const now=rankOf(S.xp).r;
  if(before!==now.n) setTimeout(()=>{toast("Lên bậc "+now.i+" "+now.n+"!"); if(typeof confettiBurst==="function")confettiBurst(70);},500);
  if(label) flyXP(n,label);
  return n;
}
function flyXP(n,label){
  try{ const e=document.createElement("div"); e.className="xpfly"; e.textContent="+"+n+" XP"+(label?" · "+label:"");
    document.body.appendChild(e); setTimeout(()=>e.remove(),1400); }catch(e){}
}
function dailyBonus(){
  const d=today();
  if(S.daily.date===d && S.daily.bonus) return 0;
  if(S.daily.date!==d) S.daily={date:d,done:0,bonus:0};
  S.daily.bonus=1; const n=Math.min(10,S.streak.n||1)*5; save(); return n;
}
function weekXP(h){ h=h||S.xpHist||{}; let n=0;
  for(let i=0;i<7;i++){ const d=new Date(Date.now()-i*DAY); n+=h[d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")]||0; }
  return n; }
function masteredCount(){ return Object.values(S.srs||{}).filter(c=>c.reps>=4).length; }
function totalAnswered(){ let t=0,c=0; for(const lv in S.stats) for(const k in S.stats[lv]){ t+=S.stats[lv][k].t; c+=S.stats[lv][k].c; } return {t,c}; }
const BADGES=[
  {id:"first",  i:"🎯", n:"Khởi động",      d:"Hoàn thành phiên học đầu tiên",         f:()=>totalAnswered().t>=5},
  {id:"week",   i:"🔥", n:"Bền bỉ",         d:"Học 7 ngày liên tiếp",                  f:()=>(S.streak.n||0)>=7},
  {id:"gram50", i:"📘", n:"Nhà ngữ pháp",   d:"50 câu ngữ pháp đúng",                  f:()=>LEVELS.reduce((a,l)=>a+stat(l,"grammar").c,0)>=50},
  {id:"voc100", i:"📚", n:"Kho từ vựng",    d:"100 câu từ vựng đúng",                  f:()=>LEVELS.reduce((a,l)=>a+stat(l,"vocab").c,0)>=100},
  {id:"kanji50",i:"🖌️", n:"Tay kanji",      d:"50 câu kanji đúng",                     f:()=>LEVELS.reduce((a,l)=>a+stat(l,"kanji").c,0)>=50},
  {id:"read10", i:"📖", n:"Đọc hiểu",       d:"Làm xong 10 bài đọc",                   f:()=>Object.keys(S.notes||{}).filter(k=>k.startsWith("rd:")).length>=10},
  {id:"dict20", i:"✍️", n:"Tay chính tả",   d:"20 câu chính tả đúng",                  f:()=>(S.notes&&S.notes.dictOK||0)>=20},
  {id:"order20",i:"🧩", n:"Thợ xếp câu",    d:"20 câu sắp xếp đúng",                   f:()=>(S.notes&&S.notes.orderOK||0)>=20},
  {id:"master50",i:"🧠", n:"Nhớ vững",      d:"50 thẻ đạt mức nhớ vững",               f:()=>masteredCount()>=50},
  {id:"rank3",  i:"🏅", n:"Trung cấp",      d:"Đạt bậc 中級 (1.500 XP)",               f:()=>(S.xp||0)>=1500}
];
function checkBadges(){
  S.badges=S.badges||{}; let got=null;
  BADGES.forEach(b=>{ if(!S.badges[b.id]){ try{ if(b.f()){ S.badges[b.id]=today(); got=b; } }catch(e){} } });
  if(got){ save(); setTimeout(()=>toast("Huy hiệu mới: "+got.i+" "+got.n),900); }
}

/* ============ 書き取り · CHÍNH TẢ (DICTATION) ============ */
function normJa(s){
  return String(s||"").replace(/[\s　]/g,"").replace(/[、。，．,.!！?？「」『』（）()・]/g,"")
    .replace(/[ァ-ン]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));   // katakana → hiragana
}
PAGES.dictation=()=>{
  const list=DICT.filter(d=>d.lv===S.lv);
  const done=(S.notes.dictDone||{});
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>書き取り<span class="jpsub">Chính tả – nghe rồi viết lại</span></h1>
    <p class="lead">Nghe câu tiếng Nhật rồi gõ lại. Chấp nhận cả bản kana và bản có kanji; sai ở đâu sẽ được chỉ ra.</p></div>
    <button class="btn big" id="start" ${list.length?"":"disabled"}>Bắt đầu ${Math.min(8,list.length)} câu</button></div>
  ${!jaVoice?`<div class="warnbox" style="margin-bottom:14px">Thiết bị chưa có giọng đọc tiếng Nhật nên phần nghe sẽ im lặng. Bạn vẫn luyện được bằng cách bấm “Hiện câu” để chép lại.</div>`:""}
  <div class="grid g3">
    <div class="card stat"><div class="n">${list.length}</div><div class="l">Câu ở cấp ${S.lv}</div></div>
    <div class="card stat"><div class="n">${S.notes.dictOK||0}</div><div class="l">Lượt viết đúng</div></div>
    <div class="card stat"><div class="n">${Object.keys(done).length}</div><div class="l">Câu đã luyện</div></div>
  </div>
  <h2>Danh sách câu</h2>
  <div class="ilist">${list.map((d,i)=>`<button class="item" data-d="${d.id}"><span class="chip ai">${d.lv}</span>
    <div style="flex:1"><div class="ttl" style="font-size:14px">${done[d.id]?esc(d.j):"Câu "+(i+1)+" — "+d.v}</div>
    <div class="sub">${done[d.id]?esc(d.v):"chưa luyện"}</div></div>
    ${done[d.id]?`<span class="chip ok">✓</span>`:""}</button>`).join("")||`<div class="empty">Cấp này chưa có câu chính tả.</div>`}</div>`;
  const st=$("#start"); if(list.length) st.onclick=()=>runDictation(pick(list,Math.min(8,list.length)));
  $$("[data-d]").forEach(b=>b.onclick=()=>runDictation([DICT.find(x=>x.id===b.dataset.d)]));
};
function runDictation(items){
  let i=0, shown=false, checked=null, ok=0, dT0=Date.now();
  const draw=()=>{
    const d=items[i];
    $("#view").innerHTML=`<div class="study">
      <div class="qmeta"><span class="chip ai">${d.lv}</span><span class="chip">書き取り</span>
        <div class="qprog bar"><i style="width:${i/items.length*100}%"></i></div>
        <span class="muted">${i+1}/${items.length}</span><button class="btn out" id="x">Thoát</button></div>
      <div class="qcard">
        <div class="wrap" style="margin-bottom:14px">
          <button class="btn" id="play">▶ 再生 Nghe</button>
          <button class="btn out" id="slow">🐢 Chậm (×0.7)</button>
          <button class="btn out" id="show">${shown?"Ẩn câu":"Hiện câu"}</button>
        </div>
        ${shown?`<div class="ex"><div class="j">${esc(d.j)}</div><div class="f">${esc(d.f)}</div></div>`:""}
        <p class="qhint">Gõ lại câu bạn vừa nghe (kana hoặc có kanji đều được)</p>
        <textarea class="inp jp" id="ans" rows="2" style="font-size:17px" placeholder="ここに入力…" ${checked?"disabled":""}>${checked?esc(checked.raw):""}</textarea>
        ${checked?`<div class="fb ${checked.ok?"ok":"ng"}">
            <b>${checked.ok?"✓ Chính xác":"✗ Chưa khớp"}</b>
            <div class="jp" style="font-size:16px">${checked.diff}</div>
            <div class="muted" style="margin-top:6px">Đáp án: <b class="jp">${esc(d.j)}</b><br>${esc(d.f)}<br>${esc(d.v)}</div>
            <div class="optexp" style="margin-top:8px"><b>Điểm dễ sai:</b> ${esc(d.tip)}</div>
          </div>
          <div class="wrap" style="margin-top:12px"><button class="btn" id="next">${i+1<items.length?"Câu tiếp →":"Kết thúc"}</button>
          <button class="btn out" id="again">Nghe lại</button></div>`
        :`<div class="wrap" style="margin-top:12px"><button class="btn" id="check">Kiểm tra</button>
          <button class="btn out" id="skip">Bỏ qua</button></div>`}
      </div></div>`;
    const t=$("#ans"); if(t&&!checked) t.focus();
    $("#x").onclick=()=>go("dictation");
    $("#play").onclick=()=>{speakRate=1;speak(d.j)};
    $("#slow").onclick=()=>{speakRate=0.7;speak(d.j)};
    $("#show").onclick=()=>{shown=!shown;draw()};
    if(!checked){
      if(!shown) speak(d.j);
      const doCheck=()=>{
        const raw=$("#ans").value||"";
        const good = normJa(raw)===normJa(d.j) || normJa(raw)===normJa(d.f);
        checked={raw, ok:good, diff:markDiff(raw, good?raw:d.j)};
        S.notes.dictDone=S.notes.dictDone||{}; S.notes.dictDone[d.id]=today();
        if(good){ ok++; S.notes.dictOK=(S.notes.dictOK||0)+1; addXP(xpFor(d.lv),"chính tả"); }
        else logError({key:"d:"+d.id,kind:"dictation",lv:d.lv,q:"【書き取り】"+d.v,opts:[],user:raw||"(trống)",ans:d.j,exp:d.tip,link:{page:"dictation"}});
        recordAnswer("dictation",d.lv,good); touchDaily(1);
        srsRate("d:"+d.id, good?2:0, {type:"dictation",id:d.id,lv:d.lv});
        draw();
      };
      $("#check").onclick=doCheck;
      $("#skip").onclick=()=>{ checked={raw:"",ok:false,diff:""}; draw(); };
      $("#ans").onkeydown=e=>{ if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)) doCheck(); };
    }else{
      $("#again").onclick=()=>speak(d.j);
      $("#next").onclick=()=>{ i++; shown=false; checked=null;
        if(i>=items.length){ checkBadges();
          logSession("dictation",{n:items.length,ok:ok,xp:ok*xpFor(items[0].lv),lv:items[0].lv,
            min:Math.max(1,Math.round((Date.now()-dT0)/60000))});
          toast("Xong "+ok+"/"+items.length+" câu"); go("dictation"); } else draw(); };
    }
  };
  S.page="dict"; PAGES.dict=draw; draw();
}
function markDiff(a,b){
  const x=normJa(a), y=normJa(b); let out="";
  for(let i=0;i<Math.max(x.length,y.length);i++){
    const c=x[i]||"〇";
    out += (x[i]&&y[i]&&x[i]===y[i]) ? esc(c) : '<span style="color:var(--shu);text-decoration:underline">'+esc(c)+'</span>';
  }
  return out||"(trống)";
}

/* ============ 文の組み立て · SẮP XẾP CÂU ============ */
PAGES.order=()=>{
  const list=ORDER.filter(o=>o.lv===S.lv);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>文の組み立て<span class="jpsub">Sắp xếp câu – dạng bài 並べ替え của JLPT</span></h1>
    <p class="lead">Bấm các khối theo thứ tự đúng để hoàn thành câu. Mỗi câu có giải thích vì sao thứ tự đó là chuẩn.</p></div>
    <button class="btn big" id="start" ${list.length?"":"disabled"}>Luyện ${Math.min(6,list.length)} câu</button></div>
  <div class="grid g3">
    <div class="card stat"><div class="n">${list.length}</div><div class="l">Câu ở cấp ${S.lv}</div></div>
    <div class="card stat"><div class="n">${S.notes.orderOK||0}</div><div class="l">Lượt xếp đúng</div></div>
    <div class="card stat"><div class="n">${ORDER.length}</div><div class="l">Tổng số câu</div></div>
  </div>
  <h2>Danh sách</h2>
  <div class="ilist">${list.map((o,i)=>`<button class="item" data-o="${o.id}"><span class="chip shu">${o.lv}</span>
    <div><div class="ttl" style="font-size:14px">${esc(o.pre||"")}＿＿＿${esc(o.post||"")}</div>
    <div class="sub">${o.chunks.length} khối</div></div></button>`).join("")||`<div class="empty">Cấp này chưa có câu.</div>`}</div>`;
  const st=$("#start"); if(list.length) st.onclick=()=>runOrder(pick(list,Math.min(6,list.length)));
  $$("[data-o]").forEach(b=>b.onclick=()=>runOrder([ORDER.find(x=>x.id===b.dataset.o)]));
};
function runOrder(items){
  let i=0, chosen=[], pool=[], checked=null, ok=0, oT0=Date.now();
  const load1=()=>{ chosen=[]; checked=null; pool=shuffle(items[i].chunks.map((t,k)=>({t,k}))); };
  const draw=()=>{
    const o=items[i];
    const sentence = chosen.length? chosen.map(c=>c.t).join("") : "＿＿＿＿";
    $("#view").innerHTML=`<div class="study">
      <div class="qmeta"><span class="chip ai">${o.lv}</span><span class="chip">文の組み立て</span>
        <div class="qprog bar"><i style="width:${i/items.length*100}%"></i></div>
        <span class="muted">${i+1}/${items.length}</span><button class="btn out" id="x">Thoát</button></div>
      <div class="qcard">
        <p class="qhint">Bấm lần lượt các khối để tạo câu đúng</p>
        <p class="qtext">${esc(o.pre||"")}<span style="border-bottom:2px dashed var(--ai);padding:0 4px">${esc(sentence)}</span>${esc(o.post||"")}</p>
        <div class="wrap" style="margin:16px 0">${pool.map((c,idx)=>`<button class="opt" style="padding:9px 14px;font-size:16px" data-ch="${idx}">${esc(c.t)}</button>`).join("")||'<span class="muted">— đã dùng hết khối —</span>'}</div>
        <div class="wrap">${chosen.map((c,idx)=>`<button class="chip ai" style="font-size:15px;padding:7px 12px;cursor:pointer" data-c="${idx}">${esc(c.t)} ✕</button>`).join("")}</div>
        ${checked?`<div class="fb ${checked.ok?"ok":"ng"}">
            <b>${checked.ok?"✓ Thứ tự đúng":"✗ Chưa đúng"}</b>
            <div class="jp" style="font-size:17px">${esc(o.pre||"")}${esc(o.chunks.join(""))}${esc(o.post||"")}</div>
            <div class="optexp" style="margin-top:8px">${esc(o.e)}</div></div>
          <div class="wrap" style="margin-top:12px"><button class="btn" id="next">${i+1<items.length?"Câu tiếp →":"Kết thúc"}</button></div>`
        :`<div class="wrap" style="margin-top:14px">
            <button class="btn" id="check" ${chosen.length===o.chunks.length?"":"disabled"}>Kiểm tra</button>
            <button class="btn out" id="reset">Xóa hết</button></div>`}
      </div></div>`;
    $("#x").onclick=()=>go("order");
    if(!checked){
      $$("[data-ch]").forEach(b=>b.onclick=()=>{ chosen.push(pool.splice(+b.dataset.ch,1)[0]); draw(); });
      $$("[data-c]").forEach(b=>b.onclick=()=>{ pool.push(chosen.splice(+b.dataset.c,1)[0]); draw(); });
      $("#reset").onclick=()=>{ pool=pool.concat(chosen); chosen=[]; draw(); };
      $("#check").onclick=()=>{
        const good = chosen.map(c=>c.t).join("")===o.chunks.join("");
        checked={ok:good};
        if(good){ ok++; S.notes.orderOK=(S.notes.orderOK||0)+1; addXP(xpFor(o.lv),"xếp câu"); }
        else logError({key:"o:"+o.id,kind:"order",lv:o.lv,q:"【文の組み立て】"+(o.pre||"")+"＿＿＿"+(o.post||""),opts:o.chunks,user:chosen.map(c=>c.t).join(""),ans:o.chunks.join(""),exp:o.e,link:{page:"order"}});
        recordAnswer("order",o.lv,good); touchDaily(1);
        srsRate("o:"+o.id, good?2:0, {type:"order",id:o.id,lv:o.lv});
        draw();
      };
    }else{
      $("#next").onclick=()=>{ i++; if(i>=items.length){ checkBadges();
        logSession("order",{n:items.length,ok:ok,xp:ok*xpFor(items[0].lv),lv:items[0].lv,
          min:Math.max(1,Math.round((Date.now()-oT0)/60000))});
        toast("Xong "+ok+"/"+items.length+" câu"); go("order"); } else { load1(); draw(); } };
    }
  };
  load1(); S.page="ord"; PAGES.ord=draw; draw();
}

/* ============ TÀI KHOẢN · HỒ SƠ HỌC TẬP ============ */
function firstSunday(y,m){ const d=new Date(y,m,1); d.setDate(1+((7-d.getDay())%7)); return d; }
function nextExamDate(){   // JLPT thường thi vào Chủ nhật đầu tiên của tháng 7 và tháng 12 (ước tính)
  const n=new Date(), y=n.getFullYear();
  return [firstSunday(y,6),firstSunday(y,11),firstSunday(y+1,6)].find(d=>d>n);
}
PAGES.account=()=>{
  const list=users(), r=rankOf(S.xp||0), tot=totalAnswered();
  const ex=S.exam&&S.exam.date? new Date(S.exam.date+"T00:00:00") : nextExamDate();
  const days=ex? Math.ceil((ex-new Date())/DAY) : null;
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>学習者プロフィール<span class="jpsub">Tài khoản & hồ sơ học tập</span></h1>
    <p class="lead">Mỗi tài khoản có tiến độ, sổ lỗi và lịch ôn riêng trên máy này.</p></div></div>
  <div class="grid g2">
    <div class="card">
      <div class="row"><div style="font-size:40px">${r.r.i}</div>
        <div style="flex:1"><div style="font-size:18px"><b>${esc(USER)}</b></div>
          <div class="muted">${esc(r.r.n)} · ${(S.xp||0).toLocaleString("vi-VN")} XP</div></div></div>
      <div class="bar" style="margin:12px 0 6px"><i style="width:${r.pct}%"></i></div>
      <div class="muted">${r.next?`Còn ${r.need.toLocaleString("vi-VN")} XP để lên ${r.next.i} ${esc(r.next.n)}`:"Đã đạt bậc cao nhất"}</div>
      <hr class="hr">
      <div class="grid g3">
        <div class="stat"><div class="n">${weekXP()}</div><div class="l">XP tuần này</div></div>
        <div class="stat"><div class="n">${tot.t?Math.round(tot.c/tot.t*100):0}%</div><div class="l">Chính xác chung</div></div>
        <div class="stat"><div class="n">${masteredCount()}</div><div class="l">Thẻ nhớ vững</div></div>
      </div>
    </div>
    <div class="card">
      <h3 style="margin-top:0">Mục tiêu thi</h3>
      <label class="muted">Cấp muốn thi</label>
      <select class="inp" id="tgt" style="margin:6px 0 12px">${LEVELS.map(l=>`<option ${((S.exam&&S.exam.target)||S.lv)===l?"selected":""}>${l}</option>`).join("")}</select>
      <label class="muted">Ngày thi (để trống = ước tính kỳ gần nhất: Chủ nhật đầu tháng 7 / tháng 12)</label>
      <input class="inp" id="exd" type="date" value="${S.exam&&S.exam.date?S.exam.date:""}" style="margin:6px 0 12px">
      ${days!=null?`<div class="warnbox"><b>Còn ${days} ngày</b> đến ngày thi ${ex.getDate()}/${ex.getMonth()+1}/${ex.getFullYear()}${S.exam&&S.exam.date?"":" (ước tính)"}.
        Với mục tiêu ${S.goal} câu/ngày, bạn sẽ làm thêm khoảng <b>${(days*S.goal).toLocaleString("vi-VN")} câu</b> từ nay đến đó.</div>`:""}
    </div>
  </div>

  <h2>Huy hiệu <span class="chip">${Object.keys(S.badges||{}).length}/${BADGES.length}</span></h2>
  <div class="grid g4">${BADGES.map(b=>{const g=S.badges&&S.badges[b.id];
    return `<div class="card" style="${g?"":"opacity:.45"}"><div style="font-size:26px">${b.i}</div>
      <b style="font-size:13.5px">${esc(b.n)}</b><div class="muted">${esc(b.d)}</div>
      ${g?`<div class="chip ok" style="margin-top:7px">đạt ${g}</div>`:""}</div>`}).join("")}</div>

  ${typeof viewBackup==="function"?viewBackup():""}

  <h2>Tài khoản trên máy này</h2>
  <div class="ilist">${list.map(u=>{const st=userState(u)||{}; const rr=rankOf(st.xp||0).r;
    return `<div class="item" style="cursor:default"><span style="font-size:22px">${rr.i}</span>
      <div style="flex:1"><div class="ttl" style="font-size:14px">${esc(u)} ${u===USER?'<span class="chip ai">đang dùng</span>':""}</div>
      <div class="sub">${esc(rr.n)} · ${(st.xp||0).toLocaleString("vi-VN")} XP · chuỗi ${st.streak?st.streak.n:0} ngày</div></div>
      ${u===USER?"":`<button class="btn out" data-sw="${esc(u)}">Chuyển sang</button>`}
      ${list.length>1&&u!==USER?`<button class="btn out" data-del="${esc(u)}" style="color:var(--shu)">Xóa</button>`:""}</div>`}).join("")}</div>
  <div class="wrap" style="margin-top:12px">
    <input class="inp" id="newu" placeholder="Nhập tên…" style="max-width:220px">
    <button class="btn" id="addu">+ Thêm tài khoản</button>
    <button class="btn out" id="rename">✎ Đổi tên hồ sơ này</button>
    <button class="btn out" id="logout">Đổi người học</button>
  </div>
  <p class="muted" style="margin-top:10px">Tiến độ lưu trong trình duyệt này. Mỗi tên miền có vùng lưu riêng, nên khi đổi sang tên miền khác hãy dùng Cài đặt → Xuất tiến độ để mang dữ liệu sang.</p>`;
  $("#tgt").onchange=e=>{S.exam=S.exam||{};S.exam.target=e.target.value;S.lv=e.target.value;save();PAGES.account();};
  $("#exd").onchange=e=>{S.exam=S.exam||{};S.exam.date=e.target.value;save();PAGES.account();};
  $("#addu").onclick=()=>{
    const n=($("#newu").value||"").trim().slice(0,24);
    if(n.length<2) return toast("Tên cần ít nhất 2 ký tự");
    const l=users(); if(l.includes(n)) return toast("Tên này đã tồn tại");
    l.push(n); setUsers(l); switchUser(n);
  };
  $("#rename").onclick=()=>renameUser(USER,$("#newu").value);
  $("#logout").onclick=()=>signOutUser();
  $$("[data-sw]").forEach(b=>b.onclick=()=>switchUser(b.dataset.sw));
  $$("[data-del]").forEach(b=>b.onclick=()=>{
    const u=b.dataset.del;
    if(!confirm("Xóa tài khoản "+u+" cùng toàn bộ tiến độ của tài khoản đó?")) return;
    setUsers(users().filter(x=>x!==u));
    try{ localStorage.removeItem(skey(u)) }catch(e){}
    PAGES.account(); toast("Đã xóa "+u);
  });
};

/* ============ BẢNG XẾP HẠNG ============ */
let rankTab="local";
PAGES.rank=()=>{
  const rows=users().map(u=>{const st=userState(u)||{}; return {u, xp:st.xp||0, week:weekXP(st.xpHist||{}), streak:st.streak?st.streak.n:0,
    acc:(()=>{let t=0,c=0;for(const lv in (st.stats||{}))for(const k in st.stats[lv]){t+=st.stats[lv][k].t;c+=st.stats[lv][k].c}return t?Math.round(c/t*100):0})()}})
    .sort((a,b)=>b.xp-a.xp);
  $("#view").innerHTML=`<div class="topbar"><div>
    <h1>ランキング<span class="jpsub">Bảng xếp hạng</span></h1>
    <p class="lead">So điểm XP giữa các tài khoản trên máy này, hoặc với mọi người qua Firebase.</p></div>
    <div class="seg">${[["local","💻 Trong máy"],["online","🌐 Toàn cầu"]].map(([k,l])=>`<button data-tab="${k}" class="${rankTab===k?"on":""}">${l}</button>`).join("")}</div></div>
  <div id="rankbody">${rankTab==="local"?`<div class="ilist">${rows.map((r,i)=>{const rr=rankOf(r.xp).r;
      return `<div class="item ${r.u===USER?"":""}" style="cursor:default"><span style="width:34px;font-weight:700;color:var(--tx3)">${i===0?"🥇":i===1?"🥈":i===2?"🥉":"#"+(i+1)}</span>
      <div style="flex:1"><div class="ttl" style="font-size:14px">${esc(r.u)}${r.u===USER?' <span class="chip ai">bạn</span>':""}</div>
      <div class="sub">${rr.i} ${esc(rr.n)} · ${r.week} XP tuần · 🔥 ${r.streak} ngày · ${r.acc}% đúng</div></div>
      <div style="text-align:right"><b>${r.xp.toLocaleString("vi-VN")}</b><div class="muted">XP</div></div></div>`}).join("")}</div>`
    :(typeof viewOnline==="function"?viewOnline():`<div class="warnbox">Chưa nạp được module đua rank online.</div>`)}</div>`;
  $$("[data-tab]").forEach(b=>b.onclick=()=>{rankTab=b.dataset.tab;PAGES.rank();});
};
