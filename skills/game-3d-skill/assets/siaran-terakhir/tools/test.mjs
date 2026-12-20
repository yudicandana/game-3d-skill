import assert from 'node:assert/strict'
import {Game,blocked} from '../game/sim.js'
const idle={x:0,z:0,turn:0,run:false,sneak:false}
function start(){
 const events=[]
 const game=new Game(e=>events.push(e))
 function go(key,frames){
  let control={...idle,x:(key==='d')-(key==='a'),z:(key==='w')-(key==='s'),turn:(key==='right')-(key==='left')}
  for(let i=0;i<frames;i++){
   game.tick(1/60,control)
   assert(!blocked(game.p.x,game.p.z),'player left walkable area')
   assert(game.energy>=0&&game.energy<=1)
   assert(game.n===game.got.filter(Boolean).length)
  }
 }
 function pickup(i){
  assert.equal(game.near,i)
  game.use()
  assert.equal(game.n,i+1)
 }
 game.use()
 assert.equal(game.outcome,'')
 assert.equal(game.tuning,false)
 go('a',44);go('w',46);go('a',264);go('w',530)
 assert(events.includes('knock'))
 pickup(0)
 return {game,go,pickup,events}
}
{
 const {game,go}=start()
 go('',1200)
 assert.equal(game.outcome,'lost')
 console.log('PASS interception')
}
{
 const {game,go,events}=start()
 go('left',88);go('',540)
 assert(events.includes('repel'))
 assert(game.hidden>0)
 const charge=game.energy
 game.toggle()
 go('',120)
 assert(game.energy>charge)
 console.log('PASS flashlight, repel and recharge')
}
for(const retry of [false,true]){
 const {game,go,pickup}=start()
 for(let i=1;i<3;i++){go('s',37);go('d',308);go('w',37);pickup(i)}
 go('s',530);go('a',264);go('left',44)
 assert.equal(game.near,3)
 game.use()
 assert(game.tuning)
 if(retry){
  go('',1100)
  assert.equal(game.outcome,'lost')
  game.tune()
  assert.equal(game.n,3)
 }
 game.dial(1);game.repeat=.29
 go('right',152)
 assert.equal(game.frequency,937)
 assert(!game.outcome)
 go('',96)
 assert.equal(game.outcome,'win')
 console.log('PASS broadcast'+(retry?' after timeout and retry':''))
}
