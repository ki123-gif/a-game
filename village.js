/* 一村灯火 · 十二个回合，所有数值与叙事可离线运行 */
const Village=(()=>{
'use strict';
const DAYS=[
[37,'秋旱',4,5,0,8,5,7],[39,'干热',4,7,0,8,5,7],[41,'大旱',4,8,0,8,4,7],
[36,'起风',4,7,1,8,5,7],[18,'霜降',4,5,2,7,6,7],[7,'北风',5,4,4,7,6,7],
[-2,'初雪',5,4,5,6,6,7],[-7,'小雪',6,4,6,6,6,6],[-12,'大雪',6,5,8,5,6,6],
[-18,'风雪',6,5,9,5,5,6],[-24,'极寒',7,5,10,4,5,5],[-19,'除夕',8,5,10,4,5,5]];
const names=['粮','水','柴','积分'],jobs=['收粮','打水','拾柴'],numerals=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
const events={
1:{name:'半瓢水',who:'石头',text:'柳婆婆把最后半瓢水让给了我。林宇哥，她说自己不渴，可她说话的时候，嘴唇都裂了。',alt:[
['给她送一罐水','水 −3 · 她记得老泉的位置',[0,-3,0,0],'spring',1],
['陪她去祠堂领水','系统奖励 2 积分',[0,0,0,2],'hall',0]]},
3:{name:'不发芽的谷子',who:'老猎户',text:'仓底还有一袋种谷。今夜下锅，能熬出一锅稠粥。留到雪天，就得靠你说的那层透明薄膜了。',alt:[
['藏一袋种谷','粮 −3 · 第七日起收粮多 2',[-3,0,0,0],'seed',1],
['开仓熬粥','粮 +5 · 今夜就能分给各家',[5,0,0,0],'porridge',0]]},
5:{name:'河对岸的炊烟',who:'石头',text:'河对岸有户人家，拿门板当柴烧。要是把咱们的柴送过去，明天他们就能过桥来帮忙。',alt:[
['捎一捆干柴过去','柴 −4 · 明天多一次行动',[0,0,-4,0],'neighbor',1],
['请他们来堂屋坐坐','他们送来 3 粮，添一锅热粥',[3,0,0,0],'supper',0]]},
7:{name:'雪里的脚印',who:'老猎户',text:'从县城回来的人迷了路。点起整条山道的灯，他们就能看清桥头。守在桥边，也许还能听见呼救。',alt:[
['点灯引路','柴 −4 · 他们会在第十天回来',[0,0,-4,0],'guide',1],
['留在桥边等人','系统奖励 3 积分',[0,0,0,3],'wait',0]]},
9:{name:'纸窗上的洞',who:'石头',text:'我把咱家的窗纸分了一半给阿杏。要不拿我的棉袄堵那个洞吧，我睡觉缩成一团，可暖和了。',alt:[
['用积分换一卷胶带','积分 −3 · 以后每晚少用 1 柴',[0,0,0,-3],'seal',1],
['把草帘钉在窗外','不花积分，收好他的棉袄',[0,0,0,0],'straw',0]]},
11:{name:'一张旧订单',who:'林宇',text:'我的外卖箱底下还压着一张订单。背面有人歪歪扭扭地写着「林家村，过桥第三户」。这回的收货人，竟是我。',alt:[
['请十二户都来吃年饭','粮 −5 · 再点亮两户灯',[-5,0,0,0],'table',1],
['和石头留在门口等','收下门前的 3 捆柴',[0,0,3,0],'door',0]]}
};
const stock=[
['pump','手压水泵','每次打水多得 3 水','water',5],
['shed','温室薄膜','每次收粮多得 3 粮','rice',6],
['quilt','保温棉被','每晚少用 2 柴','quilt',7],
['food','压缩饼干','立即获得 5 粮','food',4],
['water','密封水桶','立即获得 5 水','pail',4],
['wood','速燃木块','立即获得 5 柴','wood',4],
['relight','应急灯油','让祠堂里的一户人家回家点灯','light',4]
];
const dialogues=[
['石头','林宇哥，河水又苦又咸，井也快干了。你那只黄箱子里，还能变出水吗？'],
['林宇','昨天还在送外卖，今天得给十二户人家送水。好在这商城，真能换东西。'],
['石头','田里的泥裂得能塞进一只拳头。再热下去，连稻穗也要晒空了。'],
['老猎户','南山的雁往回飞了。趁路还好走，先备几捆过冬的柴。'],
['石头','林宇哥，快看我嘴边！哈一口气，跟灶台上的白烟一模一样。'],
['林宇','天黑得一天比一天早。今晚开始，灶里的火可不能断了。'],
['石头','下雪了！你说城里的孩子也会用两截树枝，给雪人做胳膊吗？'],
['老猎户','山路封了。你若还有积分，换床棉被吧，往后每晚都能省柴。'],
['石头','咱们挨家数一数炊烟。少了哪一缕，就先往哪家去。'],
['林宇','风刮得疼。今天谁也别逞强，再坚持三夜，咱们一起吃年饭。'],
['石头','林宇哥，明晚先别睡。我有一件东西，藏到现在都没敢给你看。'],
['石头','十二户，十二盏灯。你看，桥头是不是还空着一个挂灯的地方？']];
function fresh(){return {v:3,day:1,r:[7,6,4,3],ap:2,lights:12,phase:'day',flags:{},bond:0,buys:[],history:[],lost:0,visits:0,catDay:0,note:'',special:'',last:null,steps:[],wish:''}}
const season=d=>d<5?0:d<7?1:d<10?2:3;
function plan(s,day=s.day){
const row=DAYS[day-1],need=row.slice(2,5),gain=row.slice(5,8);
need[2]=Math.max(0,need[2]-(s.flags.quilt?2:0)-(s.flags.seal?1:0));
if(s.flags.shed)gain[0]+=3;
if(s.flags.pump)gain[1]+=3;
if(s.flags.seed&&day>=7)gain[0]+=2;
return {temp:row[0],sky:row[1],need,gain,season:season(day)}
}
function forecast(s,a){
const q={...s,flags:{...s.flags}},r=s.r.map((v,i)=>v+(a?a[2][i]:0));
if(a)q.flags[a[3]]=1;
const need=plan(q).need,deficit=need.map((v,i)=>Math.max(0,v-r[i])),loss=Math.ceil(deficit.reduce((x,y)=>x+y,0)/3);
let count=Math.min(12,s.lights+(a&&a[3]==='table'?2:0));
return {need,deficit,loss:Math.min(count,loss),r,lights:Math.max(0,count-loss),ok:r.every(v=>v>=0)}
}
function push(s,txt){s.history.push({d:s.day,txt})}
function job(s,i){
if(s.phase!=='day'||!s.ap||!(i>=0&&i<=2))return false;
let n=plan(s).gain[i];s.r[i]+=n;s.ap--;if(!s.ap)s.r[3]+=2;
s.steps.push([i,n]);push(s,jobs[i]+'，'+names[i]+' +'+n+(!s.ap?'，派工完成，积分 +2':''));return true}
function purchase(s,key){
const entry=stock.find(x=>x[0]===key);
if(!entry||s.phase!=='day'||s.r[3]<entry[4]||s.flags[key]||key==='relight'&&s.lights===12)return false;
s.r[3]-=entry[4];s.buys.push(key);
if(['pump','quilt','shed'].includes(key))s.flags[key]=1;
else if(key==='relight')s.lights++;
else s.r[['food','water','wood'].indexOf(key)]+=5;
push(s,'用 '+entry[4]+' 积分换来'+entry[1]);return true}
function pet(s){
if(s.phase!=='day'||s.catDay===s.day)return false;
s.catDay=s.day;s.visits++;let gift=[1,3,0][(s.visits-1)%3];s.r[gift]++;push(s,'橘猫带路，'+names[gift]+' +1');return gift}
function settle(s,i){
if(s.phase!=='day')return false;
const e=events[s.day],a=e?.alt[i];if(e&&!a)return false;
let f=forecast(s,a);if(!f.ok)return false;
if(a){s.flags[a[3]]=1;s.bond+=a[4];push(s,e.name+' · '+a[0])}
s.r=f.r.map((v,k)=>Math.max(0,v-(f.need[k]||0)));s.lights=f.lights;s.lost+=f.loss;
s.last={need:f.need,loss:f.loss,deficit:f.deficit,label:a?.[0]||''};
s.phase=s.day===12||!s.lights?'end':'night';
push(s,'入夜，'+s.lights+' 户亮灯'+(f.loss?'，'+f.loss+' 户搬进祠堂':''));
return true}
function morning(s){
if(s.phase!=='night')return false;s.day++;s.ap=2;s.steps=[];s.phase='day';s.special='';
if(s.day===2&&s.flags.spring){s.r[1]+=5;s.special='柳婆婆领你找到了山泉，水 +5'}
if(s.day===6&&s.flags.neighbor){s.ap++;s.special='河对岸的邻居过来帮工，行动 +1'}
if(s.day===7&&s.flags.seed){s.special='种谷发芽了，往后每次收粮多 2'}
if(s.day===10&&s.flags.guide){s.r[2]+=8;s.special='循灯归来的人送来了木柴，柴 +8'}
if(s.special)push(s,s.special);return true}
function ending(s){
if(!s.lights)return ['长明的祠堂','十二家的灯都灭了，祠堂里却挤满了人。石头把火折子交到你手里。“林宇哥，明天咱们从这里重新开始。”'];
if(s.lights<9)return ['围炉有光','石头在祠堂门前一遍遍点名。你问他还缺谁，他拉住你的袖子。“这次，记得把你自己也算上。”'];
if(s.lights<12)return ['风雪归人','天快亮了。祠堂的门口摆着几双烘干的布鞋，鞋尖都朝着回家的方向。石头说，春天咱们一起把屋子补好。'];
if(s.bond>=4)return ['第十三盏灯','石头踮起脚，把一盏歪歪扭扭的灯挂到你门前。“村里是十二户。可你每回数，都忘了算自己家。” 灯下写着两个小字，林宅。'];
return ['万家团圆','最后一扇窗亮了。你习惯性地说了句“您的餐到了”，却被十二双筷子拦在桌前。石头笑着说：“这一桌，我们请你。”']
}
return {fresh,plan,forecast,job,purchase,pet,settle,morning,ending,events,stock,dialogues,names,jobs,numerals}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Village;
