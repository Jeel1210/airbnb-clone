import fs from "node:fs";
import readline from "node:readline";
const dir = "/Users/jeelaghera/.claude/projects/-Users-jeelaghera-Downloads-airbnb";
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".jsonl"))) {
  const rl = readline.createInterface({ input: fs.createReadStream(`${dir}/${f}`), crlfDelay: Infinity });
  let n = 0;
  for await (const line of rl) {
    let o; try { o = JSON.parse(line); } catch { continue; }
    if (o.type !== "user" || !o.message) continue;
    const c = o.message.content;
    const text = typeof c === "string" ? c : Array.isArray(c) ? c.filter(p => p.type === "text").map(p => p.text).join("") : "";
    if (!text || text.length < 400) continue;
    if (text.includes("<local-command") || text.startsWith("Caveat:")) { /* keep, may be prefixed */ }
    if (text.includes("tool_result")) continue;
    n++;
    console.log(`${f.slice(0,8)} #${n} len=${text.length} :: ${text.slice(0, 110).replace(/\n/g, " ⏎ ")}`);
  }
}
