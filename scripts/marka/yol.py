import json,sys
v,n=sys.argv[1],int(sys.argv[2]);P={'d':([-21,31,9.5],[1.2,-1,5.2],54,[-23,25,7.6],[-.8,-1,3.8],51),'t':([-27,29,12],[-.5,-1,7.9],39.5,[-28,26,10],[-1.4,-.7,5.6],39)}[v]
sm=lambda t:t*t*(3-2*t);mix=lambda a,b,t:[round(x+(y-x)*t,4) for x,y in zip(a,b)] if isinstance(a,list) else a+(b-a)*t
print(json.dumps({'shots':[dict(name=f'{v}{i:03d}',ara=[1.2,2.3] if v=='t' else [1.85,.95],dil=i/(n-1),f=104,eye=mix(P[0],P[3],sm(i/(n-1))),look=mix(P[1],P[4],sm(i/(n-1))),fov=mix(P[2],P[5],sm(i/(n-1)))) for i in range(n)]}))
