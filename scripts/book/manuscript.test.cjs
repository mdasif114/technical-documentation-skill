const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {manuscript} = require('./manuscript.cjs');

const start = '# Guide\n\n## First chapter\n\n';
const read = text => manuscript(start+text);
const build = (...args) => spawnSync(process.execPath,[path.join(__dirname,'build.cjs'),...args],{encoding:'utf8'});

test('accepts a short subtitle, accented text and intra-book links',()=>{
  const doc=manuscript('\uFEFF# C++ & C#\r\n\r\nRésumé\r\n\r\n## One\r\n[More](#chapter-2)\r\n\r\n## Two\r\n[Site](https://example.org)');
  assert.equal(doc.title,'C++ & C#');
  assert.match(doc.intro,/Résumé/);
  assert.match(doc.chapters[0].html,/href="#chapter-2"/);
  assert.match(doc.chapters[1].html,/href="https:\/\/example.org"/);
});

test('rejects invalid covers and empty chapters',()=>{
  assert.throws(()=>manuscript('Intro\n\n'+start+'Text'),/Start the manuscript/);
  assert.throws(()=>manuscript('# Book\n\nText\n\nMore\n\n## Chapter\n\nBody'),/subtitle/);
  assert.throws(()=>manuscript('# *Title*\n\n## Chapter\nText'),/plain text/);
  assert.throws(()=>read('# Another title'),/exactly one/);
  assert.throws(()=>read('## Next\nText'),/Empty chapter/);
});

test('prevents silent loss of pictures and links',()=>{
  assert.throws(()=>read('> ![Sketch](figure.png)'),/Image files/);
  assert.throws(()=>read('[Notes](relative.md)'),/Unsupported link/);
  assert.throws(()=>read('[Missing](#chapter-2)'),/Unknown chapter/);
  assert.match(read('Type `![Sketch](figure.png)`').chapters[0].html,/figure.png/);
});

test('checks closing fences even in lists and quotations',()=>{
  for(const body of ['```','```js\nhello\n## Missing','~~~~\ntext\n~~~','> ```\n> x','1. List\n\n   ~~~\n   x']) {
    assert.throws(()=>read(body),/Unclosed code fence/);
  }
  const doc=read('~~~~\n~~~\n~~~~~\n\n## Next\n    indented');
  assert.equal(doc.chapters.length,2);
  assert.match(doc.chapters[0].html,/<code>~~~<\/code>/);
});

test('preserves multiple Mermaid blocks in chapter order',()=>{
  const doc=read('~~~mermaid\nflowchart TD\nA-->B\n~~~\n\n## Second\n```mermaid\nflowchart TD\nB-->C\n```');
  assert.deepEqual(doc.diagrams,['flowchart TD\nA-->B','flowchart TD\nB-->C']);
  assert.match(doc.chapters[1].html,/data-index="1"/);
  assert.throws(()=>read('```mermaid\n```'),/Empty Mermaid/);
  assert.throws(()=>read('~~~mermaid\n---\nconfig: {}\n---\nflowchart TD\n~~~'),/configuration/);
});

test('rejects conflicting theme options and unknown fonts',()=>{
  assert.match(build('--all','--theme','academic','test.md').stderr,/either --all/);
  assert.match(build('--font','missing','test.md').stderr,/Unknown reading font/);
});

test('protects the manuscript and any previous export',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'book-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const html=path.join(dir,'minimalist.html');
  const src=path.join(dir,'test.md');
  fs.writeFileSync(html,start+'Keep this');
  assert.match(build(html,'--out',dir).stderr,/Cannot replace/);
  fs.writeFileSync(src,start+'~~~\nmissing fence');
  assert.match(build(src,'--out',dir).stderr,/Unclosed code fence/);
  assert.equal(fs.readFileSync(html,'utf8'),start+'Keep this');
  assert.deepEqual(fs.readdirSync(dir).sort(),['minimalist.html','test.md']);
});

test('cleans up a failed render without touching the previous edition',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'book-render-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const src=path.join(dir,'guide.md');
  fs.writeFileSync(src,start+'Body');
  for(const name of ['minimalist.pdf','minimalist.html']) fs.writeFileSync(path.join(dir,name),'old');
  const result=spawnSync(process.execPath,[path.join(__dirname,'build.cjs'),src,'--out',dir],{
    env:{...process.env,BOOK_CHROME:path.join(dir,'missing-browser')},encoding:'utf8'
  });
  assert.equal(result.status,1);
  assert.match(result.stderr,/missing-browser/);
  assert.deepEqual(fs.readdirSync(dir).sort(),['guide.md','minimalist.html','minimalist.pdf']);
  for(const name of ['minimalist.pdf','minimalist.html']) assert.equal(fs.readFileSync(path.join(dir,name),'utf8'),'old');
});
