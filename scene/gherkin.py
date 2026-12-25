# Local X points right, -Y faces the viewer. Inches. Rim of the vanity is y=20.
group('Pickle',(66.8,19.18,23.7))
P.rotation_euler.z=pi-.025
lime='c0e941'
bud='cdf054'
cord='16131c'
onyx='100e15'
spark='fffcff'
for c,roughness in [(lime,.53),(bud,.49),(cord,.77),(onyx,.19),(spark,.17)]:
 shader=mat(c).node_tree.nodes.get('Principled BSDF')
 shader.inputs['Roughness'].default_value=roughness
 if c==spark:
  shader.inputs['Emission Color'].default_value=(1,1,1,1)
  shader.inputs['Emission Strength'].default_value=.55

def surface(name,verts,faces,c):
 m=b.data.meshes.new(name)
 m.from_pydata(verts,[],faces)
 m.update()
 m.materials.append(mat(c))
 for f in m.polygons:f.use_smooth=True
 return obj(name,m,(0,0,0),P)

def cubic(a,h,j,b,t):
 u=1-t
 return u**3*a+3*u*u*t*h+3*u*t*t*j+t**3*b

# Rounded shoulder and crown, with the wide end flattened where the toy sits.
profile=[]
for control in [
 [(0,0),(.99,0),(1.75,.22),(1.75,1.41)],
 [(1.75,1.41),(1.75,2.19),(1.44,3.01),(1.395,3.85)],
 [(1.395,3.85),(1.364,4.43),(1.325,5.02),(1.23,5.39)],
 [(1.23,5.39),(1.05,6.09),(.83,6.5),(0,6.5)]]:
 for i in range(24):profile.append(cubic(*map(V,control),i/24))
profile.append(V((0,6.5)))
def radius(z):
 for (r0,z0),(r1,z1) in zip(profile,profile[1:]):
  if z<=z1:return r0+(r1-r0)*(z-z0)/(z1-z0)
 return 0
def axis(z):return -.095*(z/6.5)**2
def bodypt(a,z):
 r=radius(z)
 for meridian,low,high in [(-.71,.38,2.79),(.325,.34,2.96),(-.88,4.31,6.44),(1.65,1.35,5.65),(3.64,.63,5.21),(2.38,2.8,6.32)]:
  angle=meridian+.028*sin(z*1.86+meridian)
  delta=math.atan2(sin(a-angle),cos(a-angle))*r
  r+=.051*exp(-((delta/.084)**2+(max(0,low-z,z-high)/.08)**2))*min(1,r/.55)
 return V((axis(z)+r*sin(a),-.925*r*cos(a),z))
def front(x,z):
 return bodypt(math.asin((x-axis(z))/radius(z)),z)
N=144
verts=[(0,0,0)]
for _,z in profile[1:-1]:
 for i in range(N):verts.append(bodypt(i*2*pi/N,z))
top=len(verts);verts.append((axis(6.5),0,6.5))
faces=[]
for i in range(N):
 j=(i+1)%N
 faces.extend([(0,1+j,1+i),(top,top-N+i,top-N+j)])
 for row in range(len(profile)-3):
  a=1+row*N
  faces.append((a+i,a+j,a+j+N,a+i+N))
surface('Gherkin • satin lime',verts,faces,lime)

def tube(name,pts,r,c):
 vs=[];fs=[];side=V((0,1,0));n=12
 for i,p in enumerate(pts):
  tangent=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
  side=(side-side.dot(tangent)*tangent).normalized()
  up=tangent.cross(side)
  for j in range(n):
   a=2*pi*j/n
   vs.append(p+r*(side*cos(a)+up*sin(a)))
   if i:
    k=(i-1)*n+j;l=(i-1)*n+(j+1)%n
    fs.append((k,l,l+n,k+n))
 fs.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
 return surface(name,vs,fs,c)
def flex(a,b,c,d):
 return [cubic(*map(V,(a,b,c,d)),i/32) for i in range(33)]

# Facial features sit proud of the shell, including a tiny ivory catchlight on each eye.
for k in (-1,1):
 p=front(k*.602,3.57)
 E(*p,.355,.242,.36,onyx,a=k*.32,n='Eye bead')
 E(*(p+V((-.053+.032*k,-.106,.076))),.109,.065,.108,spark,n='Glint')
smile=[]
for i in range(33):
 a=pi*i/32
 smile.append(front(-.172*cos(a),3.565-.155*sin(a))+V((0,-.016,0)))
tube('Smile arc',smile,.032,onyx)
for point in [smile[0],smile[-1]]:E(*point,.064,.064,.064,onyx,n='Smile end')

# Rounded nodules follow the local normal so they stay attached even near the crown.
bumps=[(-1.14,5.84,.08),(.03,5.95,.084),(.86,5.61,.094),(-.36,5.04,.087),
 (.32,4.99,.119),(-1.31,4.95,.081),(-1.1,4.2,.117),(.93,4.31,.076),(1.4,4.27,.085),
 (-1.23,3.06,.09),(-.31,2.5,.126),(-.99,2.35,.103),(.62,2.53,.128),(1.03,1.98,.084),
 (-.42,1.63,.114),(.008,1.48,.116),(.79,1.11,.083),(1.17,1.33,.117),
 (-1.17,1.22,.1),(-.08,.35,.068),(-1.63,4.2,.082)]
for i in range(19):bumps.append((1.8+(i*1.29)%2.8,.75+(i*.811)%5,.08+i%4*.011))
for a,z,r in bumps:
 p=bodypt(a,z)
 normal=(bodypt(a+.01,z)-bodypt(a-.01,z)).cross(bodypt(a,z+.01)-bodypt(a,z-.01)).normalized()
 o=E(*(p-normal*.015),2*r,2*r,1.64*r,bud,n='Dimple')
 o.rotation_euler=normal.to_track_quat('Z','Y').to_euler()
for k in (-1,1):
 hand=(k*1.82,-.99,1.89+.055*k)
 tube('Cord arm',flex((k*1.39,-.42,3.16),(k*1.89,-.55,3.02),(k*2,-.73,2.36),hand),.081,cord)
 E(*hand,.369,.34,.357,cord,n='Mitten')
 foot=(k*.92,-2.98,-1.01+.078*k)
 tube('Cord leg',flex((k*.585,-1.23,.825),(k*.735,-2.02,.59),(k*.795,-2.56,-.32),foot),.094,cord)
 f=E(*foot,.442,.793,.379,cord,k*.22,n='Slipper')
 f.rotation_euler.x=-.24
