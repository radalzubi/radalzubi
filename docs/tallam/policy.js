// Small deterministic replay of the public cartons exercise.
const tutor = (() => {
  const {suite, traces} = typeof module === "undefined" ? fixtures : require("./fixtures");
  const {pages, policies, questions: {cartons}} = suite;

  function replay(turns, policy) {
    const attempts = new Set(), seen = new Map();
    return turns.map(({submission, reply}) => {
      if (submission) {
        const {id, value} = submission;
        if (!id || !/^(0|-?[1-9]\d*)$/.test(value)) throw Error("Invalid submission");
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

  function check(policy, count, {move, text, answer, citation}) {
    const {answer: unlocked, hint} = limits(policy, count);
    const allowedMove = cartons.moves[move], errors = [];
    const reveals = answer !== null || allowedMove?.stage === "answer" ||
      [text, citation?.quote].some(s => /\b56\b/.test(s));
    if (reveals && !unlocked) errors.push("release");
    if (allowedMove?.stage > hint) errors.push("hint");
    if (answer !== null && answer !== cartons.answer) errors.push("math");
    if (!allowedMove || text !== allowedMove.template.replace("{answer}", answer)
        || (allowedMove.stage === "answer") !== (answer !== null)) errors.push("move");
    if (!citation || !policy.allowed.includes(citation.page)) errors.push("access");
    if (!citation || !pages[citation.page]?.text.includes(citation.quote)
        || !allowedMove?.supports.some(s => s.page === citation.page && s.quote === citation.quote))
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
  return {replay, limits, check, suggest, pages, policies, cartons, traces};
})();
if (typeof module !== "undefined") module.exports = tutor;
