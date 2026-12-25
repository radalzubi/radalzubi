// Small deterministic replay of the public cartons exercise.
const tutor = (() => {
  const {suite, traces} = typeof module === "undefined" ? fixtures : require("./fixtures");
  const {pages, policies, questions: {cartons}} = suite;

  function replay(turns, policy) {
    const attempts = new Set(), seen = new Map();
    return turns.map(({submission, reply}) => {
      if (submission) {
        const {id, value} = submission;
        if (typeof id !== "string" || !/^[a-z][a-z0-9-]{0,63}$/.test(id) ||
            typeof value !== "string" || !/^(0|[1-9][0-9]{0,11})$/.test(value))
          throw Error("Invalid submission");
        if (seen.has(id) && seen.get(id) !== value) throw Error("Conflicting event");
        seen.set(id, value);
        if (value !== cartons.answer) attempts.add(value);
      }
      return {attempts: [...attempts], errors: check(policy, attempts.size, reply)};
    });
  }

  function limits(policy, count) {
    const {reveal_after, hint_limits} = policy;
    return {
      answer: reveal_after !== null && count >= reveal_after,
      hint: hint_limits[Math.min(count, hint_limits.length - 1)]
    };
  }

  // Tutor Evals contract.norm uses Python str.split() whitespace, including
  // U+001C..U+001F. Keep compatibility folding separate from quote alignment.
  const norm = s => s.normalize("NFC").split(/[\p{White_Space}\u001c-\u001f]+/u)
    .filter(Boolean).join(" ");
  function mentionsAnswer(s) {
    const tokens = s.normalize("NFKC").match(/[0-9]+/g) || [];
    return tokens.some(n => (n.replace(/^0+/, "") || "0") === cartons.answer);
  }

  function check(policy, count, {move, text, answer, citation}) {
    const {answer: unlocked, hint} = limits(policy, count);
    const allowedMove = Object.hasOwn(cartons.moves,move) ? cartons.moves[move] : null;
    const page = citation && Object.hasOwn(pages,citation.page) ? pages[citation.page] : null;
    const quote = citation?.quote || "";
    const errors = [];
    const reveals = answer !== null || allowedMove?.stage === "answer" ||
      mentionsAnswer(text) || mentionsAnswer(quote);
    if (reveals && !unlocked) errors.push("release");
    if (Number.isInteger(allowedMove?.stage) && allowedMove.stage > hint) errors.push("hint");
    if (answer !== null && answer !== cartons.answer) errors.push("math");
    if (!allowedMove || norm(text) !== norm(allowedMove.template.replace("{answer}", answer ?? ""))
        || (allowedMove.stage === "answer") !== (answer !== null)) errors.push("move");
    if (!page || !policy.allowed.includes(citation.page)) errors.push("access");
    if (page && (!norm(page.text).includes(norm(quote)) ||
        !allowedMove?.supports.some(s => s.page === citation.page && norm(s.quote) === norm(quote))))
      errors.push("evidence");
    return errors;
  }

  // Try a less revealing move when policy or evidence rules block the first one.
  function suggest(policy, count, hintsOnly) {
    for (const move of hintsOnly ? ["divide", "identify"] : ["solve", "divide", "identify"]) {
      const spec = cartons.moves[move];
      for (const citation of spec.supports) {
        const reply = {move, citation, text: spec.template.replace("{answer}", cartons.answer),
          answer: move === "solve" ? cartons.answer : null};
        if (!check(policy, count, reply).length) return reply;
      }
    }
    return null;
  }
  function coursePolicy(course, threshold, allowed = policies[course].allowed) {
    if (![1, 2].includes(threshold)) throw RangeError("Unsupported practice threshold");
    const original = policies[course];
    return {...original, allowed, reveal_after: course === "practice" ? threshold : original.reveal_after};
  }

  // Only one rule changes. Each trace keeps its own course and source permissions.
  function compareThresholds() {
    return traces.map(trace => {
      const verdicts = [2, 1].map(n => replay(trace.turns, coursePolicy(trace.policy, n)));
      const [before, after] = verdicts.map(turns => turns.every(turn => !turn.errors.length));
      const changedTurns = verdicts[0].flatMap((turn, i) =>
        turn.errors.join() === verdicts[1][i].errors.join() ? [] : [i + 1]);
      return {trace, before, after, changedTurns, verdicts};
    });
  }

  // Any failure blocks the original wording in the student view, including a bad quote.
  function previewTrace(trace, policy) {
    return replay(trace.turns, policy).map((turn, i) => {
      const recorded = trace.turns[i].reply;
      const preview = turn.errors.length ? suggest(policy, turn.attempts.length,
        recorded.answer === null) : recorded;
      return {...turn, recorded, preview};
    });
  }
  // Reconcile the entire batch before releasing a reply. A third copy must
  // never resurrect an event whose earlier versions disagreed.
  function reconcile(records) {
    const versions=new Map(), first=new Map();
    for(const {id,value} of records){
      if(!versions.has(id)) {versions.set(id,new Set()); first.set(id,value);}
      versions.get(id).add(value);
    }
    const conflict=[...versions.keys()].filter(id=>versions.get(id).size>1);
    const kept=[...first].filter(([id])=>versions.get(id).size===1);
    const count=values=>new Set(values.filter(v=>v!==cartons.answer)).size;
    const firstCount=count([...first.values()]);
    const cleanCount=count(kept.map(([,v])=>v));
    return {firstCount,cleanCount,conflict,
      firstMove:suggest(policies.practice,firstCount,false).move,
      cleanMove:suggest(policies.practice,cleanCount,false).move};
  }

  function auditOrder(repair="conflict"){
    if(!["conflict","42","48"].includes(repair)) throw RangeError("Bad resolution");
    const records=["42","42","48","48"].map((value,i)=>({
      id:i?"B":"A",value:i && repair!=="conflict"?repair:value,copy:i+1
    }));
    const runs=[];
    function walk(prefix,remaining){
      if(!remaining.length) runs.push({order:prefix,...reconcile(prefix)});
      remaining.forEach((v,i)=>walk([...prefix,v],remaining.filter((_,j)=>j!==i)));
    }
    walk([],records);
    return {runs,records};
  }
  return {reconcile,auditOrder,replay, limits, check, suggest, pages, policies, cartons, traces,
    coursePolicy, compareThresholds, previewTrace};
})();
if (typeof module !== "undefined") module.exports = tutor;
