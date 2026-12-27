import {beforeAll,expect,it} from 'vitest'
import R from '@dimforge/rapier3d-compat'
import {Clock,Input} from '../core/input'
import {Motor} from './Motor'

beforeAll(async()=>{await R.init()})
function room(){
  const world=new R.World({x:0,y:-24,z:0})
  world.createCollider(R.ColliderDesc.cuboid(25,.5,25).setTranslation(0,-.5,0))
  const m=new Motor(world),i=new Input();world.step()
  const tick=(n=1)=>{while(n--){m.step(i,0);i.endTick()}}
  return {world,m,i,tick}
}
it('keeps edges for the next tick and drops stall debt',()=>{
  const c=new Clock(),i=new Input();let jumps=0,n=0
  const tick=()=>{n++;if(i.edges.has('Space'))jumps++;i.endTick()}
  i.edges.add('Space');c.advance(.002,tick);expect(n).toBe(0)
  c.advance(1,tick);expect(n).toBe(5);expect(jumps).toBe(1)
})
it('hits the design apex; allows only one air reset',()=>{
  const {m,i,tick,world}=room();i.edges.add('Space');tick(24)
  expect(m.pos.y).toBeCloseTo(1.92,2)
  i.edges.add('Space');tick(10);expect(m.doubled).toBe(true)
  i.edges.add('Space');tick();expect(m.velocity.y).toBeCloseTo(4)
  tick(62);expect(m.grounded).toBe(true);expect(m.doubled).toBe(false);world.free()
})
it('slides for 39 ticks, stays low under a beam and stands clear',()=>{
  const {world,i,tick,m}=room()
  world.createCollider(R.ColliderDesc.cuboid(2,.25,1).setTranslation(0,1.3,-4))
  i.held.add('KeyW');tick(15);expect(m.speed).toBeCloseTo(4.5,1)
  i.edges.add('KeyC');tick(39);expect(m.slide).toBe(1);tick()
  expect(m.slide).toBe(0);expect(m.low).toBe(true);expect(m.pos.y).toBeCloseTo(0,2)
  // At 4.5 m/s check full capsule clearance, not an extra metre of travel.
  tick(85);expect(m.low).toBe(false);expect(m.pos.z+.34).toBeLessThan(-5);world.free()
})
