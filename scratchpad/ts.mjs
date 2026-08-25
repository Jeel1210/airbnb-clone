import fs from "node:fs"; import readline from "node:readline";
const dir = "/Users/jeelaghera/.claude/projects/-Users-jeelaghera-Downloads-airbnb";
const f = "73347244-a8d7-41ca-b583-53a9106a4b02.jsonl";
const want = new Set([12, 15, 20, 22]);
const rl = readline.createInterface({ input: fs.createReadStream(`${dir}/${f}`), crlfDelay: Infinity });
let n = 0;
for await (const line of rl) {
  let o; try { o = JSON.parse(line); } catch { continue; }
  if (o.type !== "user" || !o.message) continue;
  const c = o.message.content;
  const text = typeof c === "string" ? c : Array.isArray(c) ? c.filter(p => p.type === "text").map(p => p.text).join("") : "";
  if (!text || text.length < 400 || text.includes("tool_result")) continue;
  n++;
  if (want.has(n)) console.log(n, o.timestamp, text.slice(0, 50).replace(/\n/g, " "));
}
