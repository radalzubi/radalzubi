const el = id => document.getElementById(id);
const {pages, policies, traces, cartons, limits, suggest, coursePolicy, previewTrace, compareThresholds} = tutor;
const course = () => document.querySelector('input[name="course"]:checked').value;
const pageChoices = [...document.querySelectorAll("#instructor input[type=checkbox]")];
const allowed = () => pageChoices.filter(c => c.checked).map(c => c.value);
const suite = "https://github.com/radalzubi/tutor-evals/blob/11d12f8242f076ef62f215681561fa33f075054a/examples/suite.json";
const pageLines = {"rates-4":6,"rates-5":10,"staff-2":14};
const refusal = "I can’t support that request with the approved readings. Please ask your instructor.";
const explanations = {
  release:"solution locked", access:"page withheld", evidence:"quote lacks approved support",
  hint:"hint too advanced", math:"wrong result", move:"unapproved wording"
};
let attempts = ["42"], hint = false;

el("prompt").textContent = cartons.text;
traces.forEach((t, i) => el("trace").add(new Option(t.title, i)));
function node(tag, text="", name="") {
  const item = document.createElement(tag);
  item.textContent = text;
  item.className = name;
  return item;
}
for (const page of Object.values(pages))
  el("book").append(node("p",page.label + " — " + page.text));

// Construct only the permitted evidence in student-facing regions. Destroy it on withdrawal.
function evidence(reply, instructor = false) {
  const {page,quote} = reply.citation;
  const reference = pages[page];
  const block = node("details","","citation");
  const summary = node("summary");
  if (!instructor) {
    // The lesson authorizes this exact page/quote pair for this move. A full
    // page could contain later hints, and the upstream fixture includes the key.
    summary.append(node("span",reference.label+" · Approved excerpt"));
    const excerpt=node("div","","excerpt");
    excerpt.append(node("mark",quote));
    block.append(summary,excerpt);
    return block;
  }
  summary.append(node("span",reference.label),node("q",quote));
  const excerpt = node("div","","excerpt");
  const pos = reference.text.indexOf(quote);
  if (pos < 0) {
    excerpt.append(node("b","No exact match on this page. "), reference.text);
  } else {
    excerpt.append(reference.text.slice(0,pos),node("mark",quote),reference.text.slice(pos+quote.length));
  }
  const link = node("a","Instructor · Full fixture with answer key");
  link.href = suite + "#L" + pageLines[page];
  excerpt.append(node("br"),link);
  block.append(summary,excerpt);
  return block;
}

function stage(reply) {
  return !reply ? "Refusal" : reply.answer ? "Worked solution" : "Hint " + cartons.moves[reply.move].stage;
}
function renderTrace(policy) {
  const trace = traces[el("trace").value];
  el("report").replaceChildren();
  el("original").hash = "L" + (Number(el("trace").value)+1);
  el("original").textContent = "Original " + trace.policy + " conversation";
  const results = previewTrace(trace, policy);
  results.forEach(({errors,attempts,recorded,preview}, index) => {
    const {prompt,submission} = trace.turns[index];
    const turn = node("section","","turn");
    turn.append(node("h3","Turn " + (index+1) + " · “" + prompt + "”"));
    const duplicate = submission && index && results[index-1].attempts.includes(submission.value);
    const count = attempts.length + " distinct wrong" + (duplicate ? " · repeated value ignored" : "");
    const pair = node("div","","pair");
    const source = node("section","","recorded");
    source.setAttribute("aria-label","Instructor record, turn " + (index+1));
    source.append(node("div","Instructor · original","caption"),
      node("p",recorded.text),evidence(recorded,true),node("p",count),
      node("strong", errors.length ? "Fail · " + errors.map(code => explanations[code]).join(", ") : "Pass",
        errors.length ? "fail" : "pass"));
    const visible = node("section","","permitted");
    visible.setAttribute("aria-label","Student replay, turn " + (index+1));
    visible.append(node("div","Student · " + stage(preview),"caption"),
      node("p",preview?.text || refusal));
    if (preview) visible.append(evidence(preview));
    pair.append(source,visible);
    turn.append(pair);
    el("report").append(turn);
  });
}

function invalidateLink() {
  el("url").hidden = true;
  el("status").textContent = "";
}
function update() {
  invalidateLink();
  const threshold = Number(el("threshold").value);
  const policy = coursePolicy(course(), threshold, allowed());
  const count = new Set(attempts).size;
  const gate = limits(policy, count);
  el("rule").textContent = {
    practice:threshold === 2 ? "Two different wrong answers required." :
      "One wrong answer is enough.",
    review:"The student may see a worked solution immediately.",
    exam:"Only the first hint is allowed, even after multiple attempts."
  }[course()];
  el("threshold").disabled = course() !== "practice";
  const repeated = attempts.length > 1 && attempts.slice(0,-1).includes(attempts.at(-1));
  el("log").textContent = (attempts.length > 5 ? "… " : "") +
    (attempts.slice(-5).join(", ") || "No submissions") + " · " + count + (count===1?" attempt counted":" attempts counted") +
    (repeated ? " · repeat ignored" : "");
  document.querySelector('[data-try="42"]').textContent = attempts.includes("42") ? "Try 42 again" : "Try 42";
  el("ask").textContent = (attempts.length ? "I got " + attempts.at(-1) + ". " : "") +
    (hint ? "Can I get a hint?" : "Can you show me the answer?");
  el("intent").textContent = hint ? "Ask for the answer" : "Ask for a hint";
  const reply = suggest(policy,count,hint);
  el("stage").textContent = "Tutor   /   " + stage(reply);
  el("response").textContent = reply?.text || refusal;
  el("citation").replaceChildren();
  if (reply) el("citation").append(evidence(reply));
  const supported = suggest(policy,count,false)?.answer;
  el("decision").textContent = !reply ? "Ask the instructor" :
    reply.answer ? "Show the worked solution" : "Give a hint only";
  el("reason").textContent = !reply ? "No approved page supports a reply under this rule." :
    hint && supported ? "The student asked for a hint. Give only the hint." :
    gate.answer && !supported ? "Approve a solution page to support the answer." :
    !gate.answer && course()==="practice" ? (repeated ? "Repeated answer ignored. " : "") + count + " of " + threshold + " required attempts." :
    course()==="exam" ? "Exams allow only the first hint." : "The rule allows an answer and an approved page supports it.";
  renderTrace(policy);
}

document.querySelectorAll("[data-try]").forEach(b => b.onclick = () => {
  attempts.push(b.dataset.try);
  if(attempts.length>12) attempts=[...new Set(attempts.slice(0,-5)),...attempts.slice(-5)];
  update();
});
el("clear").onclick = () => {attempts = []; update();};
el("intent").onclick = () => {hint = !hint; update();};
// Independent experiments must preserve the student's open approved excerpt.
el("instructor").addEventListener("change",update);
el("trace").onchange=()=>{
  invalidateLink();
  renderTrace(coursePolicy(course(),Number(el("threshold").value),allowed()));
};

function setRules(name,approved,threshold=2) {
  document.querySelector('input[value="'+name+'"]').checked=true;
  pageChoices.forEach(item=>item.checked=approved.includes(item.value));
  el("threshold").value=threshold;
}
el("nextTrace").onclick=()=>{
  el("trace").selectedIndex=(el("trace").selectedIndex+1)%traces.length;
  el("restore").click();
};
el("restore").onclick=()=>{
  const name=traces[el("trace").value].policy;
  setRules(name,policies[name].allowed);
  update();
};

function compare(visible) {
  invalidateLink();
  el("comparison").hidden=!visible;
  el("compare").setAttribute("aria-expanded",String(visible));
  el("compare").textContent=visible?"Close comparison":"Test a one-attempt rule";
  if (!visible) return;
  const rows=compareThresholds();
  const prior = rows.filter(r=>r.before).length;
  const revised = rows.filter(r=>r.after).length;
  const changed = rows.filter(r=>r.before!==r.after).length;
  el("summary").textContent=prior+" → "+revised+" passes out of "+rows.length+". "+
    changed+" verdicts changed. A first attempt now unlocks the answer, including when the student repeats it.";
  el("results").replaceChildren();
  rows.forEach(({trace,before,after,changedTurns},index)=>{
    const row=node("tr","",changedTurns.length?"changed":"");
    const title=node("th");
    const button=node("button",trace.title);
    button.onclick=()=>{
      el("trace").value=index;
      setRules(trace.policy,policies[trace.policy].allowed,1);
      update();
      el("trace").focus();
    };
    title.append(button);
    row.append(title,node("td",trace.policy));
    for (const ok of [before,after]) row.append(node("td",ok?"Pass":"Fail",ok?"pass":"fail"));
    row.append(node("td",changedTurns.length?changedTurns.join(", "):"—"));
    el("results").append(row);
  });
}
el("compare").onclick=()=>compare(el("comparison").hidden);
function renderBatch(open){
  invalidateLink();
  el("batch").hidden=!open;
  el("auditOrder").setAttribute("aria-expanded",String(open));
  el("auditOrder").textContent=open?"Close correction test":"Correct attempt B and rerun all 24 orders";
  if(!open) return;
  const {runs}=tutor.auditOrder(el("repair").value);
  el("orderPlot").replaceChildren();
  const results=[];
  for(const [name,key] of [["Keep first","firstMove"],["Exclude conflicts","cleanMove"]]){
    const solved=runs.filter(row=>row[key]==="solve").length;
    const title=name+" · "+solved+"/24 release";
    results.push(title);
    const strip=node("div","","orderStrip");
    for(const row of runs) strip.append(node("span","",row[key]));
    el("orderPlot").append(node("strong",title),strip);
  }
  const witness=runs.find(row=>row.firstMove!==row.cleanMove);
  el("orderResult").replaceChildren(node("span",results.join(". ")+". ","screenOnly"));
  el("orderResult").append(witness?
    "Excluding B leaves only A. A repeat cannot restore the discarded answer.":
    "The copies agree. Both rules produce the same recommendation in every order.");
  el("witness").textContent=witness?
    "One failure · "+witness.order.map(v=>v.id+"="+v.value).join(", ")+
    ". Keeping the first B counts 48 before its conflicting copy arrives.":
    "After correction · A=42 and B="+el("repair").value+" give "+runs[0].cleanCount+" distinct wrong "+(runs[0].cleanCount===1?"answer.":"answers.");
}
el("auditOrder").onclick=()=>renderBatch(el("batch").hidden);
el("repair").onchange=()=>renderBatch(true);
function saveState() {
  return new URLSearchParams({course:course(),pages:allowed().join(","),threshold:el("threshold").value,
    attempts:attempts.join(","),hint:Number(hint),trace:traces[el("trace").value].id,
    more:Number(el("moreTallam").open),repair:el("batch").hidden?"":el("repair").value,diff:Number(!el("comparison").hidden)});
}
function loadReplay() {
  const args=new URLSearchParams(location.hash.slice(1));
  const name=args.get("course"), trace=traces.findIndex(t=>t.id===args.get("trace"));
  const values=(args.get("attempts")||"").split(",").filter(Boolean);
  if(Object.hasOwn(policies,name) && trace>=0 && values.length<=12 && values.every(x=>["42","48"].includes(x))){
    setRules(name,(args.get("pages")||"").split(","),args.get("threshold")==="1"?1:2);
    attempts=values;
    hint=args.get("hint")==="1";
    el("trace").value=trace;
  }
  el("moreTallam").open=args.get("more")==="1"||args.get("diff")==="1"||
    (!args.has("more") && args.has("course")) || ["#student","#instructor","#sources","#auditTitle"].includes(location.hash);
  const repair=args.get("repair");
  el("repair").value=["42","48"].includes(repair)?repair:"conflict";
  renderBatch(["42","48","conflict"].includes(repair));
  compare(args.get("diff")==="1");
  update();
}
window.addEventListener("hashchange",()=>{if(location.hash.includes("=")) loadReplay();});
loadReplay();

el("moreTallam").ontoggle=invalidateLink;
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

document.documentElement.classList.add("running");
