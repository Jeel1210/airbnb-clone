/** Phase 11 §4: compare the reference's rendered image list against ours, in DOM order. */
import { execSync } from "node:child_process";
const REF = `searchba,2367476f,090d8b0b,9be71047,67c61c6f,c904e1ab,host.jpe,67c61c6f,a9831aeb,discount,laurel-l,laurel-r,comfort.,accuracy,hot-tub.,conditio,hospital,cleanlin,amenitie,decor.pn,indoor-s,location,rev1.jpe,rev2.jpe,rev3.jpe,rev4.jpe,host.jpe,co1.jpg,co2.jpg,co3.jpg,rev5.jpe,rev1.jpe,rev2.jpe,s1.jpeg,s2.jpeg,s3.jpeg,s4.jpeg,s5.jpeg,s6.jpeg,s2.jpeg,s4.jpeg,a9831aeb,090d8b0b,56c44812,67c61c6f,97c78f8a,9aa8e65f,23ea6621,fc02f48f,70325367,a9831aeb,a45feaa2,f1da1c3d,090d8b0b,9be71047,f6de1663,2367476f,34529829,153aa732,3c6e6809,56c44812,ddc853d7,67c61c6f,1c827136,0622ab42,a74e3c0b,48a8ffbc,3cf31697,97c78f8a,9aa8e65f,246bd88d,4fede77d,79f59adb,f19d8c0a,23ea6621,5adfdf3e,608748cd,5b856fde,c904e1ab,42befad7,fc02f48f,929545d3,8eb65a8b,70325367,cc7a56bd,30ad93b2,9642a60d,b6599f26,dc01fd46,fe37b80e,3c90338e,862d936c,79addceb`.split(",");
const out = execSync("node scratchpad/imgdump.mjs").toString();
const LOC = JSON.parse(out.slice(out.indexOf("[")));
const l = LOC.map((s) => s.slice(0, 8));
console.log("ref", REF.length, "loc", l.length);
// align: drop entries local has that the reference never renders as <img>
const extra = l.filter((x) => !REF.includes(x));
console.log("local-only:", [...new Set(extra)]);
const missing = REF.filter((x) => !l.includes(x));
console.log("ref-only:", [...new Set(missing)]);
const a = l.filter((x) => REF.includes(x));
let bad = 0;
for (let i = 0; i < Math.max(a.length, REF.length); i++) {
  if (a[i] !== REF[i]) { console.log("order", i, REF[i], "!=", a[i]); if (++bad > 8) break; }
}
if (!bad) console.log("ORDER: identical after removing local-only entries");
