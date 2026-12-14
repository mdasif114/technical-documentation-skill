/* Build offline HTML and A4 PDF from Markdown. No network resources at render time. */
const fs = require('node:fs');
const path = require('node:path');
const {parseArgs} = require('node:util');
const assets = path.resolve(__dirname, '../../assets/book');
const read = file => fs.readFileSync(file, 'utf8');
const {typography, families} = require('./fonts.cjs');
const themes = JSON.parse(read(path.join(assets, 'themes.json')));
const {values:args, positionals} = parseArgs({allowPositionals:true, options:{
  font:{type:'string',default:'inter'}, 'list-fonts':{type:'boolean'},
  theme:{type:'string',default:'minimalist'}, out:{type:'string',default:'book-output'},
  author:{type:'string',default:''}, series:{type:'string',default:''}, all:{type:'boolean'}, list:{type:'boolean'}
}});
if (args['list-fonts']) {
  for(const [id,f] of Object.entries(families)) console.log(id+'  '+f.name+(id==='inter'?' (default)':''));
  process.exit(0);
}
if (!Object.hasOwn(families,args.font)) {
  console.error('Unknown reading font. Choose one of: '+Object.keys(families).join(', '));
  process.exit(2);
}
if (args.list) { console.log(Object.keys(themes).join('\n')); process.exit(0); }
if (positionals.length !== 1 || !Object.hasOwn(themes,args.theme)) {
  console.error('Usage: node build.cjs manuscript.md [--theme ID | --all] [--font ID] [--author NAME] [--out DIR]');
  process.exit(2);
}
const {chromium} = require('playwright-core');
const {marked} = require('marked');
const hljs = require('highlight.js');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'",'&#39;');
const number = n => String(n).padStart(2,'0');
const escCSS = s => s.replace(/[^\p{L}\p{N} .,!?&]/gu,' ').slice(0,55);

function manuscript(source) {
  const tokens = marked.lexer(source.replace(/^\uFEFF/,''));
  const diagrams = [];
  const renderer = new marked.Renderer();
  renderer.html = ({text}) => escape(text);
  renderer.image = ({text}) => escape(text);
  renderer.code = ({lang='',text}) => {
    const language = lang.trim().split(/\s/)[0].toLowerCase();
    if (language === 'mermaid') {
      if (/^\s*---|%%\s*\{/m.test(text)) throw Error('Remove embedded Mermaid configuration. Set the theme via --theme.');
      return '<figure data-index="'+(diagrams.push(text)-1)+'"></figure>';
    }
    const value = hljs.getLanguage(language) ? hljs.highlight(text,{language}).value : escape(text);
    return '<pre><code>'+value+'</code></pre>';
  };
  const doc = {title:'',intro:[],chapters:[],diagrams};
  let section = doc.intro;
  for (const token of tokens) {
    if (token.type === 'heading' && token.depth===1) {
      if (doc.title || doc.chapters.length) throw Error('Use exactly one # book title, before all chapters.');
      doc.title = token.text;
    } else if (token.type === 'heading' && token.depth===2) {
      section = [];
      doc.chapters.push({title:token.text,tokens:section});
    } else section.push(token);
  }
  if (!doc.title || !doc.chapters.length) throw Error('Expected # book title and at least one ## chapter.');
  const parse = parts => marked.parser(parts, {renderer, gfm:true});
  doc.intro = parse(doc.intro);
  for (const chapter of doc.chapters) {
    if (!chapter.tokens.some(t=>t.type!=='space')) throw Error('Empty chapter: '+chapter.title);
    for(const t of chapter.tokens) if(t.type==='heading') t.depth--;
    chapter.html = parse(chapter.tokens);
  }
  return doc;
}

// Repeated contours evoke pages. The cover remains vector artwork in the PDF.
function plate(id) {
  const count = {'coffee-and-pen':13, midnight:23, minimalist:5, enterprise:10, blueprint:16, academic:9}[id];
  const lines=Array.from({length:count},(_,i)=>{
    const t=i/(count-1), a=16+92*t, b=148-57*t;
    const d='M 34 '+a+' Q 161 '+(a-26)+' 300 '+b+' Q 439 '+(a-26)+' 566 '+a+
      ' L 566 '+(a+100)+' Q 439 '+(a+74)+' 300 '+(b+100)+' Q 161 '+(a+74)+' 34 '+(a+100)+' Z';
    return '<path d="'+d+'" stroke-width="'+(i===0||i===count-1?2.4:1.15)+'" opacity="'+(.45+.55*t)+'"/>';
  }).join('');
  return '<svg class="plate" viewBox="0 0 600 270" aria-hidden="true" fill="none" stroke="currentColor">'+lines+'</svg>';
}

function layout(doc, id, theme, type) {
  const vars = Object.entries({...theme,...type.vars}).filter(([k])=>!['label','look','display'].includes(k))
    .map(([k,v])=>'--'+k+':'+v).join(';');
  const css = type.css+'\n:root{'+vars+'}\n'+read(path.join(assets,'book.css'))+
    '@page {size:A4; margin:21mm 21mm 22mm; background:'+theme.paper+';'+
    '@top-left{content:"'+escCSS(doc.title)+'";color:'+theme.muted+';font:9pt '+type.label+'}'+
    '@bottom-right{content:counter(page);color:'+theme.accent+';font:600 10pt '+type.label+'}}'+
    '@page:first{@top-left{content:none}@bottom-right{content:none}}';
  const toc = doc.chapters.map((c,i)=>'<a href="#chapter-'+(i+1)+'"><b>'+number(i+1)+'</b><span>'+escape(c.title)+'</span></a>').join('');
  const chapters = doc.chapters.map((c,i)=>'<article id="chapter-'+(i+1)+'"><header><div class="eyebrow">Chapter '+
    number(i+1)+'</div><h1>'+escape(c.title)+'</h1></header>'+c.html+'</article>').join('');
  const author = args.author ? '<div class="author">'+escape(args.author)+'</div>' : '';
  return {css,chapters,intro:doc.intro,cover:'<section class="cover"><div class="folio"><span>'+escape(args.series || (args.all ? theme.label : ''))+
    '</span><span>'+doc.chapters.length+(doc.chapters.length===1?' chapter':' chapters')+'</span></div>'+
    '<h1 class="title">'+escape(doc.title)+'</h1><div class="subtitle"></div>'+
    plate(id)+author+'</section><nav><h1>Contents</h1>'+toc+'</nav>'};
}

async function edition(browser,doc,id) {
  const theme=themes[id];
  const type=typography(args.font,theme.display);
  const page=await browser.newPage({viewport:{width:980,height:1200}});
  await page.route('**/*', route=>route.abort());
  await page.setContent('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body></body></html>');
  await page.addScriptTag({path:path.join(path.dirname(require.resolve('dompurify')),'purify.min.js')});
  await page.addScriptTag({path:path.join(path.dirname(require.resolve('mermaid')),'mermaid.min.js')});
  await page.evaluate(async ({layout,theme,id,title,diagrams,fontNames,label,licenses})=>{
    document.title=title;
    const notices=document.createElement('template');
    notices.id='font-licenses';
    notices.content.append(document.createTextNode(licenses));
    document.head.append(notices);
    const style=document.createElement('style');
    style.textContent=layout.css;
    document.head.append(style);
    const clean = html => DOMPurify.sanitize(html,{USE_PROFILES:{html:true},FORBID_TAGS:['style','form','input','img']});
    document.body.className=id;
    document.body.innerHTML=layout.cover+clean(layout.chapters);
    document.querySelector('.subtitle').innerHTML=clean(layout.intro);
    for (const a of document.querySelectorAll('a')) {
      if(!/^(https?:\/\/|#|mailto:)/i.test(a.getAttribute('href')||'')) a.removeAttribute('href');
    }
    // SVG layout uses measured text widths. Load every face before measuring.
    await Promise.all([...document.fonts].map(face=>face.load()));
    await document.fonts.ready;
    for (const name of fontNames) {
      for (const variant of ['400','italic 400','700','italic 700']) {
        const faces=await document.fonts.load(variant+' 16px '+name,'W1i0');
        if(!faces.length || faces.some(f=>f.status!=='loaded')) throw Error('Missing face '+name+' '+variant);
      }
    }
    const {paper,ink,tone,accent,muted}=theme;
    mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',layout:'dagre',look:theme.look,
      handDrawnSeed:17,htmlLabels:false,flowchart:{htmlLabels:false,curve:'linear',useMaxWidth:false},
      fontFamily:label,themeVariables:{background:paper,primaryColor:tone,primaryTextColor:ink,
        primaryBorderColor:accent,lineColor:accent,secondaryColor:tone,tertiaryColor:paper,
        textColor:ink,nodeTextColor:ink,edgeLabelBackground:paper,clusterBkg:paper,
        clusterBorder:muted,actorBkg:tone,actorTextColor:ink,actorBorder:accent,actorLineColor:muted,
        signalColor:ink,signalTextColor:ink,labelTextColor:ink,labelBoxBkgColor:tone,
        loopTextColor:ink,noteBkgColor:tone,noteTextColor:ink,fontFamily:label,fontSize:'16px'}});
    const figures=document.querySelectorAll('figure');
    if(figures.length!==diagrams.length) throw Error('Diagram count mismatch. Keep diagrams inside chapters.');
    for (const figure of figures) {
      const i=Number(figure.dataset.index), source=diagrams[i];
      const {svg}=await mermaid.render('diagram'+i,source);
      figure.innerHTML=svg;
      const graphic=figure.querySelector('svg');
      if(!graphic || graphic.querySelector('.error-icon')) throw Error('Diagram '+(i+1)+' could not be rendered');
      const next=figure.nextElementSibling;
      const caption=document.createElement('figcaption');
      if(next?.matches('p') && next.firstElementChild?.matches('em') && next.childNodes.length===1){
        caption.textContent=next.textContent;next.remove();
      }else caption.textContent=figure.closest('article')?.querySelector('h1')?.textContent||title;
      const accessible=document.createElementNS('http://www.w3.org/2000/svg','title');
      accessible.textContent=caption.textContent;graphic.prepend(accessible);
      graphic.setAttribute('role','img');
      const box=graphic.viewBox.baseVal;
      if(box.width && box.height){
        graphic.removeAttribute('height');graphic.removeAttribute('width');
        graphic.style.maxWidth=Math.min(box.width*1.12,780)+'px';
        graphic.style.setProperty('--min-diagram',Math.min(box.width,540)+'px');
      }
      const details=document.createElement('details');
      details.innerHTML='<summary>Mermaid source</summary><pre></pre>';
      details.lastChild.textContent=source;
      figure.append(caption,details);
    }
    document.querySelectorAll('script').forEach(el=>el.remove());
    await document.fonts.ready;
  },{layout:layout(doc,id,theme,type),id,theme,title:doc.title,diagrams:doc.diagrams,
    fontNames:type.names,label:type.label,licenses:type.licenses});
  await page.setViewportSize({width:390,height:844});
  const mobileOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  if(mobileOverflow) throw Error('Horizontal page overflow at 390px. Check wide tables, titles and inline code.');
  await page.emulateMedia({media:'print'});
  await page.setViewportSize({width:635,height:960});
  await page.evaluate(async () => {
    await document.fonts.ready;
    const cover=document.querySelector('.cover');
    // A4 with 21 mm side margins leaves 168 x 254 mm of usable space.
    if(cover.getBoundingClientRect().height>956) cover.classList.add('compact');
    if(cover.getBoundingClientRect().height>956) throw Error('Cover exceeds A4. Shorten the title, subtitle or author line.');
    const left=el=>el.getBoundingClientRect().left;
    for(const row of document.querySelectorAll('nav a')){
      if(Math.abs(left(row)-left(document.querySelector('nav')))>1) throw Error('Contents margin drift');
    }
    const starts=[...document.querySelectorAll('nav a span')].map(left);
    if(Math.max(...starts)-Math.min(...starts)>1) throw Error('Misaligned contents titles');
    for (const el of document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,th,td,pre,nav a,figcaption,.folio')) {
      if(el.scrollWidth>el.clientWidth+2) throw Error('Print overflow in '+el.tagName+': '+el.textContent.slice(0,55));
    }
  });
  const base=path.join(args.out,id);
  fs.writeFileSync(base+'.html',await page.content());
  await page.pdf({path:base+'.pdf',format:'A4',printBackground:true,preferCSSPageSize:true,outline:true,tagged:true});
  await page.close();
  console.log('Built '+base+' (.html and .pdf)');
}
async function run(){
  const doc=manuscript(read(positionals[0]));
  fs.mkdirSync(args.out,{recursive:true});
  const launch = process.env.BOOK_CHROME ? {executablePath:process.env.BOOK_CHROME} : {channel:'chrome'};
  const browser=await chromium.launch({...launch,chromiumSandbox:true,headless:true});
  try { for(const id of args.all?Object.keys(themes):[args.theme]) await edition(browser,doc,id); }
  finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
