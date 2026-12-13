const fs = require('fs');
const regions = ['africa','americas','asia','europe','oceania','antarctic'];
const aliases = {AT:'Vienne',BE:'Bruxelles',IT:'Rome',GB:'Londres',ES:'Madrid',PT:'Lisbonne',DZ:'Alger',GR:'Athènes',EG:'Le Caire',CN:'Pékin',RU:'Moscou',PL:'Varsovie',NL:'Amsterdam',IE:'Dublin',CH:'Berne',SE:'Stockholm',DE:'Berlin',DK:'Copenhague',CZ:'Prague',TH:'Bangkok',FI:'Helsinki',JP:'Tokyo',KR:'Séoul',MX:'Mexico',SA:'Riyad',IN:'New Delhi',LB:'Beyrouth',IQ:'Bagdad',SY:'Damas',IR:'Téhéran',UA:'Kiev',RO:'Bucarest',GBR:'Londres'};
(async()=>{
 const index={};
 for(const r of regions){
   const res = await fetch('https://countries.nexperts.nl/region/'+r);
   if(!res.ok)throw Error(r+res.status);
   for(const p of await res.json()){
     const code=p.cca2;
     const fr=p.translations?.fra?.common||p.name.common;
     const names=[fr,p.name.common,...(p.capital||[]),aliases[code],code].filter(Boolean);
     index[code]=[...new Set(names)];
   }
 }
 const rows=Object.entries(index).sort((a,b)=>a[1][0].localeCompare(b[1][0],'fr'));
 console.log(rows.length,rows.find(r=>r[0]==='JP'));
 if(rows.length<230)throw Error('Index incomplet');
 fs.writeFileSync('b300151863/src/app/index-pays.ts','// Noms de recherche, codes et capitales — countries.nexperts.nl\nexport const indexPays: [string, string[]][] = [\n'+rows.map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n];\n');
})()
