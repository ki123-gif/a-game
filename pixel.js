const Pixel=(()=>{
const store=new Map();
function draw(type){
if(store.has(type))return store.get(type);
let face=['石头','林宇','老猎户'].includes(type),s=face?56:24,c=document.createElement('canvas');c.width=s;c.height=s;let ctx=c.getContext('2d');
const ink='#181324',brown='#502535',light='#ffe9ac',gold='#f5ae3c',white='#fff9da',red='#e4442c',blue='#439ac8';
function b(x,y,w,h,z){ctx.fillStyle=z;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function l(x,y,u,v,z,w=1){let n=Math.max(1,Math.abs(x-u),Math.abs(y-v));for(let j=0;j<=n;j++)b(x+(u-x)*j/n,y+(v-y)*j/n,w,w,z)}
function e(x,y,w,h,z){for(let j=-h;j<=h;j++){let n=Math.round(w*Math.sqrt(1-j*j/(h*h+.05)));b(x-n,y+j,n*2+1,1,z)}}
function p(a,z){let n=a.length;for(let y=0;y<s;y++){let arr=[];for(let i=0,j=n-2;i<n;j=i,i+=2){let Y=a[i+1],V=a[j+1];if(Y<=y&&y<V||V<=y&&y<Y)arr.push(Math.round(a[i]+(y-Y)/(V-Y)*(a[j]-a[i])))}arr.sort((x,y)=>x-y);for(let i=0;i<arr.length-1;i+=2)b(arr[i],y,arr[i+1]-arr[i],1,z)}}
function log(x,y,len){
l(x,y-4,x+len,y-len*.48-4,ink,6);l(x,y-3,x+len,y-len*.48-3,'#843d26',4);l(x+1,y-3,x+len+1,y-len*.48-3,'#c77038',2);
e(x,y,4,4,ink);e(x,y,3,3,'#e39247');e(x,y,2,2,'#ffc570');e(x,y,1,1,'#914222');b(x-1,y-2,2,1,light)
}
switch(type){
case 'rice':
for(let i=0;i<3;i++){
let x=[6,12,18][i],y=[8,3,6][i];
l(11,20,x,y,brown,2);l(11,20,x,y,'#f6ab22');
for(let j=0;j<5;j++){let u=x+(j%2===0?1:-2),v=y+j*2;
e(u,v+1,2,2,'#74391b');e(u,v,1,1,j<3?'#ffdd54':'#f9a719');b(u-1,v-1,1,2,'#fff884')}
}
l(4,21,18,15,brown,2);l(4,21,18,15,gold);l(8,17,14,20,'#ab3024',2);l(8,16,14,19,'#ff6541');break;
case 'water':
p([12,0,21,13,21,18,16,22,8,22,3,18,3,13],ink);p([12,2,20,14,20,17,16,21,8,21,4,17,4,14],'#2273bc');p([12,2,19,13,19,17,15,19,8,19,5,16,5,13],'#34c1f7');p([12,2,17,12,13,15,6,16,6,12],'#77ecff');l(8,12,11,7,'#f6ffff',2);b(16,16,2,1,'#99f9ff');b(7,15,2,2,white);break;
case 'wood':log(5,17,8);log(12,17,7);log(8,11,8);l(13,5,16,7,'#eeb352',2);l(16,7,15,12,brown);break;
case 'coin':
e(12,12,10,10,ink);e(12,13,9,9,'#bc5b27');e(12,11,9,9,'#ffe172');e(12,11,7,7,'#bc5c21');e(12,12,7,6,'#f9ac28');b(8,8,8,8,'#ffe473');b(9,9,6,6,'#7c3517');b(10,10,4,4,'#241827');l(5,6,9,3,white,1);b(5,7,1,3,white);b(16,16,2,1,white);break;
case 'light':
b(11,0,2,24,gold);b(8,2,8,3,brown);b(8,3,8,1,light);e(12,11,9,8,ink);e(12,11,8,7,'#b42324');e(12,11,6,7,'#ed381c');e(12,11,4,7,'#ff7726');e(12,11,2,7,'#ffb42b');b(9,6,2,8,'#ffdf62');b(5,11,15,1,'#b53822');b(8,18,9,3,brown);b(8,19,9,1,gold);b(10,21,4,3,red);break;
case 'store':
b(4,9,16,13,ink);b(6,10,12,10,'#74343a');b(3,17,18,5,'#ab572b');b(2,16,20,2,light);b(4,18,15,1,gold);b(4,3,16,3,ink);b(5,3,14,2,gold);p([1,10,4,5,20,5,23,10],red);
for(let i=0;i<5;i++){let x=4+i*4,z=i%2?light:'#ff5430';l(x,6,x+(i-2),10,z,2);e(4+i*4,10,2,2,i%2?'#ecae58':'#b91c1d');b(2+i*4,9,4,2,z)}
b(7,14,3,2,'#ffce47');b(13,13,3,3,'#e95d31');b(9,20,6,2,'#63292a');break;
case 'pail':
e(12,11,8,9,'#c3884d');e(12,11,6,7,'#2d2434');b(3,9,18,12,'#9f5133');b(5,10,13,12,'#d28140');for(let i=4;i<20;i+=4)b(i,12,1,10,'#714135');b(3,13,18,2,'#5e7190');b(4,19,16,2,'#384264');e(12,9,9,3,'#e18c45');e(12,9,7,2,'#46bafa');b(7,8,6,1,'#ccffff');b(5,11,2,5,'#74ddff');break;
case 'quilt':
case 'food': {let f=type==='food';b(3,5,18,16,ink);b(4,4,16,16,f?gold:'#6d93b3');b(6,8,12,9,f?'#ffdf8d':'#4589a7');b(3,5,18,2,f?red:'#d55554');b(3,18,18,2,f?red:'#d55554');for(let j=0;j<3;j++)for(let i=0;i<3;i++)b(7+4*i,9+3*j,2,2,f?'#b76834':'#fff1b1');break}
case 'moon':e(11,13,9,9,'#6b2923');e(14,9,8,8,'#ee923c');b(17,10,1,7,'#602523');b(15,13,5,1,'#602523');b(8,3,1,5,brown);b(7,5,3,1,brown);break;
case 'sun':for(let i=0;i<8;i++){let a=i*Math.PI/4;l(11+Math.cos(a)*8,11+Math.sin(a)*8,11+Math.cos(a)*10,11+Math.sin(a)*10,'#ffcd62',2)}e(11,11,6,6,'#f3842b');e(11,10,5,5,'#ffcf56');b(8,7,4,2,'#fff6af');break;
case 'ice':for(let i=0;i<6;i++){let a=i*Math.PI/3;l(11,11,11+Math.cos(a)*10,11+Math.sin(a)*10,'#d6f5ff',2);for(let d of [-1,1])l(11+Math.cos(a)*6,11+Math.sin(a)*6,11+Math.cos(a-.4*d)*9,11+Math.sin(a-.4*d)*9,'#8ed7ff',1)}break;
default: {
let boy=type==='石头',old=type==='老猎户';
let hair=old?'#ae9279':'#272133',lit=old?'#e6d7ba':'#483247',hi=old?'#fff2cd':'#78505a',coat=boy?'#dd8131':old?'#704439':'#236378',lap=boy?'#ffbe56':old?'#b57944':'#55a4a5',cloth=boy?'#ae3026':old?'#4c3432':'#1c374c',skin=old?'#d7905d':'#ffbe7e',pale=old?'#e8ab71':'#ffd495',shade=old?'#a3563d':'#dd7852';
if(!boy&&!old){p([15,10,6,13,2,24,6,23,1,41,9,38,9,46,16,36,22,14],ink);p([11,15,6,33,14,26,16,13],lit)}
e(22,8,9,7,ink);e(21,8,7,6,hair);l(15,7,19,3,lit,2);b(20,3,5,1,hi);b(13,11,17,3,ink);b(14,11,15,2,'#bf3523');b(16,10,6,2,'#fa6238');
e(27,26,18,16,ink);e(27,25,17,14,hair);e(27,26,15,14,lit);
p([8,57,10,48,17,43,25,40,35,41,45,45,48,56],ink);
p([10,56,12,49,20,44,30,44,40,45,46,56],coat);
p([14,56,17,47,21,44,31,56],lap);p([19,44,25,42,35,44,31,56],cloth);
p([20,42,31,51,37,43,41,45,31,57,16,45],ink);
p([21,42,31,51,37,43,39,45,31,54,18,44],lap);l(23,44,31,51,light,1);
l(16,51,15,55,cloth,2);l(41,51,42,55,cloth,2);
e(29,31,15,13,ink);e(29,31,14,12,shade);e(30,31,13,11,skin);e(33,33,10,8,pale);
e(15,33,4,4,ink);e(15,33,3,3,shade);b(14,32,2,2,skin);
p([10,23,15,17,22,13,35,13,43,17,47,24,49,25,44,25,45,32,40,27,38,23,37,27,31,22,26,28,27,23,19,31,21,25,17,35,15,30,11,29,7,31],ink);
p([9,24,15,17,24,14,35,14,42,18,45,24,40,21,38,19,36,24,34,20,31,19,27,24,29,19,20,27,22,22,16,30,15,26,10,28],hair);
p([10,23,18,15,27,13,23,16,30,15,21,20,22,18,14,22,15,20],lit);
l(14,20,19,16,hi);b(19,16,3,1,hi);l(34,16,41,20,lit,2);b(34,16,3,1,hi);
for(let x of [24,37]){
if(boy){b(x-3,31,6,5,'#fff6cf');b(x-3,30,7,2,ink);b(x-1,31,4,5,ink);b(x,34,2,2,'#a64a22');b(x,31,2,2,white);b(x-3,36,5,1,shade);l(x-3,28,x+1,27,brown)}
else{l(x-3,x>30?29:28,x+3,x>30?28:29,old?lit:brown,2);b(x-2,32,5,3,white);b(x-2,31,6,1,ink);b(x,31,3,4,ink);b(x+1,32,1,1,white)}
}
b(31,35,1,1,shade);b(19,36,4,2,'#ef8961');b(38,36,3,2,'#ef8961');b(22,36,1,1,brown);b(19,37,1,1,brown);
if(old){p([17,35,25,38,31,36,40,38,44,34,41,44,34,50,31,47,29,51,23,45,19,43],hair);b(28,39,7,1,brown);l(23,40,27,46,lit,2);l(39,40,35,46,lit,1)}
else {b(28,38,6,boy?2:1,brown);b(33,37,2,1,brown);if(boy)b(29,39,4,1,'#fc7a65')}
if(boy){p([15,39,21,42,33,44,40,42,36,46,29,48,18,45,8,48],ink);p([16,40,23,43,34,44,39,43,35,45,28,47,19,44,10,47],cloth);l(19,43,27,45,'#ff6434',1)}
}}
let url=c.toDataURL();store.set(type,url);return url;
}
return (name,cls='')=>'<img alt="" class="sprite '+cls+'" src="'+draw(name)+'" draggable="false">';
})();
