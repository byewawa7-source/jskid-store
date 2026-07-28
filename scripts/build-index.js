const fs = require("fs");
const path = require("path");
const modsRoot = path.join(process.cwd(), "mods");
const indexPath = path.join(process.cwd(), "index.json");
let existing = {mods: []};
if (fs.existsSync(indexPath)) {
  try { existing = JSON.parse(fs.readFileSync(indexPath, "utf8")); } catch {}
}
const map = new Map((existing.mods||[]).map(m=>[m.id,m]));
const mods = [];
const cats = {};
const dirs = fs.existsSync(modsRoot)
  ? fs.readdirSync(modsRoot).map(d=>path.join(modsRoot,d)).filter(d=>fs.statSync(d).isDirectory())
  : [];
for (const dir of dirs) {
  const mp = path.join(dir, "manifest.json");
  if (!fs.existsSync(mp)) continue;
  let m;
  try { m = JSON.parse(fs.readFileSync(mp, "utf8")); } catch { continue; }
  const prev = map.get(m.id) || {};
  mods.push({
    id: m.id, name: m.name, version: m.version, author: m.author,
    description: m.description, type: m.type, tags: m.tags||[],
    downloads: prev.downloads||0, rating: prev.rating||0, ratingCount: prev.ratingCount||0,
    updatedAt: new Date().toISOString(), createdAt: prev.createdAt||new Date().toISOString(),
    path: `mods/${path.basename(dir)}/`, license: m.license||"", homepage: m.homepage||""
  });
  for (const t of (m.tags||[])) cats[t]=(cats[t]||0)+1;
}
mods.sort((a,b)=>b.downloads-a.downloads);
const idx = {
  schemaVersion: 1, lastUpdated: new Date().toISOString(),
  totalMods: mods.length,
  totalDownloads: mods.reduce((s,m)=>s+m.downloads,0),
  categories: Object.entries(cats).map(([id,c])=>({id, name:id.charAt(0).toUpperCase()+id.slice(1), count:c})),
  mods
};
fs.writeFileSync(indexPath, JSON.stringify(idx, null, 2)+"\n");
console.log(`Built index.json with ${mods.length} mod(s).`);
