import fs from 'fs';
import {feature} from 'topojson-client';
import * as d3 from 'd3-geo';
import pc from 'polygon-clipping';
import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const WC = require('world-countries');
const byN = {}; for (const c of WC) if (c.ccn3) byN[+c.ccn3] = c;
const nameFix = {Kosovo:'XK', Somaliland:'SO', 'N. Cyprus':'CY'};
const byA2 = {}; for (const c of WC) byA2[c.cca2] = c;
function meta(f){ let c = byN[+f.id]; if(!c && nameFix[f.properties.name]) c = byA2[nameFix[f.properties.name]]; return c; }
function cont(c){ if(!c) return null; const r=c.region, s=c.subregion;
  if(r==='Europe') return 'eu'; if(r==='Asia') return 'as'; if(r==='Africa') return 'af'; if(r==='Oceania') return 'au'; if(r==='Antarctic') return 'an';
  if(r==='Americas') return s==='South America' ? 'sa' : 'na'; return null; }
// Europa-Teil Russlands (Ural, Uralfluss, Kaukasus)
const EUR = [[15,85],[66,85],[66,69],[60,68],[59.5,60],[59,55],[58.5,51.5],[52,50.5],[48,46.5],[47.5,42],[40,43.5],[36,46],[15,46],[15,85]];
function splitRussia(f){
  const g=f.geometry, polys = g.type==='Polygon'?[g.coordinates]:g.coordinates;
  const eu = pc.intersection(polys,[[EUR]]), as = pc.difference(polys,[[EUR]]);
  return [{type:'Feature',geometry:{type:'MultiPolygon',coordinates:eu}},{type:'Feature',geometry:{type:'MultiPolygon',coordinates:as}}];
}
// d3 braucht Ringe im Uhrzeigersinn; polygon-clipping liefert gegen den Uhrzeigersinn
const rw = f => ({...f, geometry:{type:'MultiPolygon', coordinates:f.geometry.coordinates.map(p=>{const t={type:'Polygon',coordinates:p};return d3.geoArea(t)>2*Math.PI?p.map(r=>r.slice().reverse()):p})}});

// ---------- WELT ----------
{
  const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json'));
  const fc = feature(topo, topo.objects.countries);
  const W=1000, H=520;
  const proj = d3.geoNaturalEarth1().fitExtent([[4,4],[W-4,H-4]],{type:'Sphere'});
  const path = d3.geoPath(proj).digits(1);
  const parts = {na:[],sa:[],eu:[],af:[],as:[],au:[],an:[]};
  const miss=[];
  for (const f of fc.features){
    const c = meta(f), k = cont(c);
    if (c && c.cca2==='RU'){ const [e]=splitRussia(f); parts.ru=[path(rw(e))]; parts.as.push(path(f)); continue; }
    if (c && c.cca2==='FR'){ const ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates; for(const p of ps){const g={type:'Feature',geometry:{type:'Polygon',coordinates:p}}; (d3.geoCentroid(g)[0]<-30?parts.sa:parts.eu).push(path(g));} continue; }
    if (!k){ miss.push(f.properties.name); continue; }
    parts[k].push(path(f));
  }
  // Ozeane als Flächen (unter dem Land)
  const dens = ring => { const o=[]; for(let i=0;i<ring.length-1;i++){const [a,b]=ring[i],[c,d]=ring[i+1];const n=Math.max(1,Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))/2));for(let j=0;j<n;j++)o.push([a+(c-a)*j/n,b+(d-b)*j/n])} o.push(ring[ring.length-1]); return o; };
  const poly = ring => { let f={type:'Feature',geometry:{type:'Polygon',coordinates:[dens(ring)]}}; if(d3.geoArea(f)>2*Math.PI) f.geometry.coordinates[0].reverse(); return f; };
  const AMW = [[-100,66],[-100,50],[-100,25],[-94.5,17],[-91,15],[-86,13],[-83,9.5],[-79.5,8.8],[-77,7],[-76,4],[-78,-2],[-75,-10],[-69,-20],[-70,-35],[-71,-50],[-68,-56],[-66,-60]];
  const INDN = [[20,-34.8],[25,0],[32.4,30.5],[45,40],[60,35],[90,30],[99,15],[101.5,4],[102,-1],[106,-6.8],[114,-7.5],[120,-9.5],[125,-9.2],[131,-12.5],[135,-20],[147,-43],[147,-60]];
  const oc = {
    ar: [[-180,66],[-90,66],[0,66],[90,66],[180,66],[180,89.9],[90,89.9],[0,89.9],[-90,89.9],[-180,89.9],[-180,66]],
    so: [[-180,-60],[-180,-89.9],[-90,-89.9],[0,-89.9],[90,-89.9],[180,-89.9],[180,-60],[90,-60],[0,-60],[-90,-60],[-180,-60]],
    at: [...AMW, [20,-60], [20,-34.8],[25,0],[32.4,30.5],[36.5,33],[36.5,36.5],[42,41],[42,47],[60,66],[-100,66]],
    in: [[20,-60], ...INDN.slice(0,-1), [147,-60], [20,-60]],
    pa1: [[-180,66], ...AMW, [-180,-60], [-180,66]],
    pa2: [[180,66],[130,66],[110,45],[90,30], ...INDN.slice(5).map(x=>x), [180,-60],[180,66]]
  };
  // pa2 Nordgrenze korrekt: [90,30] -> Indien-Grenze ab [99,15]
  oc.pa2 = [[180,66],[130,66],[110,45],[90,30],[99,15],[101.5,4],[102,-1],[106,-6.8],[114,-7.5],[120,-9.5],[125,-9.2],[131,-12.5],[135,-20],[147,-43],[147,-60],[180,-60],[180,66]];
  const ocean = {};
  for (const k in oc){ ocean[k]=path(poly(oc[k])); }
  ocean.pa = ocean.pa1 + ocean.pa2; delete ocean.pa1; delete ocean.pa2;
  const P = ll => proj(ll).map(v=>+v.toFixed(1));
  const lab = {na:[-102,47],sa:[-60,-12],eu:[22,54],af:[18,6],as:[92,50],au:[134,-25],an:[30,-80]};
  const olab = {pa:[[-138,0],[162,18]],at:[[-38,27],[-17,-22]],in:[[78,-24]],ar:[[-150,77]],so:[[40,-63.5]]};
  const out = {W,H,sphere:path({type:'Sphere'}),c:{},o:ocean,lab:{},olab:{}};
  const ru=parts.ru; delete parts.ru; parts.eu.push(...ru); for (const k of ['na','sa','af','as','eu','au','an']) out.c[k]=parts[k].join('');
  for (const k in lab) out.lab[k]=P(lab[k]);
  for (const k in olab) out.olab[k]=olab[k].map(P);
  fs.writeFileSync('site/world.json', JSON.stringify(out));
  console.log('world', JSON.stringify(out).length, 'missing:', miss);
}

// ---------- EUROPA ----------
{
  const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
  const fc = feature(topo, topo.objects.countries);
  const box = {type:'MultiPoint',coordinates:[[-24.5,34.5],[44,34.5],[-24.5,71.3],[44,71.3],[10,71.3],[10,34.5],[44,55],[-24.5,55]]};
  const proj = d3.geoConicConformal().parallels([40,65]).rotate([-12,0]).fitWidth(800, box);
  const b = d3.geoPath(proj).bounds(box);
  const W = 800, H = Math.round(b[1][1]-b[0][1]);
  proj.translate([proj.translate()[0]-b[0][0], proj.translate()[1]-b[0][1]]).clipExtent([[-20,-20],[W+20,H+20]]);
  const path = d3.geoPath(proj).digits(1);
  const out = {W,H,c:{},ctx:''}; const ctx=[];
  for (const f of fc.features){
    const c = meta(f); const d = path(f); if(!d) continue;
    if (c && (c.region==='Europe')){ out.c[c.cca2.toLowerCase()] = {d, n:c.translations.deu.common}; }
    else ctx.push(d);
  }
  out.ctx = ctx.join('');
  const lab = {de:[10.2,51],dk:[9.2,56.1],pl:[19.3,52.1],cz:[15.3,49.8],at:[14.4,47.6],ch:[8.1,46.8],fr:[2.4,46.8],lu:[6.1,49.7],be:[4.6,50.6],nl:[5.6,52.4],
    es:[-3.7,40],pt:[-8.1,39.6],it:[12.5,42.8],gb:[-1.8,52.8],ie:[-8,53.2],is:[-18.6,64.9],no:[9,61.6],se:[15.2,62.6],fi:[26.3,63.3],gr:[22,39.4],hu:[19.4,47.1],hr:[16,45.4],ua:[31.5,49],ru:[38,57],ro:[25,45.9]};
  out.lab={}; for(const k in lab) out.lab[k]=proj(lab[k]).map(v=>+v.toFixed(1));
  fs.writeFileSync('site/europe.json', JSON.stringify(out));
  console.log('europe', W, H, JSON.stringify(out).length, Object.keys(out.c).length, Object.entries(out.c).map(([k,v])=>k+':'+v.n).join(', '));
}
