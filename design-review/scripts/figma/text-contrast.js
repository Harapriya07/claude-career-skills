// Read-only. Paste into use_figma as `code` after replacing __NODE_ID__ (e.g. "12:345").
// Scans every visible text layer under the node, composites its fill over whatever
// solid layers sit behind it, and returns the combinations that fail WCAG 1.4.3.
// Re-check each failing pair with ../contrast.mjs before reporting.
// Known false positive: a thin accent bar or icon beside text can be picked as the
// "background" if it fully contains the text box. Look at the sample before reporting.
const ROOT = await figma.getNodeByIdAsync("__NODE_ID__");
function lum(c){const f=v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);}
function ratio(a,b){const l1=lum(a),l2=lum(b);return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);}
function hex(c){return '#'+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');}
function blend(fg,a,bg){return {r:fg.r*a+bg.r*(1-a),g:fg.g*a+bg.g*(1-a),b:fg.b*a+bg.b*(1-a)};}
function solidFill(n){ if(!('fills' in n)||n.fills===figma.mixed) return null; const f=n.fills.filter(x=>x.visible!==false&&x.type==='SOLID'); if(!f.length) return null; const t=f[f.length-1]; return {c:t.color,a:(t.opacity??1)*(n.opacity??1)}; }
function contains(o,i){return o&&i&&o.x<=i.x+0.5&&o.y<=i.y+0.5&&o.x+o.width>=i.x+i.width-0.5&&o.y+o.height>=i.y+i.height-0.5;}
function compose(layers){ let c=layers[layers.length-1].c; for(let i=layers.length-2;i>=0;i--) c=blend(layers[i].c,layers[i].a,c); return c; }
function bgFor(node){
  const box=node.absoluteBoundingBox; let cur=node; const layers=[];
  while(cur.parent && cur.id!==ROOT.id){
    const p=cur.parent; const idx=p.children.indexOf(cur);
    for(let i=idx-1;i>=0;i--){const s=p.children[i]; if(s.visible===false) continue; const sf=solidFill(s); if(sf&&contains(s.absoluteBoundingBox,box)){layers.push(sf); if(sf.a>=0.999) return compose(layers);} }
    const pf=solidFill(p); if(pf){layers.push(pf); if(pf.a>=0.999) return compose(layers);}
    cur=p;
  }
  const rf=solidFill(ROOT); layers.push(rf&&rf.a>=0.999?rf:{c:{r:1,g:1,b:1},a:1}); return compose(layers);
}
const frames = ROOT.type==='FRAME'&&!ROOT.children.some(c=>c.type==='FRAME') ? [ROOT] : ROOT.children.filter(c=>'findAll' in c);
const combos={}; let total=0;
for(const fr of frames){
  const texts = fr.type==='TEXT'?[fr]:fr.findAll(n=>n.type==='TEXT'&&n.visible!==false);
  for(const t of texts){
    let hidden=false,a=t; while(a&&a!==fr){if(a.visible===false){hidden=true;break;} a=a.parent;} if(hidden) continue;
    total++;
    const bg=bgFor(t);
    for(const s of t.getStyledTextSegments(['fills','fontSize','fontWeight'])){
      const f=s.fills.filter(x=>x.visible!==false&&x.type==='SOLID'); if(!f.length) continue;
      const fc=f[f.length-1]; const fg=blend(fc.color,(fc.opacity??1)*(t.opacity??1),bg); const r=ratio(fg,bg);
      const large = s.fontSize>=24 || (s.fontSize>=18.66 && s.fontWeight>=700);
      const need = large?3:4.5;
      if(r<need){
        const k=hex(fg)+' on '+hex(bg)+' '+s.fontSize+'/'+s.fontWeight;
        const c=combos[k]=combos[k]||{fg:hex(fg),bg:hex(bg),size:s.fontSize,weight:s.fontWeight,ratio:+r.toFixed(2),need,count:0,frames:new Set(),samples:[]};
        c.count++; c.frames.add(fr.name); if(c.samples.length<5) c.samples.push(s.characters.slice(0,40)+' ['+t.id+']');
      }
    }
  }
}
return {root:ROOT.name, frames:frames.map(f=>f.name+' '+f.id), textLayersChecked:total,
  fails:Object.values(combos).sort((a,b)=>b.count-a.count).map(c=>({...c,frames:[...c.frames]}))};
