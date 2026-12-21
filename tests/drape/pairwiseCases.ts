type Factors = Record<string, readonly unknown[]>;
type Case<F extends Factors> = { [K in keyof F]: F[K][number] };

/**
 * A small set of cases in which every value of each factor meets every value of every other factor at least once (pairwise,
 * greedy, deterministic). `isValid` rules out combinations the studio cannot make; a pair no valid case can hold is not sought.
 * Each case starts from the first pair still uncovered and fills the other factors with the value that covers the most new pairs.
 */
export function pairwiseCases<F extends Factors>(factors: F, isValid: (partial: Partial<Case<F>>) => boolean): Case<F>[] {
  const names = Object.keys(factors) as (keyof F & string)[];
  const keyOf = (a: string, va: number, b: string, vb: number) => `${a}=${va}|${b}=${vb}`;
  const uncovered = new Set<string>();
  names.forEach((a, i) => names.slice(i + 1).forEach((b) => factors[a].forEach((x, va) => factors[b].forEach((y, vb) => {
    if (isValid({ [a]: x, [b]: y } as Partial<Case<F>>)) uncovered.add(keyOf(a, va, b, vb));
  }))));
  const pairsOf = (chosen: Map<string, number>) => {
    const keys: string[] = [], entries = names.filter((name) => chosen.has(name));
    entries.forEach((a, i) => entries.slice(i + 1).forEach((b) => keys.push(keyOf(a, chosen.get(a)!, b, chosen.get(b)!))));
    return keys;
  };
  const valueOf = (chosen: Map<string, number>) => Object.fromEntries([...chosen].map(([name, v]) => [name, factors[name][v]])) as Partial<Case<F>>;
  const cases: Case<F>[] = [];
  while (uncovered.size > 0) {
    const [first] = uncovered;
    const [[a, va], [b, vb]] = first.split("|").map((part) => part.split("=")) as [[string, string], [string, string]];
    const chosen = new Map<string, number>([[a, Number(va)], [b, Number(vb)]]);
    for (const name of names) {
      if (chosen.has(name)) continue;
      let best = -1, bestGain = -1;
      factors[name].forEach((_, v) => {
        const tried = new Map(chosen).set(name, v);
        if (!isValid(valueOf(tried))) return;
        const gain = pairsOf(tried).filter((key) => uncovered.has(key)).length;
        if (gain > bestGain) [best, bestGain] = [v, gain];
      });
      if (best < 0) throw new Error(`pairwiseCases: no valid value of ${name} goes with ${first}`);
      chosen.set(name, best);
    }
    pairsOf(chosen).forEach((key) => uncovered.delete(key));
    cases.push(valueOf(chosen) as Case<F>);
  }
  return cases;
}
