"""Tilted star projector and two folding orange hoops. Dimensions in inches."""
def planetarium():
    base=group('Projector',(115,55,.86))
    base.rotation_euler.z=.73
    orange='ff501a'
    midnight='121d38'
    rubber='171626'
    shell='fff7ea'
    for color,rough in [(orange,.31),(midnight,.19),(shell,.34)]:
        mat(color).node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=rough
    group('Stand',(0,0,0),base)
    pivot=5.32
    for side in (-1,1):
        # Folding U frames with open triangular bracing.
        reach=side*4.55
        x=2.79+.12*side
        B(0,reach,.145,2*x+.22,.43,.29,orange,.13)
        for k in (-1,1):
            def rail(t,d):
                return V((k*x,reach*(1-t)+d*.29*side,.27+t*(pivot-.27)))
            for d in (-1,1):
                L(rail(0,d),rail(1,d),.19,orange)
            for i in range(9):
                d=(-1)**i
                L(rail(i/9,d),rail((i+1)/9,-d),.145,orange)
            B(k*x,reach,.27,.27,.81,.48,orange,.13)
    for k in (-1,1):
        L((k*2.32,0,pivot),(k*3.08,0,pivot),1.1,orange)
        L((k*3.08,0,pivot),(k*3.13,0,pivot),.61,rubber)
    body=group('Planetarium',(0,0,pivot),base)
    body.rotation_euler.x=-.31
    C(0,0,0,5,4.4,shell,n='Barrel')
    C(0,0,-2.86,3.62,1.32,shell,5/3.62)
    C(0,0,-3.98,3.38,.92,rubber,1.07,n='Focus ring')
    C(0,0,-4.48,2.92,.10,midnight)
    for i in range(24):
        a=pi*i/12
        B(1.74*cos(a),1.74*sin(a),-3.97,.16,.12,.82,rubber,.05,a).rotation_euler.y=.12
    C(0,0,2.18,5.05,.15,shell)
    # Upper half of a glossy hemisphere with pinholes on the curved surface.
    rings=22
    n=64
    def cap(a,t,r=2.43):
        return V((r*sin(t)*cos(a),r*sin(t)*sin(a),2.24+r*cos(t)))
    vs=[cap(0,0)]
    fs=[]
    for j in range(rings):
        for i in range(n):
            vs.append(cap(2*pi*i/n,pi*(j+1)/(2*rings)))
            p=1+j*n+i;q=1+j*n+(i+1)%n
            fs.append((0,p,q) if not j else (p-n,p,q,q-n))
    surface('Star dome',vs,fs,midnight)
    vs=[];fs=[]
    for i in range(91):
        a=i*2.399963;t=math.acos(1-(i+.6)/95)
        center=cap(a,t,2.437)
        u=V((-sin(a),cos(a),0))
        v=V((-cos(t)*cos(a),-cos(t)*sin(a),sin(t)))
        r=.028+.022*(i%4)/3
        fs.append(tuple(range(len(vs),len(vs)+10)))
        for j in range(10):
            vs.append(center+r*(u*cos(j*pi/5)+v*sin(j*pi/5)))
    surface('Star apertures',vs,fs,'405681')
    # Wrap the printed controls around the barrel.
    mesh=b.data.meshes.new('Control markings')
    verts=[]
    for i in range(41):
        a=(i/40-.5)*1.56
        for z in (-2.145,2.145):verts.append((2.514*sin(a),-2.514*cos(a),z))
    mesh.from_pydata(verts,[],[(i,i+2,i+3,i+1) for i in range(0,80,2)])
    uv=mesh.uv_layers.new()
    for f in mesh.polygons:
        f.use_smooth=True
        for index in f.loop_indices:
            i=mesh.loops[index].vertex_index
            uv.data[index].uv=(i//2/40,i%2)
    label=mat(shell).copy();label.name='Planetarium lettering'
    nodes=label.node_tree.nodes
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=b.data.images.load(os.path.abspath('../assets/planetarium.png'))
    tex.image.pack();tex.image.filepath='//../assets/planetarium.png'
    label.node_tree.links.new(tex.outputs['Color'],nodes['Principled BSDF'].inputs['Base Color'])
    mesh.materials.append(label)
    obj('Dial markings',mesh,(0,0,0),body)
    # The slider travels up the barrel from Off to Stars.
    a=-.36
    B(2.50*sin(a),-2.50*cos(a),0,.61,.19,2.20,'baa994',.09,a)
    B(2.57*sin(a),-2.57*cos(a),0,.5,.14,2.05,rubber,.065,a)
    B(2.66*sin(a),-2.66*cos(a),0,.52,.27,1.14,midnight,.13,a,'Star switch')
    E(0,-2.15,-2.65,.46,.65,.72,shell)
    for i in range(9):
        B(0,-2.46,-2.89+i*.061,.25,.08,.034,'e3d3bb',.015)
planetarium()
