/* Original pentatonic theme 《回家》, synthesized in the browser. */
const Score=(()=>{
let ac,master,delay,air,timer,enabled=false,step=0,afterDark=false,next;
const main=[64,67,69,0,72,69,67,64,62,64,67,0,0,64,62,60,57,60,62,0,64,67,69,72,69,0,67,64,62,0,0,0,64,67,72,0,76,74,72,69,67,69,67,0,64,62,60,62,64,0,67,64,62,60,57,60,62,64,62,0,60,0,0,0];
const bass=[48,55,50,55,45,52,43,50,48,55,45,52,41,48,43,48];
function pluck(midi,t,d,v=.14,low=false){
if(!midi)return;let f=440*Math.pow(2,(midi-69)/12);
for(let [mul,a,dec] of [[1,1,1],[2.002,.32,.48],[3.007,.16,.31],[4.006,.065,.18]]){
let o=ac.createOscillator(),k=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f*mul*1.006,t);o.frequency.exponentialRampToValueAtTime(f*mul,t+.05);
k.gain.setValueAtTime(.00001,t);k.gain.exponentialRampToValueAtTime(v*a,t+(low?.09:.013));k.gain.exponentialRampToValueAtTime(.00001,t+d*dec);
o.connect(k);k.connect(master);k.connect(delay);o.start(t);o.stop(t+d*dec+.02)
}}
function loop(){if(!enabled||ac.state!=='running')return;
if(next<ac.currentTime-.2)next=ac.currentTime+.04;
while(next<ac.currentTime+.6){let j=step%64,x=afterDark?-5:0;if(j%4===0)pluck(bass[j/4]+x,next,4,.095,true);
if(j%4===2)pluck(bass[(j-2)/4]+x+7,next,2,.04,true);
if(main[j])pluck(main[j]+x,next+(j%2?.025:0),j%4===0?3.1:2.5,.091);
if(j===18||j===44||j===60)pluck(main[j]+x+12,next+.055,2.9,.038);
next+=afterDark?.433:.376;step++}}
function setup(){
ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.43;master.connect(ac.destination);
delay=ac.createDelay(1);delay.delayTime.value=.332;let k=ac.createGain();k.gain.value=.24;delay.connect(k);k.connect(delay);k.connect(master);
let wind=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),arr=wind.getChannelData(0),v=0;for(let i=0;i<arr.length;i++){v=(v+Math.random()*.14-.07)*.97;arr[i]=v}
let noise=ac.createBufferSource(),filter=ac.createBiquadFilter();noise.buffer=wind;noise.loop=true;filter.type='lowpass';filter.frequency.value=560;
air=ac.createGain();air.gain.value=.058;noise.connect(filter);filter.connect(air);air.connect(master);noise.start()
}
async function toggle(){
try{if(!ac)setup();enabled=!enabled;
if(enabled){await ac.resume();next=ac.currentTime+.06;master.gain.setTargetAtTime(.45,ac.currentTime,.07);loop();clearInterval(timer);timer=setInterval(loop,135)}
else{master.gain.setTargetAtTime(0,ac.currentTime,.06);clearInterval(timer);setTimeout(()=>{if(!enabled)ac.suspend()},400)}
return enabled}catch(err){enabled=false;return false}}
function fx(kind=0){if(!enabled||!ac)return;let notes=[[60,67],[74,81],[48,55],[72,76,79],[60,64,67,72],[79,76,72],[64,69,72,76,79]][kind];notes.forEach((n,j)=>pluck(n,ac.currentTime+.035+j*.087,1.65,.109))}
function setNight(v,cold){afterDark=v;if(air)air.gain.setTargetAtTime(cold?.18:.06,ac.currentTime,.8)}
return {toggle,fx,setNight,get on(){return enabled}}
})();
