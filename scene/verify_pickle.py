import bpy as b
from mathutils import Vector
root=b.data.objects['Pickle']
parts=list(root.children)
def matching(name):
 return [o for o in parts if o.name.startswith(name)]
assert len(matching('Eye bead'))==2,'Two independent eyes required'
assert len(matching('Glint'))==2
assert len(matching('Dimple'))>=16
assert len(matching('Cord'))==4
assert len(matching('Smile arc'))==1
assert not any(node.type=='TEX_IMAGE' for o in parts for node in o.active_material.node_tree.nodes)
body=matching('Gherkin')[0]
assert abs(body.dimensions.z-6.5)<.01
assert abs(body.dimensions.x-3.5)<.12
for o in matching('Cord')+matching('Slipper'):
 for v in o.data.vertices:
  x,y,z=o.matrix_world@v.co
  assert z>=23.7 or y>20,'Limb clips vanity'
print('Pickle geometry and vanity clearance OK')
