"""A single open-grown oak beyond the window wall, in inches."""
def garden_oak():
    rng=random.Random(284)
    tree=group('Garden oak',(79,0,0),b.data.objects['WallSouth'])
    ink=b.data.materials.new('Oak colors')
    ink.use_nodes=True
    nodes=ink.node_tree.nodes
    tint=nodes.new('ShaderNodeVertexColor')
    tint.layer_name='Tint'
    surface=nodes['Principled BSDF']
    ink.node_tree.links.new(tint.outputs['Color'],surface.inputs['Base Color'])
    surface.inputs['Roughness'].default_value=1
    vertices,faces,colors=[],[],[]
    def vertex(p,color,light):
        vertices.append(p)
        colors.append(tuple(light*(c/255)**2.2 for c in bytes.fromhex(color))+(1,))
        return len(vertices)-1
    def finish(name):
        m=b.data.meshes.new(name)
        m.from_pydata(vertices,[],faces)
        m.update()
        tint=m.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
        for item,color in zip(tint.data,colors):item.color=color
        if name=='Oak leaves':
            # Store the vector from the twig to each vertex before glTF reorders them.
            bend=m.attributes.new(name='_bend',type='FLOAT_VECTOR',domain='POINT')
            for item,delta in zip(bend.data,offsets):item.vector=delta
        for f in m.polygons:f.use_smooth=True
        m.materials.append(ink)
        obj(name,m,(0,0,0),tree)
        vertices.clear();colors.clear();faces.clear()

    # Transport a ring along each bent limb. Keep bark ridges aligned at joints.
    def wood(path,radius,tip):
        count=12 if radius>3 else 7
        right=V((0,1,0))
        ribs=[rng.uniform(.78,1.16) for _ in range(count)]
        for i,center in enumerate(path):
            direction=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
            side=direction.cross(right).normalized()
            right=side.cross(direction).normalized()
            r=tip+(radius-tip)*(1-i/(len(path)-1))**1.2
            ring=[]
            for j,shade in enumerate(ribs):
                a=2*pi*j/count
                normal=right*cos(a)+side*sin(a)
                light=(.84+.38*normal.z+.15*normal.y)*shade
                ring.append(vertex(center+r*normal,'855f47',light))
            if i:
                for j in range(count):
                    faces.append((prev[j-1],prev[j],ring[j],ring[j-1]))
            else:faces.append(tuple(reversed(ring)))
            prev=ring
        faces.append(tuple(ring))

    # Each point is (horizontal offset, distance outdoors, elevation).
    def limb(radius,*points,tip=.28):
        path=[V((x,-depth,z)) for x,depth,z in points]
        wood(path,radius*.84,tip)
        return path

    limb(16,(-7,80,-140),(-2,76,-86),(-6,71,-40),(1,70,-11),
         (0,65,10),(-5,63,33),(2,73,57),(-3,76,100),tip=3)
    boughs=[]
    for k in (-1,1):
        dz=4*k
        boughs.extend([
            limb(7.5,(0,66,5),(14*k,58,15+dz),(22*k,52,27+dz),
                 (34*k,45,35+dz),(40*k,40,50+dz),(56*k,33,59+dz),(74*k,39,66)),
            limb(4.6,(22*k,52,27+dz),(25*k,61,44),(18*k,58,56+dz),
                 (22*k,49,69),(35*k,43,83)),
            limb(3.3,(34*k,45,35+dz),(46*k,49,36+dz),(58*k,57,45),
                 (75*k,55,44),(96*k,60,55)),
            limb(5.3,(-2,70,-16),(18*k,69,-1),(32*k,60,7+dz),
                 (48*k,54,10+dz),(63*k,42,23),(78*k,46,21)),
            limb(3.2,(32*k,60,7+dz),(30*k,45,11+dz),(24*k,31,18+dz),
                 (19*k,22,26+dz),(8*k,17,27+dz)),
            limb(3.5,(40*k,40,50+dz),(34*k,32,53+dz),(28*k,24,56+dz),
                 (25*k,18,62+dz),(14*k,18,65)),
            limb(4.6,(0,66,5),(18*k,82,8),(34*k,97,14),
                 (51*k,113,26+dz),(72*k,106,36),(94*k,98,48)),
            limb(3.8,(-5,63,33),(14*k,78,37),(34*k,86,43+dz),
                 (51*k,83,59),(74*k,71,72)),
            limb(3.7,(1,70,-11),(20*k,90,-20),(43*k,92,-12),
                 (65*k,92,-9),(88*k,83,12))
        ])
    shoots=[]
    def twigs(path):
        for i in range(1,len(path)):
            axis=(path[i]-path[i-1]).normalized()
            for side in (-1,1):
                start=path[i].lerp(path[i-1],rng.uniform(0,.45))
                end=start+V((side*rng.uniform(4,11),rng.uniform(-9,9),rng.uniform(-6,13)))+axis*3
                end.y=min(end.y,-15)
                elbow=start.lerp(end,.54)+V((0,1,rng.uniform(-3,3)))
                wood([start,elbow,end],.68,.10)
                shoots.append((elbow,end))
    for path in boughs:twigs(path)

    # These high forks catch the inclined rays above the second-floor windows.
    # Preserve the existing random sequence for the lower, visible canopy.
    state=rng.getstate()
    for k in (-1,1):
        fork=(k*31,37,96+3*k)
        twigs(limb(2.25,(k*35,43,83),fork,(k*37,34,105),(k*49,33,111)))
        twigs(limb(1.45,fork,(k*27,34,102),(k*19,39,107)))
    rng.setstate(state)
    finish('Oak limbs')

    # Folded blades on twig tips, with lime sunlit tips and blue-green undersides.
    offsets=[]
    for start,end in shoots:
        tone=rng.choice(('478456','629545','80a844','397b59','789e43','548b52'))
        sun=rng.uniform(.81,1.19)*(.72 if end.y< -77 else 1)
        for j in range(22):
            angle=j*2.4
            forward=V((cos(angle),rng.uniform(-.8,.8),sin(angle)*.83+rng.uniform(-.38,.38))).normalized()
            width=forward.cross(V((0,1,rng.uniform(-.7,.7)))).normalized()
            base=start.lerp(end,rng.uniform(.14,1))
            fold=rng.uniform(.19,.52)
            length=rng.uniform(3.0,6.4)
            blade=forward*length
            across=width*length*rng.uniform(.17,.29)
            c=tone if j%4 else rng.choice(('a0b84b','4b8854','94b656'))
            light=sun*(1+.28*forward.z)
            a=vertex(base,c,.54*light)
            mid=vertex(base+blade*.52+V((0,fold,.16)),c,light)
            tip=vertex(base+blade,c,1.28*light)
            for k in (-1,1):
                u=vertex(base+blade*.25+across*(k*.78),c,(.79+.22*k)*light)
                v=vertex(base+blade*.64+across*k,c,(1+.21*k)*light)
                strip=[(a,u,mid),(mid,u,v),(mid,v,tip)]
                faces.extend(strip if k==1 else [t[::-1] for t in strip])
            offsets.extend(p-base for p in vertices[a:])
    finish('Oak leaves')

garden_oak()
