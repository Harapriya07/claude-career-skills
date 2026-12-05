// Read-only. Paste into use_figma as `code` after replacing __NODE_ID__.
// 1. Local colour variables with resolved values (aliases followed) and descriptions,
//    so findings can name the variable to change rather than every layer using it.
// 2. The frames under the node with their size and name, which is what the UX lens
//    reads to see which states and widths were designed at all.
// 3. Annotations / sticky notes / text that looks like designer notes, so "this is a
//    known gap" isn't reported as a finding.
const H=c=>'#'+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')+(c.a!==undefined&&c.a<1?' a'+(+c.a.toFixed(2)):'');
const ROOT = await figma.getNodeByIdAsync("__NODE_ID__");
const vars = await figma.variables.getLocalVariablesAsync('COLOR');
const variables = [];
for (const v of vars) {
  const vals = {};
  for (const [m,val] of Object.entries(v.valuesByMode)) {
    if (val && val.type==='VARIABLE_ALIAS') { const a = await figma.variables.getVariableByIdAsync(val.id); vals[m] = 'alias:'+(a?a.name:val.id)+(a?'='+Object.values(a.valuesByMode).map(x=>x&&x.r!==undefined?H(x):JSON.stringify(x)).join('|'):''); }
    else vals[m] = val && val.r!==undefined ? H(val) : JSON.stringify(val);
  }
  variables.push({name:v.name, vals, desc:(v.description||'').slice(0,160)});
}
const frames = ROOT.children.map(c=>({name:c.name, id:c.id, type:c.type, w:Math.round(c.width), h:Math.round(c.height)}));
const notes = ROOT.findAll(n => n.type==='STICKY' || (n.type==='TEXT' && /^(note|todo|tbd|question|annotation|dev note|\?)/i.test(n.characters||'')) || /annotation|note/i.test(n.name))
  .slice(0,30).map(n=>({id:n.id, name:n.name, text:(n.characters|| (n.text&&n.text.characters) ||'').slice(0,160)}));
return {root:ROOT.name+' '+ROOT.type, frames, variables, notes};
