"""Two-sided enamel star, satin bow and twined handle. Local Z points up."""
def make_wand():
    brass,sky,iris,silk='ffbe58','59dcff','9a62d7','f990c8'
    for color in (brass,sky,iris,silk):
        shader=mat(color).node_tree.nodes['Principled BSDF']
        shader.inputs['Roughness'].default_value=.24
        shader.inputs['Metallic'].default_value=.36 if color==brass else .08

    # The rosette stays on the table when the wand flies out.
    group('Wand rest',(84,15.5,23.7))
    for j in range(7):
        a=j*2*pi/7
        E(cos(a),sin(a),.36,2.35,1.35,.71,silk,a)
    C(0,0,.73,2.6,.58,brass,.72)
    C(0,0,1.25,1.88,.68,iris,1.18)
    C(0,0,1.62,2.25,.18,brass)
    C(0,0,1.72,1.58,.06,'75438f')
    group('Magic wand',(84,15.5,32.7)).rotation_euler.z=.27
    C(0,0,-2.8,.98,11.6,iris,.76,n='Lilac handle')
    E(0,0,-8.45,1.1,1.1,1.1,brass)
    for z in (-7.05,-6.68,1.66,2.09,2.9):
        C(0,0,z,1.10,.2,brass)
    for k in range(2):
        pts=[]
        for j in range(101):
            a=k*pi+j*pi*.06
            r=.48-j*.00095
            pts.append(V((r*cos(a),r*sin(a),-6.58+j*.082)))
        tube('Pearl twist',pts,.081,ivory)
    C(0,0,3.26,.68,1.16,brass,1.3)

    # A thin gold rim follows each facet of the sky-blue crystal.
    def cut_star(name,r,depth,c):
        verts=[(0,-depth,6.1),(0,depth,6.1)]
        faces=[]
        for i in range(10):
            a=i*pi/5
            radius=r*(1 if i%2==0 else .51)
            for k in (-1,1):verts.append((-sin(a)*radius,k*depth*.23,6.1+cos(a)*radius))
            p=2+2*i;q=2+2*((i+1)%10)
            faces.extend([(0,p,q),(1,q+1,p+1),(p,p+1,q+1,q)])
        star=surface(name,verts,faces,c)
        for face in star.data.polygons:face.use_smooth=False
    cut_star('Gilded star',3.63,.84,brass)
    cut_star('Wand jewel',3.03,1.13,sky)
    for k in (-1,1):
        E(0,k*1.09,6.1,1.03,.46,1.03,ivory,n='Moon pearl')
        E(k*.96,0,2.46,2.12,1.01,1.34,silk).rotation_euler.y=-k*.34
        pts=flex((k*.27,0,2.48),(k*2.6,-.6,1.76),(k*.93,.47,-.28),(k*2.17,.2,-1.04))
        tube('Silk streamer',pts,.212,silk)
        E(*pts[-1],.45,.45,.48,brass)
    E(0,0,2.46,1.27,1.46,1.3,brass)
    obj('Spell tip',None,(0,0,6.1),P)
make_wand()
