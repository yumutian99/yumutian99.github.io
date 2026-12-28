'use strict';
const $=s=>document.querySelector(s);
const home=!!$('#entries');
$('#mode').onclick=()=>{
  const root=document.documentElement;
  root.dataset.mode=root.dataset.mode==='dark'?'light':'dark';
  try{localStorage.setItem('mode',root.dataset.mode)}catch(e){}
};
$('#find').onclick=()=>{
  if(home&&location.hash==='#search') $('#query').focus();
  else location.href='index.html#search';
};
$('#up').onclick=e=>{e.preventDefault();window.scrollTo(0,0)};
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target.tagName!=='INPUT'){
    e.preventDefault();$('#find').click();
  }
  if(home&&e.key==='Escape'&&location.hash==='#search') location.hash='';
});
if(home){
  const rows=Array.from(document.querySelectorAll('.row'));
  const cats=[...new Set(rows.map(r=>r.dataset.category))];
  const tags=r=>r.dataset.tags.split(',').filter(Boolean);
  const allTags=[...new Set(rows.flatMap(tags))];
  const names={home:'最新文章',archive:'文章归档',tags:'文章标签',search:'搜索文章',about:'关于'};
  const query=$('#query');
  function buttons(id,labels,selected,click){
    $(id).replaceChildren(...['全部',...labels].map((label,i)=>{
      const b=document.createElement('button');
      b.textContent=label;
      b.setAttribute('aria-pressed',i===0?!selected:label===selected);
      b.onclick=()=>click(i===0?'':label);
      return b;
    }));
  }
  function show(test){
    rows.forEach(row=>{row.hidden=!test(row)});
    $('#empty').hidden=rows.some(row=>!row.hidden);
  }
  query.oninput=()=>{
    const term=query.value.trim().toLowerCase();
    show(row=>(row.textContent+row.querySelector('template').content.textContent).toLowerCase().includes(term));
  };
  $('#close').onclick=()=>location.hash='';
  function render(){
    const [key,param]=location.hash.slice(1).split('/');
    const tab=Object.hasOwn(names,key)?key:'home';
    let value='';
    try{value=decodeURIComponent((param||'').replace(/\+/g,' '))}catch(e){}
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.dataset.tab===tab) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    $('#intro').hidden=tab!=='home';
    $('#collection').hidden=tab==='about';
    $('#about').hidden=tab!=='about';
    $('#filters').hidden=tab!=='home';
    $('#topics').hidden=tab!=='tags';
    $('#searchbox').hidden=tab!=='search';
    $('#section').textContent=names[tab];
    $('#entries').classList.toggle('archive',tab==='archive');
    if(tab==='home'){
      const select=c=>{
        buttons('#filters',cats,c,select);
        show(r=>!c||c===r.dataset.category);
      };
      select('');
    }else if(tab==='tags'){
      buttons('#topics',allTags,value,t=>location.hash=t?'tags/'+encodeURIComponent(t):'tags');
      show(r=>!value||tags(r).includes(value));
    }else if(tab==='search'){query.value='';query.oninput();query.focus()}
    else show(()=>true);
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',render);
  render();
}
