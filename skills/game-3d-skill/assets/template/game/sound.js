// Procedural four-stroke engine, slipstream and cockpit cues. No audio files.
export function createSound() {
  let ctx,master,motor,prop,body,air,wind,rumble,noise,alarm=0
  const gain=(to,value=0)=>{
    const g=ctx.createGain()
    g.gain.value=value
    g.connect(to)
    return g
  }
  const filter=(type,hz,to)=>{
    const b=ctx.createBiquadFilter()
    b.type=type
    b.frequency.value=hz
    b.Q.value=.68
    b.connect(to)
    return b
  }
  function hiss(out,loop) {
    const src=ctx.createBufferSource()
    src.buffer=noise
    src.loop=loop
    src.connect(out)
    src.start()
  }
  function voice(type,out) {
    const o=ctx.createOscillator()
    if(typeof type==='string') o.type=type
    else o.setPeriodicWave(type)
    o.frequency.value=28
    o.connect(out)
    o.start()
    return o
  }
  function unlock(muted) {
    if(muted || !window.AudioContext)return
    if(ctx) {
      if(ctx.state==='suspended')ctx.resume().catch(()=>{})
      return
    }
    try { ctx=new AudioContext() } catch { return }
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-12
    limiter.ratio.value=5
    limiter.connect(ctx.destination)
    master=gain(limiter,.7)
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
    motor=gain(master)
    body=filter('lowpass',420,motor)
    const wave=ctx.createPeriodicWave(new Float32Array(13),
      Float32Array.of(0,.46,.98,.21,.54,.14,.31,.13,.26,.085,.13,.04,.07))
    prop=voice(wave,body)
    rumble=voice('triangle',gain(body,.34))
    hiss(filter('lowpass',250,gain(body,1.35)),true)
    wind=gain(master)
    air=filter('bandpass',690,wind)
    hiss(air,true)
    voice('sine',gain(prop.detune,6)).frequency.value=4.6
  }
  function tone(freq,delay=0,dur=.32,level=.14,end=freq,type='sine') {
    const t=ctx.currentTime+delay, o=ctx.createOscillator(), g=gain(master)
    o.type=type
    o.frequency.setValueAtTime(freq,t)
    o.frequency.exponentialRampToValueAtTime(end,t+dur)
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(level,t+.012)
    g.gain.exponentialRampToValueAtTime(.0001,t+dur)
    o.connect(g)
    o.start(t)
    o.stop(t+dur+.02)
  }
  function burst(hz,duration,volume) {
    const g=gain(master), b=filter('lowpass',hz,g), t=ctx.currentTime
    b.frequency.exponentialRampToValueAtTime(80,t+duration)
    g.gain.setValueAtTime(volume,t)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    hiss(b,false)
  }
  function cue(e,f) {
    if(!ctx) return
    const chord=(a,step,dur)=>a.forEach((h,i)=>{
      tone(h,i*step,dur,.145)
      tone(h*2.002,i*step,.24,.033)
    })
    switch(e) {
      case 'select': tone(554,0,.105,.075,660); break
      case 'start': alarm=0; chord([330,494,659],.07,.35); break
      case 'gear': burst(720,.93,.46); tone(112,.41,.26,.14,46); break
      case 'gate': {
        const h=[440,494,554,659,740][Math.min(4,f.combo)]
        chord([h,h*1.5,h*2],.059,.35)
        burst(3200,.44,.17)
        break
      }
      case 'ready': chord([784,1047],.12,.47); break
      case 'supply': chord([523,659,784,1047],.073,.54); break
      case 'drop': burst(2100,.69,.32); tone(176,0,.34,.19,57); break
      case 'touch': burst(1250,.85,.71); tone(104,0,.38,.37,32); break
      case 'scrape': burst(7100,.34,.63); tone(155,0,.17,.16,65,'triangle'); break
      case 'miss': tone(330,0,.38,.16,164,'triangle'); break
      case 'crash':
        burst(f.agl<2 && f.y<3?7900:2500,2.3,1.64)
        tone(105,0,1.45,.73,24,'triangle')
        break
      case 'complete':
        chord([392,494,587,784,988,1175,1568],.114,1.12)
        tone(196,.34,1.3,.18)
        tone(392,.7,1.35,.15)
        break
    }
  }
  function update(f,muted,help) {
    if(!ctx)return
    const t=ctx.currentTime, active=f.mode==='playing' && !help
    const p=f.throttle, speed=f.speed/60
    const rpm=(730+2040*p+75*speed-65*Math.sin(f.pitch))/60
    const set=(k,x,r=.105)=>k.setTargetAtTime(x,t,r)
    set(master.gain,muted||document.hidden?0:.7,.026)
    set(motor.gain,active && f.fuel>0 ? .097+p*.124 : 0,.15)
    set(prop.frequency,rpm)
    set(rumble.frequency,rpm*1.992)
    set(body.frequency,260+400*p)
    set(air.frequency,290+speed*490+Math.abs(f.roll)*150)
    set(wind.gain,active ? .195*speed*speed+(f.brake ? .18 : 0)+f.gear*.04 : 0)
    if(active && t>alarm && /STALL|PULL UP|OVERSPEED/.test(f.warning)){
      tone(490,0,.11,.102)
      tone(490,.16,.11,.102)
      alarm=t+1.25
    }
  }
  return {unlock,cue,update}
}
