from mathutils import Vector
import bpy as b
west=b.data.objects['WallWest']
assert not [o for o in west.children if o.type=='MESH' and o.location.y>90 and o.dimensions.z==81], 'Extra door behind headboard'
assert b.data.objects['ClosetDoor1'].parent==west
east=b.data.objects['WallEast']
north=b.data.objects['WallNorth']
assert not any(o.dimensions.z==81 for o in east.children), 'Entrance is still on the Kitty print wall'
doors=[o for o in north.children if o.dimensions.z==81 and o.dimensions.x==32]
assert len(doors)==1, 'Expected one 32-inch entrance on the bed wall'
door=doors[0]
bed=b.data.objects['Elora Twin']
bed_end=max((o.matrix_world@Vector(v)).x for o in bed.children for v in o.bound_box)
assert bed_end < door.location.x-16 and door.location.x+16 < 157
assert b.data.objects['Entry handle'].location.x < door.location.x < b.data.objects['Entry hinge'].location.x
print('Bed wall entrance checks passed')
for name in ('Violet board','Bow shelf'):
 assert b.data.objects[name].parent==west
assert len([o for o in b.data.objects['Bow shelf'].children if o.name.startswith('Pink ledge')])==2
assert b.data.objects['Shooting star'].parent==b.data.objects['Violet board']
assert b.data.objects['Violet script'].type=='MESH'
print('Headboard wall and poster checks passed')
art=b.data.objects.get('Pop print')
assert art and art.parent==b.data.objects['WallEast'], 'Pop print missing from the wall at the foot of the bed'
for prefix,count in [('Kitty head',4),('Bow center',4),('Kitty eye',8),('Whisker line',24),('Dress',4)]:
 assert len([o for o in art.children if o.name.startswith(prefix)])==count,prefix
print('Four panel print checks passed')
