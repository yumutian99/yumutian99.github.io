/* Original landscape illustrations. Each scene is drawn at the display size. */
(()=>{
function paint(el){
  const w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(devicePixelRatio||1,2);
  el.width=w*scale;el.height=h*scale;
  const c=el.getContext('2d'),scene=el.dataset.scene;
  c.scale(scale,scale);
  let seed=1327;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const hero=!!el.closest('.hero'),slim=hero&&w<720;
  const night=scene==='night',sea=scene==='sea',autumn=scene==='fall';
  const unit=Math.min(w/1.65,h),u=unit/300;
  function rect(x,y,a,b,fill){c.fillStyle=fill;c.fillRect(x,y,a,b)}
  function dot(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function poly(p,col,line=0){
    c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(line){c.strokeStyle=col;c.lineWidth=line;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function gradient(x,y,a,b,colors){
    const g=c.createLinearGradient(x,y,a,b);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  rect(0,0,w,h,gradient(0,0,0,h,night?['#102740','#436484','#edab83']:sea?['#6db3bf','#ffedd1','#f5c688']:['#f2d2a5','#ffebc9','#f6b574']));
  if(night)for(let i=0;i<105;i++)dot(rand()*w,rand()*h*.56,(rand()+.4)*u,'#fff5d9');
  const sx=w*(hero?.745:sea?.29:.68),sy=h*(slim?.5:.298);
  dot(sx,sy,(night?28:39)*u,night?'#ffedbc':sea?'#fff3c7':'#ee814b');
  if(night)dot(sx-12*u,sy-8*u,25*u,'#27425f');
  for(let i=0;i<22;i++){
    const x=w*rand(),y=h*(.075+rand()*.38),a=(20+rand()*92)*u;
    poly([[x-a,y],[x-a*.32,y-u*2],[x,y-u*4],[x+a*.21,y-u*3],[x+a,y]],night?'#ffffff11':'#fff7dd88');
  }
  const colors=night?['#637687','#334e68','#203c54','#142c43','#102237']:autumn?['#eab274','#d98950','#be6235','#803e29','#492f28']:sea?['#90b3ae','#638f8d','#457475','#255760','#183d49']:['#d9b287','#c18b61','#86947a','#476e5d','#204f46'];
  function tree(x,y,s,col){
    rect(x-s*.028,y-s*.76,s*.056,s*.82,col);
    for(let i=0;i<5;i++){
      const Y=y-s*(1-i*.15),r=s*(.072+i*.03);
      poly([[x,Y],[x-r,Y+s*.32],[x,Y+s*.28],[x+r,Y+s*.32]],col);
    }
  }
  for(let k=0;k<5;k++){
    if(sea&&k>1)break;
    const ridge=x=>{
      let t=x/w;
      let m=Math.sin(13*t+k*4.7)*.062+Math.sin(27*t+k)*.04+Math.sin(53*t+k*2)*.018+Math.sin(137*t)*.007;
      return h*(.43+.108*k+m+(slim?.133:0)+(hero?.33*Math.max(0,1-t*1.38):0)-(t>.78?(t-.78)*(.33+k*.1):0));
    };
    const path=[[0,h]];
    for(let x=0;x<=w+2;x+=2)path.push([x,ridge(x)+rand()*u*3]);
    poly([...path,[w,h]],colors[k]);
    if(k>1)for(let i=0;i<w*1.25;i++){
      const x=rand()*w;
      tree(x,ridge(x)+u*5,u*(3+rand()*(k-1)*6),colors[k]);
    }
  }
  if(sea){
    rect(0,h*.55,w,h*.45,gradient(0,h*.55,0,h,['#88baba','#216779']));
    for(let i=0;i<110;i++)rect(rand()*w,h*(.57+rand()*.42),rand()*w*.13,u,'#ffedc477');
    poly([[w*.36,h],[w*.55,h*.81],[w*.67,h*.8],[w*.72,h*.72],[w,h*.64],[w,h]],colors[4]);
    c.save();c.translate(w*.76,h*.775);c.scale(u,u);
    poly([[-15,0],[-9,-100],[9,-100],[15,0]],'#fff0cf');
    rect(-12,-69,24,20,'#c85433');rect(-14,-100,28,6,'#243940');
    rect(-9,-119,18,19,'#ffcc69');poly([[-16,-119],[0,-133],[16,-119]],'#be4631');
    rect(-3,-32,6,10,'#253539');c.restore();
  }else{
    const x=w*(hero?.794:.57),y=h*(slim?.86:.81);
    poly([[0,h],[x-w*.23,h],[x-w*.1,y+3*u],[x,y-2*u],[w,y-16*u],[w,h]],colors[4]);
    c.save();c.translate(x,y);c.scale(u,u);
    poly([[-35,1],[-35,-25],[-14,-48],[12,-26],[12,1]],'#ffe0ad');
    rect(10,-25,37,26,'#af623c');rect(24,-52,8,19,'#604433');
    poly([[-16,-50],[28,-50],[54,-24],[9,-24]],'#a3482a');
    poly([[-41,-23],[-15,-51],[11,-23]],'#623c2c',4);
    rect(-19,-19,10,20,'#774836');rect(-31,-17,7,10,'#f4a53f');
    for(let i=0;i<3;i++)rect(15+i*11,-17,7,10,'#ffcd6b');
    for(let i=0;i<7;i++)dot(29+Math.sin(i)*5,-55-i*5,i+2,'#fff1d466');
    c.restore();
    for(let i=0;i<38;i++){
      const a=w*(.9+rand()*.12);
      tree(a,h*(.82+.22*rand()),u*(35+rand()*115),night?'#0c1b30':autumn?'#422921':'#163f39');
    }
    tree(x-55*u,y+3*u,67*u,colors[4]);tree(x-80*u,y+8*u,45*u,colors[4]);
    poly([[x-8*u,y],[x+45*u,y+14*u],[x-18*u,h],[x-78*u,h],[x+29*u,y+15*u],[x-18*u,y]],night?'#47576a':'#d6a562');
  }
  for(const [a,b,s] of [[.555,.24,8],[.59,.19,6],[.62,.255,5],[.575,.29,4]]){
    const x=a*w,y=(b+(slim?.24:0))*h,r=s*u;
    poly([[x-r,y],[x-r*.45,y],[x,y+r*.36],[x+r*.4,y-r*.12],[x+r,y-r*.25]],night?'#ffdec1':'#374738',1.5*u);
  }
  if(hero)rect(0,0,w,h,slim?gradient(0,0,0,h*.79,['#faf0db','#faeddaee','#faedda00']):gradient(0,0,w*.7,0,['#faf1df','#faefdff5','#faeedbbb','#fff1d900']));
  const pixels=c.getImageData(0,0,el.width,el.height),d=pixels.data;
  for(let i=0;i<d.length;i+=4){
    const delta=(rand()-.5)*14;
    d[i]+=delta;d[i+1]+=delta;d[i+2]+=delta;
  }
  c.putImageData(pixels,0,0);
}
const observer=new ResizeObserver(items=>items.forEach(item=>paint(item.target)));
document.querySelectorAll('canvas[data-scene]').forEach(el=>observer.observe(el));
})();
