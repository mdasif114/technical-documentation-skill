/* Generate a single A4 sheet for comparing the actual print sizes. */
const {chromium} = require('playwright-core');
const {families,faces,alias} = require('./fonts.cjs');
async function run(){
  const browser=await chromium.launch({chromiumSandbox:true,...(process.env.BOOK_CHROME?
    {executablePath:process.env.BOOK_CHROME}:{channel:'chrome'})});
  try {
    const page=await browser.newPage({viewport:{width:793,height:1122}});
    const ids=Object.keys(families);
    const css=ids.concat('jetbrains-mono').map(id=>faces(id).css).join('\n');
    const text='The payment provider issued a receipt for €42.00. The connection closed before the shop could save it. A retry is safe only while the provider still recognises the original request.';
    const rows=ids.map((id,i)=>{
      const f=families[id];
      return '<section><header><span>'+f.name+(i===0?' &nbsp; <small>DEFAULT</small>':'')+
        '</span><code>--font '+id+' &nbsp; / &nbsp; '+f.size+'</code></header>'+
        '<p style="font:'+f.size+'/1.53 '+alias(id)+'">'+text+'</p></section>';
    }).join('');
    await page.setContent(`<!doctype html><html lang="en"><title>Reading fonts · Technical Documentation Skill</title>
      <style>${css}
      @page{size:A4;margin:0}
      *{box-sizing:border-box}body{margin:0;padding:20mm;font:11pt/1.4 BookInter;color:#17283b;print-color-adjust:exact}
      h1{font-size:29pt;font-weight:600;letter-spacing:-.04em;margin:2mm 0 1mm}
      small{font:600 8pt BookInter;letter-spacing:.1em;color:#08746b}
      section{border-top:1px solid #bacbd2;margin-top:8mm;padding-top:5mm}
      header{display:flex;align-items:baseline;justify-content:space-between;font:600 12pt BookInter}
      code{font:9pt BookJetbrainsMono;font-variant-ligatures:none;color:#43566d}
      p{margin:2mm 0 0;text-wrap:pretty}
      footer{border-top:1px solid #bacbd2;margin-top:8mm;padding-top:5mm;font:10pt/1.55 BookInter;color:#43566d}
      </style><body><small>TECHNICAL DOCUMENTATION SKILL &nbsp; / &nbsp; TYPE SPECIMEN</small>
      <h1>Choose a reading font</h1>
      Compare the same paragraph at each font’s book size. View at 100% or print at actual size.
      ${rows}
      <footer>All five settings use Inter for tables, figure captions and diagram labels.<br>
      Code stays in JetBrains Mono &nbsp; <code>order_17 = €42.00 &nbsp; 0O &nbsp; 1lI &nbsp; !=</code></footer></body></html>`);
    await page.evaluate(async()=>{
      await Promise.all([...document.fonts].map(face=>face.load()));
      await document.fonts.ready;
      if(document.body.getBoundingClientRect().height>1121) throw Error('Specimen exceeds A4');
    });
    await page.pdf({path:process.argv[2]||'reading-fonts.pdf',preferCSSPageSize:true,printBackground:true});
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
