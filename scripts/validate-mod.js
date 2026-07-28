const fs = require("fs");
const path = require("path");
const VALID_TYPES = ["global", "chat"];
const VALID_PERMS = [
  "read:chat","write:chat","read:profile","write:profile",
  "read:ui","write:ui","read:storage","write:storage",
  "http:*","websocket:*","sound","clipboard","notifications"
];
function validateMod(dir) {
  const errors = [];
  const mPath = path.join(dir, "manifest.json");
  const mainPath = path.join(dir, "main.jsk");
  const base = path.basename(dir);
  if (!fs.existsSync(mPath)) { errors.push(`Missing manifest.json`); return errors; }
  let m;
  try { m = JSON.parse(fs.readFileSync(mPath, "utf8")); }
  catch(e) { errors.push(`Invalid JSON: ${e.message}`); return errors; }
  for (const f of ["id","name","version","author","description","type"]) {
    if (!m[f]) errors.push(`Missing field: ${f}`);
  }
  if (m.id && m.id !== base) errors.push(`id "${m.id}" != dir "${base}"`);
  if (m.type && !VALID_TYPES.includes(m.type)) errors.push(`Invalid type: ${m.type}`);
  if (m.version && !/^\d+\.\d+\.\d+$/.test(m.version)) errors.push(`Bad SemVer: ${m.version}`);
  if (m.permissions && Array.isArray(m.permissions)) {
    for (const p of m.permissions) {
      if (!VALID_PERMS.some(v => p === v || (v.endsWith(":*") && p.startsWith(v.slice(0,-1))))) {
        errors.push(`Unknown perm: ${p}`);
      }
    }
  }
  if (!fs.existsSync(mainPath)) errors.push("Missing main.jsk");
  else if (!fs.readFileSync(mainPath, "utf8").trim()) errors.push("main.jsk empty");
  return errors;
}
let dirs = process.argv[2] ? [process.argv[2]] :
  fs.readdirSync(path.join(process.cwd(),"mods"))
    .map(d=>path.join(process.cwd(),"mods",d))
    .filter(d=>fs.statSync(d).isDirectory());
let bad = false;
for (const d of dirs) {
  const e = validateMod(d);
  if (e.length) { console.error(`\n✗ ${path.basename(d)}`); e.forEach(x=>console.error(`  • ${x}`)); bad=true; }
  else console.log(`✓ ${path.basename(d)}`);
}
if (bad) { console.error("\nValidation failed."); process.exit(1); }
console.log("\nAll mods valid.");
