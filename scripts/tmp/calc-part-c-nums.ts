// Scratch: compute the exact numbers Part C assembly must quote.
const visitors = [
  1180, 1240, 1310, 1290, 1350, 2100, 2260, 1220, 1280, 1330, 1300, 1380,
  2190, 2340, 1290, 1360, 1410, 1390, 1440, 2280, 2410, 1350, 1420, 1470,
  1510, 1460, 2340, 2520,
];
const signups = [
  23, 26, 29, 27, 30, 44, 49, 24, 27, 30, 28, 31, 47, 52, 26, 31, 33, 30,
  34, 50, 55, 28, 33, 35, 38, 33, 52, 58,
];
const SL = [
  5.1, 4.9, 4.7, 4.6, 5.0, 5.4, 4.6, 5.0, 4.4, 4.9,
  5.4, 4.8, 4.8, 4.3, 5.8, 5.7, 5.4, 5.1, 5.7, 5.1,
  6.3, 5.8, 7.1, 6.3, 6.5, 7.6, 4.9, 5.7, 6.0, 6.4,
];
const SW = [
  3.5, 3.0, 3.2, 3.1, 3.6, 3.9, 3.4, 3.4, 2.9, 3.1,
  3.7, 3.4, 3.0, 3.0, 4.0, 4.4, 3.9, 3.5, 3.8, 3.8,
  3.3, 2.7, 3.0, 2.9, 3.0, 3.0, 2.5, 2.8, 3.4, 3.1,
];
const PL = [
  1.4, 1.4, 1.5, 1.4, 1.5, 1.7, 1.4, 1.5, 1.4, 1.5,
  1.5, 1.6, 1.4, 1.1, 1.2, 1.5, 1.3, 1.4, 1.7, 1.5,
  4.7, 4.5, 4.9, 4.0, 4.6, 4.5, 4.5, 4.7, 4.5, 4.9,
];
const SPECIES = [
  ...Array(20).fill("setosa"), ...Array(10).fill("versicolor"),
];
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
function ols(x: number[], y: number[]) {
  const mx = mean(x), my = mean(y);
  let num = 0, den = 0;
  for (let i = 0; i < x.length; i++) { num += (x[i]-mx)*(y[i]-my); den += (x[i]-mx)**2; }
  const slope = num / den;
  return { slope, intercept: my - slope * mx };
}
function pearson(x: number[], y: number[]) {
  const mx = mean(x), my = mean(y);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < x.length; i++) { num += (x[i]-mx)*(y[i]-my); dx += (x[i]-mx)**2; dy += (y[i]-my)**2; }
  return num / Math.sqrt(dx * dy);
}

// Traffic
const fit = ols(visitors, signups);
console.log("TRAFFIC slope:", fit.slope.toFixed(4), "intercept:", fit.intercept.toFixed(3),
  "r:", pearson(visitors, signups).toFixed(3),
  "1/slope:", Math.round(1/fit.slope),
  "pred@5000:", (fit.slope*5000+fit.intercept).toFixed(1));
console.log("  r rounded 2dp:", (Math.round(pearson(visitors, signups)*100)/100).toFixed(2));
console.log("  slope rounded 3dp:", (Math.round(fit.slope*1000)/1000).toFixed(3));

// Survey
const survey: Record<string, number[]> = {
  Engineering: [7,8,6,9,8,7,8,5,8,9,7,6],
  Sales: [6,5,7,6,8,5,6,7,5,6,4,6],
  Support: [5,4,6,5,3,6,5,4,5,6,5,4],
  Design: [8,9,7,8,9,8,7,9,8,8,9,7],
  Ops: [6,7,5,6,7,6,5,6,7,6,6,5],
};
for (const [d, a] of Object.entries(survey)) {
  const s = [...a].sort((x,y)=>x-y);
  const q = (p:number)=>{const pos=(s.length-1)*p;const lo=Math.floor(pos),hi=Math.ceil(pos);return s[lo]+(s[hi]-s[lo])*(pos-lo);};
  console.log(`SURVEY ${d}: mean ${mean(a).toFixed(2)} median ${q(0.5)} range ${Math.min(...a)}-${Math.max(...a)}`);
}
const all = Object.values(survey).flat();
console.log("SURVEY all: n", all.length, "peak6", all.filter(v=>v===6).length,
  "low(<=4)", all.filter(v=>v<=4).length, "high(>=8)", all.filter(v=>v>=8).length,
  "7up", all.filter(v=>v>=7).length);

// Iris
const idxOf = (sp: string) => SPECIES.map((s, i) => [s, i] as const).filter(([s]) => s === sp).map(([, i]) => i);
const setosaI = idxOf("setosa"), versI = idxOf("versicolor");
const g = ols(SL, PL);
console.log("IRIS pooled slope (SL->PL):", (Math.round(g.slope*100)/100).toFixed(2));
const ss = ols(setosaI.map(i=>SL[i]), setosaI.map(i=>PL[i]));
const vs = ols(versI.map(i=>SL[i]), versI.map(i=>PL[i]));
console.log("IRIS setosa slope:", (Math.round(ss.slope*100)/100).toFixed(2), " versicolor slope:", (Math.round(vs.slope*100)/100).toFixed(2));
console.log("IRIS corr: SL-PL", pearson(SL,PL).toFixed(2), " SW-PL", pearson(SW,PL).toFixed(2), " SL-SW", pearson(SL,SW).toFixed(2));
const sSL = [...SL].sort((a,b)=>a-b);
console.log("IRIS ECDF: <=5.0", Math.round(sSL.filter(v=>v<=5.0).length/30*100)+"%",
  "(n="+sSL.filter(v=>v<=5.0).length+")", " <=6.0", Math.round(sSL.filter(v=>v<=6.0).length/30*100)+"%",
  "(n="+sSL.filter(v=>v<=6.0).length+")");
const pos = (s:number[],p:number)=>{const q=(s.length-1)*p;const lo=Math.floor(q),hi=Math.ceil(q);return s[lo]+(s[hi]-s[lo])*(q-lo);};
console.log("IRIS median sepal:", pos(sSL,0.5));
const setosaP = PL.filter((_,i)=>SPECIES[i]==="setosa");
const versP = PL.filter((_,i)=>SPECIES[i]==="versicolor");
console.log("IRIS petal: setosa max", Math.max(...setosaP), "versicolor min", Math.min(...versP),
  "gap", (Math.min(...versP)-Math.max(...setosaP)).toFixed(1), "counts", setosaP.length, versP.length);

// Temps
const T = {
  Lisbon: [11,12,14,16,19,22,25,25,23,19,15,12],
  Oslo: [-3,-3,1,5,11,15,17,16,12,6,1,-2],
  Cairo: [19,20,23,27,30,32,33,33,31,28,24,20],
  Singapore: [27,27,28,28,28,28,28,28,28,28,27,27],
};
const monthly = [0,1,2].map(() => 0); // placeholder
const means = Array.from({length:12}, (_,i) => mean(Object.values(T).map(c=>c[i])));
console.log("TEMPS monthly means: Jan", means[0], "Jul", means[1*6+1], "Dec", means[11]);
console.log("TEMPS Oslo range", Math.max(...T.Oslo)-Math.min(...T.Oslo), "Singapore range", Math.max(...T.Singapore)-Math.min(...T.Singapore));

// Coffee
const Q = { Q1:[412,588,301,476], Q2:[438,612,286,542], Q3:[451,596,274,618], Q4:[489,647,258,671] };
const prods = ["Espresso","Latte","Filter","Cold Brew"];
prods.forEach((p,i)=>console.log("COFFEE", p, "annual", Q.Q1[i]+Q.Q2[i]+Q.Q3[i]+Q.Q4[i]));
console.log("COFFEE Filter drop %:", Math.round(((258-301)/301)*100));
