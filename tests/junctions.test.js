import test from 'node:test'
import assert from 'node:assert/strict'
import { commuter,advance,intersects,large,busBlocked,lengths,phaseAt,signalLimit } from '../src/traffic.js'
import { BusRoute,stops,sample,overlaps } from '../src/busRoute.js'

test('The pedestrian phase has protected green time and a clearance interval',()=>{
  for(const east of [true,false]) {
    for(let i=0;i<360;i++) {
      const phase=phaseAt(i/10,east)
      if(phase.walk) assert.equal(phase.main,'red')
      if(phase.main==='green')assert.equal(phase.side,'red')
      if(phase.side==='green')assert.equal(phase.main,'red')
    }
  }
  const car={x:22.4,z:60.6,l:2.1,dx:0,dz:1,speed:0}
  assert.equal(signalLimit(car,18),0)
  assert.equal(signalLimit(car,3),Infinity)
  assert.equal(signalLimit({...car,z:64},18)>0,true)
})

test('Two double deckers and nine cars clear both junctions over ten minutes',()=>{
  const fleet=['compact','audi','ford','hatch','minivan','porsche','mini','ford','minivan']
  const cars=fleet.map((m,i)=>commuter(i,lengths[m],fleet.length))
  const routes=[new BusRoute(),new BusRoute()]
  Object.assign(routes[1],{stop:stops[2],pose:sample(stops[2],0),remaining:8,dwell:8})
  for(let i=0;i<12000;i++){
    advance(cars,.05,routes.map(r=>r.pose),null,null,[],routes[0].elapsed,i<6000?1:.76)
    for(const r of routes){
      const other=routes[r===routes[0]?1:0]
      r.step(.05,q=>busBlocked(cars,q)||overlaps(other.pose,q.x,q.z,Math.PI/2-q.a,6.84,1.34))
    }
    const all=cars.concat(routes.map(r=>large(r.pose)))
    for(let j=0;j<all.length;j++) for(let k=0;k<j;k++) assert(!intersects(all[j],all[k]))
  }
  for(const c of cars) assert(c.d>c.lap*5)
  for(const r of routes) assert(r.travel>800)
})
