/* 一村灯火 | original procedural scenery. All units are world pixels. */
const Land=(()=>{
'use strict';
const W=720,H=405,TAU=6.283185307,pi=Math.PI,{sin,cos,abs,pow,floor,ceil,max,min,round,sqrt}=Math;
const surface=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let g,seed,night,cold,snow,lights,grade,tone,flower,accents,trees,chimneys,lamps,windows,staticScene,front,riverLayer,idle,weather,phase;
function start(c){g=c.getContext('2d');g.imageSmoothingEnabled=false}
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const ri=(a,b)=>floor(a+rand()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],clamp=(v,a,b)=>max(a,min(v,b));
function mix(a,b,x){return '#'+[1,3,5].map(i=>{let u=parseInt(a.slice(i,i+2),16),v=parseInt(b.slice(i,i+2),16);return round(u+(v-u)*x).toString(16).padStart(2,'0')}).join('')}
function col(a,b,c,d){return night?snow?(d||c):(c||b):cold&&b?mix(a,b,cold):a}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function pt(x,y,c){box(x,y,1,1,c)}
function ln(x,y,X,Y,c,w=1){let n=max(1,ceil(max(abs(X-x),abs(Y-y))));g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(round(x+(X-x)*i/n),round(y+(Y-y)*i/n),w,w)}
function ell(x,y,a,b,c){a=max(0,a);b=max(0,b);let s=ceil(b);g.fillStyle=c;for(let j=-s;j<=s;j++){let w=round(a*sqrt(max(0,1-j*j/(b*b+.01))));g.fillRect(round(x)-w,round(y)+j,w*2+1,1)}}
function poly(p,c){let ya=H*2,yb=-H;for(let i=1;i<p.length;i+=2){ya=min(ya,p[i]);yb=max(yb,p[i])}g.fillStyle=c;for(let y=ceil(ya);y<yb;y++){let cross=[];for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){let a=p[i+1],b=p[j+1];if(a<=y&&y<b||b<=y&&y<a)cross.push(p[i]+(y-a)/(b-a)*(p[j]-p[i]))}cross.sort((a,b)=>a-b);for(let i=0;i<cross.length-1;i+=2)g.fillRect(round(cross[i]),y,round(cross[i+1])-round(cross[i]),1)}}
function grad(y,Y,colors){let r=g.createLinearGradient(0,y,0,Y);colors.forEach((k,i)=>r.addColorStop(i/(colors.length-1),k));return r}
function glow(x,y,r,color,amount=1,scaleY=1){
g.save();g.translate(round(x),round(y));g.scale(1,scaleY);g.globalAlpha*=amount;let f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,color);f.addColorStop(.38,color+'80');f.addColorStop(1,color+'00');g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r);g.restore()}
function wash(a){g.globalAlpha=a}
const autumn=[['#482336','#81303b','#ba4131','#e86430','#ffad3f','#ffdd72'],['#632835','#933331','#d05125','#f48b20','#ffc345','#fff296'],['#34273c','#542d42','#892c3e','#c43734','#f35327','#ffa046'],['#253342','#345147','#69703a','#ac9130','#e7a640','#ffdb76']];
const frost=[['#223344','#384e5d','#587178','#729398','#a9b9b5','#d6ddd0'],['#242e47','#344961','#466586','#6d91ac','#a3b6cd','#eceae1'],['#452943','#7b3651','#a34553','#d76859','#eeb196','#fee6cd'],['#172b3d','#214055','#32556c','#4b7086','#7991a3','#b2d5db']];
function initPalette(){
tone=(a,b,c,d)=>col(a,b||a,c||mix(a,'#0b1637',.69),d||mix(b||a,'#10214a',.65));
flower=autumn.map((row,i)=>row.map((a,j)=>tone(a,frost[i][j])));
if(snow)flower.forEach((r,i)=>{r[4]=night?'#80a4d1':'#b9d5e5';r[5]=night?'#b6dbef':'#fff7e5'});
trees= [tone('#201b2c','#1d263c'),tone('#3b2330','#2e3a52'),tone('#653138','#47536a'),tone('#a95138','#637990'),tone('#e9843f','#e5e4de')];
}
function sky(){
let skyColors=night?['#080f27','#142852','#254577','#45638d','#ae7582']:['#386595','#9984aa','#f49777','#ffbd71','#ffdf97'].map((a,i)=>mix(a,['#223968','#627da2','#b4aec4','#fbd2b3','#ffe6c2'][i],cold));
box(0,0,W,204,grad(0,171,skyColors));
let sx=282,sy=night?79:94,r=night?23:32;
glow(sx,sy,night?102:223,night?'#80c1f0':'#ffd077',night?.25:.61);
glow(sx,sy,r*1.85,night?'#83c4ff':'#ffec97',.6);
ell(sx,sy,r,r,night?'#fff0c7':'#fff9bf');
if(night){for(let i=0;i<22;i++){let x=ri(-18,18),y=ri(-18,18);if(x*x+y*y<300)ell(sx+x,sy+y,ri(1,4),ri(1,3),'#f5e1ba')}}
else for(let i=0;i<7;i++){box(sx-33,sy+i*4+6,66,1,'#ffc76577')}
let ctop=col('#7c6594','#526790','#263868'),cmid=col('#d37985','#929dbc','#304979'),cbot=col('#fca574','#efc1ba','#4b608c'),trim=col('#ffe09a','#ffe1c6','#7089ac');
function cloud(x,y,w,h,opacity){
let k=x;wash(opacity*.79);let shapes=[];for(let i=0;i<18;i++){
let t=rand(),u=k+floor(w*t),a=ri(6,22)*w/110,b=ri(3,h)*sin(t*pi);
let l=ri(-2,2);shapes.push([u,a,b,l]);ell(u,y-b*.46+l,a,b*.57,cbot)
}for(let [u,a,b,l] of shapes){ell(u,y-b*.55+l-1,a,b*.55,cmid);box(u-a,y+l-b*.5,a*1.92,max(1,b*.41),cmid)}for(let j=0;j<12;j++){box(ri(x-13,x+w-4),ri(y+3,y+8),ri(8,w/2),ri(1,2),pick([cbot,trim]))}wash(1)}
cloud(-32,47,165,22,.86);cloud(380,25,175,24,.58);cloud(545,51,187,23,.95);cloud(124,37,89,9,.56);cloud(322,72,92,10,.62);
for(let i=0;i<87;i++){let x=ri(0,W),y=ri(52,126);if(abs(x-sx)<46&&y<100)continue;let w=ri(5,58);wash(.25+rand()*.48);box(x,y,w,ri(1,2),pick([cbot,trim,trim]));if(rand()>.5)box(x+ri(2,12),y-1,w*.6,1,cbot)}wash(1);
if(!night){box(240,104,33,1,'#ffdf86');box(246,107,46,2,'#ffe88c');box(300,96,38,1,'#ffedac')}
}
function ridge(p,yEnd,c,lit,haze,magn,forest=0){
let len=p.length,j=2,arr=[],dr=0;
for(let x=0;x<W;x++){
while(j<len-2&&x>p[j])j+=2;
let s=(x-p[j-2])/(p[j]-p[j-2]);dr=dr*.79+rand()-.5;
arr[x]=round(p[j-1]+(p[j+1]-p[j-1])*s+magn*(sin(x*.053)*3+sin(x*.194)*1.2+sin(x*.32)*.8+dr*2.5))}
let cg=grad(min(...arr),yEnd,[c,c,haze]),lg=grad(min(...arr),yEnd,[lit,lit,haze]);
for(let x=0;x<W;x++){let y=arr[x];box(x,y,1,yEnd-y,cg)}
for(let x=0;x<W;x++){
let y=arr[x],sun=x<282?1:-1,dy=(arr[clamp(x+sun*6,0,W-1)]-y);
if(dy>0){let sz=ri(3,9)+dy;wash(.19+.45*rand());ln(x,y,x-sun*sz*.49,min(yEnd-2,y+sz*.63*ri(1,2)),lg,ri(1,3));wash(1)}
if(forest&&rand()>.28){let h=ri(1,forest);box(x,y-h,1,h+1,cg);if(h>3)box(x-1,y-h*.57,3,h*.7,cg)}}
}
function tower(x,y,h,s){
let ink=tone('#5a3e5a','#4c5875'),side=tone('#b95e54','#9e7880'),lite=night?'#fdb15d':tone('#ffae6b','#ecd2b4');
for(let i=0;i<h;i++){let w=round((14-i*1.35)*s),m=round(9*s),b=y-i*m,j=round(w*.58);
box(x-j,b-m,2*j+1,m+2,ink);box(x+1,b-m,j,m+2,side);
for(let u=-j+2;u<j;u+=3)box(x+u,b-m+4,1,3,lite);
poly([x-w,b-m,x-w+3,b-m+1,x,b-m-5,x+w-3,b-m+1,x+w,b-m,x+w-2,b-m+3,x-w+2,b-m+3],ink);pt(x+w-2,b-m,lite)}
ln(x,y-h*9*s-4,x,y-h*9*s-13,ink);box(x-1,y-h*9*s-10,3,2,ink)
}
function distances(){
const m=(a,b,c)=>col(a,b,c);
ridge([0,84,45,74,89,66,118,91,173,74,207,96,243,108,265,127,299,128,320,110,342,102,374,83,393,87,418,72,427,73,470,48,482,48,520,76,550,82,577,60,601,75,665,65,720,88],154,m('#b36879','#8b95b7','#233862'),m('#fc9975','#efd6ce','#4c6289'),m('#ffbf7a','#fee4c7','#7697bb'),1.15);
ridge([0,85,47,89,78,99,119,94,171,105,192,117,222,120,250,128,283,137,312,128,359,119,379,98,405,105,442,100,469,80,480,85,506,64,517,67,532,61,548,74,573,78,596,104,638,89,720,65],163,m('#80516e','#586f95','#172d54'),m('#d9766d','#b6bccf','#334b74'),m('#ffc37a','#fbddc8','#8296b9'),1.15,3);
for(let i=0;i<48;i++){box(ri(0,W),ri(116,146),ri(10,110),ri(1,3),night?'#b2dffe23':'#ffdfaf45')}
tower(184,124,5,.97);tower(385,134,3,.66);
ridge([0,74,60,96,88,101,132,111,152,110,173,117,209,130,216,136,251,142,281,151,320,147,375,132,408,128,460,111,470,106,498,113,548,100,590,108,655,86,720,107],176,m('#553958','#395477','#11233f'),m('#a35d62','#8792a2','#2c4771'),m('#ef9870','#e2c6bb','#536990'),1.1,5);
for(let i=0;i<30;i++){box(ri(20,660),ri(132,158),ri(9,84),ri(1,2),night?'#b2dffe19':'#ffcf9c47')}
for(let i=0;i<124;i++){
let x=ri(0,720),y=round(151-abs(291-x)*.069+rand()*14),sz=ri(2,8);
let c=pick([tone('#874860','#475270'),tone('#b95442','#677994'),tone('#904256','#415270')]);ell(x,y,sz,sz,c);box(x-sz,y,sz*2,169-y,c);ell(x+1,y-sz*.67,sz*.65,sz*.44,tone('#ce6f46','#a6b6c0'));box(x-sz,y+2,sz*2,168-y,c)}
for(let i=0;i<57;i++){
let x=ri(-12,W),y=round(168-Math.abs(x-293)*.034-rand()*9),w=ri(7,22),h=ri(4,10),d=tone('#563655','#384967'),t=tone('#b77462','#aba5ad');
box(x,y-h,w,h,t);box(x,y-h,w*.4,h,d);box(x,y,w,4,d);
poly([x-3,y-h,x+2,y-h-4,x+w-2,y-h-4,x+w+3,y-h,x+w+2,y-h+1,x-3,y-h+1],d);
box(x+2,y-h-4,w-4,1,snow?'#c5dff1':tone('#ed9965','#dae3eb'));for(let j=1;j<w-1;j+=4)box(x+j,y-h+2,2,2,(night&&lights>1)?'#fbb758':tone('#ffb65d','#f9c28c'))}
}
function clump(x,y,r,idx,side=1){
let colors=flower[idx],q=pick([0,0,1]),b=r*.69;
ell(x,y,r,b,colors[q]);
for(let j=0;j<r*1.35+3;j++){let a=rand()*TAU,f=rand()*.47+.55,u=x+cos(a)*r*f,v=y+sin(a)*b*f,k=round(clamp(1.8-sin(a)*1.34+cos(a)*side*.87,0,4)),s=ri(1,max(2,r*.32));ell(u,v,s,s*.8,colors[k]);box(u-s*.6,v-s*.65,s*1.5,1,colors[min(5,k+1)])}
for(let j=0;j<r*r*.33;j++){let a=rand()*TAU,f=sqrt(rand()),u=cos(a)*f,v=sin(a)*f;let c=round(clamp(2-v*1.75+u*side*.9+rand()*2.2-1,0,5));box(x+r*u,y+b*v,ri(1,3),ri(1,2),colors[c])}
}
function tree(x,y,s,k=0,side=1,bush=false){
let a=trees,dx=ri(-4,4)*s;
if(!bush){ln(x,y,x+dx,y-23*s,a[0],round(3*s));ln(x+2*s,y,x+dx+2*s,y-22*s,a[2],max(1,round(s)));
for(let j=0;j<7;j++){let u=ri(-14,14)*s;ln(x+dx*.6,y-10*s,x+u,y-ri(17,27)*s,a[1],max(1,round(2*s)))}}
for(let [u,v,r] of [[-8,-19,10],[7,-19,10],[0,-25,12],[-12,-23,6],[13,-24,6],[-4,-29,9],[5,-29,8],[1,-34,6]])clump(x+(u+ri(-3,3))*s,y+(v+ri(-2,2)+(bush?25:0))*s,max(2,r*s),k,side)
}
function pine(x,y,s){
const pal=[tone('#192736','#15223c'),tone('#233944','#233851'),tone('#32544e','#42647a'),tone('#698060','#90a6b5'),tone('#e2ac52','#edf7fd')];
ln(x,y,x-1,y-53*s,pal[0],ceil(2*s));
for(let i=1;i<12;i++){let u=round(14*s*(1-i/13)),b=y-(5+i*4)*s;for(let z=-u;z<=u;z++){let h=abs(z)*.64+ri(-2,2)*s;box(x+z,b+h,1,ri(3,6)*s,pal[z<2?1:0]);box(x+z,b+h-1,1,ri(1,4),pal[ri(1,3)]);if((snow||z<0)&&rand()<.52)pt(x+z,b+h-1,pal[4])}}
}
function shrub(x,y,w,idx){for(let i=0;i<round(w/4);i++)clump(x+ri(-w,w),y+ri(-4,3),ri(2,7),idx,x<286?1:-1)}
function shore(y){
let data=[[150,292,292],[171,268,316],[186,243,297],[202,217,303],[215,228,312],[235,249,348],[250,241,367],[266,219,363],[282,191,344],[302,159,305],[328,104,292],[357,40,321],[409,-10,309]];
let j=1;while(j<data.length-1&&y>data[j][0])j++;let p=data[j-1],q=data[j],u=(y-p[0])/(q[0]-p[0]);return [round(p[1]+u*(q[1]-p[1])+sin(y*.28)*2),round(p[2]+u*(q[2]-p[2])+sin(y*.15)*4)]
}
function stone(x,y,w,h,k=0){
const a=accents;
box(x+1,y,w-1,h,a[0]);box(x,y+1,w,h-2,a[k+1]);box(x+1,y,w-2,h-2,a[k+1]);box(x+1,y,w-2,1,a[k+2]);if(rand()>.46)box(x+1,y+1,w*.45,1,a[k+2]);if(rand()<.65)box(x+w-2,y+2,1,h-3,a[0])
}
function terrain(){
accents=[tone('#342336','#203348'),tone('#563644','#344a68'),tone('#76464a','#536d84'),tone('#a15d4c','#7890a2'),tone('#d88856','#b4c7d1'),tone('#ffcb76','#fff4dc')];
let ground=grad(158,H,snow?[tone('#d69568','#afc0d6'),tone('#9f574f','#b5c9de'),tone('#c87c4e','#e3e3de')]:[tone('#9e5145','#776474'),tone('#a35636','#8e766a'),tone('#76403c','#67576a')]);
box(0,163,W,250,ground);
for(let i=0;i<5300;i++){let x=ri(0,W),y=ri(163,H);box(x,y,ri(1,6),1,pick(snow?['#fff6ee42','#5e729932']:['#ee995338','#ffc86540','#46253532']))}
for(let j=0;j<400;j++){let x=ri(0,W),y=ri(168,218);if(x>211&&x<311)continue;ell(x,y,ri(3,12),ri(1,3),pick([flower[3][2],flower[1][3],flower[2][1]]))}
for(let y=166;y<H;y++){let [a,b]=shore(y);box(a-4,y,b-a+8,1,accents[0])}
for(let y=167;y<H;){let [a,b]=shore(y),h=clamp(round((y-98)*.036),3,9);
for(let i=0;i<4;i++){let z=i*8;stone(a-z-7+ri(-4,2),y,ri(8,16),h,ri(0,2));stone(b+z-3+ri(-4,3),y,ri(9,15),h,ri(0,2))}
y+=h}
for(let y=164;y<H;y+=ri(2,6)){let [a,b]=shore(y),h=clamp((y-135)*.26,4,31);
for(let j=0;j<2;j++){let x=j?b+h:a-h;
if(!j&&y>219&&y<245||j&&y>212&&y<241)continue;
clump(x+ri(-4,4),y-3,ri(3,8),pick([3,3,0,1]),j?-1:1)}}
}
function road(p,w,lines=90){
let sand=snow?tone('#c5855b','#e3e6e4'):tone('#d48046','#b69981');
for(let i=2;i<p.length;i+=2){let x=p[i-2],y=p[i-1],u=p[i],v=p[i+1],d=Math.hypot(x-u,y-v);
for(let j=0;j<d;j+=1.5)ell(x+(u-x)*j/d,y+(v-y)*j/d,w,round(w*.42),sand);
for(let j=0;j<lines;j++){let t=rand(),X=x+(u-x)*t+ri(-w,w),Y=y+(v-y)*t+ri(-w*.39,w*.38);box(X,Y,ri(1,7),ri(1,2),pick(snow?['#567aa234','#ffffff53']:['#ffe17869','#9146344f','#fca751']))}
}}

function roof(x,y,w,h,lean=1){
let ink=tone('#201c31','#17233a'),dark=tone('#292638','#243751'),mid=tone('#39404b','#395574'),lite=tone('#57606a','#6686a6'),rim=tone('#d9864c','#b7d6e2'),edge=tone('#ffbc60','#fef7e9');
let a=w*.5;
for(let i=-a;i<=a;i++){
let q=i/a,dd=abs(q),s=i*lean>0,b=y+1-round(6*pow(dd,5)+max(0,dd-.92)*48),u=max(0,(dd-.55)/.45),t=y-h+round((h-5)*pow(u,.68))-round(2*pow(min(1,dd/.54),6));
let c=(i+round(a))%4;
box(x+i,t,1,b-t+5,ink);box(x+i,t,1,b-t,dark);
if(!s||dd<.58)box(x+i,t,1,b-t-2,mid);
if(c===0)box(x+i,t,1,b-t,s?mid:lite);
if(c===1)box(x+i,t,1,b-t,dark);
for(let j=b-4;j>t;j-=4)if(rand()>.16)pt(x+i,j,s?dark:lite);
pt(x+i,b+1,c===0?rim:mid);pt(x+i,b-1,c===1?ink:lite);
if(snow){box(x+i,t,1,max(0,b-t-2),c==1?tone('#ccddeb','#aac2dc'):tone('#f5f4e4','#e9e9e4'));box(x+i,b-3,1,ri(1,4),tone('#ffecc5','#fff7eb'))}
box(x+i,t-1,1,2,dd>.56&&s?mid:rim);pt(x+i,t-2,edge);if(dd>.97)box(x+i,b-4,1,5,ink)
}
for(let z of [-1,1]){
let X=x+z*a*.54;ln(X,y-h-3,X+z*4,y-h-5,ink,2);box(X+z*4,y-h-7,2,4,ink);pt(X+z*4,y-h-7,edge);
ln(x+z*a,y-9,x+z*(a-7),y-7,ink,2);box(x+z*a-1,y-12,2,5,ink);pt(x+z*a,y-12,rim);
for(let j=0;j<2;j++){let X=x+z*(a*.55-j*3),Y=y-h-3;box(X,Y-2,2,3,mid)}}
}
function lantern(x,y,s,on=true,post=false){
if(post){box(x-1,y,3,26,trees[0]);box(x-1,y,1,24,trees[2]);box(x-6,y,13,2,trees[0]);box(x-5,y-1,11,1,snow?'#d9e3ec':trees[4])}
let r=max(2,round(3.4*s)),b=round(4*s);y+=b+4;
box(x,y-b-5,1,b*2+10,trees[0]);box(x-r+1,y-b-2,2*r-1,2*b+5,trees[0]);
ell(x,y,r,b,on?'#a91c25':trees[1]);if(on){
ell(x-1,y-1,r-1,b-1,night?'#ff8225':'#f4441e');
box(x-1,y-b+1,2,b*2-1,night?'#ffe778':'#ff9334');box(x-r,y,2*r+1,1,'#c4352380');
box(x-r+1,y-b-1,r*2-1,1,'#f59930');box(x-1,y+b+2,2,3,'#ed431c');lamps.push([x,y,s])}
}
function house(x,y,w,h,n,id,lean=1,style=0){
let ink=trees[0],dark=trees[1],wood=tone('#7e3430','#644051'),gold=tone('#f09247','#d58b64'),wall=tone('#efaf72','#d1bbc0'),shade=tone('#aa5440','#7c7082'),on=id<=lights;
let a=round(w/2),left=x-a,right=x+a,level=round(h/n);
ell(x+4,y+1,w*.65,5,'#2a122954');
box(left-3,y-4,w+6,6,ink);
for(let z=left-2;z<right;z+=8)stone(z,y-4,8,5,1);
for(let floor=0;floor<n;floor++){
let b=y-4-floor*level,t=b-level+1;
box(left,t,w,level,ink);
box(left+2,t+1,w-4,level-2,style?shade:wall);
box(left+2,t+2,w-4,round(level*.34),shade);
box(lean>0?right-round(w*.21):left+1,t+1,w*.21,level-1,wood);
for(let j=0;j<w*.35;j++)box(ri(left+2,right-2),ri(t+2,b-1),ri(1,3),1,'#4b1f243d');
let bays=w>66?5:3,span=round((w-4)/bays),s=round(span*.29);
for(let j=0;j<bays;j++){
let u=left+2+span*j,bw=max(3,span-5),ht=round(level*.55);
box(u,t,3,level,dark);box(u,t,1,level,wood);
if(!floor&&j===floorMid(bays)){
box(u-1,b-ht-4,span+3,ht+4,ink);box(u+1,b-ht-1,span-2,ht+1,wood);box(u+round(span/2),b-ht-2,1,ht+2,dark);
for(let v=2;v<span-1;v+=3)box(u+v,b-ht,1,ht,shade);
pt(u+round(span/2)-1,b-7,gold);box(u-2,b,span+6,2,accents[3]);box(u-4,b+3,span+10,2,accents[2]);if(style)box(u-2,b-ht-6,span+5,5,dark)
}else{
let Y=b-ht-3,L=u+3;
box(L-1,Y-1,bw+2,ht+2,ink);box(L,Y,bw,ht,on?grad(Y,Y+ht,night?['#e5672c','#ffb440','#ffe08a']:['#bd4830','#ff8730','#ffc04e']):dark);
if(on)windows.push([L+bw/2,Y+ht/2,span]);
for(let v=3;v<bw;v+=3)box(L+v,Y,1,ht,dark);box(L,Y+round(ht*.42),bw,1,dark);box(L-1,b-3,bw+2,2,wood)
}}
box(left-3,t+2,w+6,3,dark);box(left-4,t+4,w+8,1,wood);
for(let z of [-1,1]){let u=x+z*(a-1);box(u-1,t+2,3,level-2,ink);box(u-1,t+5,1,level-6,gold);ln(u,t+12,u+z*7,t+3,dark,2)}
if(floor){box(left-2,b-4,w+4,2,ink);box(left-2,b-5,w+4,1,wood);for(let z=left;z<right;z+=6)box(z,b-4,2,6,dark)}
if(floor===n-1){let cx=x+lean*w*.3;box(cx,t-w*.21-4,5,13,ink);box(cx-1,t-w*.21-4,7,2,shade);if(on)chimneys.push([cx,t-w*.21-4])}
roof(x,t,w+(floor===n-1?18:25),floor===n-1?round(w*.22+3):8,lean);
if(!floor&&n>1){let cx=x,yy=t+4;box(cx-11,yy,22,9,ink);box(cx-10,yy+1,20,7,wood);box(cx-9,yy+2,18,5,dark);for(let u of [-5,0,5]){box(cx+u-1,yy+3,3,1,gold);box(cx+u,yy+3,1,3,gold);box(cx+u-1,yy+5,3,1,gold)}}
if(!floor||w>70)for(let z of [-1,1])lantern(x+z*(a+2),t+2,w>68?1:.74,on);
}
}
const floorMid=x=>floor(x/2);
function fence(x,y,X,Y,n,h=10){
for(let j=0;j<2;j++){let k=j?h*.33:h*.75;ln(x,y-k,X,Y-k,trees[0],3);ln(x,y-k,X,Y-k,snow?tone('#eb9153','#e6f0f3'):trees[3])}
for(let i=0;i<=n;i++){let u=x+(X-x)*i/n,v=y+(Y-y)*i/n;box(u-1,v-h,4,h+2,trees[0]);box(u,v-h,2,h,trees[2]);box(u-1,v-h,4,1,snow?tone('#ffc65b','#e9f7fc'):trees[4]);box(u-1,v-h*.6,4,1,trees[1])}
}
function archX(x){return round(241-17*sin(clamp((x-208)/139,0,1)*pi))}
function bridge(front){
let a=trees,t=tone('#be4930','#ab3a3d'),l=tone('#f79436','#d68b71'),white=snow?tone('#ffd175','#fff5e7'):l;
for(let x=208;x<=347;x++){
let y=archX(x),u=x-208,post=u%14===0;
if(!front){let d=8+pow(abs(x-278)/70,4)*20;
box(x,y-2,1,d+5,a[0]);box(x,y-2,1,d+2,a[2]);box(x,y+d-3,1,3,a[0]);
box(x,y-3,1,6,x%5===0?a[2]:tone('#e9904d','#c8aca7'));
if(post)box(x,y-12,2,10,a[0]);box(x,y-12,1,2,t);box(x,y-13,1,1,white)
}else{
box(x,y+2,1,4,a[0]);box(x,y+3,1,1,t);
if(post||x===347){box(x-1,y-7,4,13,a[0]);box(x,y-7,2,12,t);box(x-1,y-8,4,2,a[0]);box(x-1,y-9,4,1,white)}
else if(u%7===0){box(x,y-5,2,8,a[1]);box(x,y-5,1,7,t)}
box(x,y-5,1,2,a[0]);box(x,y-6,1,2,t);box(x,y-7,1,1,white);
box(x,y,1,1,t)
}}
if(!front)for(let x of [220,333]){let y=archX(x);box(x-1,y-31,3,30,a[0]);box(x-1,y-31,1,29,a[3]);ln(x-6,y-26,x+7,y-26,a[0],2);lantern(x+(x<251?6:-6),y-25,.78,true);box(x-3,y-32,7,2,a[1]);box(x-2,y-34,5,2,a[0])}
}
function field(){
let pal=flower[1];for(let j=0;j<8;j++){let y=251+j*10,xr=round(197-j*6);
for(let i=-5;i<xr;i+=1){
let b=y+round((xr-i)*.046),h=ri(4,11);box(i,b,1,10,trees[1]);box(i,b+1,1,3,trees[3]);
if(snow){box(i,b-4,1,8,accents[4]);box(i,b-3,1,5,tone('#ffffff','#f7f1e5'));if(rand()<.3)ln(i,b,i-2,b-5,trees[2])}
else {let k=ri(0,4),C=pick([pal[2],pal[3],pal[4],pal[5]]);box(i,b-h,1,h,pal[k]);ln(i,b-h+4,i+3,b-h-1,C);box(i+2,b-h-1,2,2,C);pt(i+2,b-h-2,pal[5])}
}}
fence(0,257,188,249,10,10);fence(188,249,139,324,6,10);
let x=112,y=266;box(x-1,y-23,3,28,trees[0]);box(x-13,y-16,27,2,trees[0]);poly([x-6,y-16,x+6,y-16,x+8,y-4,x-5,y-5],tone('#2c5965','#495874'));box(x-3,y-22,7,6,trees[3]);poly([x-10,y-21,x,y-28,x+10,y-21],trees[4]);box(x-8,y-21,17,1,trees[1]);box(x-4,y-17,9,2,'#cf3624')
}
function well(){
let x=431,y=274;
ell(x+6,y+2,26,6,'#45233365');
for(let j=0;j<3;j++){ell(x,y-j*4,18,6,accents[0]);for(let u=-16;u<16;u+=7){let b=y-j*4+sqrt(1-u*u/324)*5;stone(x+u-1,b-3,7,4,ri(1,3))}}
ell(x,y-10,18,6,accents[4]);ell(x,y-10,14,4,accents[0]);ell(x,y-9,12,3,tone('#396073','#34516c'));box(x-7,y-10,7,1,'#9de5ff');
for(let u of [-15,15]){box(x+u-1,y-36,4,28,trees[1]);box(x+u-1,y-36,1,27,trees[3])}
box(x-20,y-30,42,3,trees[0]);box(x-5,y-32,10,7,trees[3]);for(let j=-4;j<=4;j+=2)box(x+j,y-31,1,5,trees[4]);
box(x,y-26,1,11,trees[4]);box(x-3,y-19,7,6,trees[1]);box(x-2,y-18,5,4,trees[3]);box(x-3,y-16,7,1,trees[0]);
roof(x,y-37,48,10,1)
}
function woodpile(x,y){
ell(x,y+2,27,5,'#2c143660');for(let i=0;i<4;i++)for(let j=0;j<6-i;j++){
let u=x+j*7+i*3-20,v=y-i*5;
ln(u,v-3,u+10,v-7,trees[1],6);ln(u,v-3,u+10,v-7,trees[3],2);if(snow)ln(u,v-4,u+10,v-8,accents[5],1);
ell(u,v,4,4,trees[0]);ell(u,v,3,3,trees[4]);ell(u,v,1,1,trees[2])}}
function bazaar(){
let a=trees;
for(let x of [132,181])box(x,198,4,38,a[0]);box(129,224,59,12,a[1]);box(127,223,63,3,a[3]);
for(let i=1;i<59;i+=6)box(129+i,226,2,9,a[2]);
for(let i=0;i<4;i++){let u=136+i*14;box(u-3,219,13,5,a[2]);for(let j=0;j<14;j++)ell(u+ri(-2,8),ri(215,220),2,2,[tone('#ed4f19','#e55026'),tone('#ffa72e','#e5a142'),tone('#8fa344','#779560'),tone('#ef6624','#fac861')][i])}
for(let j=0;j<9;j++){let x=121+j*8;box(x,198,8,10,j%2?tone('#c43b24','#9e3641'):tone('#ffca71','#f1c18b'));ell(x+4,208,4,3,j%2?tone('#a42926','#803341'):tone('#dd7b38','#d57f61'))}
ln(121,198,193,198,a[0],2);box(192,178,2,56,a[0]);box(191,179,16,2,a[0]);box(195,181,10,27,tone('#bf261c','#b42b32'));box(195,183,10,1,'#efb752');box(195,204,10,1,'#efb752');
for(let j of [190,198]){ell(200,j,3,3,'#ffd875');box(199,j-1,2,2,'#ab3125')}
lantern(124,208,.85)
}
function maple(x,y,s,side){
let a=trees;
function branch(x,y,t,l,w,n){
let u=x+cos(t)*l,v=y+sin(t)*l;
ln(x,y,u,v,a[0],w);ln(x+1,y,u+1,v,a[1],max(1,w*.6));ln(x+w-1,y,u+w-1,v,a[3],max(1,w*.12));
if(n>0){branch(u,v,t+ri(-3,3)*.13,l*.76,ceil(w*.68),n-1);branch(u,v,t+side*ri(42,83)*.011,l*.87,ceil(w*.59),n-1)}
else clump(u,v,ri(9,26)*s,pick([0,2,0,1]),side)}
branch(x,y,-1.63,54*s,round(14*s),4)
}
function compose(){
seed=6658;lamps=[];windows=[];chimneys=[];initPalette();
staticScene=surface();start(staticScene);
sky();distances();terrain();
for(let x=-5;x<740;x+=ri(9,18)){if(x>226&&x<316)continue;let y=ri(170,183);if(rand()>.7)pine(x,y,ri(5,11)/10);else tree(x,y,ri(4,10)/10,ri(0,3),x<284?1:-1)}
road([0,229,90,241,176,238,228,235],17);
road([330,233,383,228,426,215,470,220,533,249,599,265,735,250],17);
road([381,229,398,269,452,302,541,286,620,274,742,305],15);
road([533,285,480,330,504,389],18);
house(28,187,54,34,2,10,-1);house(92,187,47,28,1,7,-1);
tree(211,184,.9,0,1);house(179,190,51,28,1,11,-1);
house(347,188,42,28,1,8,1);house(417,178,50,40,2,12,1);
tree(468,172,1.7,1,-1);house(503,185,59,32,1,9,1);
house(645,174,58,39,2,6,1);pine(684,176,1.78);
shrub(337,189,18,3);shrub(210,196,24,2);tree(126,191,1.36,1);
tree(719,220,1.8,2,-1);tree(609,213,1.65,0,-1);tree(364,212,1,2,-1);
house(698,230,62,55,2,5,1);house(482,217,58,33,1,4,1);house(411,209,56,43,2,3);
fence(362,218,399,214,3,9);fence(423,215,473,211,4,8);shrub(455,217,14,3);
house(83,228,88,52,2,2,-1);shrub(37,229,17,1);bazaar();
field();tree(12,251,1.6,0);tree(56,251,.72,3);shrub(193,247,13,3);
tree(506,248,.85,1,-1);house(578,251,92,75,2,1,1,1);
fence(592,256,662,252,5,12);shrub(627,256,12,0);shrub(698,253,25,1);
tree(718,280,1.55,3,-1);pine(675,263,1.47);pine(645,264,1.18);
well();woodpile(640,278);woodpile(676,289);shrub(379,267,13,3);
shrub(403,294,19,1);shrub(490,285,13,3);
for(let x of [66,157,368,496,594]){let y=x<200?238:x<400?238:260;lantern(x,y-26,1,true,true)}
for(let i=0;i<230;i++){let x=ri(335,720),y=ri(279,362);if(x<355||x>391&&x<487&&y<289)continue;let c=pick([flower[3][2],flower[1][3],flower[1][4]]);for(let j=0;j<3;j++)ln(x+j,y,x+j+ri(-2,2),y-ri(1,5),c)}
let old=g;front=surface();start(front);seed=5612;
box(0,363,720,45,trees[0]);maple(-12,265,1.42,1);maple(-73,205,1.41,1);
for(let j=0;j<17;j++)clump(ri(-22,49),ri(32,140),ri(14,36),pick([0,1,2]),1);
pine(722,224,3.6);pine(692,200,2.14);tree(754,201,2.4,2,-1);
for(let x=-10;x<W+30;x+=ri(8,21)){
let y=round(349-53*pow(abs(x-361)/360,2)+ri(-7,9));clump(x,y+5,ri(9,21),pick([0,1,3,2]),x<300?1:-1);ell(x,y+44,29,36,trees[0])}
tree(701,351,1.4,0,-1);tree(18,344,1.3,2);fence(536,339,725,307,12,17);
g=old;
}
function water(t){
seed=881;
let watergrad=grad(166,352,night?['#384375','#376080','#173c5d','#13304a','#0b2137']:snow?['#c5d5e8','#91b1cd','#6d91a9','#5992ab','#286785']:['#f79b56','#a76468','#425368','#255565','#133849']);
let shine=night?'#f6dcac':snow?'#fff1df':'#ffe68b';
for(let y=165;y<366;y++){
let [x,b]=shore(y),w=b-x,u=round(2*sin(t*1.1+y*.71));
box(x,y,w,1,watergrad);
let s=round((y-157)*.19);
if(y>239){let r=min(w-1,max(2,round(33+(y-239)*.3+u*2)));box(x,y,r,1,night?'#0c1836a2':'#1f254f5c');box(b-r,y,r,1,night?'#0c1836a2':'#1223477a')}
wash(.2+rand()*.5);
if(y<349){
let cen=clamp(round(278+15*sin(y*.03)+u*2),x+4,b-5),l=clamp(round(cen-s*rand()*1.5),x,b),q=clamp(round(cen+s*rand()),x,b);
box(l,y,q-l,1,night?'#a2c7d1':snow?'#fde9da':'#ff9855');
let z=ri(3,20);box(clamp(cen-ri(0,z)-u,x,max(x,b-z)),y,min(z,w),1,shine)}
wash(1);
if(rand()>.29){let v=ri(x,b-2);box(v,y,min(b-v,ri(3,17)),1,pick(['#382b502e','#ffe6c442','#c3f3ff35']))}
if(y>238&&y<318){let h=y-238;box(x,y,clamp(82-h*.6+u*5,2,w),1,'#0c153044');if(rand()>.45)box(x+2,y,ri(3,22),1,'#ff962a82');if(rand()>.34)box(b-18+u,y,ri(3,16),1,'#ff8e3380')}
if(y>178&&rand()<.6)box(x,y,ri(1,8),1,'#ffeabf65');
}
for(let i=0;i<118;i++){let y=ri(169,352),[x,b]=shore(y),u=x+round((b-x)*(.05+.9*rand())),fa=sin(ri(0,33)+t*(.7+rand()));if(fa>0){wash(fa*.92);box(u,y,min(b-u,ri(1,9)),1,shine);if(i%11===0&&fa>.88)box(u+1,y-1,1,3,shine);wash(1)}}
if(snow){for(let i=0;i<26;i++){
 let y=ri(246,343),[u,v]=shore(y),left=(i%2)===1,x=left?u+ri(0,14):v-ri(1,13);
 let w=ri(2,10);box(x-w,y+1,2*w,2,night?'#41638b':'#84adbe');ell(x,y,w,ri(1,2),night?'#87a8cf':'#e7f5fc')
}}
for(let i=0;i<(grade===3?0:3);i++){
let x=224-i*11+sin(t*.23)*23,y=291-i*4+round(sin(t*2+i)*1.2),d=cos(t*.23)>0?1:-1;
box(x-6,y+2,13,1,'#fffae471');ell(x,y,4,1,night?'#7795b2':'#ffebbd');box(x+d*3-1,y-3,3,3,night?'#6c86a3':'#fff2d5');box(x+d*5,y-2,2,1,'#ff9b29');pt(x+d*3,y-3,trees[0])
}
}
function mill(x,y,r,t){
let wood=trees[2],hl=trees[3],dk=trees[0];box(x-2,y-5,4,27,dk);ln(x,y,x+17,y+20,dk,3);ln(x,y,x-14,y+16,dk,3);
for(let j=0;j<12;j++){let a=j*TAU/12+t*.32,X=x+cos(a)*r,Y=y+sin(a)*r;
ln(x,y,X,Y,dk,2);ln(x,y,X,Y,hl);ln(X,Y,x+cos(a+pi/6)*r,y+sin(a+pi/6)*r,dk,4);ln(X,Y,x+cos(a+pi/6)*r,y+sin(a+pi/6)*r,wood,2);box(X-2,Y-1,6,3,dk);box(X-2,Y-1,6,1,hl)}
ell(x,y,4,4,dk);ell(x,y,2,2,hl);pt(x,y,dk);for(let i=0;i<7;i++){let f=(t*2+i*.37)%1;pt(x-ri(0,9),y+r+f*5,'#efded5')}
}
function person(x,y,s,d,t,i,walk=true){
let a=trees[0],skin=night?'#dc9374':'#ffbf80',top=['#b33421','#247783','#d27d22','#507755','#af4650','#486195','#bda264'][i%7],hl=['#ff682e','#49abb0','#ffb130','#91aa56','#f38568','#798edf','#eccc87'][i%7];
if(night)top=mix(top,'#171436',.34);
let step=walk?round(sin(t*9+i)*1.4):0,up=walk?abs(step):round(sin(t*2)*.55);x=round(x);y=round(y);
ell(x+1,y,5*s,1*s,'#1a112c76');
g.save();g.translate(x,y);g.scale(s*d,s);
box(-3-step,-4,3,4,a);box(1+step,-4,3,4,a);
g.translate(0,-up);
box(-4,-11,8,8,a);box(-3,-10,6,6,top);box(-4,-6,8,2,top);box(0,-10,2,5,hl);box(-3,-7,6,1,a);
box(-4,-17,8,7,a);box(-3,-18,6,2,a);box(-3,-20,4,3,a);box(-4,-18,5,1,top);
box(-2,-15,6,5,skin);box(-4,-16,3,4,a);box(-2,-16,5,2,a);pt(2,-13,a);box(-2,-11,2,1,'#df6540');
box(-3,-11,7,2,hl);box(-6,-10,4,1,hl);
box(-3-step,-9,3,4,top);box(-3-step,-6,2,1,skin);
if(i===0){box(-7,-12,6,8,a);box(-7,-11,5,6,'#ed9226');box(-7,-11,5,2,'#ffdb5b');box(-6,-8,3,1,'#5f3425')}if(i%3===1){box(-7,-10,5,6,'#6d4028');box(-8,-10,6,1,'#cc8a3a');box(-6,-9,1,4,'#e6962d')}
if(i%3===2){poly([-8,-16,0,-22,8,-16],night?'#9f5934':'#e69b37');box(-7,-16,15,1,a);box(-4,-18,9,1,'#ffd269')}
if(night&&i%2==0){box(2,-8,5,1,'#c15a28');box(5,-7,3,4,'#ff6a1d');box(6,-7,1,3,'#ffed9c');glow(6,-6,10,'#ff7525',.59)}
g.restore()
}
function cat(x,y,t){
let c=night?'#c37532':'#ffab39',s=round(sin(t*2)*1.5);
ell(x,y-3,4,3,c);box(x-4,y-9,7,6,c);box(x-4,y-11,2,2,c);box(x+1,y-11,2,2,c);box(x-2,y-5,3,5,'#fddcb9');pt(x-3,y-7,trees[0]);pt(x+1,y-7,trees[0]);ln(x+3,y-2,x+7,y-4,c,2);ln(x+7,y-4,x+8+s,y-7,c,2)
}
function skyLamps(t,count){
seed=91302;
for(let j=0;j<count;j++){
let u=(rand()*.95+t*(.012+rand()*.012))%1,x=ri(-10,721)+sin(u*6+j)*11,y=round(187-u*210),w=ri(1,4);
let a=min(1,(188-y)/35);wash(a);glow(x,y,w*5,'#ff7129',.49);box(x-w,y-w,w*2,w*2+1,'#ef5425');box(x-w+1,y-w,max(1,w*2-2),w*2,'#ffab3c');box(x-w+1,y+1,max(1,w*2-2),w,'#ffea85');box(x-1,y+w+1,2,1,'#a43924');wash(1)
}}
function draw(c,t,settings={}){
let key=[settings.night,settings.season,settings.lights,settings.end].join();
if(idle!==key){night=!!settings.night;grade=settings.season||0;snow=grade>=2;cold=[0,.54,1,.92][grade];lights=settings.lights??12;compose();idle=key}
start(c);g.drawImage(staticScene,0,0);
seed=348;let intensity=grade===3?1:grade===2?.56:0;
if(night){
for(let i=0;i<145;i++){let x=ri(0,W),y=ri(1,107);if(abs(x-282)<24&&abs(y-79)<24||y>55&&x>419)continue;let p=sin(t*1.35+i*7.41);wash(.51+p*.44);pt(x,y,'#fff4cc');if(p>.91&&i%3===0){box(x-1,y,3,1,'#ffecb9');box(x,y-1,1,3,'#ffe3aa')}}wash(1);if(settings.end)skyLamps(t,4+lights*6)
}else {
for(let i=0;i<(grade===3?0:9);i++){let x=((t*9+298-i*10+760)%790)-20,y=round(78+sin(t*1.2-i)*2-(i%2?i*2:-i*1.65)+3*cos(t*.8+i*.68));let w=i%3===2?2:3,h=round(1.6*sin(t*5+i*.88));ln(x-w,y+h,x,y+1,'#402c47');ln(x,y+1,x+w,y+h,'#402c47')}
}
seed=734;for(let [x,y] of chimneys){
for(let j=0;j<9;j++){let p=(t*.128+j*.114+x*.2)%1,r=p*4;wash((1-p)*(night?.24:.45));ell(x-sin(t+j*.32+x)*1.6+p*p*19,y-1-p*37,r+1,r,night?'#7788a8':'#fff7cb')}}wash(1);
water(t);let baseline=lamps.length;bridge(false);
if(lights>2){let a=t*.085,px=278+89*sin(a);person(px,archX(px),.82,cos(a)>0?1:-1,t,0);
let j=t*.073+1.6;person(508+sin(j)*99,268+sin(j)*5,.96,cos(j)>0?1:-1,t,1)}
if(lights>4){person(161,241,.85,1,t,2,false);person(565,256,.78,-1,t,4,false);person(395,222,.64,-1,t,5,false)}
bridge(true);mill(354,259,16,t);cat(455,282,t);
if(settings.pump){box(443,252,5,17,'#195267');box(444,252,1,15,'#5ec4d1');ln(447,252,452,254,'#8fbdbe',2);box(451,255,2,3,'#36788f');box(452,259+round(t*6)%5,1,3,'#6de3ff')}
if(settings.shed){for(let i=0;i<6;i++){let x=65+i*13;box(x,268,2,19,accents[4]);ln(x,268,x+7,261,accents[5]);ln(x+7,261,x+14,268,accents[5]);box(x,269,13,16,'#8ce5c94a')}box(65,267,79,1,'#f7ecc3')}
if(settings.quilt)for(let j=0;j<4;j++){let x=611+j*11;box(x,246,9,10,['#b53232','#904163','#eb963a','#2a7c82'][j]);box(x+1,254,7,1,'#ffe69a')}
for(let [x,y,w] of windows)if(night)glow(x,y,w*1.24,'#ff661f',.27);
for(let [x,y,s] of lamps){let a=sin(t*4+x)*.06;if(night){glow(x,y,22*s,'#ff661a',.52+a);glow(x,y,8*s,'#ffc332',.54+a)}else glow(x,y,12*s,'#ff6020',.3+a)}
lamps.length=baseline;if(!night)glow(272,156,136,'#ffae51',.23,.68);if(settings.heat&&!night){glow(278,98,369,'#ff8d25',.26);box(0,0,720,405,'#ff7a2116')}
g.drawImage(front,0,0);
seed=182;
for(let i=0;i<(snow?round(800*intensity):65);i++){
let v=rand(),fx=rand(),speed=rand(),tx=rand();
let x=(fx*840-100+t*(snow?(grade===3?39:12):8)*(v+.24)+sin(t*1.8+v*100)*5+840)%840-51;
let y=(tx*439+t*(snow?18+speed*28:5+speed*10))%439-23;
if(snow){wash(.35+v*.65);box(x,y,v>.86?2:1,v>.93?2:1,'#fcfeff');if(grade===3&&speed>.48)pt(x-1,y-1,'#eef6ff')}
else{wash(.52+speed*.48);box(x,y,cos(t*2+i)>.1?3:1,1,night?'#ffab37':v>.54?'#ffbc2c':'#dc3420');if(speed>.45)pt(x+1,y-1,night?'#ff7431':'#ffca60')}
}wash(1);
if(night||!snow){seed=7428;for(let i=0;i<(night?75:30);i++){let x=ri(2,717)+sin(t*.5+i)*5,y=ri(166,342)+cos(t+i*2)*4,a=sin(t*1.5+i*71);if(a>.1){wash(a);glow(x,y,4,'#ffb321',.6);pt(x,y,'#fffabe')}}wash(1)}
}
return {draw,surface}
})();
