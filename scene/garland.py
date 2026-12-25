"""Felt garland along the wall behind the bed. Local -Y faces into the room."""
garland=group('Sloth garland',(0,D-1,0),b.data.objects['WallNorth'])
def line_point(t):
    return V((15+101*t,0,64+20*(2*t-1)**2+3*t))
def hang(name,t):
    root=group(name,line_point(t),garland)
    root.rotation_euler.y=-math.atan((80*(2*t-1)+3)/101)
    return root
tube('Braided twine',[line_point(i/100) for i in range(101)],.068,'ac8b65')
for end in (0,1):
    x,y,z=line_point(end)
    L((x,0,z),(x,1,z),.17,gold)
    E(x,0,z,.32,.24,.32,gold)
    L((x,0,z),(x+(.55 if end else -.55),0,z-1.55),.105,'ac8b65')

def foliage(t,flower=False):
    hang('Blossom' if flower else 'Sprig',t)
    for k in [-1,1]:
        o=E(k*.58,-.06,-1.02,1.16,.36,2.45,'4f754d' if k<0 else '7b924d',n='Leaf blade')
        o.rotation_euler.y=-k*.5
        L((0,-.24,0),(k*1,-.24,-1.84),.046,'b1bd76')
    if flower:
        for i in range(6):
            a=i*pi/3
            o=E(.61*sin(a),-.35,-.57+.61*cos(a),.92,.37,1.47,ivory,n='Petal')
            o.rotation_euler.y=a
        E(0,-.64,-.57,.86,.43,.86,lemon,n='Flower center')
for t in (.098,.45,.914):foliage(t)
for t in (.302,.575,.78):foliage(t,True)

def sloth(t,pose,side,fur):
    root=hang('Sloth '+pose,t)
    tan='e2a477'
    cocoa='48251c'
    def arm(start,control,end):
        x,z=start;u,v=control;a,h=end
        pts=flex((x,-.18,z),(u,-.24,v),(a,-.25,h-.55),(a,-.21,h))
        tube('Curved paw',pts,.222,fur)
        E(a,-.21,h,.45,.48,.47,fur)
    if pose=='reach':
        # Gripping the cord with both arms, feet dangling freely.
        E(0,0,-3.03,1.99,1,3.67,fur)
        E(.1,-.479,-3.14,1.34,.21,2.15,tan)
        for k in (-1,1):
            arm((k*.63,-2.32),(k*.8,-1.34),(k*.38,.04))
            arm((k*.46,-4.02),(k*.61,-4.41),(k*.36+.23,-5.55))
        hx,hz=-.78,-1.56
    elif pose.startswith('dive'):
        E(0,0,-1.79,2.13,.96,3.16,fur)
        E(0,-.43,-1.43,1.29,.22,1.53,tan)
        for k in [-1,1]:
            arm((k*.72,-2.62),(k*1.51,-1.76),(k*1.21,.05))
            arm((k*.42,-1.37),(k*.5,-.66),(k*.29,.02))
        hx,hz=0,-2.98
    else:
        r=1.8 if pose.startswith('swing') else 1.33
        E(0,0,-2.05,2*r,.96,1.88,fur)
        E(-.22*side,-.46,-1.84,1.45,.22,1.05,tan)
        for k in [-1,1]:
            arm((k*.63,-2.54),(k*(r+.37),-2.19),(r*k,.02))
            arm((k*.56,-1.6),(k*.66,-.82),(k*.46,.04))
        hx,hz=.79*r*side,-1.88
    group('Little face',(hx,-.63,hz),root).rotation_euler.y=.23*side
    E(0,0,0,1.76,.62,1.65,fur)
    E(0,-.277,0,1.5,.27,1.26,'ffe0b5')
    for k in (-1,1):
        o=E(k*.42,-.407,.065,.68,.095,.32,cocoa)
        o.rotation_euler.y=.52*k
        E(k*.31,-.46,.119,.182,.09,.191,'211620')
        E(k*.31-.023,-.505,.15,.045,.027,.045,ivory)
    E(0,-.438,-.05,.208,.1,.119,black)
    tube('Happy sloth',flex((-.21,-.429,-.19),(-.14,-.441,-.35),(.14,-.441,-.35),(.21,-.429,-.19)),.03,cocoa)
for t,pose,side,fur in [
    (.17,'curl left',-1,'795037'),(.23,'dive left',-1,'5c3527'),(.384,'swing right',1,'69402a'),
    (.516,'reach',-1,'573224'),(.65,'curl right',-1,'754330'),(.719,'dive right',1,'634029'),
    (.861,'swing left',1,'5b3426')]:
    sloth(t,pose,side,fur)
