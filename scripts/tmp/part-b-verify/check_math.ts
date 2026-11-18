import { checkMath } from "/home/z/my-project/src/lib/classicalai/mathexpr";

const exprs: Array<[string, string]> = [
  // ---- b-01
  ["b01 tuple", "G = \\langle S, s_0, \\text{Players}, \\text{Succ}, \\text{Terminal}, u \\rangle"],
  ["b01 zero-sum display", "u_{MAX}(s) = -u_{MIN}(s)"],
  ["b01 zero-sum formal", "u_{MAX}(s) + u_{MIN}(s) = 0 \\quad \\text{for every terminal } s"],
  ["b01 perfect info formal", "I_i(s) = \\{s\\} \\quad \\text{for every player } i \\text{ and state } s"],
  ["b01 strategy display", "u_{MAX}(s) = -u_{MIN}(s) = u(s)"],
  // ---- b-02 recurrence (cases) + derivation
  ["b02 cases", "V(n) = \\cases{u(n), n \\text{ terminal}; \\max_{s' \\in \\text{Succ}(n)} V(s'), n \\text{ is a MAX node}; \\min_{s' \\in \\text{Succ}(n)} V(s'), n \\text{ is a MIN node}}"],
  ["b02 d1", "V(B) = \\min(3, 12, 8) = 3"],
  ["b02 d2", "V(C) = \\min(2, 4, 6) = 2"],
  ["b02 d3", "V(D) = \\min(14, 5, 2) = 2"],
  ["b02 d4", "V(root) = \\max(3, 2, 2) = 3"],
  ["b02 bound", "b^m \\text{ leaves} \\quad \\text{time } O(b^m), \\text{ space } O(m)"],
  // ---- b-03 nim
  ["b03 xor law", "a \\oplus b \\oplus c = 0 \\Rightarrow \\text{the player to move loses}"],
  ["b03 xor ex", "3 \\oplus 4 \\oplus 5 = 2 \\ne 0 \\Rightarrow \\text{the player to move wins}"],
  ["b03 xor move", "3 \\oplus 4 \\oplus 5 = 1 \\oplus 4 \\oplus 5 = 0"],
  // ---- b-05 cut rules
  ["b05 min cut", "\\text{at a MIN node } n: \\quad v(n) \\le \\alpha \\Rightarrow \\text{prune the rest}"],
  ["b05 max cut", "\\text{at a MAX node } n: \\quad v(n) \\ge \\beta \\Rightarrow \\text{prune the rest}"],
  ["b05 window", "\\alpha \\le v(n) \\le \\beta \\quad \\text{while the window is open}"],
  ["b05 formal", "\\text{MIN cut: } v \\le \\alpha; \\quad \\text{MAX cut: } v \\ge \\beta"],
  ["b05 alpha def", "\\alpha = \\max(\\text{best MAX has in hand on this path})"],
  // ---- b-06 ordering
  ["b06 sqrt", "b^{m/2} = \\sqrt{b^m}"],
  ["b06 chess1", "35^{100} \\approx 10^{154} \\text{ leaves}"],
  ["b06 chess2", "35^{50} \\approx 10^{77} \\text{ leaves}"],
  ["b06 random order", "O(b^{3m/4}) \\text{ leaves under random ordering}"],
  // ---- b-07 evaluation
  ["b07 linear", "Eval(s) = \\sum_{i=1}^{n} w_i \\cdot f_i(s)"],
  ["b07 material", "Eval_{\\text{material}}(s) = 9 \\Delta Q + 5 \\Delta R + 3 \\Delta B + 3 \\Delta N + 1 \\Delta P"],
  ["b07 horizon", "Eval(s) \\approx u(s) \\quad \\text{only near the end of the game}"],
  // ---- b-08 chance
  ["b08 chance node", "V(c) = \\sum_{i=1}^{k} p_i \\cdot V(s_i)"],
  ["b08 expectimax", "V(n) = \\cases{u(n), n \\text{ terminal}; \\max_{c} V(c), n \\text{ a MAX node}; \\sum_{i=1}^{k} p_i V(s_i), n \\text{ a chance node}}"],
  ["b08 ev B", "V(B) = \\frac{1}{2}(9) + \\frac{1}{3}(0) + \\frac{1}{6}(3) = \\frac{9}{2} + \\frac{1}{2} = 5"],
  ["b08 ev A", "V(A) = \\frac{1}{2}(6) + \\frac{1}{3}(3) + \\frac{1}{6}(0) = 3 + 1 + 0 = 4"],
  ["b08 ev C", "V(C) = \\frac{1}{2}(4) + \\frac{1}{3}(6) + \\frac{1}{6}(3) = 2 + 2 + \\frac{1}{2} = 4.5"],
  ["b08 root", "V(root) = \\max(4, 5, 4.5) = 5"],
];

let bad = 0;
for (const [tag, e] of exprs) {
  const err = checkMath(e);
  if (err) {
    bad += 1;
    console.log(`FAIL  ${tag}: ${e}\n      -> ${err}`);
  } else {
    console.log(`ok    ${tag}`);
  }
}
console.log(bad === 0 ? `ALL ${exprs.length} OK` : `${bad} FAILURES of ${exprs.length}`);
