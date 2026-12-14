/* Each book carries its own faces, with no request to a remote font server. */
const fs = require('node:fs');
const path = require('node:path');
const families = {
  inter:             {name:'Inter',          size:'11pt',   serif:false},
  'source-sans-3':   {name:'Source Sans 3',  size:'12pt',   serif:false},
  'ibm-plex-sans':   {name:'IBM Plex Sans',  size:'11.5pt', serif:false},
  'source-serif-4':  {name:'Source Serif 4', size:'12pt',   serif:true},
  literata:          {name:'Literata',       size:'11.5pt', serif:true}
};
const code = 'jetbrains-mono';
const label = 'inter';
const alias = id => 'Book'+id.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join('');
const stack = id => alias(id)+', '+(id===code?'monospace':families[id].serif?'serif':'sans-serif');
const cache = new Map();

function faces(id) {
  if (cache.has(id)) return cache.get(id);
  const pkg = '@fontsource/'+id;
  const dir = path.dirname(require.resolve(pkg+'/package.json'));
  const read = file=>fs.readFileSync(path.join(dir,file),'utf8');
  const license = read(fs.readdirSync(dir).find(f=>/^LICEN[CS]E(\.txt|\.md)?$/i.test(f)) || 'LICENSE');
  // Static faces avoid outline-only Type 3 exports in Chromium.
  const variants = [[400,'normal'],[700,'normal'],[400,'italic'],[700,'italic'],[600,'normal']];
  if(id===label) variants.push([500,'normal']);
  const sources = variants.map(([weight,style])=>{
    const file = 'files/'+id+'-latin-'+weight+'-'+style+'.woff2';
    const bytes = fs.readFileSync(path.join(dir,file));
    if (bytes.toString('ascii',0,4)!=='wOF2') throw Error('Invalid font '+file);
    return '@font-face{font-family:'+alias(id)+';font-style:'+style+
      ';font-weight:'+weight+';font-display:block;src:url(data:font/woff2;base64,'+
      bytes.toString('base64')+') format("woff2")}';
  });
  const result={css:sources.join('\n'),license:pkg+' '+JSON.parse(read('package.json')).version+'\n'+license};
  cache.set(id,result);
  return result;
}

function typography(body, display) {
  const title = display==='reading' ? body : display;
  const ids = [...new Set([body,title,label,code])];
  const loaded = ids.map(faces);
  return {
    vars:{reading:stack(body),heading:stack(title),ui:stack(label),mono:stack(code),size:families[body].size},
    css:loaded.map(f=>f.css).join('\n'),
    licenses:loaded.map(f=>f.license).join('\n\n'),
    names:ids.map(alias),
    label:alias(label)
  };
}
module.exports={typography,families,faces,alias};
