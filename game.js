(()=>{
'use strict';
const $=id=>document.getElementById(id),V=Village,$$=q=>document.querySelectorAll(q);
const view=$('view'),root=$('game'),hud=$('hud'),bottom=$('bottom'),veil=$('veil'),panel=$('panel'),world=$('world');
const STORAGE='linjia.12n.v3', reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let state=V.fresh(),undo=[],mode='',photo=-1,slide=0,toastTimer,prevFocus,clock=0,lastFrame=-1,zoomX,zoomY,y0,x0,pan=0,coords,paused=false,prior=null,transition=0,sceneKey='',atmosphere,canSave=true;
try{let saved=JSON.parse(localStorage.getItem(STORAGE));if(saved?.s?.v===3&&saved.s.day>=1&&saved.s.day<=12){state=saved.s;undo=saved.undo||[]}}catch(e){canSave=false}
const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify({s:state,undo}))}catch(e){canSave=false}};
const model=()=>V.plan(state),dayText=()=> '第'+V.numerals[state.day]+'日';
const showName=['粮食','清水','木柴','积分','灯火'],ico=['rice','water','wood','coin','light'];
const path={
off:'<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6"/>',
on:'<path d="M11 4 6 9H3v6h3l5 5zM15 8c3 2 3 6 0 8M18 5c5 4 5 10 0 14"/>',
book:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-4-2-10 1-5-3-10-1zM12 6v14M5 9l4 .5M5 13l4 .5M15 9.5l4-.5M15 13.5l4-.5"/>',
camera:'<path d="M4 6h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/><path d="M18 9h.6"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',
back:'<path d="m8 4-5 5 5 5M4 9h10a6 6 0 0 1 0 12h-3"/>',
full:'<path d="M9 3H3v6m12-6h6v6m0 6v6h-6M3 15v6h6"/>',
};
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path[key]+'</svg>';
const button=(cmd,label,cls='',disabled=false,extra='')=>'<button type="button" class="'+cls+'" data-do="'+cmd+'" '+(disabled?'disabled':'')+' '+extra+'>'+label+'</button>';
const tool=(cmd,key,label)=>button(cmd,icon(key),'tool',false,'data-tip="'+label+'" aria-label="'+label+'"');
function tools(){
 $('tools').innerHTML=tool('sound',Score.on?'on':'off',Score.on?'关闭声音':'打开声音')+tool('journal','book','村志与玩法')+tool('photo','camera','拍张明信片')+(document.fullscreenEnabled&&innerWidth>980?tool('full','full',document.fullscreenElement?'退出全屏':'全屏'):'');
}
function notice(msg,ms=2300){clearTimeout(toastTimer);let el=$('notice');el.textContent=msg;el.classList.toggle('pop',!!msg);if(msg)toastTimer=setTimeout(()=>el.classList.remove('pop'),ms)}
function float(x,y,msg){
let el=document.createElement('div');el.className='float';el.textContent=msg;el.style.left=Math.min(innerWidth-63,Math.max(62,x0+x*zoomX))+'px';el.style.top=Math.min(innerHeight-100,Math.max(130,y0+y*zoomY))+'px';world.appendChild(el);setTimeout(()=>el.remove(),1280)
}
function openPanel(title,body,extra='',wide=false,kind=''){
 if(veil.hidden)prevFocus=document.activeElement;
 notice('');mode=kind;veil.hidden=false;panel.className='plate panel'+(wide?' wide':'');
 panel.innerHTML='<div class="panelHead"><h2 id="modalTitle">'+title+'</h2>'+extra+tool('close','close','关闭')+'</div>'+body;
 panel.scrollTop=0;hud.inert=true;$('zones').inert=true;panel.querySelector('button')?.focus({preventScroll:true});
}
function closePanel(){mode='';veil.hidden=true;hud.inert=false;$('zones').inert=false;if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true})}
const cost=(need,title='今夜消耗')=>'<div class="costLine">'+title+need.map((v,i)=>'<span>'+Pixel(ico[i])+V.names[i]+' '+v+'</span>').join('')+'</div>';
function resources(){
 let p=model(),s=state,night=s.phase!=='day',temperature=String(p.temp).replace('-','−')+'°C';
 $('date').innerHTML='第 '+s.day+' / 12 '+(night?'夜':'日')+'<span></span>'+Pixel(p.season>1?'ice':night?'light':'sun')+p.sky+' '+temperature;
 $('supplies').innerHTML=[...s.r,s.lights].map((v,i)=>{
 let tip=i<3?(night?'今夜已消耗 '+p.need[i]+' '+V.names[i]:'入夜扣除 '+p.need[i]+' '+V.names[i]):i===3?'用完今天的行动，获得 2 积分':'守到第十二夜，保住十二户灯火';
 return '<div class="stat '+(!night&&v<p.need[i]?'danger':'')+'" data-tip="'+tip+'" aria-label="'+showName[i]+v+'，'+tip+'">'+Pixel(ico[i])+'<small>'+showName[i]+(i<3&&!night&&p.need[i]?'<em>−'+p.need[i]+'</em>':'')+'</small><strong>'+v+(i===4?'<span>/12</span>':'')+'</strong></div>'}).join('');
}
function actionCount(){
let total=state.day===6&&state.flags.neighbor?3:2;
return '<span class="ap">今日行动 '+Array.from({length:total},(_,i)=>'<i class="gem '+(i>=state.ap?'empty':'')+'"></i>').join('')+button('back',icon('back'),'back',!undo.length,'aria-label="撤回上一步" title="撤回上一步"')+'</span>'
}
function talk(who,text,sub='',title=who,buttons=''){
 return '<div class="plate talk"><div class="head">'+Pixel(who)+'</div><div class="copy"><div class="byline"><b>'+title+'</b>'+sub+'</div><p>'+text+'</p></div>'+buttons+'</div>'
}
function render(){
 let s=state,p=model();resources();tools();bottom.className=s.phase;
 if(s.phase==='day'){
 let [who,line]=V.dialogues[s.day-1];
 if(s.day===2&&s.flags.spring)line='老井里没水，婆婆却带我在山背后找到了泉眼。昨天送出去的水，今天又回来了。';
 if(s.day===8&&s.flags.quilt)line='你换来的被子可真暖和。昨晚烧了一半的柴，到今早还剩下一截。';
 let act=V.jobs.map((x,i)=>button('job'+i,Pixel(['rice','pail','wood'][i])+'<span>'+x+'<span class="gain">+'+p.gain[i]+'</span></span>','work',s.ap===0,'data-zone="'+i+'" aria-label="'+x+'，获得'+p.gain[i]+V.names[i]+'"')).join('');
 bottom.innerHTML=talk(who,line,actionCount())+'<div class="actionGroup">'+act+button('shop',Pixel('store')+'<span>商城</span>','work shop',false,'data-zone="3"')+button('sleep',Pixel('moon')+'<span>入夜</span>','primary next '+(!s.ap?'ready':''))+'</div>';
 }else if(s.phase==='night'){
 let n=V.plan(s,s.day+1),d=s.last,headline=d.loss?d.loss+' 户暂住祠堂':s.lights===12?'十二户都亮着灯':s.lights+' 户亮着灯';
 let line=d.loss?'物资不够，他们先搬到祠堂取暖。明天可以去商城换灯油，接他们回家。':s.day===1?'林宇哥，今晚的灯都亮了。明天记得用完两次行动，商城会多给咱们两个积分。':s.day===6?'你听，风声停了。桥栏上落了一层白，明早出门多穿一件。':s.day===11?'明天就是除夕了。林宇哥，要是只能许一个愿望，你想好要许什么了吗？':(s.last.label?'“'+s.last.label+'。” 我把这件事也写进村志里了。':'米缸盖好了，井绳也收起来了。')+'明天要备下 '+n.need[0]+' 粮、'+n.need[1]+' 水、'+n.need[2]+' 柴。';
 bottom.innerHTML=talk('石头',line,'<span class="nextCost">明日 · '+n.sky+' '+n.temp+'°C</span>',headline)+button('next',Pixel('sun')+'<span>天亮</span>','primary next ready')
 }else{
 let [heading,line]=V.ending(s);
 bottom.innerHTML=talk('石头',line,'<span class="nextCost">终章 · '+s.lights+' 户亮灯</span>',heading,'<div class="panelActions">'+button('photo','题字留念','primary')+button('restart','再守一村','flat')+'</div>')
 }
 zones();resize();applyScene()
}
const area=[[115,270,116,39],[430,254,52,55],[658,269,70,46],[157,214,72,48],[457,282,18,16]];
function zones(){
 $('zones').innerHTML=state.phase!=='day'||photo>=0?'':area.map(([x,y],i)=>button(i===4?'cat':i===3?'shop':'job'+i,'<span>'+['稻田 · 收粮','村井 · 打水','柴场 · 拾柴','系统商城','摸摸橘猫'][i]+'</span>','zone',i<3&&!state.ap,'tabindex="-1" aria-label="'+['稻田收粮','井边打水','柴场拾柴','系统商城','摸摸橘猫'][i]+'"')).join('');
 document.querySelectorAll('.work').forEach(e=>{for(let action of ['mouseenter','mouseleave'])e.addEventListener(action,()=>$('zones').children[e.dataset.zone]?.classList.toggle('lit',action==='mouseenter'&&!e.disabled))})
}
function resize(){
 let w=innerWidth,h=innerHeight,mobile=w<=h;
 let yB=photo>=0?h*.88:bottom.getBoundingClientRect().top;
 let topBar=photo>=0?0:document.querySelector('header').getBoundingClientRect().bottom;
 if(!mobile){y0=Math.min(0,Math.round((yB-w/720*332)*.12));y0=Math.max(y0,-h*.056);zoomY=(yB-y0+6)/323;zoomX=Math.max(w/720,zoomY*.83)}
 else{y0=photo>=0?0:Math.max(0,Math.round(topBar-34));zoomY=(yB-y0+12)/318;zoomX=Math.max(w/720,zoomY*.91)}
 zoomY=Math.max(.55,zoomY);
 let range=Math.max(0,720*zoomX-w);
 let center=w*.5-(mobile?311:360)*zoomX;
 x0=Math.round(Math.max(-range,Math.min(0,center+pan)));
 Object.assign(view.style,{width:Math.round(720*zoomX)+'px',height:Math.round(405*zoomY)+'px',left:x0+'px',top:y0+'px'});
 [...$('zones').children].forEach((z,i)=>{let [x,y,a,b]=area[i];Object.assign(z.style,{left:x0+x*zoomX+'px',top:y0+y*zoomY+'px',width:Math.max(24,a*zoomX)+'px',height:Math.max(26,b*zoomY)+'px'})})
}
function applyScene(){
 let s=state,art=photo<0||photo===0?{heat:state.day===3,season:model().season,night:s.phase!=='day',end:s.phase==='end'&&s.lights>0}:
 [{},{season:0,night:false},{season:2,night:false},{season:2,night:true,end:true}][photo];
 atmosphere={...art,lights:s.lights,pump:s.flags.pump,shed:s.flags.shed,quilt:s.flags.quilt};
 let key=JSON.stringify(atmosphere);
 if(key!==sceneKey){
 if(sceneKey&&!reduced){prior=Land.surface();prior.getContext('2d').drawImage(view,0,0);transition=performance.now()}
 sceneKey=key;Score.setNight(art.night,art.season>1);lastFrame=-1000;
 }
}
function tick(t){requestAnimationFrame(tick);if(document.hidden||paused)return;
 if(t-lastFrame<(reduced?250:1000/30)-1)return;
 clock+=Math.max(0,Math.min(.09,(t-lastFrame)/1000));lastFrame=t;
 Land.draw(view,reduced?0:clock,atmosphere);
 if(prior){let u=(t-transition)/650;if(u>=1)prior=null;else {let ctx=view.getContext('2d');ctx.globalAlpha=Math.min(1,1-u);ctx.drawImage(prior,0,0);ctx.globalAlpha=1}}
}
function checkpoint(){undo.push(JSON.parse(JSON.stringify(state)));if(undo.length>11)undo.shift()}
function takeJob(i){
 if(!state.ap||state.phase!=='day')return;
 checkpoint();let n=model().gain[i];V.job(state,i);Score.fx(i);save();render();let [x,y]=area[i];
 float(x,y-13,showName[i]+' +'+n);
 if(!state.ap)notice('今日派工完成，积分 +2',1700)
}
function shop(bought=''){
 let arr=V.stock.map(([key,title,desc,img,price])=>{
 let done=state.flags[key]||key==='relight'&&state.lights===12;
 return '<div class="goods">'+Pixel(img)+'<div class="details"><b>'+title+'</b><small>'+desc+'</small></div>'+button('buy-'+key,done?(key==='relight'?'灯已齐':'已装好'):price+' 积分',!done&&state.r[3]>=price?'primary':'flat',done||state.r[3]<price)+'</div>'
 }).join('');
 openPanel('系统商城','<p class="hint">'+(bought?'已换取'+bought+'，效果立即生效。':'购物不消耗行动。用完当日行动，获得 2 积分。')+'</p>'+arr,'<span>'+Pixel('coin')+state.r[3]+' 积分</span>',false,'shop')
}
function sleep(){
 if(state.phase!=='day')return;
 if(state.ap){openPanel('天还没黑','<p>今天还能行动 <em>'+state.ap+' 次</em>。现在入夜会放弃剩余行动和 2 积分奖励。</p>'+cost(model().need)+'<div class="panelActions">'+button('advance','仍然入夜','flat')+button('close','再忙一会儿','primary')+'</div>');return}
 advance()
}
function advance(){
 let e=V.events[state.day],f=V.forecast(state);
 if(e){
 let choices=e.alt.map((a,i)=>{
 let v=V.forecast(state,a),result=v.ok?(v.loss?v.loss+' 户缺物资':v.lights+' 户亮灯'):'物资不足';
 return button('choose-'+i,'<span><b>'+a[0]+'</b><small>'+a[1]+'</small></span><strong class="'+(v.loss?'danger':'amber')+'">'+result+'</strong>','choice',!v.ok)
 }).join('');
 openPanel(e.name,'<div class="evt">'+Pixel(e.who)+'<div><b>'+e.who+'</b><p>'+e.text+'</p></div></div>'+cost(state.r.slice(0,3),'当前库存')+cost(model().need,'今夜所需')+choices+'<div class="panelActions">'+button('close','先回村里','flat')+'</div>','<span>第'+V.numerals[state.day]+'夜</span>',true,'event');return
 }
 if(f.loss){
 let deficit=f.deficit.map((v,i)=>v?v+' '+V.names[i]:'').filter(Boolean).join('、');
 openPanel('还有人家缺物资','<p>今晚还差 <em>'+deficit+'</em>。如果现在入夜，<em>'+f.loss+' 户</em>要搬去祠堂，家里的灯会暂时熄灭。可以先去商城看看。</p><div class="panelActions">'+button('settle','照常入夜','flat')+button('shop','去商城','primary')+'</div>');
 return
 }
 goNight()
}
function goNight(i){
 if(!V.settle(state,i))return; document.querySelectorAll('.float').forEach(e=>e.remove());
 closePanel();undo=[];save();render();Score.fx(state.phase==='end'?6:5);notice('');
}
function morning(){
 if(!V.morning(state))return;
 save();render();Score.fx(4);
 if(state.special)notice(state.special,3600);else if(state.day===2&&state.r[3]>=5)notice('现在可以去商城换一台手压水泵了',3200);
}

function journal(){
 let s=state,p=model(),n=s.day<12?V.plan(s,s.day+1):null;
 let log=s.history.slice().reverse().map(r=>'<div><span>第'+r.d+'日</span>'+r.txt+'</div>').join('');
 let desc='<p class="rule"><strong>大乾 · 青州府 · 林家村</strong></p><p class="rule">你是林宇。车祸后，你带着外卖箱穿越到了古代。十二天后就是除夕。让村里十二户人家的灯，陪你一起亮到那天。</p>'+
 '<p class="rule"><strong>白天</strong>　点收粮、打水或拾柴，也能点村中对应的地方。每天两次，可重复。用完行动得 2 积分。商城里的水泵、薄膜与棉被一直有效。</p>'+
 '<p class="rule"><strong>入夜</strong>　先处理村里的事，再按顶部的数字扣除物资。村外是咸水河，清水要从井里打。每缺 1 至 3 份，就有一户搬到祠堂。灯油能接人回家。灯全灭时，故事提前结束。</p>'+
 '<p class="rule"><strong>天候</strong>　前三日大旱，第七日落雪，第十日风雪加剧。趁天暖多收粮，入冬前记得备柴。</p>'+
 cost(p.need,'今日 · '+p.sky)+(n?cost(n.need,'明日 · '+n.sky):'')+
 (log?'<div class="log">'+log+'</div>':'')+'<div class="hint">'+(canSave?'进度自动保存在当前浏览器。':'此环境仅支持本次游玩。')+(innerWidth>850?'数字键 1–3 派工，M 打开商城，空格切换昼夜。':'横向拖动画面可以看村子的两边。')+'</div><div class="panelActions">'+button('restart','重新开始','flat')+button('close','回到村里','primary')+'</div>';
 openPanel('林家村志',desc,'<span>'+s.day+' / 12 日</span>',true,'journal')
}
function restart(){openPanel('重走十二夜','<p>重新开始后，这一局的村志和物资会清空。想留下纪念，可以先拍一张村里的明信片。</p><div class="panelActions">'+button('reset','确认重开','flat')+button('close','继续这一局','primary')+'</div>')}
function photoMode(idx=0){
 photo=idx;hud.hidden=true;$('photo').hidden=false;notice('');pan=0;
 $('photo').innerHTML=button('photoExit',icon('close')+' 返回','flat photoExit')+'<div id="caption"></div><div class="plate photoBar">'+['此刻','秋日','初雪','灯夜'].map((t,i)=>button('scene'+i,t,'flat '+(photo===i?'current':''))).join('')+'<input id="wish" maxlength="12" aria-label="为明信片题字" placeholder="题一句话，最多十二字">'+button('postcard','保存图片','primary')+'</div>';
 $('wish').value=state.wish||'';caption();$('wish').oninput=()=>{state.wish=$('wish').value;save();caption()};
 zones();applyScene();resize();
}
function phrase(){return state.wish?.trim()||(state.phase==='end'?V.ending(state)[0]:'一村灯火')}
function caption(){let cap=$('caption');cap.textContent=phrase();let sub=document.createElement('span');sub.textContent='青州府 · 林家村 · '+['第'+V.numerals[state.day]+(state.phase==='day'?'日':'夜'),'秋日','初雪','灯夜'][photo];cap.appendChild(sub)}
function photoExit(){photo=-1;$('photo').hidden=true;hud.hidden=false;pan=0;render()}
function post(){
 let framed=Land.surface();Land.draw(framed,clock,atmosphere);
 let c=Land.surface(2160,1215),m=c.getContext('2d');m.imageSmoothingEnabled=false;m.drawImage(framed,0,0,c.width,c.height);
 let grad=m.createLinearGradient(0,0,0,360);grad.addColorStop(0,'#090b21bd');grad.addColorStop(1,'#090b2100');m.fillStyle=grad;m.fillRect(0,0,2160,360);
 m.fillStyle='#191829';m.fillRect(0,1065,2160,150);
 m.fillStyle='#e4ad60';m.fillRect(0,1065,2160,4);
 m.save();m.shadowColor='#29192e';m.shadowOffsetY=7;m.shadowBlur=9;m.fillStyle='#fff2c7';m.font='108px STXingkai,"华文行楷","Kaiti SC",KaiTi,serif';m.fillText(phrase(),102,171,1640);
 m.restore();m.fillStyle='#b62c22';m.fillRect(1952,78,80,132);m.fillStyle='#ffebbe';m.font='bold 53px KaiTi,serif';m.fillText('大',1966,136);m.fillText('乾',1966,192);
 m.font='bold 43px KaiTi,serif';m.fillStyle='#ffdd94';m.fillText('一村灯火   /   青州府 · 林家村',99,1152);
 m.textAlign='right';m.fillStyle='#fff0c9';m.font='36px "Microsoft YaHei",sans-serif';m.fillText('第'+V.numerals[state.day]+'日     ·     '+state.lights+' 户亮灯     ·     '+(state.phase==='end'?V.ending(state)[0]:['村中一刻','金秋','初雪','灯夜'][photo]),2052,1152);
 c.toBlob(blob=>{if(!blob){notice('当前浏览器无法导出图片');return}let a=document.createElement('a'),url=URL.createObjectURL(blob);a.download='一村灯火-第'+state.day+'日.png';a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);notice('明信片已生成 · 2160 × 1215')},'image/png')
}
async function doAction(cmd){
 if(cmd==='close'){closePanel();return}
 if(cmd==='sound'){let before=Score.on,on=await Score.toggle();tools();notice(on?'《回家》· 已开启配乐':before?'已关闭声音':'当前环境未能开启声音',1600);return}
 if(cmd==='full'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){notice('当前窗口不支持全屏')};return}
 if(cmd==='photo'){photoMode();return}
 if(cmd==='photoExit'){photoExit();return}
 if(cmd.startsWith('scene')){photoMode(+cmd.slice(-1));return}
 if(cmd==='postcard'){post();return}
 if(cmd==='journal'){journal();return}
 if(cmd==='restart'){restart();return}
 if(cmd==='reset'){state=V.fresh();undo=[];pan=0;closePanel();save();render();Score.fx(4);return}
 if(cmd==='next'){morning();return}
 if(state.phase!=='day')return;
 if(cmd==='cat'){
 if(state.catDay===state.day){notice('橘猫翻了个身，又睡着了。');return}
 checkpoint();let k=V.pet(state);if(k!==false){Score.fx(3);save();render();notice('橘猫领你找到了'+showName[k]+'，'+V.names[k]+' +1')}return}
 if(cmd==='shop'){shop();return}
 if(cmd.startsWith('buy-')){
 let key=cmd.slice(4);checkpoint();
 if(V.purchase(state,key)){let top=panel.scrollTop;save();render();Score.fx(3);shop(V.stock.find(q=>q[0]===key)[1]);panel.scrollTop=top}
 else undo.pop();return}
 if(cmd==='back'&&undo.length){state=undo.pop();save();render();notice('已撤回上一步',1200);return}
 if(cmd.startsWith('job'))takeJob(+cmd.slice(-1));
 if(cmd==='sleep')sleep();if(cmd==='advance')advance();
 if(cmd.startsWith('choose-'))goNight(+cmd.slice(-1));if(cmd==='settle')goNight();
}
let drag=null,moved=false;
world.addEventListener('pointerdown',e=>{drag={x:e.clientX,offset:x0};moved=false});
window.addEventListener('pointermove',e=>{if(!drag||720*zoomX<=innerWidth+1)return;let dx=e.clientX-drag.x;if(Math.abs(dx)>6)moved=true;if(!moved)return;
 let center=innerWidth*.5-(innerWidth<=innerHeight?311:360)*zoomX;
 pan=Math.max(innerWidth-720*zoomX,Math.min(0,drag.offset+dx))-center;resize()
});
window.addEventListener('pointerup',()=>{drag=null});window.addEventListener('pointercancel',()=>{drag=null});
root.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(el&&!el.disabled){if(el.classList.contains('zone')&&moved)return;doAction(el.dataset.do)}});
veil.addEventListener('click',e=>{if(e.target===veil)closePanel()});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!veil.hidden)closePanel();else if(photo>=0)photoExit();return}
 if(!veil.hidden){
 if(e.key==='Tab'){let arr=[...panel.querySelectorAll('button:not(:disabled)')];if(e.shiftKey&&document.activeElement===arr[0]){arr.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===arr.at(-1)){arr[0].focus();e.preventDefault()}}return}
 if(photo>=0||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 let cmd=({'1':'job0','2':'job1','3':'job2','m':'shop','z':'back','j':'journal','p':'photo',' ':state.phase==='day'?'sleep':'next'})[e.key.toLowerCase()];
 if(cmd){e.preventDefault();doAction(cmd)}
});
window.addEventListener('resize',()=>{tools();resize()});
document.addEventListener('fullscreenchange',()=>{tools();resize()});
render();requestAnimationFrame(tick);
})();
