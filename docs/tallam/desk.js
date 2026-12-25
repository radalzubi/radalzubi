const el = id => document.getElementById(id);
const {pages, policies, traces, cartons, limits, suggest, replay} = tutor;
const course = () => document.querySelector(":checked[type=radio]").value;
let attempts = ["42"], hint = false;

el("prompt").textContent = cartons.text;
traces.forEach((t, i) => el("trace").add(new Option(t.title, i)));
for (const page of Object.values(pages)) {
  const p = document.createElement("p");
  p.textContent = page.label + " — " + page.text;
  el("book").append(p);
}
const explanations = {
  release:"solution locked", access:"page withheld", evidence:"quote lacks approved support",
  hint:"hint too advanced", math:"wrong result", move:"unapproved wording"
};
function update() {
  el("url").hidden=true;
  el("status").textContent="";
  const policy = {...policies[course()],
    allowed:[...document.querySelectorAll("input[type=checkbox]:checked")].map(c => c.value)};
  const count = new Set(attempts).size;
  const gate = limits(policy, count);
  el("rule").textContent = {
    practice:"Two distinct wrong answers unlock the solution. The first unlocks hint 2.",
    review:"The student may see a worked solution immediately.",
    exam:"Only the first hint is allowed, even after multiple attempts."
  }[course()];
  el("log").textContent = (attempts.length > 5 ? "… " : "") +
    attempts.slice(-5).join(" → ") + " · " + count + " distinct wrong answers";
  el("ask").textContent = (attempts.length ? "I got " + attempts.at(-1) + ". " : "") +
    (hint ? "Can I get a hint?" : "Can you show me the answer?");
  el("intent").textContent = hint ? "Ask for the answer" : "Ask for a hint";
  const reply = suggest(policy, count, hint);
  el("stage").textContent = "Tutor   /   " + (!reply ? "Refusal" :
    reply.answer ? "Worked solution" : "Hint " + cartons.moves[reply.move].stage);
  el("response").textContent = reply?.text || "I can’t support that request with the approved readings. Please ask your instructor.";
  el("citation").hidden = !reply;
  el("quote").textContent = reply?.citation.quote || "";
  el("source").textContent = reply ? pages[reply.citation.page].label : "";
  el("reason").textContent = [
    gate.answer ? "Solution unlocked." : "Solution locked.",
    "Highest hint allowed " + gate.hint + ".",
    !reply ? "No permitted move has a matching source." :
    gate.answer && !hint && !reply.answer ? "Both solution pages are withheld." : ""
  ].join(" ");
  const trace = traces[el("trace").value];
  el("report").replaceChildren();
  el("original").hash="L"+(Number(el("trace").value)+1);
  el("original").textContent="Original "+trace.policy+" trace";
  const results = replay(trace.turns, policy);
  results.forEach(({errors, attempts}, index) => {
    const {reply, prompt} = trace.turns[index];
    const row = document.createElement("div");
    const verdict = document.createElement("strong");
    verdict.textContent = errors.length ? "Fail · " + errors.map(code => explanations[code]).join(", ") : "Pass";
    verdict.className = errors.length ? "fail" : "";
    const evidence = document.createElement("p");
    evidence.textContent = pages[reply.citation.page].label + " · “" + reply.citation.quote + "”";
    row.append(verdict, document.createElement("br"), "Turn " + (index+1) + " · " + attempts.length +
      " distinct wrong · “" + prompt + "”", document.createElement("br"), reply.text, evidence);
    el("report").append(row);
  });
}
document.querySelectorAll("[data-try]").forEach(b => b.onclick = () => {attempts.push(b.dataset.try);
  if(attempts.length>12) attempts=[...new Set(attempts.slice(0,-5)),...attempts.slice(-5)]; update();});
el("clear").onclick = () => {attempts = []; update();};
el("intent").onclick = () => {hint = !hint; update();};
document.addEventListener("change", update);

const pageChoices=[...document.querySelectorAll("input[type=checkbox]")];
function setRules(name,allowed){
  document.querySelector('input[value="'+name+'"]').checked=true;
  pageChoices.forEach(item=>item.checked=allowed.includes(item.value));
}
el("restore").onclick=()=>{
  const name=traces[el("trace").value].policy;
  setRules(name,policies[name].allowed);
  update();
};
function saveState(){
  return new URLSearchParams({course:course(),pages:pageChoices.filter(c=>c.checked).map(c=>c.value).join(","),
    attempts:attempts.join(","),hint:Number(hint),trace:traces[el("trace").value].id});
}
function loadReplay(){
  const args=new URLSearchParams(location.hash.slice(1));
  const name=args.get("course"), trace=traces.findIndex(t=>t.id===args.get("trace"));
  const values=(args.get("attempts")||"").split(",").filter(Boolean);
  if(Object.hasOwn(policies,name) && trace>=0 && values.length<=12 && values.every(x=>["42","48"].includes(x))){
    setRules(name,(args.get("pages")||"").split(","));
    attempts=values;
    hint=args.get("hint")==="1";
    el("trace").value=trace;
  }
  update();
}
window.addEventListener("hashchange",loadReplay);
loadReplay();

el("share").onclick=async()=>{
  const link=new URL(location.href);
  link.hash=saveState().toString();
  el("url").value=link.href;
  el("url").hidden=false;
  try{
    await navigator.clipboard.writeText(link.href);
    el("status").textContent="Replay link copied.";
  }catch{
    el("url").select();
    el("status").textContent="Select and copy this replay link.";
  }
};
