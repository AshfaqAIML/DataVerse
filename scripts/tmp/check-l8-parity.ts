/** Quick parity check of the mpl3d* ports against probe-l8 fixtures. */
import {
  mpl3dBoxAspect,
  mpl3dEyePosition,
  mpl3dProjMatrix,
  mpl3dProject,
  mpl3dNdcToFrac,
  mpl3dDepthAlphas,
  mpl3dSortOrder,
} from "../../src/lib/mplcourse/types";
import { readFileSync } from "node:fs";

const fx = JSON.parse(readFileSync("/home/z/my-project/scripts/tmp/l8-fixtures.json", "utf8")) as any;
const LIMS = fx.limits;

let bad = 0;
for (const c of fx.cases) {
  const aspect: [number, number, number] | null = c.label === "unitbox" ? [1, 1, 1] : null;
  const zoom = c.label === "zoom15" ? 1.5 : 1;
  const box = mpl3dBoxAspect(aspect, zoom);
  for (let i = 0; i < 3; i++) {
    if (Math.abs(box[i] - c.boxAspect[i]) > 1e-9) { console.log("BOX MISMATCH", c.label, i, box[i], c.boxAspect[i]); bad++; }
  }
  const M = mpl3dProjMatrix({
    limits: { xmin: LIMS[0][0], xmax: LIMS[0][1], ymin: LIMS[1][0], ymax: LIMS[1][1], zmin: LIMS[2][0], zmax: LIMS[2][1] },
    boxAspect: box,
    elev: c.elev, azim: c.azim, roll: c.roll,
    projType: c.proj,
  });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if (Math.abs(M[i][j] - c.M[i][j]) > 1e-9) { console.log("M MISMATCH", c.label, i, j, M[i][j], c.M[i][j]); bad++; }
  }
  const vzs: number[] = [];
  const ndcs: Array<[number, number]> = [];
  for (const s of fx.sensors) {
    const r = mpl3dProject(M, s[0], s[1], s[2]);
    vzs.push(r.vzs);
    ndcs.push([r.ndcX, r.ndcY]);
  }
  vzs.forEach((v, i) => { if (Math.abs(v - c.vzs[i]) > 1e-9) { console.log("VZ MISMATCH", c.label, i, v, c.vzs[i]); bad++; } });
  ndcs.forEach((n, i) => {
    if (Math.abs(n[0] - c.ndc[i][0]) > 1e-9 || Math.abs(n[1] - c.ndc[i][1]) > 1e-9) {
      console.log("NDC MISMATCH", c.label, i, n, c.ndc[i]); bad++;
    }
  });
  const alphas = mpl3dDepthAlphas(vzs);
  alphas.forEach((a, i) => { if (Math.abs(a - c.alphas[i]) > 1e-9) { console.log("ALPHA MISMATCH", c.label, i, a, c.alphas[i]); bad++; } });
  const eye = mpl3dEyePosition(box, c.elev, c.azim);
  for (let i = 0; i < 3; i++) {
    if (Math.abs(eye[i] - c.eye[i]) > 1e-9) { console.log("EYE MISMATCH", c.label, i, eye[i], c.eye[i]); bad++; }
  }
  const order = mpl3dSortOrder(vzs);
  if (JSON.stringify(order) !== JSON.stringify(c.order)) { console.log("ORDER MISMATCH", c.label, order, c.order); bad++; }
  ndcs.forEach((n, i) => {
    const f = mpl3dNdcToFrac(n[0], n[1]);
    if (Math.abs(f[0] - c.frac[i][0]) > 1e-9 || Math.abs(f[1] - c.frac[i][1]) > 1e-9) {
      console.log("FRAC MISMATCH", c.label, i, f, c.frac[i]); bad++;
    }
  });
}
console.log(bad === 0 ? `PARITY OK — all ${fx.cases.length} cases match to 1e-9` : `${bad} mismatches`);
