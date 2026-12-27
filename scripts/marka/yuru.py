"""Walk after the slices have joined: garden, pool door, living room, up to the picture on the wall.
python yuru.py d|t <frames> [w h] [every]  -> shots for film-gun.py. The door is worked by the film time f."""
import json,sys
import numpy as np
v=sys.argv[1];N=int(sys.argv[2]);H=.9
# s, eye x z y, look x z y, fov, film time
P={'d':[(0,-26.6,15.6,3.3,-5.6,-2.6,3.4,55,199),(.22,-19.5,9.0,2.5,-5.2,-2.0,2.45,54,196),(.42,-13.4,3.6,1.9,-3.4,-1.2,1.75,55,186),(.56,-9.4,.9,1.66,-1.2,-1.0,1.6,60,183),(.68,-7.4,-.35,1.6,-.5,-1.5,1.55,62,183),(.8,-6.75,-.8,1.6,-.5,-1.55,1.55,60,183),(1,-3.75,-3.55,1.62,-.5,-3.55,1.62,48,183)],
   't':[(0,-27.8,16.8,3.4,-5.2,-1.4,8.2,39,199),(.22,-19.8,9.4,2.5,-5.6,-1.2,4.6,40,196),(.42,-13.6,3.7,1.9,-3.4,-1.0,2.3,42,186),(.56,-9.6,1.0,1.66,-1.2,-1.0,1.7,44,183),(.68,-7.6,-.5,1.6,-.5,-1.9,1.55,46,183),(.7917,-6.9,-1.2,1.6,-.5,-2.2,1.55,46,183),(1,-3.9,-3.55,1.62,-.5,-3.55,1.62,36,183)]}[v]
def pch(xs,ys,x):
    xs=np.array(xs,float);ys=np.array(ys,float);h=np.diff(xs);d=np.diff(ys)/h;m=np.zeros(len(xs))
    for i in range(1,len(xs)-1):
        if d[i-1]*d[i]>0:w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    i=int(np.clip(np.searchsorted(xs,x)-1,0,len(h)-1));t=np.clip((x-xs[i])/h[i],0,1)
    return float(ys[i]*(2*t**3-3*t*t+1)+h[i]*m[i]*(t**3-2*t*t+t)+ys[i+1]*(3*t*t-2*t**3)+h[i]*m[i+1]*(t**3-t*t))
S=[]
for i in range(N):
    q=[pch([p[0] for p in P],[p[k] for p in P],i/(N-1)) for k in range(1,9)];r=lambda a:[round(x,4) for x in a]
    S.append(dict(name=f'w{v}{i:03d}',f=round(q[7],3),h=H,eye=r(q[:3]),look=r(q[3:6]),fov=round(q[6],3)))
    if len(sys.argv)>4:S[-1]['res']=[int(sys.argv[3]),int(sys.argv[4])]
print(json.dumps(S))
