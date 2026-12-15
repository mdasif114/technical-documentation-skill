'use strict';
const byId = id => document.getElementById(id);
const themes = [...document.querySelectorAll('[data-theme]')];
const captions = [
  'Cover of The missing receipt, a field guide to reliable payments',
  'Contents. What did the timeout mean? One cancellation, one refund.',
  'Check the provider record before retrying a refund. Hold unclear results for review.',
  'A unique cancellation ID prevents duplicate local records. The provider must also honour the request key.'
];
let current = themes[0];
let page = 1;

function display() {
  const name = current.textContent;
  const path = 'pages/' + current.dataset.theme + '-';
  const file = current.href.split('#')[0];
  for (const item of themes) item.setAttribute('aria-current',String(item===current));
  byId('page').src = path + page + '.jpg';
  byId('page').alt = name + '. ' + captions[page-1];
  byId('open').href = file + '#page=' + page;
  byId('open').setAttribute('aria-label','Open page ' + page + ' in the ' + name + ' PDF');
  byId('read').href = file;
  byId('inside').href = byId('show').href = file + '#page=3';
  byId('diagram').src = path + '3.jpg';
  byId('counter').textContent = page + ' / ' + captions.length;
  byId('edition').textContent = name;
}
for (const el of themes) el.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  current = el;
  display();
  if (matchMedia('(max-width:800px)').matches) byId('viewer').scrollIntoView({block:'nearest'});
});
for (const [id,delta] of [['next',1],['prev',-1]]) byId(id).addEventListener('click',()=>{
  page = (page - 1 + delta + captions.length) % captions.length + 1;
  display();
});
document.querySelector('.controls').hidden = false;
display();

for (const button of document.querySelectorAll('.copy')) {
  button.hidden = false;
  button.addEventListener('click',async()=>{
    const source = button.closest('.snippet').lastElementChild;
    try {
      await navigator.clipboard.writeText(source.textContent);
      button.textContent = 'Copied';
      byId('feedback').textContent = 'Copied to clipboard';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(source);
      button.textContent = 'Selected';
      byId('feedback').textContent = 'Text selected. Copy with your keyboard or device menu.';
    }
    setTimeout(()=>{button.textContent='Copy';byId('feedback').textContent='';},2200);
  });
}
