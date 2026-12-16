"""Blender-side decimator, run by conv.py: blender -b --factory-startup -P models/decim.py -- in.npz out.npz ratio
In: p (n,3), f (m,3), uv (n,2), g (n,18) bone weights. Out: same arrays for the reduced mesh, n = smooth normals."""
import bpy,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:];D=np.load(a[0]);ratio=float(a[2])
me=bpy.data.meshes.new('h');me.from_pydata(D['p'].tolist(),[],D['f'].tolist());me.update()
uvl=me.uv_layers.new();uvl.data.foreach_set('uv',D['uv'][D['f'].ravel()].ravel())
ob=bpy.data.objects.new('h',me);bpy.context.collection.objects.link(ob)
for b in range(18):
    vg=ob.vertex_groups.new(name=str(b))
    for i in np.nonzero(D['g'][:,b]>0)[0]:vg.add([int(i)],float(D['g'][i,b]),'REPLACE')
md=ob.modifiers.new('d','DECIMATE');md.ratio=ratio;md.use_collapse_triangulate=True
bpy.context.view_layer.objects.active=ob;bpy.ops.object.modifier_apply(modifier='d')
me=ob.data;me.calc_loop_triangles()
# split vertices per (vertex, uv) so UV seams survive
key={};P=[];N=[];UV=[];G=[];F=[]
W=np.zeros((len(me.vertices),18))
for v in me.vertices:
    for e in v.groups:W[v.index,e.group]=e.weight
for t in me.loop_triangles:
    tri=[]
    for li,vi in zip(t.loops,t.vertices):
        uv=tuple(round(c,6) for c in me.uv_layers[0].data[li].uv)
        k=(vi,uv)
        if k not in key:key[k]=len(P);v=me.vertices[vi];P.append(v.co[:]);N.append(v.normal[:]);UV.append(uv);G.append(W[vi])
        tri.append(key[k])
    F.append(tri)
np.savez(a[1],p=np.array(P),n=np.array(N),uv=np.array(UV),g=np.array(G),f=np.array(F))
print('decim',len(D['f']),'->',len(F))
