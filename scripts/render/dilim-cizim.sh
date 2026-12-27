cd ${RENDER_DIR:-./render}
E='"eye":[-25.4,14.4,3.3],"look":[-5.9,-2.6,3.05],"fov":53'
export VARYANT='{"shots":[
{"name":"kusgece","f":199,"eye":[-30,12,17],"look":[-6,-1,0],"fov":46},
{"name":"su","f":104,"eye":[-17.4,5.6,0.75],"look":[-12,-6,0.3],"fov":55},
{"name":"kus","f":104,"eye":[-4.5,1.2,40],"look":[-4.5,1,0],"fov":44},
{"name":"kapi","f":199,"eye":[-2.5,9.6,1.45],"look":[1.4,6.6,0.9],"fov":44},
{"name":"suust","f":104,"eye":[-12.6,-4.2,9],"look":[-12.6,-4.4,0],"fov":50},
{"name":"hali","f":161,"eye":[-3.0,1.9,1.5],"look":[-5.2,-1.2,0.35],"fov":46,"ev":0.9},
{"name":"a1","f":26,'$E'},{"name":"a2","f":44,'$E'},{"name":"a3","f":60,'$E'},{"name":"a4","f":76,'$E'},{"name":"a5","f":104,'$E'},{"name":"a6","f":199,'$E'}]}'
PYTHONWARNINGS=ignore nice bl/bin/python film.py $PWD/dy 2000 1250 26 day 0 0 1 200 104 2>&1 | grep -a --line-buffered "KARE\|rror"
