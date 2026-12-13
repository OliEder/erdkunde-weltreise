import fs from 'fs';
import {feature} from 'topojson-client';
import * as d3 from 'd3-geo';

const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const fc = feature(topo, topo.objects.countries);
const ids = {276:'de',208:'dk',616:'pl',203:'cz',40:'at',756:'ch',250:'fr',442:'lu',56:'be',528:'nl'};
const W = 800, H = 860;
const box = {type:'MultiPoint', coordinates:[[-4.9,42.2],[24.3,42.2],[-4.9,57.9],[24.3,57.9],[10,57.9],[10,42.2]]};
const proj = d3.geoConicConformal().parallels([44,56]).rotate([-10,0]).fitExtent([[8,8],[W-8,H-8]], box);
proj.clipExtent([[-20,-20],[W+20,H+20]]);
const path = d3.geoPath(proj).digits(1);
const out = {W,H,c:{},ctx:''};
let ctx = [];
for (const f of fc.features) {
  const k = ids[+f.id];
  const d = path(f);
  if (!d) continue;
  if (k) out.c[k] = d; else ctx.push(d);
}
out.ctx = ctx.join('');
const caps = {de:[13.405,52.52],dk:[12.568,55.676],pl:[21.012,52.23],cz:[14.42,50.088],at:[16.373,48.208],ch:[7.447,46.948],fr:[2.352,48.857],lu:[6.13,49.611],be:[4.352,50.847],nl:[4.9,52.37]};
const lab = {de:[10.2,51.0],dk:[9.3,56.2],pl:[19.3,52.9],cz:[15.4,49.75],at:[14.2,47.55],ch:[8.3,46.7],fr:[2.4,46.6],lu:[6.15,49.22],be:[5.05,50.2],nl:[5.85,52.95]};
out.cap = {}; out.lab = {};
for (const k in caps) { out.cap[k] = proj(caps[k]).map(v=>+v.toFixed(1)); out.lab[k] = proj(lab[k]).map(v=>+v.toFixed(1)); }
fs.writeFileSync('map.json', JSON.stringify(out));
console.log(Object.keys(out.c), JSON.stringify(out).length, out.ctx.length);
