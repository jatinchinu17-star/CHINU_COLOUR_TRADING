const state={balance:25000,selected:null,plays:0,round:184,timer:30,results:[["Green",7],["Red",2],["Violet",0],["Green",8],["Violet",5],["Red",3],["Green",1],["Violet",9],["Green",6],["Red",4]]};
const $=id=>document.getElementById(id);
function fmt(n){return n.toLocaleString("en-IN")}
function colorClass(c){return c.toLowerCase()}
function renderBalance(){ $("balance").textContent=fmt(state.balance); $("walletBalance").textContent=fmt(state.balance); $("plays").textContent=state.plays }
function renderResults(){
  $("results").innerHTML=state.results.map(r=>`<span class="result-ball ${colorClass(r[0])}">${r[1]}</span>`).join("");
  $("historyRows").innerHTML=state.results.slice(0,6).map((r,i)=>`<div class="tr"><span>#CX-${String(state.round-i).padStart(6,"0")}</span><span><i class="dot ${colorClass(r[0])}"></i>${r[0]}</span><span>${r[1]}</span><span>${i+1}m ago</span></div>`).join("");
  const r=state.results[0]; $("lastResult").innerHTML=`<i class="dot ${colorClass(r[0])}"></i> ${r[0]} <em>${r[1]}</em>`;
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(window._toast);window._toast=setTimeout(()=>t.classList.remove("show"),2200)}
document.querySelectorAll(".color-card").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".color-card").forEach(x=>x.classList.remove("selected"));
  btn.classList.add("selected");state.selected=btn.dataset.color;$("selected").textContent=state.selected;$("playBtn").disabled=false;
}));
document.querySelectorAll(".presets button[data-add]").forEach(b=>b.addEventListener("click",()=>{
  $("amount").value=Math.max(10,Number($("amount").value||0)+Number(b.dataset.add));
}));
$("maxBtn").addEventListener("click",()=>{$("amount").value=state.balance});
$("playBtn").addEventListener("click",()=>{
  const amount=Math.floor(Number($("amount").value));
  if(!state.selected)return;
  if(!Number.isFinite(amount)||amount<10){toast("Enter at least 10 virtual credits.");return}
  if(amount>state.balance){toast("Not enough virtual credits.");return}
  state.balance-=amount;state.plays++;
  const pick=state.selected;renderBalance();toast(`Practice play placed on ${pick} · ${fmt(amount)} VC`);
  $("playBtn").disabled=true;
  setTimeout(()=>{document.querySelectorAll(".color-card").forEach(x=>x.classList.remove("selected"));state.selected=null;$("selected").textContent="None"},400);
});
$("claimBtn").addEventListener("click",()=>{state.balance+=500;renderBalance();toast("+500 virtual credits added.");$("claimBtn").disabled=true;$("claimBtn").textContent="Claimed ✓"});
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
function newRound(){
  const pool=[["Red",2],["Green",7],["Violet",0],["Green",4],["Red",8],["Violet",5],["Green",1],["Red",3],["Green",9]];
  const r=pool[Math.floor(Math.random()*pool.length)];
  state.results.unshift(r);state.results=state.results.slice(0,10);state.round++;state.timer=30;
  $("round").textContent=`#CX-${String(state.round).padStart(6,"0")}`;renderResults();toast(`Round closed · Result: ${r[0]} ${r[1]}`);
}
setInterval(()=>{state.timer--;if(state.timer<0)newRound();$("timer").textContent=String(state.timer).padStart(2,"0")},1000);
renderBalance();renderResults();
const depositModal=$("depositModal");
$("depositBtn").addEventListener("click",()=>depositModal.classList.add("open"));
$("closeDeposit").addEventListener("click",()=>depositModal.classList.remove("open"));
depositModal.addEventListener("click",e=>{if(e.target===depositModal)depositModal.classList.remove("open")});
document.querySelectorAll("[data-deposit]").forEach(b=>b.addEventListener("click",()=>{
  $("depositAmount").value=b.dataset.deposit;
  document.querySelectorAll("[data-deposit]").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");
}));
document.querySelectorAll(".pay-method").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".pay-method").forEach(x=>x.classList.remove("active"));b.classList.add("active");
}));
$("simulateDeposit").addEventListener("click",()=>{
  const amount=Math.floor(Number($("depositAmount").value));
  if(!Number.isFinite(amount)||amount<10){toast("Enter at least ₹10.");return}
  const btn=$("simulateDeposit"); btn.disabled=true; btn.textContent="Processing…";
  setTimeout(()=>{
    state.balance += amount;
    renderBalance();
    const ref="CX"+Date.now().toString().slice(-8);
    const act=document.createElement("div");
    act.innerHTML=`<span class="activity-icon green-bg">+</span><div><b>Simulated deposit</b><small>Ref ${ref}</small></div><strong>+${fmt(amount)} VC</strong>`;
    $("activity").prepend(act);
    btn.disabled=false;btn.innerHTML='Simulate payment <span>→</span>';
    depositModal.classList.remove("open");
    toast(`Payment simulated · +${fmt(amount)} virtual credits`);
  },1300);
});
