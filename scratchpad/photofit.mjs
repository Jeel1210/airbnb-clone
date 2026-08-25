/** Fit hover = a*rest + b over a region, globally and per band, to tell a
 *  uniform multiply (a<1,b=0) from an alpha-composite (a<1,b>0) or a gradient.
 *  node scratchpad/photofit.mjs <rest.png> <hover.png> [x0 y0 x1 y1] */
import fs from "node:fs"; import { PNG } from "pngjs";
const a = PNG.sync.read(fs.readFileSync(process.argv[2]));
const b = PNG.sync.read(fs.readFileSync(process.argv[3]));
const [X0,Y0,X1,Y1] = process.argv.length > 6 ? process.argv.slice(4,8).map(Number) : [0,0,a.width,a.height];
const fit = (y0, y1) => {
  let sx=0, sy=0, sxx=0, sxy=0, n=0;
  for (let y=y0; y<y1; y++) for (let x=X0; x<X1; x++) {
    const i=(y*a.width+x)*4;
    for (let c=0;c<3;c++){ const p=a.data[i+c], q=b.data[i+c]; sx+=p; sy+=q; sxx+=p*p; sxy+=p*q; n++; }
  }
  const d = n*sxx - sx*sx;
  const A = (n*sxy - sx*sy)/d, B = (sy - A*sx)/n;
  let e=0;
  for (let y=y0; y<y1; y++) for (let x=X0; x<X1; x++) { const i=(y*a.width+x)*4;
    for (let c=0;c<3;c++){ const r=b.data[i+c]-(A*a.data[i+c]+B); e+=r*r; } }
  return { A:+A.toFixed(4), B:+B.toFixed(2), rmse:+Math.sqrt(e/n).toFixed(2) };
};
console.log("global", JSON.stringify(fit(Y0, Y1)));
const bands = 6, h = (Y1-Y0)/bands;
for (let k=0;k<bands;k++) console.log(`  y ${Math.round(Y0+k*h)}-${Math.round(Y0+(k+1)*h)}`, JSON.stringify(fit(Math.round(Y0+k*h), Math.round(Y0+(k+1)*h))));
