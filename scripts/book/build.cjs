/* Build offline HTML and A4 PDF from Markdown. No network resources at render time. */
const fs = require('node:fs');
const path = require('node:path');
const {parseArgs} = require('node:util');
const assets = path.resolve(__dirname, '../../assets/book');
const read = file => fs.readFileSync(file, 'utf8');
const themes = JSON.parse(read(path.join(assets, 'themes.json')));
const {values:args, positionals} = parseArgs({allowPositionals:true, options:{
  theme:{type:'string',default:'minimalist'}, out:{type:'string',default:'book-output'},
  author:{type:'string',default:''}, series:{type:'string',default:''}, all:{type:'boolean'}, list:{type:'boolean'}
}});
if (args.list) { console.log(Object.keys(themes).join('\n')); process.exit(0); }
if (positionals.length !== 1 || !Object.hasOwn(themes,args.theme)) {
  console.error('Usage: node build.cjs manuscript.md [--theme ID | --all] [--author NAME] [--out DIR]');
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

function layout(doc, id, theme) {
  const vars = Object.entries(theme).filter(([k])=>!['label','look'].includes(k))
    .map(([k,v])=>'--'+k+':'+v).join(';');
  const css = ':root{'+vars+'}\n'+read(path.join(assets,'book.css'))+
    '@page {size:A4; margin:21mm 21mm 22mm; background:'+theme.paper+';'+
    '@top-left{content:"'+escCSS(doc.title)+'";color:'+theme.muted+';font:9pt Arial}'+
    '@bottom-right{content:counter(page);color:'+theme.accent+';font:bold 10pt Arial}}'+
    '@page:first{@top-left{content:none}@bottom-right{content:none}}';
  const toc = doc.chapters.map((c,i)=>'<a href="#chapter-'+(i+1)+'"><b>'+number(i+1)+'</b><span>'+escape(c.title)+'</span><i>↗</i></a>').join('');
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
  const page=await browser.newPage({viewport:{width:980,height:1200}});
  await page.route('**/*', route=>route.abort());
  await page.setContent('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body></body></html>');
  await page.addScriptTag({path:path.join(path.dirname(require.resolve('dompurify')),'purify.min.js')});
  await page.addScriptTag({path:path.join(path.dirname(require.resolve('mermaid')),'mermaid.min.js')});
  await page.evaluate(async ({layout,theme,id,title,diagrams})=>{
    document.title=title;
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
    const {paper,ink,tone,accent,muted}=theme;
    mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',look:theme.look,
      handDrawnSeed:17,htmlLabels:false,flowchart:{htmlLabels:false,curve:'linear',useMaxWidth:false},
      themeVariables:{background:paper,primaryColor:tone,primaryTextColor:ink,
        primaryBorderColor:accent,lineColor:accent,secondaryColor:tone,tertiaryColor:paper,
        textColor:ink,nodeTextColor:ink,edgeLabelBackground:paper,clusterBkg:paper,
        clusterBorder:muted,actorBkg:tone,actorTextColor:ink,actorBorder:accent,actorLineColor:muted,
        signalColor:ink,signalTextColor:ink,labelTextColor:ink,labelBoxBkgColor:tone,
        loopTextColor:ink,noteBkgColor:tone,noteTextColor:ink,fontFamily:'Arial, sans-serif',fontSize:'17px'}});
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
  },{layout:layout(doc,id,theme),id,theme,title:doc.title,diagrams:doc.diagrams});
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
