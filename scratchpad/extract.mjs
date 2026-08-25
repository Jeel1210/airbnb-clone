import fs from "node:fs"; import readline from "node:readline";
const dir = "/Users/jeelaghera/.claude/projects/-Users-jeelaghera-Downloads-airbnb";
const f = "73347244-a8d7-41ca-b583-53a9106a4b02.jsonl";
const want = { 12: "p15-phase9", 15: "p16-phase10", 20: "p17-polish", 22: "p18-closeout" };
const rl = readline.createInterface({ input: fs.createReadStream(`${dir}/${f}`), crlfDelay: Infinity });
let n = 0;
for await (const line of rl) {
  let o; try { o = JSON.parse(line); } catch { continue; }
  if (o.type !== "user" || !o.message) continue;
  const c = o.message.content;
  const text = typeof c === "string" ? c : Array.isArray(c) ? c.filter(p => p.type === "text").map(p => p.text).join("") : "";
  if (!text || text.length < 400) continue;
  if (text.includes("tool_result")) continue;
  n++;
  if (want[n]) { fs.writeFileSync(`scratchpad/${want[n]}.txt`, text); console.log(n, want[n], text.length, "bytes", Buffer.byteLength(text)); }
}
