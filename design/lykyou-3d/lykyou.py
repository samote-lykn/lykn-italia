# LYKYOU in 3D: costruisce la mascotte dall'immagine ufficiale. Unità = 100 px dell'immagine: x=(px-450)/100, z=(1080-py)/100
import bpy, math, sys, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT=os.path.dirname(os.path.abspath(__file__))+'/out/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
P=lambda px,py:((px-450)/100,(1080-py)/100)
def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
INK='#4a3a4c'
# ---------- materiali ----------
def tree(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); return m,n
def math_(n,op,a,b=None,c=None,clamp=False):
    x=n.nodes.new('ShaderNodeMath'); x.operation=op; x.use_clamp=clamp
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): x.inputs[i].default_value=v
        else: n.links.new(v,x.inputs[i])
    return x.outputs[0]
def mix(n,f,a,b,mode='MIX'):
    x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode
    for s,v in((x.inputs[0],f),(x.inputs[6],a),(x.inputs[7],b)):
        if isinstance(v,(int,float,tuple)): s.default_value=v
        else: n.links.new(v,s)
    return x.outputs[2]
def noise(n,co,scale,detail=3,rough=.55):
    x=n.nodes.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=detail; x.inputs['Roughness'].default_value=rough; n.links.new(co,x.inputs['Vector']); return x.outputs[0]
def step(n,v,a,b): return math_(n,'SMOOTHSTEP',v,None) if False else maprange(n,v,a,b)
def maprange(n,v,a,b):
    x=n.nodes.new('ShaderNodeMapRange'); x.interpolation_type='SMOOTHSTEP'; n.links.new(v,x.inputs[0]); x.inputs[1].default_value=a; x.inputs[2].default_value=b; return x.outputs[0]
def paint(name,base,shade,spots=(),low=None,grain=.10,hatch=True,punta=None):
    """Acquerello: due toni con bordo irregolare, chiazze di colore, tratteggio a matita nell'ombra.
    spots: (centro x, centro z, raggio x, raggio z, colore, forza); low: (z, colore) sotto quella quota"""
    m,n=tree(name); L=n.links
    co=n.nodes.new('ShaderNodeTexCoord').outputs['Object']; sep=n.nodes.new('ShaderNodeSeparateXYZ'); L.new(co,sep.inputs[0]); X,Y,Z=sep.outputs
    wob=math_(n,'SUBTRACT',noise(n,co,1.6,4),.5)
    d=n.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(1,1,1,1); s=n.nodes.new('ShaderNodeShaderToRGB'); L.new(d.outputs[0],s.inputs[0]); bw=n.nodes.new('ShaderNodeRGBToBW'); L.new(s.outputs[0],bw.inputs[0])
    lit=math_(n,'ADD',bw.outputs[0],math_(n,'MULTIPLY',wob,.28))
    light=maprange(n,lit,.33,.42)
    b=rgb(base)
    if low: b=mix(n,maprange(n,math_(n,'ADD',Z,math_(n,'MULTIPLY',wob,.12)),low[0]+.02,low[0]-.02),b,rgb(low[1]))
    if punta:
        lin=lambda a,b,c,d:math_(n,'ADD',math_(n,'ADD',math_(n,'MULTIPLY',X,a),math_(n,'MULTIPLY',Z,b)),math_(n,'ADD',math_(n,'MULTIPLY',Y,c),d))
        zig=math_(n,'PINGPONG',lin(.8,.6,.9,20),.46); q=math_(n,'ADD',math_(n,'SUBTRACT',lin(-.6,.8,0,-3.62),math_(n,'MULTIPLY',zig,1.75)),math_(n,'MULTIPLY',wob,.12))
        bianca=maprange(n,q,-.02,.02); b=mix(n,maprange(n,q,-1.9,-.1),b,rgb('#dac7bc')); b=mix(n,bianca,b,rgb(punta)); riga=maprange(n,math_(n,'ABSOLUTE',q),.075,.05)
    front=maprange(n,Y,.2,-.4)
    for cx,cz,rx,rz,c,k,*cy in spots:
        a=math_(n,'DIVIDE',math_(n,'SUBTRACT',X,cx),rx); e=math_(n,'DIVIDE',math_(n,'SUBTRACT',Z,cz),rz)
        r=math_(n,'ADD',math_(n,'SQRT',math_(n,'ADD',math_(n,'MULTIPLY',a,a),math_(n,'MULTIPLY',e,e))),math_(n,'MULTIPLY',wob,.18))
        if cy: q=math_(n,'DIVIDE',math_(n,'SUBTRACT',Y,cy[0]),.80); r=math_(n,'SQRT',math_(n,'ADD',math_(n,'MULTIPLY',r,r),math_(n,'MULTIPLY',q,q)))
        soft=.6 if k<.3 else .05
        b=mix(n,math_(n,'MULTIPLY',math_(n,'MULTIPLY',maprange(n,r,1+soft*.3,1-soft),k),front),b,rgb(c))
    dark=mix(n,1.0,b,mix(n,bianca,rgb(shade),rgb('#f3f1fb')) if punta else rgb(shade),'MULTIPLY')
    c=mix(n,light,dark,b)
    if punta: c=mix(n,riga,c,rgb(INK))
    # pigmento più denso e grana della carta
    g=math_(n,'ADD',math_(n,'MULTIPLY',noise(n,co,2.2,6,.7),grain*1.2),math_(n,'MULTIPLY',noise(n,co,22,2),grain))
    v=math_(n,'ADD',math_(n,'SUBTRACT',1,g),grain*1.1); cv=n.nodes.new('ShaderNodeCombineColor'); [L.new(v,i) for i in cv.inputs[:3]]
    c=mix(n,1.0,c,cv.outputs[0],'MULTIPLY')
    if hatch:
        w=math_(n,'ADD',math_(n,'ADD',math_(n,'MULTIPLY',X,1.0),math_(n,'MULTIPLY',Z,.55)),math_(n,'MULTIPLY',Y,-.8))
        l=math_(n,'ABSOLUTE',math_(n,'SINE',math_(n,'ADD',math_(n,'MULTIPLY',w,19),math_(n,'MULTIPLY',wob,3))))
        h=math_(n,'MULTIPLY',maprange(n,l,.16,.02),math_(n,'MULTIPLY',maprange(n,lit,.27,.16),maprange(n,noise(n,co,1.3,2),.48,.56)))
        c=mix(n,math_(n,'MULTIPLY',h,.34),c,rgb(INK))
    e=n.nodes.new('ShaderNodeEmission'); L.new(c,e.inputs[0]); o=n.nodes.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0],o.inputs[0]); return m
def flat(name,c,grain=.12):
    m,n=tree(name); co=n.nodes.new('ShaderNodeTexCoord').outputs['Object']; e=n.nodes.new('ShaderNodeEmission')
    n.links.new(mix(n,math_(n,'MULTIPLY',noise(n,co,5,5,.7),grain*2),rgb(c),(1,1,1,1)),e.inputs[0]); o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0],o.inputs[0]); return m
def hull_mat():
    m,n=tree('contorno'); m.use_backface_culling=True
    co=n.nodes.new('ShaderNodeTexCoord').outputs['Object']; geo=n.nodes.new('ShaderNodeNewGeometry')
    e=n.nodes.new('ShaderNodeEmission'); n.links.new(mix(n,maprange(n,noise(n,co,24,2),.55,.75),rgb(INK),rgb('#75637a')),e.inputs[0])
    t=n.nodes.new('ShaderNodeBsdfTransparent'); x=n.nodes.new('ShaderNodeMixShader'); n.links.new(geo.outputs['Backfacing'],x.inputs[0]); n.links.new(e.outputs[0],x.inputs[1]); n.links.new(t.outputs[0],x.inputs[2])
    o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(x.outputs[0],o.inputs[0]); return m
CREAM,PINK='#fff1e6','#f4a3a8'
FUR='#efe1d8'; SH='#e2d8ea'
M=dict(
 testa=paint('pelo testa',FUR,SH,[(0,7.65,1.9,.75,'#ecd2bf',.29),(0,5.45,1.62,.98,CREAM,1),(-2.3,5.85,.58,.55,'#f3a3aa',.9,-1.45),(2.3,5.85,.58,.55,'#f3a3aa',.9,-1.45)],hatch=False),
 corpo=paint('pelo corpo',FUR,SH,low=(.92,CREAM)), pelo=paint('pelo',FUR,SH), coda=paint('pelo coda',FUR,SH,punta='#fffefa'),
 rosa=paint('orecchio',PINK,'#e9b9c6',hatch=False), scuro=paint('collare','#574459','#b3a3b8',grain=.2,hatch=False),
  filo=paint('cordoncino','#584460','#85779a',grain=.04,hatch=False),
 ink=flat('matita',INK,0), giallo=paint('iride gialla','#ffcb45','#ffe2a0',hatch=False,grain=.12), blu=paint('iride azzurra','#9dd0ee','#cfe3f2',hatch=False,grain=.12),
 bianco=flat('luce','#fffefb',0), segno=flat('segno guancia','#d9606f',.05), leggera=flat('matita leggera','#8f7f8d',.1))
HULL=hull_mat()
# ---------- geometria ----------
def obj(name,v,f,mat=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v],[],f); me.update(); o=bpy.data.objects.new(name,me); col.objects.link(o)
    if mat: me.materials.append(mat)
    for p in me.polygons: p.use_smooth=True
    return o
def ell(c,r,e=2.0,nu=48,nv=32):
    """ellissoide; e>2 = più squadrato"""
    q=lambda t:math.copysign(abs(t)**(2/e),t); v=[(c[0],c[1],c[2]+r[2])]; f=[]
    for i in range(1,nv):
        a=math.pi*i/nv
        for j in range(nu):
            b=2*math.pi*j/nu; v.append((c[0]+r[0]*q(math.sin(a))*q(math.cos(b)),c[1]+r[1]*q(math.sin(a))*q(math.sin(b)),c[2]+r[2]*q(math.cos(a))))
    v.append((c[0],c[1],c[2]-r[2])); k=len(v)-1
    for j in range(nu):
        J=(j+1)%nu; f.append((0,1+j,1+J)); f.append((k,1+(nv-2)*nu+J,1+(nv-2)*nu+j))
        for i in range(nv-2): f.append((1+i*nu+j,1+(i+1)*nu+j,1+(i+1)*nu+J,1+i*nu+J))
    return v,f
def cat(p,t):
    """Catmull-Rom su tuple di qualunque lunghezza"""
    n=len(p)-1; i=min(int(t*n),n-1); u=t*n-i; g=lambda k:p[max(0,min(n,k))]
    return [.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3) for a,b,c,d in zip(g(i-1),g(i),g(i+1),g(i+2))]
def sweep(pts,n=28,m=24):
    """pts: (x,y,z,raggio nel piano,raggio in profondità)"""
    v=[];f=[]; S=[cat(pts,i/n) for i in range(n+1)]
    for i,s in enumerate(S):
        a,b=S[max(0,i-1)],S[min(n,i+1)]; tx,tz=b[0]-a[0],b[2]-a[2]; l=math.hypot(tx,tz) or 1; nx,nz=-tz/l,tx/l
        for j in range(m):
            t=2*math.pi*j/m; r=max(s[3],.01)*math.cos(t); v.append((s[0]+nx*r,s[1]+max(s[4],.01)*math.sin(t),s[2]+nz*r))
    for i in range(n):
        for j in range(m): J=(j+1)%m; f.append((i*m+j,i*m+J,(i+1)*m+J,(i+1)*m+j))
    f.append(tuple(range(m))); f.append(tuple(n*m+j for j in reversed(range(m)))); return v,f
def fuse(name,parts,mat,vox=.05,smooth=10,out=.055):
    v=[];f=[]
    for a,b in parts: k=len(v); v+=a; f+=[tuple(i+k for i in q) for q in b]
    o=obj(name,v,f)
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=smooth
    for x in('r','s'): bpy.ops.object.modifier_apply(modifier=x)
    o.select_set(False); o.data.materials.clear(); o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth=True
    if out: outline(o,out)
    return o
TXT=bpy.data.textures.new('tratto','CLOUDS'); TXT.noise_scale=.9
def outline(o,t):
    """contorno a matita: guscio rovesciato, spessore irregolare"""
    import random
    from mathutils import noise as N
    # nelle pieghe strette il contorno sparisce, altrimenti sbuca dal pelo
    V=o.data.vertices; nb=[[] for _ in V]
    for e in o.data.edges: a,b=e.vertices; nb[a].append(b); nb[b].append(a)
    cur=[(sum((V[j].co for j in q),Vector())/len(q)-v.co).dot(v.normal)/max(1e-6,sum((V[j].co-v.co).length for j in q)/len(q)) if q else 0 for v,q in zip(V,nb)]
    fold=[max(0,min(1,(c-.06)/.10)) for c in cur]
    for _ in range(7): fold=[max(f,.9*max((fold[j] for j in q),default=0)) for f,q in zip(fold,nb)]
    for _ in range(6): fold=[(f+sum(fold[j] for j in q))/(1+len(q)) for f,q in zip(fold,nb)]
    W=[(.75+.25*max(-1,min(1,1.6*N.noise(v.co*.8))))*(1-min(1,1.5*fold[v.index]))-.45*min(1,1.5*fold[v.index]) for v in V]
    h=obj(o.name+' contorno',[v.co+v.normal*t*w for v,w in zip(V,W)],[tuple(reversed(p.vertices)) for p in o.data.polygons],HULL)
def bvh(o): return BVHTree.FromPolygons([v.co for v in o.data.vertices],[p.vertices for p in o.data.polygons])
def hit(b,x,z,back=False):
    r=b.ray_cast(Vector((x,20 if back else -20,z)),Vector((0,-1 if back else 1,0))); return r[0].y if r[0] else None
def decal(name,poly,b,mat,off=.02,dome=0,rings=12,out=0):
    """forma piatta appoggiata sulla superficie"""
    cx=sum(p[0] for p in poly)/len(poly); cz=sum(p[1] for p in poly)/len(poly); n=len(poly); v=[];f=[]; last=0
    for i in range(rings+1):
        r=i/rings
        for x,z in(poly if i else [(cx,cz)]):
            X,Z=cx+(x-cx)*r,cz+(z-cz)*r; y=hit(b,X,Z); last=y if y is not None else last
            v.append((X,last-off-dome*(1-r*r),Z))
    for j in range(n):
        J=(j+1)%n; f.append((0,1+j,1+J))
        for i in range(rings-1): f.append((1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+J,1+i*n+J))
    o=obj(name,v,f,mat); return o
def dens(poly,k=8):
    r=[]
    for a,b in zip(poly,poly[1:]+poly[:1]): r+=[(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(k)]
    return r
def stroke(name,pts,b,mat,w=.055,off=.0,curve=True,taper=True,back=False,n=0):
    """tratto di matita sulla superficie: tubo con pressione che cambia"""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=3; s=c.splines.new('POLY')
    n=n or max(6,int(len(pts)*9)); q=[cat(pts,i/n) if curve else None for i in range(n+1)]
    if not curve:
        q=[]; 
        for a,d in zip(pts,pts[1:]): q+=[(a[0]+(d[0]-a[0])*i/8,a[1]+(d[1]-a[1])*i/8) for i in range(8)]
        q.append(pts[-1])
    s.points.add(len(q)-1); y=0
    from mathutils import noise as N
    for i,(p,k) in enumerate(zip(s.points,q)):
        h=hit(b,k[0],k[1],back); y=h if h is not None else y; p.co=(k[0],y+(off if back else -off),k[1],1); t=i/(len(q)-1)
        p.radius=w*(.8+.3*N.noise(Vector((k[0]*2,k[1]*2,0))))*((.45+.55*math.sin(math.pi*min(1,max(0,t)))**.5) if taper else 1)
    o=bpy.data.objects.new(name,c); c.materials.append(mat); col.objects.link(o); return o
def rilievo(name,vie,b,w,su=.02,back=False,out=0):
    parti=[]; sg=1 if back else -1; ult=[0]
    def P3(x,z): h=hit(b,x,z,back); ult[0]=h if h is not None else ult[0]; return (x,ult[0]+sg*su,z)
    for via in vie:
        q=[]
        for a,d in zip(via,via[1:]): n=max(2,int(math.hypot(d[0]-a[0],d[1]-a[1])/.09)); q+=[P3(a[0]+(d[0]-a[0])*i/n,a[1]+(d[1]-a[1])*i/n) for i in range(n)]
        q.append(P3(*via[-1]))
        parti+=[ell(p,(w,w,w),2,12,8) for p in q]+[sweep([a+(w,w),d+(w,w)],2,12) for a,d in zip(q,q[1:])]
    return fuse(name,parti,M['filo'],w*.28,7,out)
def morbida(pts,n=48): return [tuple(cat(pts,i/n)) for i in range(n+1)]
def circ(cx,cz,rx,rz,n=64): return [(cx+rx*math.cos(2*math.pi*i/n),cz+rz*math.sin(2*math.pi*i/n)) for i in range(n)]

# --- testa
def criniera():
    d=[(0,8.5),(1.2,8.45),(2.0,8.3),(2.5,7.93),(3.1,7.47),(3.7,7.17),(4.5,7.06),(4.22,6.74),(3.78,6.36),(3.25,6.08),(4.05,5.95),(3.78,5.62),(3.38,5.34),(2.9,5.16),(3.55,4.92),(2.95,4.66),(2.2,4.47),(1.2,4.32),(0,4.28)]
    # spessore dalla distanza dal bordo, sfumato: le punte si assottigliano e le pieghe muoiono subito
    import numpy as np
    P=np.array(d+[(-x,z) for x,z in reversed(d[1:-1])]); Q=np.roll(P,-1,0); g=.022
    xs=np.arange(-4.7,4.7+g,g); zs=np.arange(4.1,8.7,g); X,Z=np.meshgrid(xs,zs,indexing='ij'); D=np.full(X.shape,9.); I=np.zeros(X.shape,bool)
    for (ax,az),(bx,bz) in zip(P,Q):
        ux,uz=bx-ax,bz-az; t=np.clip(((X-ax)*ux+(Z-az)*uz)/(ux*ux+uz*uz),0,1); D=np.minimum(D,np.hypot(X-ax-t*ux,Z-az-t*uz))
        if az!=bz: I^=((az>Z)!=(bz>Z))&(X<(bx-ax)*(Z-az)/(bz-az)+ax)
    H=np.where(I,1.95*(1-np.exp(-D/1.15)),0); k=np.exp(-.5*(np.arange(-45,46)*g/.30)**2); k/=k.sum()
    L=np.apply_along_axis(lambda a:np.convolve(a,k,'same'),0,H); L=np.apply_along_axis(lambda a:np.convolve(a,k,'same'),1,L)
    H=np.minimum(L,.05+1.5*D)+.05
    v=[];f=[];id={}
    def w(i,j,sg):
        if (i,j,sg) not in id: id[i,j,sg]=len(v); v.append((X[i,j],sg*H[i,j],Z[i,j]))
        return id[i,j,sg]
    C=I[:-1,:-1]&I[1:,:-1]&I[:-1,1:]&I[1:,1:]
    for i,j in zip(*np.nonzero(C)):
        i=int(i);j=int(j); q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]; f.append(tuple(w(*c,-1) for c in q)); f.append(tuple(w(*c,1) for c in reversed(q)))
        for (a,b),(di,dj) in zip(((0,1),(1,2),(2,3),(3,0)),((0,-1),(1,0),(0,1),(-1,0))):
            I2,J2=i+di,j+dj
            if not(0<=I2<C.shape[0] and 0<=J2<C.shape[1] and C[I2,J2]): f.append((w(*q[b],-1),w(*q[a],-1),w(*q[a],1),w(*q[b],1)))
    return v,f
def side(s):
    return [
     sweep([(s*1.42,.1,7.7,.95,.75),(s*1.43,.08,8.6,.84,.64),(s*1.44,.05,9.6,.57,.45),(s*1.45,0,10.75,.05,.06)]),
    ]
testa=fuse('Testa',[ell((0,0,6.45),(3.05,2.35,2.2),2.12),ell((0,-1.55,5.45),(1.35,1.15,.80)),criniera()]+side(1)+side(-1),M['testa'],.04,26,.145)
B=bvh(testa)
for s in(1,-1):
    ear=[(s*1.42-.36,8.74),(s*1.42-.32,8.98),(s*1.42-.2,9.38),(s*1.42,9.82),(s*1.42+.2,9.38),(s*1.42+.32,8.98),(s*1.42+.36,8.74),(s*1.42,8.68)]
    decal('Orecchio interno',dens(ear),B,M['rosa'],.025); stroke('Bordo orecchio',ear[:7],B,M['ink'],.045,.02,curve=False)
# occhi
star=[]
for i in range(10): a=math.pi/2+i*math.pi/5; r=.36 if i%2==0 else .165; star.append((r*math.cos(a),r*math.sin(a)))
heart=[(.0215*16*math.sin(t)**3,.0215*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in[2*math.pi*i/64 for i in range(64)]]
for s,m,shape in((-1,'giallo',dens(star,6)),(1,'blu',heart)):
    cx,cz=s*1.50,6.75; e=decal('Occhio',circ(cx,cz,.66,.70),B,M[m],.02,.10); E=bvh(e)
    arc=[(cx+.68*math.cos(a),cz+.72*math.sin(a)) for a in[math.radians(d) for d in range(-28 if s<0 else 208, (268 if s<0 else -89),(12 if s<0 else -12))]]
    stroke('Ciglia',arc,B,M['ink'],.115,.03,n=60)
    decal('Pupilla',[(cx+.0+x,cz-.10+z) for x,z in shape],E,M['ink'],.02,.02)
    decal('Luce',circ(cx-.30,cz+.34,.19,.18,32),E,M['bianco'],.03,.02); decal('Luce piccola',circ(cx+.34,cz+.24,.08,.08,24),E,M['bianco'],.03,.01)
    for k in(-.14,.14): stroke('Guancia',[(s*2.3+k-.06,5.74),(s*2.3+k,5.86),(s*2.3+k+.06,5.97)],B,M['segno'],.035)
# naso e bocca
yn=hit(B,0,5.9); naso=fuse('Naso',[ell((0,yn-.05,5.93),(.44,.26,.29),2.3)],M['scuro'],.03,3,.03)
nb=bvh(naso); decal('Luce naso',circ(-.14,6.05,.10,.05,24),nb,M['leggera'],.012)
rilievo('Bocca',[morbida([(-1.78,5.62),(-1.32,5.58),(-1.22,5.38),(-.95,5.18),(-.62,5.14),(-.25,5.26),(0,5.66)]),[(0,5.66),(.2,5.36),(.48,5.15),(.74,5.36),(1.14,5.18),(1.32,5.56),(1.78,5.62)]],B,.072,.035)
for x,z in((-.98,5.17),(1.10,5.19)):
    y=hit(B,x,5.12)-.03; fuse('Dentino',[sweep([(x,y,z,.095,.08),(x,y-.01,z-.08,.085,.075),(x,y,z-.17,.05,.05),(x,y+.02,z-.26,.01,.01)],12,16)],M['bianco'],.012,3,.03)
for x,h in((-.2,.26),(0,.36),(.2,.26)): stroke('Ciuffo',[(x,8.42),(x*1.02+.02,8.42-h*.5),(x*.9,8.42-h)],B,M['leggera'],.032)
# --- corpo e gambe
CAPO=set(o.name for o in col.objects)
def leg(s): return sweep([(s*.80,0,2.2,.66,.80),(s*.78,0,1.4,.63,.72),(s*.76,-.03,.75,.62,.74),(s*.76,-.10,.38,.64,.84),(s*.76,-.10,.16,.56,.74),(s*.76,-.08,.0,.30,.42)])
def arm(s): return sweep([(s*.9,0,3.72,.50,.62),(s*1.6,-.04,3.52,.56,.60),(s*2.3,-.10,3.08,.60,.62),(s*2.76,-.14,2.74,.59,.60),(s*3.04,-.16,2.50,.40,.42),(s*3.16,-.16,2.40,.05,.05)])
TORSO=[ell((0,0,2.55),(1.78,1.45,1.55),2.3),ell((0,0,3.55),(1.55,1.28,1.25),2.2)]
corpo=fuse('Corpo',[*TORSO,leg(1),leg(-1),arm(1),arm(-1)],M['corpo'],.045,26,.125); C=bvh(corpo)
for s in(1,-1):
    stroke('Calzino',[(s*.76+x,.94-.05*math.cos(x*2)) for x in(-.55,-.3,0,.3,.55)],C,M['ink'],.035)
    for k in(-.17,.17): stroke('Dita',[(s*.76+k,.50),(s*.76+k*1.05,.36),(s*.76+k*1.1,.20)],C,M['ink'],.045,.0)
GL={'L':[[(0,1),(0,0),(.9,0)]],'Y':[[(0,1),(.5,.48),(1,1)],[(.5,.48),(.5,0)]],'K':[[(0,1),(0,0)],[(.95,1),(0,.40)],[(.33,.61),(1,0)]],'N':[[(0,0),(0,1),(1,0),(1,1)]],'O':[[(.28,0),(0,.28),(0,.72),(.28,1),(.72,1),(1,.72),(1,.28),(.72,0),(.28,0)]],'U':[[(0,1),(0,.28),(.28,0),(.72,0),(1,.28),(1,1)]]}
# spazio visivo uguale: le coppie con un vuoto dentro (L e Y) si avvicinano un po'
VUOTO={'LY':.10,'YK':.06,'KY':.10,'YO':.10}
def posti(t,gap,vuoto):
    pos=[0]
    for a,c in zip(t,t[1:]): pos.append(pos[-1]+max(u for l in GL[a] for u,_ in l)+gap-vuoto.get(a+c,0))
    return pos
def scritta(t,f,b,w,gap,vuoto=VUOTO,**k): rilievo('Scritta '+t,[[f(p+u,v) for u,v in l] for p,c in zip(posti(t,gap,vuoto),t) for l in GL[c]],b,w,**k)
scritta('LYKN',lambda u,v:(1.29-v*.42,1.80+u*.240),C,.047,.72)
# dietro la testa: LYKYOU e la linea del battito
# scritta centrata sull'asse; la linea è una sola, dritta, e si interrompe soltanto per lasciarle posto
V2={'LY':.34,'YK':.12,'KY':.12,'YO':.12}; LARGA=posti('LYKYOU',.66,V2)[-1]+1
scritta('LYKYOU',lambda u,v:((LARGA/2-u)*.415,6.42+v*.58),B,.062,.66,V2,back=True)
rilievo('Battito',[
    [(0,8.30),(0,8.00),(.13,7.94),(0,7.88),(0,7.80),(-.42,7.70),(.52,7.58),(-.20,7.48),(0,7.42),(0,7.20)],
    [(0,6.22),(0,5.98),(.15,5.91),(0,5.84),(0,5.74),(-.58,5.62),(.72,5.46),(-.34,5.32),(.16,5.22),(0,5.15),(0,4.36)]],B,.05,back=True)
for s in(1,-1):
    for p in([(2.76,2.60),(2.85,2.48),(2.92,2.37)],[(2.98,2.76),(3.07,2.66),(3.14,2.57)]): stroke('Dita',[(s*x,z) for x,z in p],C,M['ink'],.05)
CAPO|=set(o.name for o in col.objects if o.name.startswith(('Scritta LYKYOU','Battito')))
# --- coda, dietro
Y=1.35
coda=fuse('Coda',[sweep([(-.3,.9,1.75,.42,.40),(-1.5,Y,1.58,.62,.55),(-2.95,Y+.1,1.80,.90,.74),(-3.95,Y+.1,2.70,.90,.70),(-4.30,Y,3.7,.54,.44),(-4.50,Y-.05,4.75,.03,.04)],40),
  sweep([(-3.7,Y,2.9,.6,.5),(-3.62,Y,3.5,.38,.34),(-3.58,Y,4.2,.03,.04)]),sweep([(-3.9,Y,2.3,.5,.5),(-4.4,Y,2.12,.30,.30),(-4.90,Y,2.20,.03,.04)])],M['coda'],.045,7,.12)
# --- collare a punte: segue il corpo
tm=[];tf=[]
for a,b in TORSO: k=len(tm); tm+=a; tf+=[tuple(i+k for i in q) for q in b]
TI=BVHTree.FromPolygons([Vector(p) for p in tm],tf); v=[];f=[]; PUNTE=12; NA=PUNTE*28; NR=20
# aderente: scorre sulla pelle partendo dal collo, davanti scende sul petto e ai lati sale sulle spalle; punte tutte uguali
OO=Vector((0,0,3.45))
def pelle(a):
    dx,dy=math.sin(a),-math.cos(a); via=[]
    for g in range(0,240):
        e=math.radians(80-g*.6); h=C.ray_cast(OO,Vector((dx*math.cos(e),dy*math.cos(e),math.sin(e))))
        if h[0] is None or h[0].z>4.52: continue
        no=h[1] if h[1].dot(h[0]-OO)>0 else -h[1]; via.append(h[0]+no*.055)
    arc=[0]
    for p0,p1 in zip(via,via[1:]): arc.append(arc[-1]+(p1-p0).length)
    return via,arc
def lungo(via,arc,t):
    m=0
    while m<len(arc)-2 and arc[m+1]<t: m+=1
    return via[m].lerp(via[m+1],min(1,(t-arc[m])/max(1e-6,arc[m+1]-arc[m])))
# punte larghe uguali: gli angoli si scelgono misurando il giro sulla stoffa, non a spicchi
NG=360; giro=[lungo(*pelle(2*math.pi*i/NG),.72) for i in range(NG)]; cum=[0]
for i in range(NG): cum.append(cum[-1]+(giro[(i+1)%NG]-giro[i]).length)
def angolo(f):
    t=f*cum[-1]; m=0
    while m<NG-1 and cum[m+1]<t: m+=1
    return 2*math.pi*(m+(t-cum[m])/max(1e-6,cum[m+1]-cum[m]))/NG
for i in range(NA):
    q=i*PUNTE/NA; k=1-2*abs(q-round(q)); dep=.60+.62*k**1.1; via,arc=pelle(angolo(i/NA))
    for j in range(NR+1): v.append(tuple(lungo(via,arc,dep*j/NR)))
for i in range(NA):
    I=(i+1)%NA
    for j in range(NR): f.append((i*(NR+1)+j,i*(NR+1)+j+1,I*(NR+1)+j+1,I*(NR+1)+j))
c=obj('Collare',v,f,M['scuro']); so=c.modifiers.new('spessore','SOLIDIFY'); so.thickness=.08; so.offset=0; so.use_even_offset=False
# --- raccolta e perno
capo=bpy.data.objects.new('Capo',None); col.objects.link(capo); capo.location.z=0
perno=bpy.data.objects.new('LYKYOU',None); col.objects.link(perno)
for o in list(col.objects):
    if o is not perno: o.parent=capo if o.name in CAPO else perno
# ---------- luci, fondo, camera ----------
w=bpy.data.worlds.new('fondo'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1) if False else rgb('#ffffff'); w.node_tree.nodes['Background'].inputs[1].default_value=.22
def sun(name,rot,e,ang): l=bpy.data.lights.new(name,'SUN'); l.energy=e; l.angle=ang; o=bpy.data.objects.new(name,l); o.rotation_euler=[math.radians(r) for r in rot]; col.objects.link(o)
sun('Sole',(40,0,-24),2.9,.05)
m,n=tree('carta azzurra'); d=n.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(1,1,1,1); s=n.nodes.new('ShaderNodeShaderToRGB'); n.links.new(d.outputs[0],s.inputs[0]); bw=n.nodes.new('ShaderNodeRGBToBW'); n.links.new(s.outputs[0],bw.inputs[0])
e=n.nodes.new('ShaderNodeEmission'); n.links.new(mix(n,maprange(n,bw.outputs[0],.30,.45),rgb('#a9d2ef'),rgb('#d4ecff')),e.inputs[0]); o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0],o.inputs[0])
R=60; floor=obj('Pavimento',[(-R,-R,-.13),(R,-R,-.13),(R,R,-.13),(-R,R,-.13)],[(0,1,2,3)],m)
tgt=bpy.data.objects.new('Mira',None); tgt.location=(0,0,5.0); col.objects.link(tgt)
cam=bpy.data.cameras.new('Camera'); cam.lens=92; co=bpy.data.objects.new('Camera',cam); col.objects.link(co); k=co.constraints.new('TRACK_TO'); k.target=tgt; k.track_axis='TRACK_NEGATIVE_Z'; k.up_axis='UP_Y'; sc.camera=co
def view(deg,dist=33,h=8.0): a=math.radians(deg); co.location=(math.sin(a)*dist,-math.cos(a)*dist,h)
sc.render.engine='BLENDER_EEVEE' if 'BLENDER_EEVEE' in [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
sc.view_settings.view_transform='Standard'; w.node_tree.nodes['Background'].inputs[0].default_value=rgb('#d4ecff')
sc.render.resolution_x=1200; sc.render.resolution_y=1300; sc.eevee.taa_render_samples=32
nt=w.node_tree; lp=nt.nodes.new('ShaderNodeLightPath'); b2=nt.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value=rgb('#d4ecff'); ms=nt.nodes.new('ShaderNodeMixShader')
nt.links.new(lp.outputs['Is Camera Ray'],ms.inputs[0]); nt.links.new(nt.nodes['Background'].outputs[0],ms.inputs[1]); nt.links.new(b2.outputs[0],ms.inputs[2]); nt.links.new(ms.outputs[0],nt.nodes['World Output'].inputs[0])
view(0); perno.rotation_euler[2]=math.radians(-25); 

sc.frame_start=1; sc.frame_end=120; sc.render.fps=24
from mathutils import Euler
dr=perno.driver_add('rotation_euler',2).driver; dr.expression='-0.436-(frame-1)/120*6.283185'
# colori anche per la vista Solid (il guscio del contorno lì copriva i dettagli: vedi show_backface_culling)
VISTA={'pelo testa':'#efe2d8','pelo corpo':'#efe2d8','pelo coda':'#efe2d8','cordoncino':'#584460','collare':'#44304a','contorno':'#4a3a4c','matita':'#4a3a4c','matita leggera':'#a79aa8','luce':'#ffffff','iride gialla':'#ffcb45','iride azzurra':'#9acdf0','orecchio':'#f3a3aa','carta azzurra':'#d4ecff'}
for k,h in VISTA.items():
    if k in bpy.data.materials: bpy.data.materials[k].diffuse_color=tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(1,3,5))+(1,)
for sr in bpy.data.screens:
    for ar in sr.areas:
        if ar.type=='VIEW_3D':
            sp=ar.spaces[0]; sp.shading.type='MATERIAL'; sp.shading.use_scene_lights=True; sp.shading.use_scene_world=True; sp.shading.show_backface_culling=True; sp.region_3d.view_perspective='CAMERA'; sp.region_3d.view_camera_zoom=28; sp.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=OUT+'lykyou.blend',compress=True)
