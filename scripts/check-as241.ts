// Determine correct AS241 coefficient ordering against known quantile values.
const A = [3.387132872796366608, 133.14166789178437745, 1971.5909503065514427, 13731.693765509561125,
  45934.488275187306285, 67265.770927008700853, 33430.575583588128105, 2509.0809287301226727];
const B = [1.0, 42.313330701600911252, 687.1870074920579083, 5394.1960214247511077,
  21213.794301586595867, 39307.89580009271061, 28729.085735721942674, 5226.49527685254593746];
const C = [7.74545014278341438244e-4, 0.0227238449892691845833, 0.241780830624836409903, 1.27045825255258748471,
  3.64784832376966349917, 5.10393811352181593382, 3.56714283322056205012, 1.0];
const D = [1.0, 0.59983220655588793769, 0.13692988091873569321, 0.0148753645741527104882,
  7.868691311456132591e-4, 1.84631831751005416824e-5, 1.4215117583164458887e-7, 2.04426310338993978564e-15];
const E = [2.01033439929228813286e-7, 2.71155556874348757815e-5, 0.00124266094738857764286, 0.026532189526576123093,
  0.29656057182850489123, 1.78482653991724599286, 5.46378491116411436994, 6.65790464350110377735];
const F = [1.0, 0.59983220655588793769, 0.13692988091873569321, 0.0148753645741527104882,
  7.868691311456132591e-4, 1.84631831751005416824e-5, 1.4215117583164458887e-7, 2.04426310338993978564e-15];

/** evaluate poly with coefficient list; if leading=true, coeffs[0] is highest degree */
function poly(coeffs: number[], x: number, leading: boolean): number {
  const cs = leading ? coeffs : [...coeffs].reverse();
  let s = cs[0];
  for (let i = 1; i < cs.length; i++) s = s * x + cs[i];
  return s;
}

// central test: p=0.925 → q=0.425, r=0.180625−0.425²=0 → expect 1.439531
// (both orderings agree at r=0? no: leading uses A[0]=3.387 → q*3.387=1.43953 ✓; non-leading reversed puts 3.387 highest → tiny ✗)
const q = 0.425;
const r = 0.180625 - q * q;
console.log("central @p=0.925 leading:", q * poly(A, r, true) / poly(B, r, true), "expect 1.4395315");
console.log("central @p=0.925 reversed:", q * poly(A, r, false) / poly(B, r, false));

// tail-1 test: p=0.975 → pp=0.025, r=sqrt(−ln .025)=1.920655, rr=0.320655, expect z=1.959964
const pp = 0.025;
const r1 = Math.sqrt(-Math.log(pp));
const rr1 = r1 - 1.6;
console.log("tail1 leading:", poly(C, rr1, true) / poly(D, rr1, true), "expect 1.959964");
console.log("tail1 reversed:", poly(C, rr1, false) / poly(D, rr1, false));

// tail-2 test: p=1e-10 → r=sqrt(−ln 1e-10)=4.798510*... compute
const pp2 = 1e-10;
const r2 = Math.sqrt(-Math.log(pp2));
console.log("r2 =", r2);
const rr2 = r2 - 5;
console.log("tail2 leading:", poly(E, rr2, true) / poly(F, rr2, true), "expect 6.361341");
console.log("tail2 reversed:", poly(E, rr2, false) / poly(F, rr2, false));
