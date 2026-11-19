// Scratch: compute honest stats for Part C lessons (matches datasets.ts numbers)
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DEPARTMENTS = ["Engineering","Sales","Support","Design","Ops"];
const SAT: Record<string, number[]> = {
  Engineering: [7,8,6,9,8,7,8,5,8,9,7,6],
  Sales: [6,5,7,6,8,5,6,7,5,6,4,6],
  Support: [5,4,6,5,3,6,5,4,5,6,5,4],
  Design: [8,9,7,8,9,8,7,9,8,8,9,7],
  Ops: [6,7,5,6,7,6,5,6,7,6,6,5],
};
const SL = [5.1,4.9,4.7,4.6,5.0,5.4,4.6,5.0,4.4,4.9,5.4,4.8,4.8,4.3,5.8,5.7,5.4,5.1,5.7,5.1,6.3,5.8,7.1,6.3,6.5,7.6,4.9,5.7,6.0,6.4];
const SW = [3.5,3.0,3.2,3.1,3.6,3.9,3.4,3.4,2.9,3.1,3.7,3.4,3.0,3.0,4.0,4.4,3.9,3.5,3.8,3.8,3.3,2.7,3.0,2.9,3.0,3.0,2.5,2.8,3.4,3.1];
const PL = [1.4,1.4,1.5,1.4,1.5,1.7,1.4,1.5,1.4,1.5,1.5,1.6,1.4,1.1,1.2,1.5,1.3,1.4,1.7,1.5,4.7,4.5,4.9,4.0,4.6,4.5,4.5,4.7,4.5,4.9];
const SPECIES = Array(20).fill("setosa").concat(Array(10).fill("versicolor"));
const TEMPS: Record<string, number[]> = {
  Lisbon: [11,12,14,16,19,22,25,25,23,19,15,12],
  Oslo: [-3,-3,1,5,11,15,17,16,12,6,1,-2],
  Cairo: [19,20,23,27,30,32,33,33,31,28,24,20],
  Singapore: [27,27,28,28,28,28,28,28,28,28,27,27],
};
const visitors = [1180,1240,1310,1290,1350,2100,2260,1220,1280,1330,1300,1380,2190,2340,1290,1360,1410,1390,1440,2280,2410,1350,1420,1470,1510,1460,2340,2520];
const signups = [23,26,29,27,30,44,49,24,27,30,28,31,47,52,26,31,33,30,34,50,55,28,33,35,38,33,52,58];

const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const r2 = (v: number) => Math.round(v * 100) / 100;
function quantile(sorted: number[], q: number) {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
function boxStats(a: number[]) {
  const s = [...a].sort((x, y) => x - y);
  const q1 = quantile(s, 0.25), med = quantile(s, 0.5), q3 = quantile(s, 0.75);
  const iqr = q3 - q1;
  const loF = q1 - 1.5 * iqr, hiF = q3 + 1.5 * iqr;
  const inliers = s.filter(v => v >= loF && v <= hiF);
  const outliers = s.filter(v => v < loF || v > hiF);
  return { min: Math.min(...inliers), max: Math.max(...inliers), q1, med, q3, outliers };
}
function pearson(x: number[], y: number[]) {
  const mx = mean(x), my = mean(y);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < x.length; i++) { num += (x[i]-mx)*(y[i]-my); dx += (x[i]-mx)**2; dy += (y[i]-my)**2; }
  return num / Math.sqrt(dx * dy);
}
function ols(x: number[], y: number[]) {
  const mx = mean(x), my = mean(y);
  let num = 0, den = 0;
  for (let i = 0; i < x.length; i++) { num += (x[i]-mx)*(y[i]-my); den += (x[i]-mx)**2; }
  const slope = num / den;
  return { slope, intercept: my - slope * mx };
}

console.log("=== SATISFACTION BY DEPT ===");
for (const d of DEPARTMENTS) {
  const a = SAT[d];
  const b = boxStats(a);
  console.log(`${d}: n=${a.length} mean=${r2(mean(a))} box{min:${b.min} q1:${b.q1} med:${b.med} q3:${b.q3} max:${b.max} out:[${b.outliers}]}`);
}
const allSat = DEPARTMENTS.flatMap(d => SAT[d]);
console.log(`ALL: n=${allSat.length} mean=${r2(mean(allSat))} min=${Math.min(...allSat)} max=${Math.max(...allSat)}`);
{
  const lo = Math.min(...allSat), hi = Math.max(...allSat), nb = 9, w = (hi-lo)/nb;
  const counts = new Array(nb).fill(0);
  for (const v of allSat) counts[Math.min(Math.floor((v-lo)/w), nb-1)]++;
  console.log("hist allSat bins=9 counts:", counts.join(","), "(edges 3..9 step 0.667)");
}

console.log("\n=== IRIS ===");
console.log("sepal_length: min", Math.min(...SL), "max", Math.max(...SL), "mean", r2(mean(SL)));
console.log("corr matrix:");
const cols = [["sepal_length",SL],["sepal_width",SW],["petal_length",PL]] as const;
for (const [nx,x] of cols) { const row = cols.map(([ny,y]) => r2(pearson(x as number[], y as number[]))); console.log(` ${nx}: ${row.join("  ")}`); }
const regGlobal = ols(SL, PL);
console.log(`global reg petal~sepal: slope=${r2(regGlobal.slope)} intercept=${r2(regGlobal.intercept)} r=${r2(pearson(SL,PL))}`);
for (const sp of ["setosa","versicolor"]) {
  const idx = SPECIES.map((s,i)=>[s,i] as const).filter(([s])=>s===sp).map(([,i])=>i);
  const x = idx.map(i=>SL[i]), y = idx.map(i=>PL[i]);
  const reg = ols(x,y);
  console.log(`${sp}: n=${idx.length} reg slope=${r2(reg.slope)} intercept=${r2(reg.intercept)} r=${r2(pearson(x,y))} sepal[${Math.min(...x)}-${Math.max(...x)}] petal[${Math.min(...y)}-${Math.max(...y)}]`);
}
{
  const lo = Math.min(...SL), hi = Math.max(...SL), nb = 8, w = (hi-lo)/nb;
  const counts = new Array(nb).fill(0);
  for (const v of SL) counts[Math.min(Math.floor((v-lo)/w), nb-1)]++;
  console.log("hist SL bins=8 counts:", counts.join(","), "width", r2(w));
  const nb2 = 4, w2 = (hi-lo)/nb2;
  const counts2 = new Array(nb2).fill(0);
  for (const v of SL) counts2[Math.min(Math.floor((v-lo)/w2), nb2-1)]++;
  console.log("hist SL bins=4 counts:", counts2.join(","), "width", r2(w2));
}
{
  const s = [...SL].sort((a,b)=>a-b);
  const frac = (v: number) => s.filter(x => x <= v).length / s.length;
  console.log("ECDF: <=4.9:", frac(4.9), "<=5.0:", frac(5.0), "<=5.5:", frac(5.5), "<=6.0:", frac(6.0), "<=6.5:", frac(6.5));
  console.log("median (15th of 30):", s[14], s[15], "->", quantile(s,0.5), " 90thpct:", quantile(s,0.9));
}
console.log("setosa petal:", PL.slice(0,20).join(","), "\nversicolor petal:", PL.slice(20).join(","));

console.log("\n=== TEMPS ===");
const cityNames = Object.keys(TEMPS);
const monthlyMean = months.map((_, i) => mean(cityNames.map(c => TEMPS[c][i])));
console.log("monthly mean across 4 cities:", monthlyMean.map(r2).join(", "));
for (const c of cityNames) console.log(`${c}: mean=${r2(mean(TEMPS[c]))} min=${Math.min(...TEMPS[c])} max=${Math.max(...TEMPS[c])}`);
console.log("Oslo range:", Math.max(...TEMPS.Oslo)-Math.min(...TEMPS.Oslo), "Lisbon range:", Math.max(...TEMPS.Lisbon)-Math.min(...TEMPS.Lisbon));

console.log("\n=== TRAFFIC ===");
const reg = ols(visitors, signups);
const r = pearson(visitors, signups);
console.log(`signups~visitors: slope=${r2(reg.slope)} intercept=${r2(reg.intercept)} r=${r2(r)} r2=${r2(r*r)}`);
console.log("mean visitors:", r2(mean(visitors)), "mean signups:", r2(mean(signups)), "mean ratio:", r2(mean(signups)/mean(visitors)));
console.log("predicted at 1500:", r2(reg.slope*1500+reg.intercept), "at 2500:", r2(reg.slope*2500+reg.intercept), "at 4000:", r2(reg.slope*4000+reg.intercept), "at 5000:", r2(reg.slope*5000+reg.intercept));
const weIdx = [5,6,12,13,19,20,26,27];
const weV = weIdx.map(i=>visitors[i]), weS = weIdx.map(i=>signups[i]);
const wdIdx = visitors.map((_,i)=>i).filter(i=>!weIdx.includes(i));
const wdV = wdIdx.map(i=>visitors[i]), wdS = wdIdx.map(i=>signups[i]);
console.log("weekend mean visitors:", r2(mean(weV)), "mean signups:", r2(mean(weS)), "ratio:", r2(mean(weS)/mean(weV)));
console.log("weekday mean visitors:", r2(mean(wdV)), "mean signups:", r2(mean(wdS)), "ratio:", r2(mean(wdS)/mean(wdV)));
console.log("min visitors:", Math.min(...visitors), "max:", Math.max(...visitors));

console.log("\n=== COFFEE (Q4 etc) ===");
const COFFEE_PRODUCTS = ["Espresso","Latte","Filter","Cold Brew"];
const Q1=[412,588,301,476],Q2=[438,612,286,542],Q3=[451,596,274,618],Q4=[489,647,258,671];
const annual = COFFEE_PRODUCTS.map((_,i)=>Q1[i]+Q2[i]+Q3[i]+Q4[i]);
console.log("annual:", annual.join(","), "total:", annual.reduce((a,b)=>a+b,0));
console.log("Filter Q1->Q4:", Q1[2], "->", Q4[2], "pct:", Math.round((Q4[2]-Q1[2])/Q1[2]*100));
console.log("ColdBrew pct:", Math.round((Q4[3]-Q1[3])/Q1[3]*100));
