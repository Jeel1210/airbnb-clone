/** node crop.mjs <png> <x> <y> <w> <h> <out>  — coordinates in source pixels */
import fs from "node:fs"; import { PNG } from "pngjs";
const [f,x,y,w,h,out]=[process.argv[2],...process.argv.slice(3,7).map(Number),process.argv[7]];
const src=PNG.sync.read(fs.readFileSync(f));
const dst=new PNG({width:w,height:h});
PNG.bitblt(src,dst,x,y,w,h,0,0);
fs.writeFileSync(out,PNG.sync.write(dst));
console.log(`${out} ${w}x${h} from ${f} at ${x},${y}`);
