// Fit one regularized logistic classifier per label using batch Adam. No packages or network.
const {features,labels,roles,skills}=require('../match.js');
const fs=require('node:fs'),path=require('node:path');
const input=fs.readFileSync(path.join(__dirname,'examples.txt'),'utf8');
const examples=[],terms=new Map(),singles=new Set();
const ids=(value,names,offset=0)=>value==='-'?[]:value.split(',').map(v=>{
  const i=names.indexOf(v);
  if(i<0)throw Error('Unknown label '+v);
  return offset+i;
});
let active;
for(const row of input.split(/\r?\n/)){
  if(!row||row.startsWith('#'))continue;
  if(row==='!'){active=[labels.indexOf('outside')];continue;}
  if(/^[+@]/.test(row)){
    const [r,s]=row.slice(1).split(' ');
    active=[...ids(r,roles),...ids(s,skills,roles.length)];
    if(row[0]==='@')active.push(labels.length-1);
    continue;
  }
  for(const phrase of row.split('|')){
    const grams=features(phrase);
    if(!grams.size)continue;
    if(grams.size===1 && active.length)singles.add(grams.keys().next().value);
    const norm=Math.hypot(...grams.values());
    const vector=Array.from(grams,([word,value])=>{
      if(!terms.has(word))terms.set(word,terms.size);
      return [terms.get(word),value/norm];
    });
    examples.push({vector,active});
  }
}
const weights=Array.from(terms,()=>[]);
const bias=[],scale=16;
const size=terms.size;
for(let c=0;c<labels.length;c++){
  const w=new Float64Array(size+1);
  const m=w.slice(),v=w.slice(),g=w.slice();
  w[size]=-3.8;
  const positives=examples.reduce((n,e)=>n+Number(e.active.includes(c)),0);
  const multiplier=Math.min(7,Math.sqrt(examples.length/positives));
  for(let t=1;t<=90;t++){
    g.fill(0);
    for(const {vector,active} of examples){
      let z=w[size];
      for(const [i,x] of vector)z+=w[i]*x;
      const p=1/(1+Math.exp(-z));
      const delta=active.includes(c)?multiplier*(p-1):p;
      g[size]+=delta;
      for(const [i,x] of vector)g[i]+=delta*x;
    }
    const rate=.18*Math.sqrt(1-.999**t)/(1-.9**t);
    for(let i=0;i<=size;i++){
      const d=g[i]+(i===size?0:.14*w[i]);
      m[i]=.9*m[i]+.1*d;
      v[i]=.999*v[i]+.001*d*d;
      w[i]-=rate*m[i]/(Math.sqrt(v[i])+1e-8);
    }
  }
  bias.push(+w[size].toFixed(4));
  for(let i=0;i<size;i++){
    const q=Math.max(-127,Math.min(127,Math.round(w[i]*scale)));
    if(q>=4 || q<=-8)weights[i].push(c,q);
  }
}
const table=Object.fromEntries(Array.from(terms,([k,i])=>[k,weights[i]]).filter(([,v])=>v.length));
const model={scale,bias,singles:[...singles],weights:table};
const file=path.join(__dirname,'../match.js');
const js=fs.readFileSync(file,'utf8');
const replacement='const model = '+JSON.stringify(model)+'; // generated';
const patched=js.replace(/^const model = .*; \/\/ generated$/m,()=>replacement);
if(!patched.includes(replacement))throw Error('Missing model placeholder');
fs.writeFileSync(file,patched);
console.log(examples.length+' examples, '+Object.keys(table).length+' features, '+labels.length+' labels, '+Buffer.byteLength(patched)+' bytes');
