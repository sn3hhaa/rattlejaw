# All finish is baked into glTF-native textures. 8x8 padded palette with
# the last four columns of rows 6+7 reserved for wet aggregate.
import numpy as np
pal.update(CHARGE='00a6cf',label='db9746',BLIND='f6b770',WINDOW='4cb5d2')
keys=list(pal)[:52]+[None]*4+list(pal)[52:]
def rect(i):
    if keys[i]=='road':return 4,6,4,2
    return i%8,i//8,1,1
s=256;size=s*8
maps={k:np.zeros((size,size,3),dtype='float32') for k in ('colour','emission','mr','normal')}
maps['normal'][:]=(.5,.5,1)
stream=np.random.default_rng(608)
def cloud(h,w):
    a=stream.standard_normal((h+1,w+1));p=x*w;q=y*h;i=np.minimum(p.astype(int),w-1);j=np.minimum(q.astype(int),h-1);p-=i;q-=j
    return (a[j,i]*(1-p)+a[j,i+1]*p)*(1-q)+(a[j+1,i]*(1-p)+a[j+1,i+1]*p)*q
def unit(v):return np.clip(v,0,1)
def mask(x0,y0,w,h):return (abs(x-x0)<w/2)&(abs(y-y0)<h/2)
for i,key in enumerate(keys):
    if not key:continue
    a,b,w,h=rect(i);sl=np.s_[b*s:(b+h)*s,a*s:(a+w)*s]
    co,em,mr,nm=[p[sl] for p in maps.values()]
    y,x=np.mgrid[0:1:complex(h*s),0:1:complex(w*s)];rgb=np.array(list(bytes.fromhex(pal[key])))/255
    low=cloud(7,7);mid=cloud(29,31);grit=stream.normal(size=y.shape);stain=cloud(4,69)
    edge=np.minimum.reduce([x,y,1-x,1-y])-.054
    rim=np.exp(-np.maximum(0,edge)*45);metal=key in ('steel','copper','navy','ink','ice','petrol','slate')
    fade=.9+.078*low+.047*mid+.067*grit-.18*rim-.21*(1-y)**4-.085*np.maximum(stain,0)
    chip=unit((mid*.41+grit*.56+low*.15+rim*.68-1.68)*2)
    co[:]=rgb*fade[:,:,None]+chip[:,:,None]*(.22 if metal else .13)
    mr[:,:,1]=unit((.4 if metal else .64)+.086*low+.061*mid+.04*grit+.12*rim);mr[:,:,2]=.48 if metal else .035
    if key in ('curb','pave','rust','slate','ocean','teal','grape','denim'):
        # Fine cladding seams and chalked edges
        joint=(np.abs((y*5)%1-.5)<.019)|((abs(((x*3+np.floor(y*5+.5)*.5)%1)-.5)<.011)&(key not in ('curb','pave')))
        co[joint]*=.55;co[np.roll(joint,2,axis=0)&~joint]*=1.24
    if key.isupper():
        co[:]=rgb*.46;em[:]=rgb*(.86+.068*np.cos((y-.5)*4)-.09*rim)[:,:,None];mr[:,:,1]=.38
        if key in ('FIRE','WARM','CHARGE','SEA','BLUE','PURPLE','ROOM'):em*=.77
    if key in ('WINDOW','BLIND','glass','ROOM'):
        # Lit soffit, offset rear wall, shelving, blinds, silhouettes and
        # reflections in the glass. Leave a dark surround at recess edges.
        shade=.34+.38*y-.29*rim+.034*low+.017*grit
        shade+=.12*((x>.26)&(x<.77))-.13*(x<.19)
        for k in range(12):shade-=.16*mask(.1+k*.074,.21,.069,stream.uniform(.14,.53))
        for k in range(4):shade-=.15*mask(.32,.145+.085*k,.41,.014)
        for k in range(9):shade+=.073*np.exp(-((x-.08*k-.18*y+.1)/.012)**2)
        if key in ('BLIND','glass'):shade*=1-.39*((y>.48)&((y*25)%1<.35))
        shade+=.56*mask(.48,.807,.48,.031)+.26*mask(.58,.735,.27,.016)
        co[:]=unit(shade)[:,:,None]*rgb*.76;em[:]=unit(shade*.91)[:,:,None]*rgb if key!='glass' else 0;mr[:,:,1]=.17;mr[:,:,2]=.29
    if key=='label':
        # Product label with diagonal ribbon, seal and fine print.
        co[:]=(.96,.69,.24);co[y>.75]=(.85,.12,.15);co[y<.23]=(.07,.25,.31)
        co[((x-.49)**2+(y-.52)**2)<.046]=(.96,.24,.16);co[abs(y-x*.27-.38)<.037]=(.96,.95,.73)
        for k in range(5):co[mask(.42,.76+.029*k,.46 if k%2 else .57,.014)]=(.97,.89,.68)
    if key=='road':
        # Crushed aggregate, longitudinal tyre lanes, broken wet film and
        # a restrained baked reflection floor for scenes without an HDRI.
        big=cloud(11,14);medium=cloud(60,134);small=cloud(192,320);rain=cloud(193,40)
        wet=unit(.62-.48*big-.23*medium+.21*rain);rough=.48-.34*wet+.06*small+.065*grit
        track=np.exp(-((abs(x-.5)-.19)/.042)**2)
        crack=unit(1-abs(medium*.032+big+.09*small)*30)*unit(.3-low)
        value=.79+.14*big+.15*medium+.125*small+.19*grit-.14*track-.38*crack-.18*wet
        co[:]=value[:,:,None]*np.array([.253,.252,.31]);co[grit>2.3]+=.14
        mr[:,:,1]=np.clip(rough+.09*track,.11,.67);mr[:,:,2]=.08+.15*wet
        for pos,col in [(.17,(.02,.113,.18)),(.36,(.02,.05,.087)),(.68,(.165,.049,.036)),(.85,(.17,.044,.088))]:
            em[:]+=np.exp(-((x-pos+rain*.031)/.061)**2)[:,:,None]*col*(wet*.63+.3+.27*small+.32*rain)[:,:,None]
        em[:]*=unit((np.minimum(y,1-y)-.045)*9)[:,:,None]
        relief=.33*small+.29*medium+.22*grit-.34*crack+.15*rain
        dy,dx=np.gradient(relief);nm[:,:,0]=.5-dx*(.32-.19*wet);nm[:,:,1]=.5-dy*(.32-.19*wet)
    elif key in ('pave','curb','slate','rust','steel','grape','ocean','teal','navy','copper'):
        dy,dx=np.gradient(co[:,:,1]);nm[:,:,0]=.5-dx*.46;nm[:,:,1]=.5-dy*.46
# Packed and saved PNGs. Non-colour for scalar and normal data.
links=mat.node_tree.links
for j,(name,arr) in enumerate(maps.items()):
    if j:arr=(arr[::2,::2]+arr[1::2,::2]+arr[::2,1::2]+arr[1::2,1::2])*.25
    # Reduce colour entropy without banding emission gradients.
    if j in (0,2):arr=np.round(arr*127)/127
    n=len(arr);base_name='relay_'+name;im=bpy.data.images.new(base_name,n,n,alpha=False)
    if j>=2:im.colorspace_settings.name='Non-Color'
    rgba=np.ones((n,n,4),dtype='float32');rgba[:,:,:3]=unit(arr);im.pixels.foreach_set(rgba.ravel())
    im.filepath_raw=str(project/(base_name+'.png'));im.file_format='PNG';im.save();im.pack()
    tex=nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-865,230-330*j)
    if j<2:links.new(tex.outputs[0],bs.inputs['Emission Color' if j else 'Base Color'])
    elif name=='mr':
        sep=nodes.new('ShaderNodeSeparateColor');sep.location=(-500,-384);links.new(tex.outputs[0],sep.inputs[0]);links.new(sep.outputs[1],bs.inputs['Roughness']);links.new(sep.outputs[2],bs.inputs['Metallic'])
    else:
        normal=nodes.new('ShaderNodeNormalMap');normal.location=(-490,-785);links.new(tex.outputs[0],normal.inputs['Color']);links.new(normal.outputs[0],bs.inputs['Normal'])
del maps
