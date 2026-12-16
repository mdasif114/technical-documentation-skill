/* Exercise the staged Pages site before it can replace the public gallery. */
const {chromium} = require('playwright-core');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function check(){
  const browser = await chromium.launch({channel:'chrome',chromiumSandbox:true});
  try {
    const page = await browser.newPage({offline:true});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve('_site/index.html')).href);
    const themes = await page.locator('[data-theme]').all();
    assert.equal(themes.length,6);
    const tasks=await page.locator('#capabilities details').all();
    assert.equal(tasks.length,6);
    assert.deepEqual(await page.locator('.review dt').allTextContents(),
      ['Software engineer','Software architect','Business analyst','Technical writer']);
    assert.equal(await page.locator('#install code').textContent(),'npx skills add mdasif114/technical-documentation-skill');
    assert.equal(await page.locator('#install a[href$="#use-in-a-chat"]').count(),1);
    for(const width of [1280,820,390,320]){
      await page.setViewportSize({width,height:900});
      // The theme switch can change the lazy image below the fold.
      await page.locator('#diagram').scrollIntoViewIfNeeded();
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all([...document.images].map(img=>img.decode()));
        window.scrollTo(0,0);
      });
      await page.screenshot({path:'proofs/site-'+width+'.png',fullPage:true});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), 'Page overflow at '+width);
      const lesson=page.locator('.lesson details');
      const answer=lesson.locator('p');
      assert.equal(await answer.isVisible(),false);
      await lesson.locator('summary').click();
      assert.ok(await answer.isVisible());
      await page.locator('.lesson').screenshot({path:'proofs/answer-'+width+'.png'});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), 'Open lesson overflow at '+width);
      await lesson.locator('summary').click();
      for(const task of tasks){
        const summary=task.locator('summary');
        await summary.click();
        assert.ok(await task.locator('.copy').isVisible());
        const prompt = await task.locator('.snippet > :last-child').textContent();
        assert.ok(prompt.trim().length > 40 && !prompt.includes('$technical-documentation-skill'));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
        await summary.click();
      }
      for(const theme of themes){
        const id=await theme.getAttribute('data-theme');
        await theme.click();
        assert.equal(await theme.getAttribute('aria-current'),'true');
        assert.ok((await page.locator('#read').getAttribute('href')).endsWith('/samples/'+id+'.pdf'));
        for(let i=1;i<=4;i++){
          const img=page.locator('#page');
          assert.equal(await img.getAttribute('src'),'pages/'+id+'-'+i+'.jpg');
          await img.evaluate(el=>el.decode());
          await page.locator('#next').click();
        }
      }
      await themes[0].click();
    }
    assert.deepEqual(errors,[]);
    console.log('Six themes and four pages each verified at four viewport widths.');
  } finally {await browser.close();}
}
check().catch(error=>{console.error(error);process.exitCode=1;});
