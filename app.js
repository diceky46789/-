const CSV_URL = "training_items.csv";
let items = [];
let filtered = [];
let index = 0;
let currentTarget = "A";
let mode = "all";
let order = "shuffle";
let repeatTimer = null;
let deferredPrompt = null;

const $ = id => document.getElementById(id);
const state = JSON.parse(localStorage.getItem("earTrainingState") || '{"correct":0,"total":0,"review":[]}');

function saveState(){ localStorage.setItem("earTrainingState", JSON.stringify(state)); updateStats(); }
function parseCSV(text){
  const rows=[]; let row=[], cell="", q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i], n=text[i+1];
    if(c === '"' && q && n === '"'){ cell+='"'; i++; }
    else if(c === '"'){ q=!q; }
    else if(c === "," && !q){ row.push(cell); cell=""; }
    else if((c === "\n" || c === "\r") && !q){ if(cell || row.length){ row.push(cell); rows.push(row); row=[]; cell=""; } if(c === "\r" && n === "\n") i++; }
    else cell += c;
  }
  if(cell || row.length){ row.push(cell); rows.push(row); }
  const header=rows.shift().map(x=>x.trim());
  return rows.filter(r=>r.length>1).map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]||""])));
}
function shuffle(a){ return [...a].sort(()=>Math.random()-0.5); }
function applyFilter(){
  if(mode === "review") filtered = items.filter((_,i)=>state.review.includes(i));
  else filtered = items.filter(x=> mode === "all" || x.mode === mode);
  if(order === "shuffle") filtered = shuffle(filtered);
  index = 0; render();
}
function render(){
  if(!filtered.length){
    $("modeBadge").textContent = mode;
    $("focusTitle").textContent = "問題がありません";
    $("questionText").textContent = "CSVまたは復習リストを確認してください。";
    return;
  }
  const item = filtered[index];
  $("modeBadge").textContent = item.mode;
  $("focusTitle").textContent = item.focus || item.jp;
  $("questionText").textContent = `${item.jp}\n${item.en}`;
  $("answerA").textContent = "A: " + item.choiceA;
  $("answerB").textContent = "B: " + item.choiceB;
  $("explainText").innerHTML = `<p>${escapeHtml(item.ex || "")}</p><p><b>例文:</b> ${escapeHtml(item.en || "")}</p>`;
  $("result").textContent = "";
  $("result").className = "result";
}
function escapeHtml(s){ return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m])); }
function speak(text){
  if(!("speechSynthesis" in window)){ alert("このブラウザは音声読み上げに対応していません。"); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  const selected = $("voiceSelect").value;
  const v = voices.find(x=>x.name===selected) || voices.find(x=>x.lang.startsWith("en"));
  if(v) u.voice = v;
  u.lang = v?.lang || "en-US";
  u.rate = Number($("rateRange").value);
  speechSynthesis.speak(u);
}
function play(label){
  const item = filtered[index]; if(!item) return;
  const text = label === "A" ? item.choiceA : item.choiceB;
  speak(text.replace(/\/.*?\//g,""));
}
function randomPlay(){
  currentTarget = Math.random() < .5 ? "A" : "B";
  play(currentTarget);
}
function answer(label){
  state.total++;
  const ok = label === currentTarget;
  if(ok) state.correct++;
  const r=$("result");
  r.textContent = ok ? "正解" : `不正解：正解は ${currentTarget}`;
  r.className = "result " + (ok ? "ok" : "ng");
  saveState();
}
function updateStats(){
  $("scoreText").textContent = `${state.correct} / ${state.total}`;
  $("accuracyText").textContent = state.total ? Math.round(state.correct/state.total*100)+"%" : "0%";
  $("reviewText").textContent = state.review.length;
}
function populateVoices(){
  const voices = speechSynthesis.getVoices().filter(v=>v.lang.startsWith("en"));
  $("voiceSelect").innerHTML = voices.map(v=>`<option>${v.name}</option>`).join("");
}
function originalIndexOf(item){ return items.indexOf(item); }

window.addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); deferredPrompt=e; $("installBtn").hidden=false; });
$("installBtn").onclick=async()=>{ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt=null; $("installBtn").hidden=true; } };

document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{ document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active")); b.classList.add("active"); mode=b.dataset.mode; applyFilter(); });
$("orderSelect").onchange=e=>{ order=e.target.value; applyFilter(); };
$("rateRange").oninput=e=>$("rateText").textContent=e.target.value;
$("playA").onclick=()=>play("A");
$("playB").onclick=()=>play("B");
$("playRandom").onclick=randomPlay;
$("answerA").onclick=()=>answer("A");
$("answerB").onclick=()=>answer("B");
$("nextBtn").onclick=()=>{ if(filtered.length){ index=(index+1)%filtered.length; render(); } };
$("prevBtn").onclick=()=>{ if(filtered.length){ index=(index-1+filtered.length)%filtered.length; render(); } };
$("repeatBtn").onclick=()=>{
  if(repeatTimer){ clearInterval(repeatTimer); repeatTimer=null; $("repeatBtn").textContent="反復再生"; return; }
  randomPlay(); repeatTimer=setInterval(randomPlay, 3500); $("repeatBtn").textContent="停止";
};
$("markBtn").onclick=()=>{
  const item=filtered[index]; const oi=originalIndexOf(item);
  if(!state.review.includes(oi)) state.review.push(oi);
  saveState(); $("result").textContent="復習に追加しました"; $("result").className="result ok";
};
$("resetStats").onclick=()=>{ state.correct=0; state.total=0; state.review=[]; saveState(); };

if("speechSynthesis" in window){ speechSynthesis.onvoiceschanged=populateVoices; populateVoices(); }
fetch(CSV_URL).then(r=>r.text()).then(t=>{ items=parseCSV(t); applyFilter(); updateStats(); });
if("serviceWorker" in navigator){ navigator.serviceWorker.register("service-worker.js"); }
