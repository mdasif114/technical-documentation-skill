/* Reopen saved HTML so a successful in-memory render cannot mask a broken export. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright-core');

test('offline HTML retains fonts, working links, figures and source', {
  skip: !process.env.BOOK_CHROME && 'Set BOOK_CHROME to run the browser check'
}, async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'book-offline-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const src=path.join(dir,'test.md');
  fs.writeFileSync(src,`# C++ & C# / API v2

## Submit

[See the result](#chapter-2)

~~~mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant W as Worker
  C->>A: Submit
  A->>W: Queue
  A-->>C: Job ID
~~~

*The worker can finish later.*

## Result

~~~mermaid
flowchart TD
  A{"Ready?"} -->|Yes| B["Read report"]
  A -->|No| C["Wait"]
~~~

*Wait until the report is ready.*
`);
  execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),src,'--out',dir,'--font','literata']);
  const browser=await chromium.launch({executablePath:process.env.BOOK_CHROME,chromiumSandbox:true});
  try {
    const page=await browser.newPage({offline:true,viewport:{width:390,height:844}});
    const requests=[];
    page.on('request',req=>{if(/^https?:/.test(req.url())) requests.push(req.url());});
    await page.goto(pathToFileURL(path.join(dir,'minimalist.html')).href);
    assert.equal(await page.title(),'C++ & C# / API v2');
    assert.equal(await page.locator('script').count(),0);
    assert.equal(await page.locator('figure svg[role="img"]').count(),2);
    assert.equal(await page.locator('details pre').count(),2);
    assert.deepEqual(await page.locator('figcaption').allTextContents(),
      ['The worker can finish later.','Wait until the report is ready.']);
    assert.ok(await page.evaluate(async()=>{
      await document.fonts.ready;
      return document.documentElement.scrollWidth<=innerWidth+2 &&
        [...document.fonts].some(f=>f.family==='BookLiterata' && f.status==='loaded');
    }));
    await page.getByText('See the result',{exact:true}).click();
    await page.waitForURL('**#chapter-2',{timeout:3000});
    assert.equal(await page.locator(':target').getAttribute('id'),'chapter-2');
    assert.deepEqual(requests,[]);
  } finally {await browser.close();}
});
