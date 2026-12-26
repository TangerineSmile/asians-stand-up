const d3=require('d3-geo'), topo=require('topojson-client'), fs=require('fs');
const W=960,H=600;
const world=JSON.parse(fs.readFileSync('/tmp/vend/x/world-atlas-2.0.2/package/countries-50m.json'));
const us=JSON.parse(fs.readFileSync('/tmp/vend/x/us-atlas-3.0.1/package/states-10m.json'));
const countries=topo.feature(world,world.objects.countries).features;
const pick=countries.filter(f=>['840','124','484','192','044','388'].includes(f.id)||['Cuba','Bahamas','Jamaica','Greenland'].includes(f.properties.name));
const proj=d3.geoConicEqualArea().parallels([29.5,45.5]).rotate([96,0]).center([0,0]);
const box={type:'Feature',geometry:{type:'MultiPoint',coordinates:[[-128,24],[-60,24],[-128,56],[-60,56],[-96,58],[-96,23]]}};
proj.fitExtent([[10,10],[W-10,H-10]],box);proj.clipExtent([[0,0],[W,H]]);
const path=d3.geoPath(proj);
const pr=n=>n.toFixed(1);
function p(f){let s=path(f)||'';return s.replace(/-?\d+\.\d+/g,m=>Math.round(+m));}
const statesMesh=topo.mesh(us,us.objects.states,(a,b)=>a!==b);
const out={w:W,h:H,scale:proj.scale(),translate:proj.translate(),parallels:[29.5,45.5],rotate:[96,0],
 land:pick.map(f=>({n:f.properties.name,d:p(f)})).filter(x=>x.d),
 states:p(statesMesh)};
fs.writeFileSync('basemap.json',JSON.stringify(out));
console.log(out.scale,out.translate, out.land.map(x=>x.n+':'+x.d.length).join(' '), out.states.length);
