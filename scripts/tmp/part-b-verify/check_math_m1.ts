import { checkMath } from "/home/z/my-project/src/lib/classicalai/mathexpr";

const exprs: Array<[string, string]> = [
  // ---- b-01
  ["b01 game tuple", "G = \\langle S, s_0, \\text{Players}, \\text{Succ}, \\text{Terminal}, u \\rangle"],
  ["b01 zero-sum display", "u_{MAX}(s) = -u_{MIN}(s)"],
  ["b01 zero-sum formal", "u_{MAX}(s) + u_{MIN}(s) = 0 \\quad \\text{for every terminal } s"],
  ["b01 perfect info formal", "I_i(s) = \\{s\\} \\quad \\text{for every player } i \\text{ and state } s"],
  ["b01 payoff formal", "u_i : \\text{Terminal} \\to R \\quad \\text{for each player } i"],
  // ---- b-02
  ["b02 recurrence cases", "V(n) = \\cases{u(n), n \\text{ terminal}; \\max_{s' \\in \\text{Succ}(n)} V(s'), n \\text{ is a MAX node}; \\min_{s' \\in \\text{Succ}(n)} V(s'), n \\text{ is a MIN node}}"],
  ["b02 step B", "V(B) = \\min(3, 12, 8) = 3"],
  ["b02 step C", "V(C) = \\min(2, 4, 6) = 2"],
  ["b02 step D", "V(D) = \\min(14, 5, 2) = 2"],
  ["b02 step A", "V(A) = \\max(3, 2, 2) = 3"],
  // ---- b-03 nim
  ["b03 xor law", "a \\oplus b \\oplus c = 0 => \\text{the player to move loses}"],
  ["b03 xor example", "3 \\oplus 4 \\oplus 5 = 2 \\ne 0 => \\text{the player to move wins}"],
  ["b03 xor move", "3 \\oplus 4 \\oplus 5 = 1 \\oplus 4 \\oplus 5 = 0"],
  // ---- b-03 cutoff
  ["b03 eval def A", "Eval(s) = \\text{open}_X(s) - \\text{open}_O(s)"],
  ["b03 eval def B", "Eval(s) = X_{\\text{open}}(s) - O_{\\text{open}}(s)"],
  ["b03 d2 backup", "V_{d=2}(m) = \\min_{r \\in \\text{replies}(m)} Eval(m, r)"],
  // ---- b-04
  ["b04 bound", "b^m \\text{ leaves} \\quad \\text{time } O(b^m), \\text{ space } O(m)"],
  ["b04 counts", "549\\,946 \\text{ node visits} \\quad \\text{vs} \\quad 5\\,478 \\text{ distinct positions}"],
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
