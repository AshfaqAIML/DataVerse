import { erf, normalCdf, normalQuantile, tCdf, tQuantile, lgamma, binomialPmf, poissonPmf, incBeta } from "../src/lib/viz/stats";

console.log("lgamma(5) =", lgamma(5), "expect", Math.log(24));
console.log("lgamma(0.5) =", lgamma(0.5), "expect", Math.log(Math.sqrt(Math.PI)));
console.log("erf(1) =", erf(1), "expect 0.8427008");
console.log("Φ(1.96) =", normalCdf(1.96), "expect 0.9750021");
console.log("Φ⁻¹(0.975) =", normalQuantile(0.975), "expect 1.959964");
console.log("Φ⁻¹(0.025) =", normalQuantile(0.025), "expect -1.959964");
console.log("Φ⁻¹(1e-10) =", normalQuantile(1e-10), "expect ≈ -6.361341");
console.log("incBeta(0.5, 2, 3) =", incBeta(0.5, 2, 3), "expect 0.6875");
console.log("tCdf(0, 10) =", tCdf(0, 10), "expect 0.5");
console.log("tCdf(2.045229642, 29) =", tCdf(2.045229642, 29), "expect 0.975");
console.log("tQuantile(0.975, 29) =", tQuantile(0.975, 29), "expect 2.0452296");
console.log("tQuantile(0.975, 1) =", tQuantile(0.975, 1), "expect 12.7062");
console.log("binomPmf(5,10,0.5) =", binomialPmf(5, 10, 0.5), "expect 0.24609375");
console.log("poissonPmf(2,3) =", poissonPmf(2, 3), "expect 0.2240418");
