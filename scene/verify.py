from mathutils import Vector
import bpy as b
s=b.context.scene
for frame,z in [(1,113),(48,66.5),(135,113)]:
 s.frame_set(frame)
 assert abs(b.data.objects['Trundle'].location.y-z)<.01
 assert abs(b.data.objects['Elora Twin'].location.y-113)<.01
 print('Frame',frame,'ok')
for frame in range(1,136):
 s.frame_set(frame)
 from math import sin
 assert 32*sin(abs(b.data.objects['ClosetDoor-1'].rotation_euler.z))+1<27.5
 assert b.data.objects['Trundle'].location.y-23.25>33
print('Clearance checks passed')

# The upper mirror edges must belong to the frames, with no loose trim.
mirrors=b.data.objects['Mirror'].children
assert len(mirrors)==6, f'Expected three frames and three panes, found {len(mirrors)} pieces'
for frame in (o for o in mirrors if o.active_material.name=='f480ac'):
 assert abs(frame.location.z-frame.dimensions.z/2-23.7)<.001
 assert any(pane.active_material.name=='abd0de' and abs(pane.rotation_euler.z-frame.rotation_euler.z)<.001 for pane in mirrors)
treasures=b.data.objects['Vanity treasures'].children
assert len(treasures)==2 and all(o.location.x==-16 for o in treasures), 'Keep only the snow globe and its base'
assert b.data.objects['NoiseMachine'].children and b.data.objects['Pickle'].children
print('Vanity checks passed')

garland=b.data.objects.get('Sloth garland')
assert garland and garland.parent==b.data.objects['WallNorth'], 'Missing garland over bed'
sloths=sorted((o for o in garland.children if o.name.startswith('Sloth ')),key=lambda o:o.location.x)
assert len(sloths)==7
assert len([o for o in garland.children_recursive if o.name.startswith('Leaf blade')])==12
assert len([o for o in garland.children_recursive if o.name.startswith('Flower center')])==3
def lowest(root):
 return min((o.matrix_world@Vector(v)).z for o in root.children_recursive if o.type=='MESH' for v in o.bound_box)
assert 48<lowest(sloths[3])<min(lowest(o) for o in sloths if o!=sloths[3])
print('Sloth garland checks passed')
art=b.data.objects.get('Hello print')
assert art and art.parent==b.data.objects['WallSouth'], 'Missing framed print on window wall'
assert art.location.x==b.data.objects['Vanity'].location.x
assert min(lowest(art),108)>47 and len(art.children)==5
print('Vanity print checks passed')

# A rounded triangular prism has three broad longitudinal faces.
mat=b.data.objects['Play mat']
cushions=[o for o in mat.children if o.type=='MESH' and o.dimensions.z>6]
assert len(cushions)==2
for pad in cushions:
 sides=[p for p in pad.data.polygons if abs(p.normal.y)<.01 and p.area>100]
 assert len(sides)==3, f'Expected three broad cushion faces, got {len(sides)}'
 points=[pad.matrix_local@v.co for v in pad.data.vertices]
 assert abs(min(p.z for p in points)-6)<.01 and max(p.x for p in points)<=16
 assert any(p.normal.z<-.99 for p in sides), 'Cushion must sit flat on the mat'
print('Triangular cushion checks passed')

bed=b.data.objects['Elora Twin']
pillows=[o for o in bed.children if -37<o.location.x<-20 and o.location.z>23]
assert len(pillows)==1, f'Expected one head pillow, found {len(pillows)}'
pillow=pillows[0]
assert pillow.dimensions.y>1.4*pillow.dimensions.x and abs(pillow.location.y)<.01
assert set(pillow.data.materials)=={b.data.materials['fae4d4'],b.data.materials['ffe9da']}
# Multiple raised quilt cells should be visible across the top of the pillow.
ridge=sorted((v.co.y,v.co.z) for v in pillow.data.vertices if abs(v.co.x)<.01 and v.co.z>1)
assert sum(a[1]<mid[1]>c[1] for a,mid,c in zip(ridge,ridge[1:],ridge[2:]))>=4
print('Quilted pillow checks passed')

projector=b.data.objects['Projector']
parts={o.name for o in projector.children_recursive}
assert {'Star dome','Star switch','Barrel','Focus ring','Star apertures','Stand'}<=parts, 'Incomplete planetarium'
assert .7<lowest(projector)<1.05, 'Stand should rest on rug'
assert b.data.objects['Star dome'].parent==b.data.objects['Star switch'].parent
print('Planetarium checks passed')

switch=b.data.objects.get('Entry switch')
assert switch and switch.parent==b.data.objects['WallNorth'], 'Missing main light control'
assert len([o for o in switch.children if o.name.startswith('Rocker')])==2
assert b.data.objects['Lamp shade'].parent==b.data.objects['Reading lamp']
assert b.data.objects['Ceiling globe'].parent==b.data.objects['Pendant']
assert all(not part.hide_render and not part.visible_shadow for part in b.data.objects['Pendant'].children_recursive)
print('Lighting control checks passed')

wand=b.data.objects.get('Magic wand')
assert wand and wand.parent is None, 'The wand must lift independently from the vanity'
assert b.data.objects['Wand jewel'].parent==wand
assert b.data.objects['Spell tip'].parent==wand
assert abs(lowest(wand)-23.7)<.1
assert all(59<pt.x<99 and 10<pt.y<20 for o in wand.children if o.type=='MESH'
           for pt in (o.matrix_world@Vector(v) for v in o.bound_box))
print('Wand placement checks passed')

tree=b.data.objects.get('Garden oak')
assert tree and tree.parent==b.data.objects['WallSouth'], 'One exterior oak must serve both windows'
for name in ('Oak limbs','Oak leaves'):
 part=b.data.objects[name]
 assert part.parent==tree
 points=[part.matrix_world@v.co for v in part.data.vertices]
 assert max(p.y for p in points)<-6, 'Branches must clear the outside wall'
 assert max(p.y for p in points)-min(p.y for p in points)>45, 'Near and far parts need distinct depths'
 # Orthographic sightlines from Windows, with a shallow orbit in either direction.
 for center in (45.5,112.5):
  for slope in (-.25,0,.25):
   visible=[p for p in points if abs(p.x+p.y*slope-center)<14 and 30<p.z-p.y/3<82]
   assert len(visible)>10, (name,center,slope)
 # Both upper panes should also cast moving shadows across the far rug.
 for center in (45.5,112.5):
  upper=[p for p in points if abs(p.x+.17*p.y-center)<14 and 59<p.z+.94*p.y<81]
  assert len(upper)>12, ('Upper pane misses oak',name,center)
# Each folded leaf starts at the stem, which should touch the supporting twig.
from mathutils.bvhtree import BVHTree
bark=BVHTree.FromObject(b.data.objects['Oak limbs'],b.context.evaluated_depsgraph_get())
leaves=b.data.objects['Oak leaves'].data.vertices
assert all(bark.find_nearest(leaves[i].co)[3]<.7 for i in range(0,len(leaves),7)), 'Floating leaves'
offset=b.data.objects['Oak leaves'].data.attributes.get('_bend')
assert offset and offset.domain=='POINT', 'Missing per-leaf wind offsets'
for i,v in enumerate(leaves):
 assert (v.co-leaves[i-i%7].co-offset.data[i].vector).length<.001, 'Flutter must pivot at the twig'
print('Shared exterior oak and side views passed')
for number in (1,2):
 window=b.data.objects.get('Window'+str(number))
 assert window and window.parent==b.data.objects['WallSouth'], 'Window needs its own curtain controls'
 assert not any(o.name.startswith(('Oak ','Sky')) for o in window.children), 'Keep both openings clear of scenery'
 panels=[o for o in window.children if o.name.startswith('Drape')]
 assert len(panels)==2
 for frame,opened in [(1,True),(48,False),(135,True)]:
  s.frame_set(frame)
  for panel in panels:
   assert 20<abs(panel.location.x)<22
   assert 5<abs(panel.scale.x)*21<8 if opened else abs(panel.scale.x)*21>=21
print('Curtains and oak canopies passed')
