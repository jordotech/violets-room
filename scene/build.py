import bpy as b,bmesh,math,random,os
from mathutils import Vector as V
from math import pi,cos,sin
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
random.seed(21)
W,D,H=157,137,108
cache={}
def mat(c):
 if c not in cache:
  a=b.data.materials.new(c);a.use_nodes=True
  v=tuple((x/255)**2.2 for x in bytes.fromhex(c))+(1,)
  a.diffuse_color=v;p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=v;p.inputs['Roughness'].default_value=.72;cache[c]=a
 return cache[c]
milk='fff5e6';pink='f480ac';rose='d64e7d';peach='ffbca5';mauve='b99297';cream='f4dfca';sage='6aaf9c';teal='327986';blue='89c7e0';oak='c88a58';brown='8f5036';gold='e2a74c';black='392e41';lilac='ac8ace';ivory='fffaf4';grey='a8a1a1';lemon='fdd675'
def obj(n,data,p,parent=None):
 o=b.data.objects.new(n,data);s.collection.objects.link(o);o.parent=parent;o.location=p;return o
P=None
def group(n,p=(0,0,0),par=None):
 global P
 P=obj(n,None,p,par);P.empty_display_size=1;return P
def shape(n,p,d,c,kind='box',r=0,rot=(0,0,0)):
 key=(d,c,kind,r)
 if key not in cache:
  m=b.data.meshes.new(n);bm=bmesh.new()
  if kind=='box':bmesh.ops.create_cube(bm,size=1)
  elif kind=='orb':bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=.5)
  else:bmesh.ops.create_cone(bm,cap_ends=True,segments=32,radius1=.5,radius2=.5*kind,depth=1)
  for v in bm.verts:v.co=V([x*y for x,y in zip(v.co,d)])
  if r:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(r,min(d)*.485),segments=4,affect='EDGES',profile=.5)
  for f in bm.faces:f.smooth=kind=='orb' or (kind!='box' and len(f.verts)==4)
  bm.to_mesh(m);bm.free();m.materials.append(mat(c));cache[key]=m
 o=obj(n,cache[key],p,P);o.rotation_euler=rot;return o
def B(x,y,z,w,d,h,c,r=.15,a=0,n='Trim'):return shape(n,(x,y,z),(w,d,h),c,r=r,rot=(0,0,a))
def E(x,y,z,w,d,h,c,a=0,n='Soft detail'):return shape(n,(x,y,z),(w,d,h),c,'orb',rot=(0,0,a))
def C(x,y,z,w,h,c,t=1,n='Turned detail'):return shape(n,(x,y,z),(w,w,h),c,t)
def L(p,q,w,c):
 v=V(q)-V(p);o=C(*((V(p)+V(q))/2),w,v.length,c);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def motion(o,prop,i,v):
 start=getattr(o,prop)[i]
 for frame,val in [(1,start),(48,v),(88,v),(135,start)]:
  getattr(o,prop)[i]=val;o.keyframe_insert(data_path=prop,index=i,frame=frame)
 s.frame_set(1)
group('Foundation')
B(W/2,D/2,-3,W+6,D+6,5,brown,2)
for i in range(23):
 y=(i+.5)*D/23;x=0
 while x<W:
  l=min(W-x,random.randint(22,59) if not x else 54)
  B(x+l/2,y,-.3,l-.04,D/23-.04,.6,random.choice(['c68a65','c9926f','bb805e','d19975']),.06);x+=l
def wall(x,y,w,d):
 B(x,y,54,w,d,108,'f3dfc9');B(x,y,2.5,w+.9,d+.9,5,milk);B(x,y,107.1,w+.5,d+.5,2,milk)
def bed_wall(door_width=32,corner_gap=4):
 # Looking at the bed from the windows, the lever is on the left.
 right=W-corner_gap
 left=right-door_width
 x=(left+right)/2
 wall((left-3)/2,D+1.5,left+3,3)
 wall((right+W+3)/2,D+1.5,corner_gap+3,3)
 B(x,D+1.5,94.5,door_width,3,27,'f3dfc9')
 B(x,D+1.5,107.1,door_width-.5,3.5,2,milk)
 B(x,D+1,40.5,door_width,1.5,81,milk,n='Main entrance')
 for z,h in [(18,25),(56,41)]:
  B(x,D+.16,z,door_width-9,.3,h,'efdfd2',.12)
 for edge in (left,right):
  B(edge,D-.35,41,3,1.4,82,milk)
 B(x,D-.35,82,door_width+3,1.4,3,milk)
 for z in (10,40.5,71):
  C(right-1.45,D-.98,z,.55,3.4,'b3a99b',n='Entry hinge')
 E(left+4,D-.08,37,2.9,.85,2.9,black)
 L((left+4,D,37),(left+4,D-2.1,37),1.05,black)
 B(left+6.25,D-2.1,37,5.3,.82,.85,black,.32,n='Entry handle')
 group('Entry switch',(left-6,D,47),P)
 B(0,-.14,0,4.8,.38,4.7,ivory)
 for dx in (-.96,.96):
  B(dx,-.35,0,1.52,.14,2.93,'a99787',.07)
  B(dx,-.49,0,1.31,.33,2.72,milk,.08,n='Rocker').rotation_euler.x=-.13
  for dz in (-1.87,1.87):E(dx,-.337,dz,.16,.07,.16,'bbab99')
group('WallNorth')
bed_wall()
# Preserve the seeded colors of the furnishings after removing eight placeholders.
for _ in range(8): random.randrange(3)
group('WallEast');wall(W+1.5,D/2,3,D)
B(155,70,62,1.8,28,36,black)
group('WallWest')
wall(-1.5,10,3,20);wall(-1.5,110.5,3,53)
B(-1.5,52,94.5,3,64,27,'f3dfc9')
for y in (20,84):B(0,y,41,3,3,82,milk)
B(0,52,82,3,67,3,milk)
group('Closet',par=P)
B(-23,52,40,1,64,81,cream);B(-11,52,-.5,23,64,1,oak);B(-11,52,68,22,64,1.5,milk);L((-12,20,64),(-12,84,64),1,gold)
for i in range(22):
 y=25+i*2.54;h=random.randint(19,30);c=random.choice([teal,rose,pink,cream,blue,lilac,milk]);L((-11,y,64),(-11,y,60),.3,brown);B(-11,y,60-h/2,13,2,h,c,.8,random.uniform(-.12,.12))
B(-11,52,16,19,55,26,brown,1)
for i in range(6):
 y=38.4+(i%2)*27.2;z=7.8+8.4*(i//2)
 B(-1,y,z,1.3,26.8,8,oak,.4);B(-.2,y,z+2.8,.8,11,.45,brown)
for k in [1,-1]:
 group('ClosetDoor'+str(k),(0,52-32*k,0),b.data.objects['WallWest'])
 B(0,16*k,40.5,1.5,31.8,81,milk)
 for z in [22,60]:B(.8,16*k,z,.4,23,31,'efdfd2')
 E(2,k*29,37,3,3,3,black);motion(P,'rotation_euler',2,-k*(.91 if k==1 else .81))
group('WallSouth')
for x,w in [(14,28),(79,32),(143.5,27)]:wall(x,-1.5,w,3)
for x in [45.5,112.5]:
 B(x,-1.5,14,35,3,28,cream);B(x,-1.5,97,35,3,22,cream)
 B(x,-1.5,57,35,1,58,blue);B(x,0,57,1,1,58,milk)
 for z in (28,57,86):B(x,0,z,37,2,2,milk)
 for i in range(14):B(x,1,85-i*1.65,35,1,1.4,'ece0d5')
 L((x-22,3,90),(x+22,3,90),1,black)
 for k in [-1,1]:
  for i in range(6):B(x+k*(9+i*2),3.8+1.1*(i%2),46,3,2.5,87,['ebbbc2','eac5c8'][i%2],1)
group('Storybook rug',(78,68,0))
B(0,0,.36,113,90,.72,'f4d4c8',.35)
for k in [-1,1]:
 B(0,43*k,.75,109,.65,.08,milk);B(54.5*k,0,.75,.65,86,.08,milk)
for i in range(9):
 for j in range(6):
  x=-46+i*11.5;y=-34+j*13.5;c=random.choice([sage,teal,'c39872','93ac96','cc9085'])
  if (i+j)%4:
   L((x,y-4,.8),(x,y+4,.8),.22,c)
   for k in [-1,1]:
    for a in range(3):E(x+k*1.35,y-2.8+a*2.6,.83,3.9,1.35,.09,c,k*.55)
  else:
   for a in range(6):E(x+2*cos(a*pi/3),y+2*sin(a*pi/3),.83,4,2,.09,c,a*pi/3)
   E(x,y,.9,2,2,.12,lemon)
group('Elora Twin',(65,113,0))
B(0,0,12,75,45,6.5,mauve,1.3);B(40.5,0,9.5,6.25,46.5,19,mauve,3)
B(-40.5,0,13,6.25,46.5,26,mauve,2)
E(-40.5,0,24.25,6.25,46.5,46.5,mauve)
B(0,0,19,75.5,38.5,9,milk,3)
quilt_base,quilt_top='fae4d4','ffe9da'
def quilted_pillow():
 # Sew the two faces together along a narrow, pinched perimeter.
 nx,ny=48,80
 verts=[];faces=[]
 for top in (True,False):
  start=len(verts)
  for j in range(ny+1):
   v=2*j/ny-1
   for i in range(nx+1):
    u=2*i/nx-1
    loft=((1-u**4)*(1-v**4))**.46
    x=8.85*u*(1-.044*v**8)
    y=14*v*(1-.048*u**8)
    # Rounded quilt cells taper out at the edges. The underside rests on the mattress.
    if top:
     puff=abs(cos(1.5*pi*u)*cos(2.5*pi*v))**.62
     z=.16-1.45*u+loft*(3.4+.87*puff)
    else:
     z=-.16-1.45*u*(1-loft)-3.4*loft
    verts.append((x,y,z))
    if i and j:
     k=len(verts)-1
     quad=(k-nx-2,k-nx-1,k,k-1)
     faces.append(quad if top else quad[::-1])
 stride=nx+1
 rim=list(range(nx))+[j*stride+nx for j in range(ny)]
 rim+=[ny*stride+i for i in range(nx,0,-1)]+[j*stride for j in range(ny,0,-1)]
 for a,c in zip(rim,rim[1:]+rim[:1]):
  faces.append((a,a+start,c+start,c))
 m=b.data.meshes.new('Quilted pillow')
 m.from_pydata(verts,[],faces)
 m.materials.append(mat(quilt_base));m.materials.append(mat(quilt_top))
 for f in m.polygons:
  f.material_index=int(f.index<nx*ny)
  f.use_smooth=True
 obj('Head pillow',m,(-28,0,27),P)
quilted_pillow()
B(9,-1,25,56,43,5,quilt_base,2.4);B(9,-21,21,56,5,11,quilt_base,2)
for i in range(9):
 for j in range(7):E(-15+i*6,-18+j*6,27.1,8,8,1.9,quilt_top)
B(-15,0,28,9,44,4,cream,1.8)
group('Trundle',(65,113,0))
B(0,0,2.1,74,45,2.1,black);B(0,-22.5,4.65,75,1.5,7.5,mauve,.7)
for i in [-1,1]:
 B(i*36.5,0,4.4,1,44,5,black);B(i*16,0,4.55,31.8,38,3.3,'daa657',1.4)
motion(P,'location',1,66.5)
group('Bedside basket');C(11,118,10,18,20,cream,1.16)
for i in range(8):E(random.uniform(6,16),random.uniform(112,124),20+i,13,11,10,random.choice([peach,cream,sage]))
group('Play mat',(140,34,0));B(0,0,3,32,65,6,'bc7a3e',2)
# Extrude a triangular end along the mat, then soften the foam edges.
def back_cushion():
 m=b.data.meshes.new('Triangular back cushion')
 profile=[(.5,0),(16,0),(9.4,14)]
 m.from_pydata([(x,y,z) for y in (-15.9,15.9) for x,z in profile],[],
               [(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)])
 bm=bmesh.new();bm.from_mesh(m);bm.normal_update()
 edges=bmesh.ops.bevel(bm,geom=list(bm.edges),offset=1.65,segments=8,affect='EDGES',profile=.5)
 for f in edges['faces']:f.smooth=True
 bm.to_mesh(m);bm.free();m.materials.append(mat('b8773c'))
 return m
wedge=back_cushion()
for i in (-1,1):obj('Wedge cushion',wedge,(0,16*i,6),P)
group('Reading lamp',(149,73,0))
C(0,0,2.3,6,4.6,milk);C(0,0,8,1,10,gold);C(0,0,13,9,12,'ffebbb',.95,n='Lamp shade')
group('Book rack',(150,89,0))
for y in [-11.5,11.5]:
 B(0,y,12,2,1,24,oak).rotation_euler.y=.28
for j in range(3):
 x=-3+j*2.1;z=1+j*7
 B(x,0,z,5,24,1,oak)
 for i in range(5):
  c=random.choice([teal,rose,blue,lemon,sage,peach]);B(x,-9+i*4.5,z+3.65,.7,4.4,7,c).rotation_euler.y=.12
  E(x-.4,-9+i*4.5,z+5,.45,3,2,milk)
 L((x-2,-12,z+3),(x-2,12,z+3),.64,oak)
group('Vanity',(79,12,0))
B(0,0,23,41,16,1.4,pink,.6)
for k in [-1,1]:
 for x in (10,19.9):B(x*k,0,11.5,1,16,23,pink)
 for z in [1,12]:B(k*15,0,z,10,16,1,pink)
 for j in range(5):B(k*(11.5+j*1.6),4,5.6,1.3,7,8,[rose,teal,lilac,peach,blue][j])
B(0,0,21,19,15,4,pink);E(0,8,21,2,1,2,gold)
group('Mirror',(79,6,0))
for k in [-1,0,1]:
 a=.27*k
 h=18.3 if k else 23.3
 x,y,z=13*k,abs(k)*2,23.7+h/2
 B(x,y,z,12.8,1.6,h,pink,.75,a,n='Mirror frame')
 B(x-.9*sin(a),y+.9*cos(a),z,10.8,.4,h-3,'abd0de',.19,a,n='Mirror glass')
group('Chair',(79,27,0))
B(0,0,13,12,12,1.5,pink,.6)
for k in [-1,1]:
 B(5*k,-5,6.5,1.4,1.4,13,pink);B(5*k,5,13,1.4,1.4,26,pink)
for z in [18,24]:B(0,5,z,11,1.2,3.7,pink)
group('NoiseMachine',(96,16,23.7))
C(0,0,.5,3.5,1,grey);C(0,0,2.45,3.6,2.9,'fff4fc',.9);C(0,0,3.93,3.2,.14,grey)
B(0,1.72,.55,1.4,.15,.35,'74cfff')
group('Vanity treasures',(79,12,23.7))
C(-16,3,.4,3,.8,pink);E(-16,3,1.8,2.4,2.4,2.4,milk)
from math import exp,sqrt
def toy(name,loc,angle):
 global fabric
 group(name,loc);P.rotation_euler.z=angle
 fabric=b.data.materials.new(name+' • soft fabric');fabric.use_nodes=True
 nodes=fabric.node_tree.nodes;tex=nodes.new('ShaderNodeTexImage');tex.image=b.data.images.load(os.path.abspath('../assets/'+name.lower()+'.png'));tex.image.pack();tex.image.filepath='//../assets/'+name.lower()+'.png'
 bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.91;fabric.node_tree.links.new(tex.outputs[0],bs.inputs[0])
def soft(n,loc,d,uv,back,form=lambda x,y,z:(x,y,z),e=.78):
 vertices=[];faces=[];coords=[];N=64;M=32
 def power(v):return math.copysign(abs(v)**e,v)
 for j in range(M+1):
  a=pi*(j/M-.5);z=power(sin(a));r=power(cos(a))
  for i in range(N):
   t=2*pi*i/N;x=r*power(sin(t));y=-r*power(cos(t))
   vertices.append(tuple(q*k/2 for q,k in zip(form(x,y,z),d)));coords.append((x,y,z))
   if j<M:
    u=j*N+i;v=j*N+(i+1)%N;faces.append((u,v,v+N,u+N))
 m=b.data.meshes.new(n);m.from_pydata(vertices,[],faces);m.update();m.materials.append(fabric)
 layer=m.uv_layers.new()
 for poly in m.polygons:
  poly.use_smooth=True
  fun=uv if sum(coords[k][1] for k in poly.vertices)<0 else back
  for k in poly.loop_indices:
   x,y,z=coords[m.loops[k].vertex_index];u,v=fun(x,y,z);layer.data[k].uv=(u,1-v)
 return obj(n,m,loc,P)
def patch(u,v,w,h):return lambda x,y,z:(u+w*x,v-h*z)
toy('Unicorn',(132.5,49,6),-1.46)
fluff=patch(.204,.607,.067,.07)
soft('Padded seat',(0,0,2.2),(23.9,15,4.4),patch(.49,.714,.137,.066),fluff,lambda x,y,z:(x,y,z-.24*max(0,z)*exp(-3*(x*x+y*y))),.62)
soft('Embroidered unicorn',(0,4.3,7.66),(15.5,6.4,10),patch(.545,.34,.236,.21),fluff,lambda x,y,z:(x,y+.14*z,z),.88)
for k in [-1,1]:
 soft('Rolled arm',(8.65*k,-.15,5.15),(6.7,13,6.1),patch(.5+.31*k,.61,.066,.076),fluff,lambda x,y,z:(x,y,z+.39*y),.85)
 soft('Velvet ear',(k*4.6,4,11.45),(2.25,1.8,3.1),patch(.205,.623,.06,.08),fluff).rotation_euler.y=k*.35
 E(k*5.6,-6.93,1.95,2.6,.7,1.55,'70378c')
C(0,1.94,11.9,1.4,2.2,gold,.03).rotation_euler.x=.39
for i in range(6):E(-2.5+i,3.3,12,1.7,1.7,1.4,[pink,lemon,peach][i%3])
toy('Beanbag',(39,18.5,0),pi+.18)
whiteplush=patch(.38,.24,.16,.07)
def sack(x,y,z):
 return (x,y,z+max(z,0)*(.40*y-.68*exp(-3.7*(x*x+y*y))))
soft('Slouch cushion',(0,0,7.4),(36,34,14.8),lambda x,y,z:(.5+.407*x,.61-.235*z),whiteplush,sack,.68)
for k in [-1,1]:
 soft('Soft ear',(k*10,10,13.1),(8,6,7),whiteplush,whiteplush).rotation_euler.y=.36*k
for k in [-1,1]:
 soft('Bow loop',(9+2.4*k,-11,12.6),(5.2,3.6,4),whiteplush,whiteplush).rotation_euler.y=.23*k
soft('Knot',(9,-12,12.65),(3,3,3),whiteplush,whiteplush)
exec(open('gherkin.py').read())
exec(open('garland.py').read())
exec(open('hello.py').read())
exec(open('wand.py').read())
b.context.view_layer.update()
for name,goal in [('Unicorn',(24,15,13)),('Beanbag',(36,34,16))]:
 root=b.data.objects[name]
 pts=[c.matrix_local@v.co for c in root.children for v in c.data.vertices]
 for k in range(3):
  root.scale[k]=goal[k]/(max(p[k] for p in pts)-min(p[k] for p in pts))
group('Flower box',(9,10,0));C(0,0,6,14,12,'d7aba5')
group('FlowerLid',(9,10,13))
for i in range(6):E(5*cos(i*pi/3),5*sin(i*pi/3),0,8,8,3,'e8bbb0')
C(0,0,0,10,3,'e8bbb0');motion(P,'location',2,21)
exec(open('planetarium.py').read())
group('Dream catcher',(43,134,40))
for i in range(24):
 u=i*pi/12;v=u+pi/12
 L((3*cos(u),0,3*sin(u)),(3*cos(v),0,3*sin(v)),.4,rose)
 if i%3==0:L((3*cos(u),0,3*sin(u)),(-3*cos(u),0,-3*sin(u)),.15,peach)
L((0,0,-3),(0,0,-8),.22,rose);E(0,0,-8,1.4,1,4,teal)
group('Pendant',(78.5,68.5,94))
C(0,0,9,1,10,gold);E(0,0,0,16,16,16,'fff0ca',n='Ceiling globe')
for i in range(16):
 a=i*pi/8
 for k in [-1,1]:L((9*cos(a),9*sin(a),0),(5*cos(a),5*sin(a),7*k),.36,gold)
s.frame_end=135;s.frame_set(1)
group('Woodland shelf',(15,3,62),b.data.objects['WallSouth'])
for i in range(9):
 a=i*2*pi/9
 E(6*cos(a),0,6*sin(a),6,1.2,6,oak)
B(0,3,0,18,6,1,oak)
for i in range(3):
 x=(i-1)*5
 B(x,3,2.4,3.8,3.8,4,[pink,milk,sage][i])
 C(x,3,5,5.4,2.6,brown,.05)
 B(x,5,1.8,1,.3,2,brown)
group('Bedtime doll',(58,111,29))
E(0,0,1,9,5,4,peach);E(-6,0,2,5,5,5,peach)
E(0,0,1.4,7,5.5,4.4,'f4b5b0')
for k in [-1,1]:
 L((-3,k*2,2),(-5,k*5,3),1.4,peach)
 L((3,k*1.3,1),(7,k*2,2),1.9,peach)
 E(-6,k*.8,4.4,.34,.6,.2,brown)
group('Rug fauna',(78,68,1))
for x,y in [(-32,18),(14,-9),(35,19)]:
 E(x,y,0,12,6,.24,'74a7aa')
 E(x-5,y+3,.03,2.6,9,.24,'74a7aa',.33)
 E(x-7,y+7,.03,4,2.4,.24,'74a7aa')
 E(x+6,y+1,.03,10,2,.24,'74a7aa',.35)
 for i in [-1,1]:E(x+i*3,y-3,.03,2,5,.24,'74a7aa')
 E(x-7,y+7,.18,.5,.5,.1,black)
exec(open('poster.py').read())
exec(open('pop_print.py').read())
s.timeline_markers.new('Closed',frame=1);s.timeline_markers.new('Open',frame=48)
b.context.view_layer.update()
assert abs(b.data.objects['Trundle'].location.y-113)<.01
b.ops.export_scene.gltf(filepath=os.path.abspath('room.glb'),export_apply=True,export_animations=False,export_cameras=False)
for name in ['WallSouth','WallEast','Pendant','Mirror']:
 for o in [b.data.objects[name]]+list(b.data.objects[name].children_recursive):o.hide_render=True;o.hide_set(True)
s.unit_settings.system='IMPERIAL';s.unit_settings.scale_length=.0254;s.unit_settings.length_unit='INCHES'
B0=group('Studio');B(78,68,-6,3000,3000,1,'dfb9af')
for p,e,size in [((10,-80,250),810000,170),((-80,130,180),420000,130),((210,10,230),440000,120)]:
 l=b.data.lights.new('Softbox','AREA');l.energy=e;l.shape='DISK';l.size=size;o=obj('Softbox',l,p);o.rotation_euler=(V((80,70,0))-V(p)).to_track_quat('-Z','Y').to_euler()
cam=obj('Dollhouse',b.data.cameras.new('Dollhouse'),(338,-214,320));s.camera=cam;cam.rotation_euler=(V((78,69,43))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=263;cam.data.clip_end=3000
s.world=b.data.worlds.new('Day');s.world.color=(.6,.53,.52)
s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=True;s.render.resolution_x=1200;s.render.resolution_y=1080;s.render.resolution_percentage=100;s.render.filepath='//Room.png'
for area in b.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.overlay.show_overlays=False;v.shading.color_type='TEXTURE';v.shading.show_cavity=True;v.clip_end=5000
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Little Room.blend'));b.ops.render.render(write_still=True)
