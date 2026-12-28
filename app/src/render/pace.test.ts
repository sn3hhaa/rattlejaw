import {expect,test} from 'vitest'
import {Pace} from './pace'

function run(cost:(scale:number)=>number,frames=600){
  const pace=new Pace();let now=1000
  for(let i=0;i<frames;i++)pace.frame(now+=cost(pace.scale))
  return pace
}
test('fast graphics keep full size',()=>{expect(run(()=>16.7).scale).toBe(1);expect(run(()=>7).scale).toBe(1)})
test('slow graphics get a smaller picture, never below three quarters',()=>{
  const scale=run(s=>8+24*s*s).scale
  expect(scale).toBeLessThan(1);expect(scale).toBeGreaterThanOrEqual(.75)
})
test('full size returns when a smaller picture does not help',()=>expect(run(()=>33.3).scale).toBe(1))
test('a few long pauses change nothing',()=>{
  const pace=new Pace();let now=1000
  for(let i=0;i<600;i++)pace.frame(now+=i%20?16.7:180)
  expect(pace.scale).toBe(1)
})
