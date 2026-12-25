"""Headboard wall. In wall coordinates, X is depth, Y runs right, Z goes up."""
west=b.data.objects['WallWest']
group('Violet board',(0,112,49),west)
B(.16,0,0,.32,31,20,'ad70ac',.12,n='Lilac pinboard')

def path(start,*segments):
    points=[V(start)]
    for segment in segments:
        if len(segment)==2:
            points.append(V(segment))
        else:
            p=points[-1]
            q,r,end=[V(segment[i:i+2]) for i in (0,2,4)]
            points.extend(cubic(p,q,r,end,j/14) for j in range(1,15))
    return points

def stroke(name,points,depth,thickness,color):
    # Convert the drawn curves to mesh so the same lines appear in the GLB.
    data=b.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    data.bevel_depth=thickness/2
    data.bevel_resolution=3
    data.use_fill_caps=True
    sp=data.splines.new('POLY')
    sp.points.add(len(points)-1)
    for pt,(u,v) in zip(sp.points,points):
        pt.co=(depth,u,v,1)
    tmp=obj(name,data,(0,0,0),P)
    mesh=b.data.meshes.new_from_object(tmp.evaluated_get(b.context.evaluated_depsgraph_get()))
    b.data.objects.remove(tmp,do_unlink=True)
    b.data.curves.remove(data)
    mesh.materials.append(mat(color))
    return obj(name,mesh,(0,0,0),P)

# Hand-drawn, connected V-i-o-l-e-t. The baseline rises slightly like the reference.
ink='fff3cd'
script=path((0,1.58),
 (.15,2.07,.38,2.15,.51,1.77),
 (.65,1.38,.77,.08,1.14,.07),
 (1.67,.05,2.51,2.57,2.15,2.75),
 (1.87,2.85,1.65,.22,2.29,.15),
 (2.65,.11,2.86,.64,2.94,1.01),
 (2.76,.26,2.94,-.05,3.52,.36),
 (3.89,.66,4.45,1.12,4.08,1.23),
 (3.49,1.41,3.12,.23,3.8,.18),
 (4.28,.15,4.47,.82,4.19,1.13),
 (4.55,.69,5.07,.99,5.35,1.51),
 (6.45,3.52,5.4,3.33,5.06,2.15),
 (4.54,.24,5.23,-.13,6.08,.56),
 (7.25,1.5,6.19,1.67,5.99,.83),
 (5.73,-.19,7.23,.12,7.6,1.07),
 (8.31,2.95,7.77,2.05,7.62,1.11),
 (7.4,.03,7.7,.07,8.8,.45))
def lettering(points):
    return [(-5.08+u*1.04,4.05+v*.92+u*.066) for u,v in points]
stroke('Violet script',lettering(script),.425,.205,ink)
stroke('Crossbar',lettering([(7.08,1.44),(8.52,1.58)]),.43,.195,ink)
E(.43,*lettering([(3.05,1.61)])[0],.18,.31,.31,ink)
def star(name,u,v,r,color,d=.44):
    bm=bmesh.new()
    verts=[]
    for i in range(10):
        t=pi/2+i*pi/5-.21
        w=r if i%2==0 else r*.436
        verts.append(bm.verts.new((d,u+w*cos(t),v+w*sin(t))))
    f=bm.faces.new(verts)
    bmesh.ops.triangulate(bm,faces=[f])
    mesh=b.data.meshes.new(name)
    bm.to_mesh(mesh);bm.free();mesh.materials.append(mat(color))
    obj(name,mesh,(0,0,0),P)
star('Shooting star',-8,7.52,1.42,'185d4e')
for i,c in enumerate([ink,'844594','458472']):
    stroke('Stardust',path((-14.65+.35*i,4.95-.79*i),(-9.28+.23*i,7.02-.62*i)),.42,.26,c)
for y,z,r in [(-13,7.8,.29),(-5.28,3.68,.38),(5,7.68,.31),(8.72,1.8,.44),(-9.16,-3,.38)]:
    star('Star sticker',y,z,r,lemon)
# Small layered landscapes and abstract figures stand in for the private photos.
def print_card(y,z,w,h,tilt,colors):
    group('Paper print',(.41,y,z),b.data.objects['Violet board'])
    P.rotation_euler.x=tilt
    B(0,0,0,.12,w,h,milk,.045)
    B(.07,0,.15,.05,w-.33,h-.56,colors[0],.02)
    E(.11,w*.21,h*.27,.042,h*.24,h*.24,colors[1])
    for i in [-1,1]:
        E(.14+i*.02,i*w*.18,-h*.14,.04,w*.54,h*(.41+i*.075),colors[2+i])
        E(.19,i*w*.125,h*.038,.06,h*.17,h*.17,colors[2])
        E(.19,i*w*.125,-h*.134,.055,h*.208,h*.25,colors[2])
    E(.24,0,h*.45,.18,.35,.35,gold)
print_card(11.58,6,6.54,6.84,-.065,('514468','c3abd0','ffddc2','836990'))
print_card(-12.23,-2.23,5.3,5.68,.079,('6e9fad','ffe5aa','322d54','478984'))
print_card(11.46,-2.35,6.3,6,.06,('f7b59d','f08297','514373','cd4b65'))
print_card(6.25,4.12,3.58,3.43,-.11,('ed9dbc','ffe6b3','b85d74','c07987'))
print_card(-7.16,.05,4.06,4.1,-.06,('d9a27e','ffe7bb','804965','b6757e'))

group('Bow shelf',(0,112,69),west)
paint='ee5693'
# A swept rectangular strip gives the wall outline real thickness and a flat front.
def trim(name,points,width,depth=1.15):
    points=list(map(V,points))
    vs=[];fs=[]
    for i,p in enumerate(points):
        direction=(points[min(i+1,len(points)-1)]-points[max(0,i-1)]).normalized()
        normal=V((-direction.y,direction.x))*width/2
        vs.extend([(x,*(p+normal*k)) for x,k in ((.03,-1),(depth,-1),(depth,1),(.03,1))])
        if i:
            for j in range(4):
                a=4*(i-1)+j
                b0=4*(i-1)+(j+1)%4
                fs.append((a,b0,b0+4,a+4))
    fs.extend([(3,2,1,0),tuple(range(len(vs)-4,len(vs)))])
    o=surface(name,vs,fs,paint)
    bm=bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    for f in bm.faces:f.smooth=False
    bm.to_mesh(o.data);bm.free()
    bevel=o.modifiers.new('Eased edges','BEVEL')
    bevel.width=.055;bevel.segments=3;bevel.limit_method='ANGLE'
    o.modifiers.new('Smooth normals','WEIGHTED_NORMAL')
trim('Cat outline',path((.43,4.23),
    (-.4,4.46,-1.4,4.19,-2.37,4.21),
    (-3.94,4.35,-6.59,6.11,-6.87,4.4),
    (-7.2,3.19,-7.21,2.62,-6.64,1.97),
    (-7.3,.76,-7.95,-.29,-7.67,-2.2),
    (-7.13,-5.44,-3.13,-6.09,.06,-6.09),
    (4.39,-6.09,7.78,-4.84,7.78,-1.12),
    (7.8,.6,7.38,1.54,6.8,2.11),
    (7.5,4.47,7.03,6.45,3.69,4.74)),.64)
for side in [-1,1]:
    for j in range(3):
        trim('Whisker',[(side*(7.26-.73*(j==2)),-.75-1.74*j),(side*(9.7-.87*(j==2)),-.69-j*2.02)],.36,.73)
for z,w in [(-.79,17.5),(-4.11,15.1)]:
    B(2.01,0,z,4.02,w,.52,paint,.09,n='Pink ledge')
trim('Bow knot',[(4.01+1.12*cos(i*pi/32),2.63+1.12*sin(i*pi/32)) for i in range(65)],.61,1.72)
trim('Bow left',path((4.09,3.72),(3.19,6.75,1.25,6.81,.59,4.86),(-.56,1.35,.69,.78,3.14,1.82)),.65,1.63)
trim('Bow right',path((5,3.18),(8.7,4.85,8.64,1.82,6.78,.52),(5.48,-.5,4.68,.46,4.53,1.51)),.65,1.63)
for k in (-1,1):
    trim('Bow fold',path((4+1.1*k,2.94-.22*k),(4+2.1*k,3.47-.45*k,4+2.35*k,1.97-.45*k,4+k,2.16-.28*k)),.34,1.7)
