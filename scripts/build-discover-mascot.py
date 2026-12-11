"""Build the textured Discover mascot and its articulated rig from the green character art."""
import json
import math
import struct
from pathlib import Path

import numpy as np
from PIL import Image

PUBLIC = Path(__file__).resolve().parents[1] / "public"
IMAGE = "discover-robot.webp"
alpha = np.asarray(Image.open(PUBLIC / IMAGE).convert("RGBA"))[:, :, 3]
HEIGHT, WIDTH = alpha.shape
# Landmarks are in the original artwork's coordinate space.
def world(x, y, z):
    return [(x - 642) / 400, (612.5 - y) / 400, z]

def smooth(start, end, value):
    t = min(1.0, max(0.0, (value-start)/(end-start)))
    return t*t*(3-2*t)

def dome(x, y, cx, cy, rx, ry):
    return math.sqrt(max(0, 1-((x-cx)/rx)**2-((y-cy)/ry)**2))

def tube(x, y, ax, ay, bx, by, radius):
    dx, dy = bx-ax, by-ay
    t = max(0, min(1, ((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)))
    distance = math.hypot(x-ax-t*dx, y-ay-t*dy)
    return math.sqrt(max(0, 1-(distance/radius)**2))

bones = [
    ("Torso", None, world(811,1050,0)),
    ("Neck", 0, world(855,535,0)),
    ("PresentingShoulder", 0, world(615,665,0)),
    ("PresentingElbow", 2, world(480,790,0.08)),
    ("PresentingWrist", 3, world(285,717,0.09)),
    ("RestingShoulder", 0, world(1092,685,0)),
    ("RestingElbow", 5, world(1150,911,0.07)),
    ("RestingWrist", 6, world(900,990,0.3)),
]
def skin(x, y):
    head = 1-smooth(515,565,y)
    left = (1-head)*(1-smooth(592,655,x))*(1-smooth(843,890,y) if x>560 else 1)
    forearm = 1-smooth(455,506,x)
    palm = 1-smooth(259,304,x)
    right = (1-head)*(smooth(998,1060,x) if y<876 else smooth(874,944,y)*(1-smooth(1040,1087,y)))
    if y>864 and x<642:
        right = 0
    lower = smooth(840,950,y)
    hand = 1-smooth(860,931,x)
    weights = [max(0,1-head-left-right),head,left*(1-forearm),left*forearm*(1-palm),left*forearm*palm,
               right*(1-lower),right*lower*(1-hand),right*lower*hand]
    ids = sorted(range(len(weights)),key=weights.__getitem__,reverse=True)[:4]
    total = sum(weights[i] for i in ids)
    return ids, [weights[i]/total for i in ids]

def depth(x,y):
    # The face dome, cranial shell, barrel chest and arm sections have distinct volumes.
    if y < 551:
        return 0.09 + max(0.73*dome(x,y,830,269,370,276),0.22*dome(x,y,1131,249,87,152))
    chest = 0.46*dome(x,y,870,834,290,420)
    upper = 0.22*tube(x,y,592,675,465,793,85)
    lower = 0.27*tube(x,y,470,795,267,700,81)
    near_arm = 0.24*tube(x,y,1102,669,1143,897,92)
    folded_arm = (0.30+0.24*tube(x,y,1147,936,804,983,95))*smooth(859,931,y)*(1-smooth(1034,1084,y))
    return 0.04+max(chest,upper,lower,near_arm,folded_arm)

# Sample the surface at five-pixel intervals for curved cheeks, knuckles and joint transitions.
xs = np.linspace(0,WIDTH-1,math.ceil(WIDTH/5)+1)
ys = np.linspace(0,HEIGHT-1,math.ceil(HEIGHT/5)+1)
positions, uvs, joints, weights, blink, smile = [], [], [], [], [], []
points, front_indices, back_indices = {}, [], []
edges = {}
def vertex(col,row):
    key=(col,row)
    if key in points:
        return points[key]
    u,v=xs[col]/(WIDTH-1), ys[row]/(HEIGHT-1)
    x,y=u*1284,v*1225
    z=depth(x,y)
    ids, influences=skin(x,y)
    index=len(positions)
    points[key]=index
    # Paired front and back vertices form a closed, weighted shell.
    for surface in (z,-0.08-z*0.65):
        positions.append(world(x,y,surface))
        uvs.append([u,v])
        joints.append(ids)
        weights.append(influences)
        eye_delta=0.
        for cx,cy in [(676,304),(931,267)]:
            eye_delta+=(y-cy)*0.85/400 * math.exp(-(((x-cx)/79)**4+((y-cy)/53)**4))
        blink.append([0,eye_delta if surface==z else 0,0])
        mouth=(y-360)*0.24/400*math.exp(-(((x-805)/78)**4+((y-364)/51)**4))
        smile.append([0,mouth if surface==z else 0,0])
    return index

for row in range(len(ys)-1):
    for col in range(len(xs)-1):
        patch=alpha[int(ys[row]):int(ys[row+1])+1,int(xs[col]):int(xs[col+1])+1]
        if patch.max()<98:
            continue
        a,b,c,d=vertex(col,row),vertex(col+1,row),vertex(col+1,row+1),vertex(col,row+1)
        front_indices.extend([a,c,b,a,d,c])
        back_indices.extend([a+1,b+1,c+1,a+1,c+1,d+1])
        for edge in [(a,b),(b,c),(c,d),(d,a)]:
            opposite=edge[::-1]
            if opposite in edges: del edges[opposite]
            else: edges[edge]=True
for a,b in edges:
    back_indices.extend([a,b,b+1,a,b+1,a+1])

blob=bytearray()
views, accessors=[],[]
def accessor(data,dtype,kind,component,bounds=False):
    array=np.ascontiguousarray(data,dtype=dtype)
    while len(blob)%4: blob.append(0)
    views.append({"buffer":0,"byteOffset":len(blob),"byteLength":array.nbytes})
    blob.extend(array.tobytes())
    item={"bufferView":len(views)-1,"componentType":component,"count":len(array),"type":kind}
    if bounds:
        item.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
    accessors.append(item)
    return len(accessors)-1

xyz=np.asarray(positions)
normals=np.zeros_like(xyz)
for indices in (front_indices,back_indices):
    tri=np.asarray(indices).reshape(-1,3)
    n=np.cross(xyz[tri[:,1]]-xyz[tri[:,0]],xyz[tri[:,2]]-xyz[tri[:,0]])
    for i in range(3): np.add.at(normals,tri[:,i],n)
normals/=np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),1e-8)
attributes={"POSITION":accessor(xyz,'<f4','VEC3',5126,True),"NORMAL":accessor(normals,'<f4','VEC3',5126),
    "TEXCOORD_0":accessor(uvs,'<f4','VEC2',5126),"JOINTS_0":accessor(joints,'u1','VEC4',5121),
    "WEIGHTS_0":accessor(weights,'<f4','VEC4',5126)}
targets=[{"POSITION":accessor(values,'<f4','VEC3',5126,True)} for values in (blink,smile)]
primitives=[{"attributes":attributes,"indices":accessor(indices,'<u2','SCALAR',5123),"material":i,"targets":targets}
            for i,indices in enumerate((front_indices,back_indices))]
nodes=[{"name":"Character","mesh":0,"skin":0}]
matrices=[]
for index,(name,parent,point) in enumerate(bones):
    parent_point=np.zeros(3) if parent is None else np.asarray(bones[parent][2])
    node={"name":name,"translation":(np.asarray(point)-parent_point).tolist()}
    children=[i+1 for i,(_,p,_) in enumerate(bones) if p==index]
    if children: node["children"]=children
    nodes.append(node)
    matrix=np.eye(4)
    matrix[:3,3]=-np.array(point)
    matrices.append(matrix.T.flatten())
skin_data={"joints":list(range(1,1+len(bones))),"skeleton":1,"inverseBindMatrices":accessor(matrices,'<f4','MAT4',5126)}
model={"asset":{"version":"2.0","generator":"AI EduDtro mascot rig"},"scene":0,"scenes":[{"nodes":[0,1]}],
    "nodes":nodes,"skins":[skin_data],"meshes":[{"primitives":primitives,"weights":[0,0],"extras":{"targetNames":["Blink","Smile"]}}],
    "materials":[{"name":"Illustrated enamel","extensions":{"KHR_materials_unlit":{}},"alphaMode":"MASK","alphaCutoff":0.45,"pbrMetallicRoughness":{"baseColorTexture":{"index":0},"metallicFactor":0.03,"roughnessFactor":0.61}},
                 {"name":"Rear enamel","alphaMode":"MASK","alphaCutoff":0.45,"pbrMetallicRoughness":{"baseColorTexture":{"index":0},"baseColorFactor":[0.42,0.60,0.48,1],"metallicFactor":0.31,"roughnessFactor":0.44}}],
    "extensionsUsed":["EXT_texture_webp","KHR_materials_unlit"],"extensionsRequired":["EXT_texture_webp"],
    "textures":[{"extensions":{"EXT_texture_webp":{"source":0}}}],"images":[{"uri":IMAGE}],
    "buffers":[{"byteLength":len(blob)}],"bufferViews":views,"accessors":accessors}
header=json.dumps(model,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
blob.extend(b'\0'*(-len(blob)%4))
payload=struct.pack('<I4s',len(header),b'JSON')+header+struct.pack('<I4s',len(blob),b'BIN\0')+blob
(PUBLIC/'discover-mascot.glb').write_bytes(struct.pack('<4sII',b'glTF',2,12+len(payload))+payload)
