import bpy as b
west=b.data.objects['WallWest']
assert not [o for o in west.children if o.type=='MESH' and o.location.y>90 and o.dimensions.z==81], 'Extra door behind headboard'
assert b.data.objects['ClosetDoor1'].parent==west
assert any(o.location.y==112 and o.dimensions.z==81 for o in b.data.objects['WallEast'].children)
for name in ('Violet board','Bow shelf'):
 assert b.data.objects[name].parent==west
assert len([o for o in b.data.objects['Bow shelf'].children if o.name.startswith('Pink ledge')])==2
assert b.data.objects['Shooting star'].parent==b.data.objects['Violet board']
assert b.data.objects['Violet script'].type=='MESH'
print('Headboard wall and poster checks passed')
