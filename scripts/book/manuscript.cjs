/* Parse and validate the manuscript before starting Chrome or writing output. */
const {marked} = require('marked');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'",'&#39;');

function checkToken(token) {
  // Marked accepts EOF as an implicit closing fence, which can hide later chapters.
  if (token.type==='code' && token.codeBlockStyle!=='indented') {
    const raw=token.raw.trimEnd();
    const fence=raw.match(/^ *(`{3,}|~{3,})/);
    if (fence) {
      const first=raw.indexOf('\n');
      const last=raw.slice(raw.lastIndexOf('\n')+1).trim();
      if (first<0 || !last.startsWith(fence[1]) || [...last].some(c=>c!==fence[1][0])) {
        throw Error('Unclosed code fence. Add a closing line of '+fence[1]+' after the code.');
      }
    }
  }
  if (token.type==='image') {
    throw Error('Image files are unsupported. Replace the image with a description or a Mermaid diagram.');
  }
  if (token.type==='link' && !/^(?:https?:\/\/|mailto:|#)/i.test(token.href)) {
    throw Error('Unsupported link. Use a full HTTP or HTTPS address, a mailto link or a chapter anchor.');
  }
}

function manuscript(source) {
  const tokens = marked.lexer(source.replace(/^\uFEFF/,''));
  marked.walkTokens(tokens,checkToken);
  const diagrams = [];
  const renderer = new marked.Renderer();
  renderer.html = ({text}) => escape(text);
  renderer.code = ({lang='',text}) => {
    const language = lang.trim().split(/\s/)[0].toLowerCase();
    if (language === 'mermaid') {
      if (!text.trim()) throw Error('Empty Mermaid diagram. Add a diagram or remove the block.');
      if (/^\s*---|%%\s*\{/m.test(text)) throw Error('Remove embedded Mermaid configuration. Set the theme via --theme.');
      return '<figure data-index="'+(diagrams.push(text)-1)+'"></figure>';
    }
    const hljs = language && require('highlight.js');
    const value = hljs && hljs.getLanguage(language) ? hljs.highlight(text,{language}).value : escape(text);
    return '<pre><code>'+value+'</code></pre>';
  };
  const doc = {title:'',intro:[],chapters:[],diagrams};
  let section = doc.intro;
  for (const token of tokens) {
    if (!doc.title && token.type!=='space' && !(token.type==='heading' && token.depth===1)) {
      throw Error('Start the manuscript with a single # book title. Put the subtitle after it.');
    }
    if (token.type==='heading' && token.depth<=2) {
      if (!token.text.trim() || token.tokens.some(t=>t.type!=='text')) {
        throw Error('Use plain text for the book title and chapter names. Remove inline formatting.');
      }
    }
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
  const subtitle=doc.intro.filter(t=>t.type!=='space');
  if (subtitle.length>1 || subtitle.some(t=>t.type!=='paragraph')) {
    throw Error('The cover accepts one optional subtitle paragraph. Move other content into a ## chapter.');
  }
  marked.walkTokens(tokens,t=>{
    if (t.type!=='link' || !t.href.startsWith('#')) return;
    const target=/^#chapter-([1-9][0-9]*)$/.exec(t.href);
    if (!target || Number(target[1])>doc.chapters.length) {
      throw Error('Unknown chapter link. Use #chapter-1 for the first chapter, #chapter-2 for the second and so on.');
    }
  });
  doc.intro = parse(doc.intro);
  for (const chapter of doc.chapters) {
    if (!chapter.tokens.some(t=>t.type!=='space')) throw Error('Empty chapter: '+chapter.title);
    for(const t of chapter.tokens) if(t.type==='heading') t.depth--;
    chapter.html = parse(chapter.tokens);
  }
  return doc;
}

module.exports={manuscript,escape};
