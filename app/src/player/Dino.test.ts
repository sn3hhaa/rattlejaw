import {expect,test} from 'vitest'
import * as T from 'three'
import {Dino} from './Dino'
import {Glide} from './Glide'

const clips='idle walk run sprint turn jump double_jump fall land slide crouch look_around collect damage celebrate interact tail deploy soar roll_left roll_right touchdown'.split(' ')
function rig(){
  const root=new T.Object3D(),add=(name:string,to:T.Object3D)=>{const o=new T.Object3D();o.name=name;to.add(o);return o}
  const pelvis=add('pelvis',root);for(const n of ['prism_sails','chest','jaw','skull'])add(n,pelvis)
  for(const s of ['l','r'])add('foot_'+s,add('shin_'+s,add('thigh_'+s,pelvis)))
  // Every clip holds the pelvis still, like a steady glide does.
  return new Dino(root,clips.map(n=>new T.AnimationClip(n,1,[new T.QuaternionKeyframeTrack('pelvis.quaternion',[0,1],[0,0,0,1,0,0,0,1])])))
}
test('holding dive or flare leans the dinosaur without spinning it',()=>{
  for(const pitch of [-1,1]){
    const dino=rig(),glide=new Glide();Object.assign(glide,{active:true,age:2,pitch})
    for(let i=0;i<240;i++){
      dino.update({speed:12,low:false,slide:0,grounded:false,doubled:false,airTicks:60,landTicks:0,yaw:0,oldYaw:0,glide},1/60)
      expect(dino.root.getObjectByName('pelvis')!.quaternion.angleTo(new T.Quaternion())).toBeLessThan(.21)
    }
  }
})
