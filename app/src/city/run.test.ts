import {expect,it} from 'vitest'
import {Vector3} from 'three'
import {Run,grids,vents,jump,sprint,roof,quota} from './run'

const player=(pos:Vector3)=>({pos,grounded:true,speed:0,velocity:new Vector3(),fell:false})
it('grids have grace between hits, and a terminal loss cannot change',()=>{
  const r=new Run(),m=player(grids[0].p)
  for(let i=0;i<105;i++)r.step(m,false)
  expect(r.hp).toBe(2)
  for(let i=0;i<106;i++)r.step(m,false)
  expect(r.hp).toBe(0);expect(r.over).toBe(true)
  const t=r.ticks;r.step({...player(sprint),speed:7},false)
  expect(r.ticks).toBe(t);expect(r.fast).toBe(false)
})
it('warning steam is safe, active steam and hard landings hurt; lethal falls bypass grace',()=>{
  const r=new Run(),m=player(vents[0].p);r.ticks=208;r.step(m,false);expect(r.hp).toBe(3)
  r.step(m,false);expect(r.hp).toBe(2)
  r.shield=0;r.peak=8;r.step(player(new Vector3()),false);expect(r.hp).toBe(1)
  r.peak=44;r.step(player(new Vector3()),false);expect(r.hp).toBe(0)
  expect(r.cause).toBe('Fatal fall')
})
it('a fresh attempt resets all progress, trials heal once, roof needs power and quota',()=>{
  const r=new Run();r.hp=1;r.step({...player(sprint),speed:7},false);r.step({...player(sprint),speed:7},false)
  expect(r.hp).toBe(2);r.step({...player(jump),grounded:false,velocity:new Vector3(0,8,0)},false)
  expect(r.hp).toBe(3);r.step(player(roof),false);expect(r.won).toBe(false)
  r.online=true;for(let i=0;i<quota-1;i++)r.collected.add(String(i))
  r.step(player(roof),false);expect(r.won).toBe(false);r.collected.add('last');r.step(player(roof),false)
  expect(r.won).toBe(true);r.hurt('fall',3);expect(r.hp).toBe(3)
  expect(new Run()).toMatchObject({fast:false,air:false,online:false,hp:3,count:0,ticks:0,over:false,shield:0})
})
