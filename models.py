import bpy as b, math, random, os
from math import sin,cos,pi
from mathutils import Vector
random.seed(7)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=512;s.render.resolution_percentage=100;s.render.film_transparent=True
s.view_settings.view_transform='Standard'
s.world=b.data.worlds.new('sky');s.world.color=(.38,.28,.48)
def aim(o):o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-7,3));c=s.camera=b.context.object;aim(c);c.data.type='ORTHO'
for pos,col,power,size in [((-3,-4,5),(1,.93,.79),550,3),((3,2,2),(.48,.66,1),850,2),((-2,1,-2),(1,.18,.38),260,2),((1,-4,1),(1,.6,.7),65,4)]:
 b.ops.object.light_add(type='AREA',location=pos);l=b.context.object;aim(l);l.data.energy=power;l.data.color=col;l.data.shape='DISK';l.data.size=size
def mat(color,r=.28):
 m=b.data.materials.new('c');m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=r;return m
red=mat((.94,.009,.035));lime=mat((.32,.8,.01));green=mat((.035,.42,.015));cream=mat((1,.88,.42));black=mat((.011,.009,.029));gold=mat((1,.34,.007));brown=mat((.24,.07,.014))
def ball(pos,scale,m,rot=(0,0,0)):
 b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,location=pos);o=b.context.object;o.scale=scale;o.rotation_euler=rot;o.data.materials.append(m);b.ops.object.shade_smooth();return o
def tube(points,r,m):
 d=b.data.curves.new('line','CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=5;sp=d.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
 for a,p in zip(sp.bezier_points,points):a.co=p;a.handle_left_type=a.handle_right_type='AUTO'
 o=b.data.objects.new('line',d);s.collection.objects.link(o);d.materials.append(m)
def save(n,w):
 c.data.ortho_scale=w;s.render.filepath=os.path.abspath('public/'+n+'.png');b.ops.render.render(write_still=True)
 for o in list(s.objects):
  if o.type in ['MESH','CURVE']:b.data.objects.remove(o,do_unlink=True)
def leaf(x,z):ball((x,0,z),(.51,.19,.089),green,(-.48,-.45,0))
ball((0,0,-.14),(1,1,.96),mat((1,.19,.002),.4))
tube([(0,0,.72),(0,0,.95),(-.12,0,1.16)],.066,brown);leaf(.36,1.04)
for i in range(230):
 a=random.random()*6.28;z=random.uniform(-.91,.93);r=(1-z*z)**.5;ball((r*cos(a),r*sin(a),z*.96-.14),(.013,)*3,gold)
save('orange',2.68)
for x,y in [(-.46,.1),(.46,-.12)]:
 ball((x,y,-.43),(.56,.56,.56),mat((.65,.002,.037),.19));tube([(x,y,.08),(x*.68,y,.73),(.1,0,1.1)],.044,lime)
leaf(.46,1.18);save('cherry',2.66)
ball((0,0,-.21),(.94,)*3,mat((.023,.019,.063),.22))
ball((0,0,.74),(.39,.39,.21),gold)
tube([(0,0,.76),(0,0,1.16),(.34,0,1.31)],.07,cream)
for i in range(12):
 a=i*pi/6;ball((.34+.21*cos(a),0,1.31+.21*sin(a)),(.035,.035,.15),gold if i%2 else cream,(0,pi/2-a,0))
save('bomb',3.1)
o=ball((0,0,-.1),(1,1,1),red)
for v in o.data.vertices:
 z=v.co.z;v.co.x*=.83+.32*z;v.co.y*=.83+.32*z;v.co.z*=1.12
for j in range(-3,4):
 z=j*.225;r=(1-z*z)**.5*(.83+.32*z)
 for i in range(13):
  a=i*2*pi/13+j*.24;ball((r*cos(a),r*sin(a),1.12*z-.1),(.039,.04,.081),cream,(0,0,a))
for i in range(8):
 a=i*pi/4;ball((.35*cos(a),.35*sin(a),.89),(.48,.18,.085),lime if i%2 else green,(0,.44,a))
tube([(0,0,.92),(.03,0,1.22)],.075,green);save('berry',2.65)
# semicircular melon with multiple rind layers
for r,y,m in [(1.42,.31,green),(1.34,.32,lime),(1.28,.33,cream),(1.18,.345,red)]:
 pts=[(r*cos(i*pi/64),.61+(1.42-r)*.04-r*sin(i*pi/64)) for i in range(65)]
 vs=[(x,k,z) for k in [-y,y] for x,z in pts];faces=[tuple(reversed(range(65))),tuple(range(65,130))]+[(i,(i+1)%65,(i+1)%65+65,i+65) for i in range(65)]
 me=b.data.meshes.new('slice');me.from_pydata(vs,[],faces);o=b.data.objects.new('slice',me);s.collection.objects.link(o);me.materials.append(m);mod=o.modifiers.new('soft','BEVEL');mod.width=.032;mod.segments=4
for r,count in [(.85,7),(.46,4)]:
 for i in range(count):
  a=(i+.5)*pi/count;ball((r*cos(a),-.352,.61-r*sin(a)),(.051,.028,.096),black,(0,a-pi/2,0))
for x in [-.91,-.52,-.17,.17,.52,.91]:ball((x,0,.625),(.048,.115,.021),black)
save('melon',3.06)
