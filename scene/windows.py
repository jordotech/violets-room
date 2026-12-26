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
    for dx in (-17.5,0,17.5):B(dx,.03,57,1.22,1,58,milk)
    for z in (28,57,86):B(0,.15,z,37,1.65,1.65,milk)
    B(0,.52,27.5,38,3,1,milk,.25)
    for i in range(4):B(0,1,85-i*.8,35,.85,.74,'ece0d5')
    L((-22,3.5,90),(22,3.5,90),.86,black)
    for k in (-1,1):E(22*k,3.5,90,1.45,1.45,1.45,gold)
    for k in (-1,1):drape(window,k)
