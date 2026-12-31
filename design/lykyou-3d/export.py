# LYKYOU for the web: lightens the model, assigns the bones and writes a single binary file
import bpy, math, struct, sys, json
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree
out=sys.argv[-1]; D=bpy.data.objects
MAT={'fur head':0,'fur body':1,'fur tail':2,'ear':3,'collar':4,'cord':5,'pencil':6,'iris yellow':7,'iris azure':8,'glint':9,'mark cheek':10,'pencil light':11}
SPEC={'Lashes':12,'Pupil':13,'Glint':14,'Glint small':14,'Tooth':9}
RID={'Head':.13,'Body':.17,'Tail':.20,'Heartbeat':.20,'Mouth':.30,'Lettering LYKN':.22,'Lettering LYKYOU':.20,'Collar':.30,'Nose':.35,'Tooth':.25,'Ear inner':.4,'Pupil':.45,'Eye':.8}
Y=1.35
TAIL=[(-.3,.9,1.75),(-1.5,Y,1.58),(-2.95,Y+.1,1.80),(-3.95,Y+.1,2.70),(-4.30,Y,3.7),(-4.50,Y-.05,4.75)]
def cat(p,t):
    n=len(p)-1; i=min(int(t*n),n-1); u=t*n-i; g=lambda k:p[max(0,min(n,k))]
    return np.array([.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3) for a,b,c,d in zip(g(i-1),g(i),g(i+1),g(i+2))])
F=np.array([cat(TAIL,i/300) for i in range(301)]); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(F,axis=0),axis=1))]; NN=8
nodes_=np.array([[np.interp(L[-1]*k/(NN-1),L,F[:,c]) for c in range(3)] for k in range(NN)])
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bones(name,p):
    n=len(p); a=np.zeros(n,int); b=np.zeros(n,int); w=np.zeros(n)
    if name.startswith('Tail'):
        for i in range(0,n,2000):
            q=p[i:i+2000]; k=np.argmin(((q[:,None]-F[None])**2).sum(2),1); t=L[k]/L[-1]*(NN-1); j=np.minimum(t.astype(int),NN-2); a[i:i+2000]=6+j; b[i:i+2000]=7+j; w[i:i+2000]=t-j
    elif D[name].parent.name=='HeadRig':
        a[:]=1; b=np.where(p[:,0]>0,2,3); w=sm(8.35,9.5,p[:,2])*(abs(p[:,0])>.4)
    else:
        se=lambda c,r,e:((abs((p-np.array(c))/np.array(r))**e).sum(1))**(1/e)
        r=np.minimum(se((0,0,2.55),(1.78,1.45,1.55),2.3),se((0,0,3.55),(1.55,1.28,1.25),2.2))
        b=np.where(p[:,0]>0,4,5); w=sm(1.03,1.5,r)*(p[:,2]>1.9)*(abs(p[:,0])>1.0)
        if name.startswith('Toes') and p[:,2].mean()>1.5: w[:]=1
    return a,b,w
P=[];N=[];K=[];I=[];tot=0; dg=bpy.context.evaluated_depsgraph_get()
for o in sorted(D,key=lambda o:o.name):
    if o.type not in('MESH','CURVE') or o.name=='Floor' or o.name.endswith('outline'): continue
    base=o.name.split('.')[0]; full=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); t=bpy.data.objects.new('t',full); bpy.context.scene.collection.objects.link(t)
    rat=RID.get(base,.5 if o.type=='CURVE' else 1)
    if rat<1: m=t.modifiers.new('d','DECIMATE'); m.ratio=rat
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(t.evaluated_get(dg)); me.calc_loop_triangles()
    p=np.array([v.co for v in me.vertices]); nr=np.array([v.normal for v in me.vertices]); g=np.zeros(len(p))
    h=D.get(o.name+' outline')
    if h:
        kd=KDTree(len(full.vertices)); [kd.insert(v.co,v.index) for v in full.vertices]; kd.balance()
        ix=[kd.find(Vector(q))[1] for q in p]; nr=np.array([full.vertices[i].normal for i in ix]); g=np.array([(h.data.vertices[i].co-full.vertices[i].co).dot(full.vertices[i].normal) for i in ix])
    if base in('Eye','Pupil','Glint','Glint small','Glint nose','Ear inner'): nr=np.where(nr[:,1:2]>0,-nr,nr)
    mt=SPEC.get(base,MAT[o.data.materials[0].name]); a,b,w=bones(o.name,p)
    tri=np.array([x.vertices for x in me.loop_triangles],int)
    P.append(p); N.append(np.c_[nr,g/.2]); K.append(np.c_[a,b,np.round(w*255),np.full(len(p),mt)]); I.append(tri+tot); tot+=len(p); print('PART',o.name,len(p),len(tri))
    bpy.data.objects.remove(t)
P=np.concatenate(P);N=np.concatenate(N);K=np.concatenate(K);I=np.concatenate(I)
P=np.c_[P[:,0],P[:,2],-P[:,1]]; N=np.c_[N[:,0],N[:,2],-N[:,1],N[:,3]]
pi=np.round(P/12*32767).astype('<i2'); ni=np.round(np.clip(N,-1,1)*127).astype('i1')
assert tot<65536
open(out,'wb').write(struct.pack('<II',tot,len(I)*3)+pi.tobytes()+(b'\0'*(-pi.nbytes%4))+ni.tobytes()+K.astype('u1').tobytes()+I.astype('<u2').tobytes())
print('TOTAL',tot,len(I),'NODES',json.dumps([[round(float(q[0]),3),round(float(q[2]),3),round(float(-q[1]),3)] for q in nodes_]))
