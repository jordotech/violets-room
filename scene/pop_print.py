"""Flat, layered paper shapes adapted from the supplied four-color print.
Each panel has a 100 by 130 drawing grid, measured from its upper left.
"""
group('Pop print',(154.08,70,62),b.data.objects['WallEast'])
def print_shape(label,layer,color,points):
    vs=[(-.009*layer,12.8-.128*(100*column+x),16-(130*row+y)*16/130) for x,y in points]
    bm=bmesh.new()
    f=bm.faces.new([bm.verts.new(p) for p in vs])
    bm.normal_update()
    if f.normal.x>0:f.normal_flip()
    bmesh.ops.triangulate(bm,faces=[f])
    m=b.data.meshes.new(label)
    bm.to_mesh(m);bm.free();m.materials.append(mat(color))
    obj(label,m,(0,0,0),P)

def oval(label,layer,color,x,y,rx,ry,tilt=0):
    points=[]
    for t in range(40):
        a=t*pi/20
        u,v=rx*cos(a),ry*sin(a)
        points.append((x+u*cos(tilt)-v*sin(tilt),y+u*sin(tilt)+v*cos(tilt)))
    print_shape(label,layer,color,points)

navy='104c87'
melon='eb5264'
blush='f49aae'
butter='ffb624'
cherry='d21f37'
jade='187873'
# Background, head, pinafore, sleeves, bow.
inks=[(blush,melon,navy,butter,jade),(cherry,butter,melon,blush,navy),
      (butter,navy,cherry,melon,melon),(navy,blush,butter,jade,cherry)]
for panel,(paper,fur,dress,sleeve,bow) in enumerate(inks):
    column,row=panel%2,panel//2
    print_shape('Paper',0,paper,[(0,0),(100,0),(100,130),(0,130)])
    for side in [-1,1]:
        def paired(label,layer,c,points):
            print_shape(label,layer,c,[(50+side*x,y) for x,y in points])
        paired('Shoe',1,fur,path((.35,97),(24,96),(26,114,23,116,13,116),(.35,116,.35,114,.35,111)))
        paired('Sleeve',2,sleeve,path((14,70),(21,71,29,76,33,81),(23,94),(12,86)))
        paired('Paw',3,fur,path((31,80),(37,76,40,82,37,86),(39,94,32,98,24,97),(20,93),(24,87,27,83,31,80.1)))
    print_shape('Dress',4,dress,path((24.5,100),(25,84,31,72,39,70),(61,70),
        (69,72,75,84,75.5,100),(62,102,39,102,25,100)))
    oval('Collar',5,sleeve,50,72,8,5.8)
    print_shape('Kitty head',6,fur,path((50,73.8),
        (25,73.8,8.5,65,8.5,46),
        (8.5,40,9.3,36,12,31),
        (10,24,11,13,14.6,11),
        (17,9.5,26,12,32.8,16.3),
        (42,14,58,14,67.2,16.3),
        (74,12,83,9.5,85.4,11),
        (89,13,90,24,88,31),
        (90.7,36,91.5,40,91.5,46),
        (91.5,65,75,73.8,50.1,73.8)))
    for side in [-1,1]:
        oval('Kitty eye',7,paper,50+side*21,51.7,2.95,3.95)
        for i,(x,y,angle) in enumerate([(12,47,-.075),(12.9,54,.18),(16.7,60.7,.46)]):
            oval('Whisker line',7,paper,50+side*(50-x),y,5.7,1.03,side*angle)
    oval('Nose',7,paper,50,56.4,4.1,2.85)
    # Sloping bow, outlined in the same ink as the head.
    for side in [-1,1]:
        x=74+side*12
        y=22+side*5
        oval('Bow outline',8,fur,x,y,10.55,15.6,.39)
        oval('Bow wing',9,bow,x,y,7.95,12.45,.39)
        oval('Bow pleat',10,fur,74+side*8,22+side*3.35,4.1,5,.39)
        oval('Bow fold',11,bow,74+side*7.95,22+side*3.35,2.15,2.55,.39)
    oval('Bow ring',12,fur,74,22,9.9,10.35)
    oval('Bow center',13,bow,74,22,6.9,7.13)
