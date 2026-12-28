'use strict';
const $=s=>document.querySelector(s);
const home=!!$('#entries');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const conn=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
if(reduce||(conn&&(conn.saveData||/^(slow-)?2g$/.test(conn.effectiveType||'')))) document.documentElement.classList.add('lite');
const themeMeta=document.querySelector('meta[name="theme-color"]');
function syncThemeColor(){if(themeMeta) themeMeta.content=document.documentElement.dataset.mode==='dark'?'#0d3637':'#c9e5e4'}
syncThemeColor();
async function copyText(text){
  try{await navigator.clipboard.writeText(text);return true}catch(e){}
  const area=document.createElement('textarea');
  area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  area.remove();return ok;
}
const head=$('.site-head'),totop=$('#totop'),progress=$('#progress');
const toTop=()=>window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
if(totop) totop.onclick=toTop;
function updateScroll(){
  const y=window.scrollY||0;
  if(head) head.classList.toggle('scrolled',y>8);
  if(totop) totop.classList.toggle('show',y>360);
  if(progress&&!progress.hidden){
    const max=document.documentElement.scrollHeight-window.innerHeight;
    progress.style.width=(max>0?Math.min(100,Math.max(0,y/max*100)):0)+'%';
  }
}
window.addEventListener('scroll',updateScroll,{passive:true});
window.addEventListener('resize',updateScroll);
updateScroll();
$('#mode').onclick=()=>{
  const root=document.documentElement;
  root.dataset.mode=root.dataset.mode==='dark'?'light':'dark';
  try{localStorage.setItem('mode',root.dataset.mode)}catch(e){}
  syncThemeColor();
};
$('#find').onclick=()=>{
  if(!home){location.href='index.html#search';return}
  if(location.hash==='#search') $('#query').focus();
  else location.hash='#search';
};
$('#up').onclick=e=>{e.preventDefault();toTop()};
document.addEventListener('keydown',e=>{
  const typing=e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'||e.target.isContentEditable;
  if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!typing){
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
  const chips=$('#herochips');
  if(chips){
    chips.hidden=false;
    chips.replaceChildren(...[rows.length+' 篇文章',cats.length+' 个分类',allTags.length+' 个标签'].map(label=>{
      const chip=document.createElement('span');
      chip.textContent=label;
      return chip;
    }));
  }
  function buttons(id,labels,selected,click,match){
    const items=[{value:'',label:'全部'},...labels.map(label=>({value:label,label}))];
    $(id).replaceChildren(...items.map(({value,label})=>{
      const b=document.createElement('button');
      b.dataset.value=value;
      b.textContent=label;
      const n=document.createElement('span');
      n.className='count';
      n.textContent=value?rows.filter(r=>match(value,r)).length:rows.length;
      b.append(n);
      b.setAttribute('aria-pressed',value===selected);
      b.onclick=()=>click(value);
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
        buttons('#filters',cats,c,select,(v,r)=>v===r.dataset.category);
        show(r=>!c||c===r.dataset.category);
      };
      select('');
    }else if(tab==='tags'){
      buttons('#topics',allTags,value,t=>location.hash=t?'tags/'+encodeURIComponent(t):'tags',(v,r)=>tags(r).includes(v));
      show(r=>!value||tags(r).includes(value));
    }else if(tab==='search'){query.value='';query.oninput();query.focus()}
    else show(()=>true);
    window.scrollTo(0,0);
    updateScroll();
  }
  window.addEventListener('hashchange',render);
  render();
}else{
  const content=$('.body'),readtime=$('#readtime');
  if(content){
    if(readtime){
      const length=content.textContent.replace(/\s+/g,'').length;
      readtime.textContent='约 '+Math.max(1,Math.round(length/400))+' 分钟';
      readtime.hidden=false;
    }
    content.querySelectorAll('a[href^="http"]').forEach(a=>{a.target='_blank';a.rel='noopener'});
    content.querySelectorAll('pre').forEach(pre=>{
      const button=document.createElement('button');
      button.type='button';button.className='copy';button.textContent='复制';button.setAttribute('aria-label','复制代码');
      button.onclick=async()=>{
        const code=pre.querySelector('code')||pre;
        const ok=await copyText(code.innerText);
        button.textContent=ok?'已复制':'复制失败';button.classList.toggle('ok',ok);
        setTimeout(()=>{button.textContent='复制';button.classList.remove('ok')},1600);
      };
      pre.append(button);
    });
    const toc=$('#toc'),heads=[...content.querySelectorAll('h2')];
    if(toc&&heads.length>=2){
      const label=document.createElement('b'),list=document.createElement('ol');
      label.textContent='目录';
      heads.forEach((heading,index)=>{
        if(!heading.id) heading.id='sec-'+(index+1);
        const li=document.createElement('li'),link=document.createElement('a');
        link.href='#'+heading.id;link.textContent=heading.textContent;
        li.append(link);list.append(li);
      });
      toc.append(label,list);toc.hidden=false;
      if('IntersectionObserver' in window){
        const links=[...list.querySelectorAll('a')];
        const mark=id=>links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+id));
        mark(heads[0].id);
        const observer=new IntersectionObserver(entries=>{
          entries.forEach(entry=>{if(entry.isIntersecting)mark(entry.target.id)});
        },{rootMargin:'-110px 0px -68% 0px'});
        heads.forEach(heading=>observer.observe(heading));
      }
    }
  }
  if(progress){
    progress.hidden=false;
    updateScroll();
  }
}
