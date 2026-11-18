import { reshapePanels } from "../../src/lib/numpycourse/vizlogic";
const values = [0,1,2,3,4,5,6,7,8,9,10,11];
const p = reshapePanels(values, [3, 4]);
console.log(JSON.stringify(p[0].rows));
