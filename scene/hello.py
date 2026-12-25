"""The framed print faces into the room along +Y, so image right is -X."""
group('Hello print',(b.data.objects['Vanity'].location.x,0,65),b.data.objects['WallSouth'])
for k in (-1,1):
    B(0,.53,k*5.05,20,1,1.2,ivory,.075,n='Frame rail')
    B(k*9.4,.53,0,1.2,1,8.9,ivory,.075,n='Frame stile')
paper=b.data.meshes.new('Inset paper')
paper.from_pydata([(8.86,.82,-4.5),(-8.86,.82,-4.5),(-8.86,.82,4.5),(8.86,.82,4.5)],[],[(0,1,2,3)])
paper.update()
uv=paper.uv_layers.new()
for loop,point in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):
    loop.uv=point
obj('Hello artwork',paper,(0,0,0),P)
ink=b.data.materials.new('Sky blue Hello print')
ink.use_nodes=True
nodes=ink.node_tree.nodes
tex=nodes.new('ShaderNodeTexImage')
tex.image=b.data.images.load(os.path.abspath('../assets/hello.png'))
tex.image.pack()
tex.image.filepath='//../assets/hello.png'
ink.node_tree.links.new(tex.outputs['Color'],nodes['Principled BSDF'].inputs['Base Color'])
paper.materials.append(ink)
