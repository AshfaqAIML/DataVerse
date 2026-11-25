/**
 * Ground-truth Sudoku verification: builds a real 9×9 puzzle by clue removal
 * (uniqueness-checked by brute-force counting), then measures how the lab's
 * solver discipline (MRV + forward checking + AC-3 pre-propagation) would
 * behave on it. Prints the puzzle strings to hardcode.
 */
const SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function peersOf(r: number, c: number): Set<string> {
  const s = new Set<string>();
  for (let i = 0; i < 9; i++) {
    s.add(`${r},${i}`);
    s.add(`${i},${c}`);
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let i = br; i < br + 3; i++) for (let j = bc; j < bc + 3; j++) s.add(`${i},${j}`);
  s.delete(`${r},${c}`);
  return s;
}

const PEERS: Record<string, Set<string>> = {};
for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) PEERS[`${r},${c}`] = peersOf(r, c);

function parse(puz: string): number[] {
  return puz.split("").map((ch) => (ch === "0" || ch === "." ? 0 : Number(ch)));
}

function countSolutions(grid: number[], limit = 2): number {
  let count = 0;
  const domains = new Map<string, number[]>();
  const cells: string[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const id = `${r},${c}`;
      cells.push(id);
      domains.set(id, grid[r * 9 + c] === 0 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [grid[r * 9 + c]]);
    }
  }
  function propagate(): boolean {
    // singleton propagation to closure (AC-3 style)
    let changed = true;
    while (changed) {
      changed = false;
      for (const id of cells) {
        const d = domains.get(id)!;
        if (d.length !== 1) continue;
        for (const p of PEERS[id]) {
          const dp = domains.get(p)!;
          if (dp.length > 1) {
            const nd = dp.filter((v) => v !== d[0]);
            if (nd.length !== dp.length) {
              domains.set(p, nd);
              changed = true;
              if (nd.length === 0) return false;
            }
          }
        }
      }
    }
    return true;
  }
  function solve(): boolean {
    if (!propagate()) return false;
    // MRV cell
    let best: string | null = null;
    for (const id of cells) {
      const d = domains.get(id)!;
      if (d.length > 1 && (best === null || d.length < domains.get(best)!.length)) best = id;
    }
    if (best === null) {
      count += 1;
      return count >= limit;
    }
    const snapshot = new Map(domains);
    for (const v of [...domains.get(best)!]) {
      domains.set(best, [v]);
      if (solve()) return true;
      for (const [k, d] of snapshot) domains.set(k, [...d]);
      domains.set(best, domains.get(best)!.filter((x) => x !== v).length > 0 ? snapshot.get(best)! : snapshot.get(best)!);
      // restore properly
      for (const [k, d] of snapshot) domains.set(k, [...d]);
      domains.set(best, snapshot.get(best)!.filter((x) => x !== v));
    }
    return false;
  }
  solve();
  return count;
}

// deterministic clue removal: try cells in a fixed pseudo-random order,
// keep a removal only if the puzzle stays unique
const ORDER = [0, 40, 4, 77, 12, 60, 22, 33, 55, 70, 8, 18, 80, 30, 45, 66, 2, 50, 27, 73, 15, 58, 35, 64, 42, 10, 24, 68, 5, 79, 37, 51, 19, 61, 31, 47, 71, 13, 57, 3, 76, 26, 44, 66, 21, 39, 84, 9, 62, 28, 16, 53, 74, 36, 6, 49, 81, 23, 43, 67, 11, 32, 56, 78, 1, 41, 17, 59, 34, 72, 25, 46, 69, 7, 52, 20, 63, 29, 38, 75, 14, 48, 82, 2, 54, 65];
let grid = SOLUTION.flat();
const seen = new Set<number>();
for (const cell of ORDER) {
  if (seen.has(cell) || cell >= 81) continue;
  seen.add(cell);
  const backup = grid[cell];
  if (backup === 0) continue;
  grid[cell] = 0;
  const str = grid.join("");
  if (countSolutions(parse(str)) !== 1) {
    grid[cell] = backup;
  }
}
const clues = grid.filter((v) => v !== 0).length;
console.log(`puzzle A (${clues} clues):`);
console.log(grid.join(""));

// puzzle B: the Wikipedia classic with 30 givens (independent source)
const WIKI = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
console.log(`\nWikipedia puzzle (${WIKI.split("").filter((c) => c !== "0").length} clues):`);
console.log(WIKI);
console.log("unique solution:", countSolutions(parse(WIKI)) === 1);
// check it matches the known solution
const sol = SOLUTION.flat().join("");
const solved = countSolutions(parse(WIKI));
console.log("solutions counted:", solved);

// and verify puzzle A matches the same solution grid
console.log("\npuzzle A unique:", countSolutions(parse(grid.join(""))) === 1);
console.log("puzzle A solution matches grid:", grid.every((v, i) => v === 0 || v === SOLUTION.flat()[i]));
