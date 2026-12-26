"""Shallow layered oak views fit entirely inside the cutaway's window recesses."""
def canopy(number):
    rng=random.Random(428+number)
    vertices,faces,colors=[],[],[]
    def paint(points,color):
        start=len(vertices)
        # The room is in front of the picture, towards positive Y.
        if sum(a[2]*b[0]-a[0]*b[2] for a,b in zip(points,points[1:]+points[:1]))<0:
            points=points[::-1]
        vertices.extend(points)
        faces.append(tuple(range(start,len(vertices))))
        colors.extend([tuple((c/255)**2.2 for c in bytes.fromhex(color))+(1,)]*len(points))
    def layer(name):
        mesh=b.data.meshes.new(name)
        mesh.from_pydata(vertices,[],faces)
        mesh.update()
        attr=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
        for item,tint in zip(attr.data,colors):item.color=tint
        ink=b.data.materials.get('Outside')
        if not ink:
            ink=b.data.materials.new('Outside')
            ink.use_nodes=True
            nodes=ink.node_tree.nodes
            tint=nodes.new('ShaderNodeVertexColor')
            tint.layer_name='Tint'
            ink.node_tree.links.new(tint.outputs['Color'],nodes['Principled BSDF'].inputs['Base Color'])
            nodes['Principled BSDF'].inputs['Roughness'].default_value=1
        mesh.materials.append(ink)
        obj(name,mesh,(0,0,0),P)
        vertices.clear();faces.clear();colors.clear()
    paint([(-18,-2.95,27),(18,-2.95,27),(18,-2.95,87),(-18,-2.95,87)],'85c7ec')
    for i in range(4):
        colors[i]=tuple((c/255)**2.2 for c in bytes.fromhex('fef3d3' if vertices[i][2]<45 else '70c2f2'))+(1,)
    layer('Sky')
    # Branches fork in opposing directions, as if the trunk were between the windows.
    sign=1 if number==1 else -1
    crowns=[]
    def branch(path,width):
        depth=-2.28+rng.random()*.35
        pairs=[]
        for i,(x,z) in enumerate(path):
            before=path[max(0,i-1)];after=path[min(i+1,len(path)-1)]
            a=math.atan2(after[1]-before[1],after[0]-before[0])
            radius=width*(1-i/(len(path)-.75))*.5
            pairs.append([((x-sin(a)*r*radius)*sign,depth-.045*abs(r),z+cos(a)*r*radius) for r in (-1,-.42,.52,1)])
        for u,v in zip(pairs,pairs[1:]):
            for j,c in enumerate(('61453b','886044','b88458')):
                paint([u[j],u[j+1],v[j+1],v[j]],c)
        crowns.append((path[-1][0]*sign,path[-1][1],rng.uniform(3,5)))
    base=-2 if number==1 else 6
    branch([(20,26+base),(14,34+base),(10,44+base),(3,50+base),(-4,58+base),(-6,66+base),(-13,74+base)],7.6)
    branch([(11,42+base),(11,55+base),(8,64+base),(10,74+base),(6,83)],4)
    branch([(4,49+base),(-6,51+base),(-12,54+base),(-19,61+base)],3.4)
    branch([(-6,51+base),(-10,48+base),(-18,47+base)],1.55)
    branch([(11,55+base),(16,62+base),(17,71+base)],2)
    branch([(9,65+base),(4,68+base),(0,76+base)],1.8)
    branch([(-4,58+base),(-10,61+base),(-15,66+base)],2.3)
    branch([(14,34+base),(5,36+base),(0,41+base),(-7,42+base)],2.6)
    branch([(5,36+base),(0,34+base),(-8,32+base)],1.3)
    for x,z in [(11,55),(-7,51),(-5,64),(10,73),(-9,61),(8,37),(4,68),(0,54)]:
        side=rng.choice([1,-1])
        branch([(x,z+base),(x+side*3,z+base+4),(x+side*6,z+base+5)],1)
    branch([(-10,48+base),(-11,45+base),(-10,43+base)],.83)
    branch([(9,63+base),(3,61+base),(-1,63+base)],1.6)
    branch([(-6,66+base),(-4,71+base),(-7,77+base)],1.18)
    if number==2:
        branch([(18,31),(11,39),(3,44),(-4,54),(-9,62)],3.2)
        branch([(5,42),(7,49),(6,56)],1.7)
    layer('Oak limbs')
    # Two-tone folded leaves over a receding mass of shaded foliage.
    crowns.extend([(x,rng.uniform(75,83),6.4) for x in range(-17,18,6)])
    crowns.extend([(x,rng.uniform(29,33),4.7) for x in range(-16,17,7)])
    def leaf(x,z,size,angle,depth,palette):
        dx,dz=cos(angle)*size,sin(angle)*size
        tip=(x+dx,depth,z+dz);stem=(x-dx,depth,z-dz)
        for side,c in zip((-1,1),palette):
            rim=[(x+u*dx-v*side*dz,depth-.08,z+u*dz+v*side*dx)
                 for u,v in ((.53,.48),(-.08,.57),(-.62,.37))]
            paint([tip,*rim,stem],c)
    for x,z,r in crowns:
        for i in range(42):
            a=rng.random()*2*pi;dist=r*math.sqrt(rng.random())*1.15
            xx=x+dist*cos(a);zz=z+dist*sin(a)
            if abs(xx)>18.1 or not 27<zz<87:continue
            a+=rng.uniform(-1.8,1.8)
            if i<11:
                leaf(xx,zz,rng.uniform(2,4.2),a,-2.5-rng.random()*.3,('528564','63966a'))
            else:
                tones=rng.choice([('296552','477d51'),('548847','8ab650'),('78984c','bcd06b'),('38785c','74a765')])
                leaf(xx,zz,rng.uniform(.65,1.82),a,-.64-rng.random()*1.08,tones)
    layer('Oak leaves')

def drape(window,k):
    panel=group('Drape'+window.name[-1]+('A' if k<0 else 'B'),(21*k,3.45,0),window)
    n=96
    rows=[1.8,2.45,3.9,12,35,62,84,86.8,88.6]
    verts=[];faces=[];shades=[]
    for j,z in enumerate(rows):
        t=(89-z)/89
        for i in range(n+1):
            u=i/n
            phase=2*pi*(5*u+.09*t*sin(8*u))
            x=-k*u*(21.1+.45*t)
            verts.append((x,(.9+.39*t)*cos(phase)+.19*sin(phase*2)+.24*t,z+.21*t*cos(phase)))
            shades.append(.79+.21*cos(phase-.36))
            if j and i:
                h=j*(n+1)+i
                face=(h-n-2,h-n-1,h,h-1)
                faces.append(face if k>0 else face[::-1])
    m=b.data.meshes.new('Pleated linen')
    m.from_pydata(verts,[],faces)
    attr=m.color_attributes.new(name='Linen',type='FLOAT_COLOR',domain='POINT')
    for i,(item,shade) in enumerate(zip(attr.data,shades)):
        seam=i//(n+1) in (0,1,7,8) or i%(n+1) in (0,n)
        light=shade*(.82 if seam else 1)
        item.color=(light,light*.61,light*.65,1)
    linen=b.data.materials.get('Rose linen')
    if not linen:
        linen=b.data.materials.new('Rose linen')
        linen.use_nodes=True
        nodes=linen.node_tree.nodes
        tint=nodes.new('ShaderNodeVertexColor')
        tint.layer_name='Linen'
        linen.node_tree.links.new(tint.outputs['Color'],nodes['Principled BSDF'].inputs['Base Color'])
    m.materials.append(linen)
    for poly in m.polygons:
        poly.use_smooth=True
    cloth=obj('Curtain fabric',m,(0,0,0),panel)
    solid=cloth.modifiers.new('Lined fabric','SOLIDIFY');solid.thickness=.065
    for i in range(6):
        B(-k*(.6+4*i),.4,89.1,1.1,1.3,2.6,'dcaab3',.28)
    panel.scale.x=.30
    motion(panel,'scale',0,1)

for number,x in enumerate([45.5,112.5],1):
    window=group('Window'+str(number),(x,0,0),b.data.objects['WallSouth'])
    B(0,-1.5,14,35,3,28,cream);B(0,-1.5,97,35,3,22,cream)
    canopy(number)
    for dx in (-17.5,0,17.5):B(dx,.03,57,1.22,1,58,milk)
    for z in (28,57,86):B(0,.15,z,37,1.65,1.65,milk)
    B(0,.52,27.5,38,3,1,milk,.25)
    for i in range(4):B(0,1,85-i*.8,35,.85,.74,'ece0d5')
    L((-22,3.5,90),(22,3.5,90),.86,black)
    for k in (-1,1):E(22*k,3.5,90,1.45,1.45,1.45,gold)
    for k in (-1,1):drape(window,k)
