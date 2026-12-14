let ctx,motor,gain,rain,beat=0,next=0
export function init(){
 ctx=new AudioContext;motor=ctx.createOscillator();motor.type='sawtooth';gain=ctx.createGain();gain.gain.value=0;motor.connect(gain).connect(ctx.destination);motor.start()
 let buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()-.5
 let src=ctx.createBufferSource();src.buffer=buf;src.loop=true;rain=ctx.createGain();rain.gain.value=0;src.connect(rain).connect(ctx.destination);src.start()
}
export function sound(freq,len=.11,volume=.05,type='sine',end=freq*.6){
 if(!ctx)return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+len);g.gain.value=volume;g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ctx.destination);o.start();o.stop(t+len)
}
export function music(c,station,wet,cops,on){
 if(!ctx)return
 if(!on){if(ctx.state==='running')ctx.suspend();return}
 if(ctx.state==='suspended')ctx.resume()
 let t=ctx.currentTime
 motor.frequency.setTargetAtTime(c?30+c.rpm*(.019+c.type*.002):40,t,.05);gain.gain.setTargetAtTime(c?.028:0,t,.08)
 rain.gain.value=wet?.087:.005
 if(t>next){next=t+[.24,.155,.128,.19][c?station:0];beat++
 if(cops&&beat%2===0)sound(beat%4?680:980,.43,.032,'triangle',beat%4?980:680)
 if(c&&station){
 let root=[110,146.83,98,130.81][(beat>>3)%4],n=[0,7,10,14,17,15,12,10,7,14,19,17,15,12,7,3][beat*station%16]
 if(beat%2===0)sound(root/2,.32,.088,'triangle',root/2)
 if(beat%4===0)sound(135,.2,.13,'sine',35)
 let f=root*2**(n/12);sound(f,.35,.041,station===2?'square':'sine',f)
 }else if(Math.random()<.028)sound(1600,.14,.012,'sine',2700)}
}
