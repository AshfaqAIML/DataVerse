import { checkMath } from "/home/z/my-project/src/lib/classicalai/mathexpr";

const exprs: Array<[string, string]> = [
  // f-01
  ["prod rule def", "C_1 \\land \\dots \\land C_k -> H"],
  ["working memory def", "WM_{t+1} = WM_t \\cup \\{h_R\\} \\text{ when } R \\text{ fires}"],
  // f-02
  ["conflict resolution def", "\\text{select}(CS) \\in CS, \\quad CS = \\{R : \\text{premises}(R) \\subseteq WM_t\\}"],
  // f-03
  ["explanation trace def", "\\text{HOW}(g) = \\langle R, \\text{HOW}(c_1), \\dots, \\text{HOW}(c_k) \\rangle"],
  // f-04
  ["cf parallel pos", "CF_{12} = CF_1 + CF_2 (1 - CF_1)"],
  ["cf parallel neg", "CF_{12} = CF_1 + CF_2 (1 + CF_1)"],
  ["cf parallel mixed", "CF_{12} = \\frac{CF_1 + CF_2}{1 - \\min(|CF_1|, |CF_2|)}"],
  ["cf chain", "CF_{\\text{out}} = CF_{\\text{rule}} \\cdot CF_{\\text{premise}}"],
  ["cf parallel case all", "\\cases{CF_1 + CF_2(1 - CF_1), \\text{if } CF_1, CF_2 \\ge 0; CF_1 + CF_2(1 + CF_1), \\text{if } CF_1, CF_2 < 0; \\frac{CF_1 + CF_2}{1 - \\min(|CF_1|, |CF_2|)}, \\text{otherwise}}"],
  // f-05
  ["axiom 1", "P(A) \\ge 0"],
  ["axiom 2", "P(\\Omega) = 1"],
  ["axiom 3", "P(A \\cup B) = P(A) + P(B) \\text{ when } A \\cap B = \\emptyset"],
  ["complement step", "P(A) + P(\\neg A) = P(A \\cup \\neg A) = P(\\Omega) = 1"],
  ["complement", "P(\\neg A) = 1 - P(A)"],
  ["incl-excl step A", "P(A) = P(A \\cap B) + P(A \\cap \\neg B)"],
  ["incl-excl step union", "P(A \\cup B) = P(A \\cap \\neg B) + P(A \\cap B) + P(\\neg A \\cap B)"],
  ["incl-excl", "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)"],
  ["conditional", "P(A|B) = \\frac{P(A \\cap B)}{P(B)}"],
  ["product rule", "P(A \\cap B) = P(A|B) \\cdot P(B) = P(B|A) \\cdot P(A)"],
  ["chain rule preview", "P(A, B, C) = P(A) \\cdot P(B|A) \\cdot P(C|A, B)"],
  ["sample space def", "P(\\omega) = \\frac{1}{|\\Omega|} \\text{ for each } \\omega \\in \\Omega"],
  ["event def", "P(A) = \\sum_{\\omega \\in A} P(\\omega)"],
  ["die numbers", "P(A|B) = \\frac{1/6}{1/2} = \\frac{1}{3} \\cdot 2 = \\frac{2}{3}"],
  // propositions f-05
  ["modus ponens", "P \\land (P -> Q) \\models Q"],
  ["modus tollens", "\\neg Q \\land (P -> Q) \\models \\neg P"],
  ["affirming consequent", "((P -> Q) \\land Q) -> P"],
  // truthTable columns f-05
  ["tt col1", "P"],
  ["tt col2", "Q"],
  ["tt col3", "P -> Q"],
  ["tt col4", "(P -> Q) \\land Q"],
  ["tt col5", "((P -> Q) \\land Q) -> P"],
  // f-06
  ["bayes step1", "P(H \\cap E) = P(H|E) \\cdot P(E)"],
  ["bayes step2", "P(H \\cap E) = P(E|H) \\cdot P(H)"],
  ["bayes step3", "P(E|H) \\cdot P(H) = P(H|E) \\cdot P(E)"],
  ["bayes step4", "P(H|E) = \\frac{P(E|H) \\cdot P(H)}{P(E)}"],
  ["bayes partition", "P(E) = P(E|H) \\cdot P(H) + P(E|\\neg H) \\cdot P(\\neg H)"],
  ["bayes full", "P(H|E) = \\frac{P(E|H) \\cdot P(H)}{P(E|H) \\cdot P(H) + P(E|\\neg H) \\cdot P(\\neg H)}"],
  ["medical numbers", "P(D|+) = \\frac{0.99 \\times 0.01}{0.99 \\times 0.01 + 0.05 \\times 0.99} = \\frac{0.0099}{0.0594} \\approx 0.167"],
  ["odds def", "O(H) = \\frac{P(H)}{1 - P(H)}"],
  ["odds form", "O(H|E) = O(H) \\cdot \\frac{P(E|H)}{P(E|\\neg H)}"],
  ["sequential odds", "O(H|E_1, E_2) = O(H) \\cdot \\frac{P(E_1|H)}{P(E_1|\\neg H)} \\cdot \\frac{P(E_2|H)}{P(E_2|\\neg H)}"],
  ["prior-posterior def", "\\text{posterior} = \\frac{\\text{likelihood} \\times \\text{prior}}{\\text{evidence}}"],
  ["cab numbers", "P(\\text{Blue} | \\text{says blue}) = \\frac{0.8 \\times 0.15}{0.8 \\times 0.15 + 0.2 \\times 0.85} = \\frac{0.12}{0.29} \\approx 0.414"],
  ["second test", "P(D|+,+) = \\frac{0.99 \\times 0.1667}{0.99 \\times 0.1667 + 0.05 \\times 0.8333} \\approx 0.798"],
  // f-07
  ["chain rule", "P(X_1, \\dots, X_n) = \\prod_{i=1}^{n} P(X_i | X_1, \\dots, X_{i-1})"],
  ["factorization", "P(X_1, \\dots, X_n) = \\prod_{i=1}^{n} P(X_i | \\text{Parents}(X_i))"],
  ["alarm factorization", "P(B, E, A, J, M) = P(B) \\cdot P(E) \\cdot P(A|B, E) \\cdot P(J|A) \\cdot P(M|A)"],
  ["size joint", "2^n - 1 \\text{ independent numbers}"],
  ["size net", "n \\cdot 2^k \\text{ CPT cells}"],
  ["bayes net def", "P(X_1, \\dots, X_n) = \\prod_{i} P(X_i | \\text{Parents}(X_i))"],
  ["cpt def", "P(X | \\text{Parents}(X)) \\text{ for every parent assignment}"],
  // f-08
  ["enumeration 1", "P(X|e) = \\alpha \\sum_{y} P(X, y, e)"],
  ["enumeration 2", "P(X, y, e) = \\prod_{i=1}^{n} P(X_i | \\text{Parents}(X_i))"],
  ["enumeration prop", "P(X|e) \\propto \\sum_{h} \\prod_{i} P(X_i | \\text{Parents}(X_i))"],
  ["alarm posterior", "P(B|j, m) = \\alpha \\cdot \\langle 0.00059224, 0.00149186 \\rangle = \\langle 0.284, 0.716 \\rangle"],
  ["branch B", "0.001 \\times (0.002 \\times 0.95 + 0.998 \\times 0.94) \\times 0.9 \\times 0.7 \\approx 0.000592"],
  ["branch notB", "0.999 \\times (0.002 \\times 0.29 + 0.998 \\times 0.001) \\times 0.9 \\times 0.7 \\approx 0.000628"],
  // assessment / exercises incidental
  ["bayes general", "P(H|E) = \\frac{P(E|H) P(H)}{P(E)}"],
  ["odds identity", "\\frac{P(H)}{1 - P(H)} \\cdot \\frac{0.99}{0.05} = 0.20"],
  ["seq update display", "P_{\\text{new}}(H) = P(H|E_{\\text{new}})"],
  ["posterior prob", "P(B|j, m) = \\frac{0.00059224}{0.00059224 + 0.00149186} \\approx 0.284"],
];

let bad = 0;
for (const [name, e] of exprs) {
  const err = checkMath(e);
  if (err !== null) {
    bad += 1;
    console.log(`FAIL ${name}: ${err}\n     ${e}`);
  }
}
console.log(`checked ${exprs.length} expressions, ${bad} failures`);
