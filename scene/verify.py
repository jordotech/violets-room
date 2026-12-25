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
