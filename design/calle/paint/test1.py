import time; t=time.time()
from street import *
S=dict(medium='wc',trim='#D9DEE6',trimk=.45,shade='#9B97B8',glass='#8FA9B4',glass2='#C9D3D3',lit='#FFD56B',stone='#C9C4BA',road='#C8BFA9',road2='#D8D3C6',pot='#C9683C',green=['#9DB04A','#5E8A3C','#2F5B34'],bloom=['#C2267A','#E0559A','#9C2B86'],bloom2=['#E2542F','#F08A3C'],dab=15,knob='#8A6A2A',glow='#FFE39A',glow2='#FFF3CF',dark='#3A3550',accent='#C8503A',cup='#DDE8EE',lamp='#3F74A8',smoke='#C9CCD6',meat='#8E3B2C',rug='#C23B4A',agave='#5E9A6E')
P=Paint(1500,1000,seed=3,wobble=3.2)
P.wash(rect(-40,30,1600,420),'#BFD9EA',.8,bleed=40,gaps=.35,edge=.1)
base=850
hs=[dict(x=90,w=400,h=590,wall='#F0BBD6',wall2='#E9CDE6',band='#D9DDE8',door=dict(x=255,w=112,h=235,c='#B02A8E'),win=[dict(x=230,y=170,w=92,h=170,bal=True)],dap=[(0,0,400,300)],lan=(330,330)),
dict(x=490,w=420,h=640,wall='#CFE0DF',wall2='#DDE7E2',band='#A9CFCB',door=dict(x=220,w=122,h=250,c='#B0672F',open=True),win=[dict(x=210,y=160,w=100,h=190,bal=True)],dap=[(0,0,420,340)]),
dict(x=910,w=400,h=570,wall='#E9902F',wall2='#F2A94B',band='#F3E3CF',door=dict(x=200,w=112,h=235,c='#5F8F97'),win=[dict(x=200,y=140,w=92,h=170,bal=True)],dap=[(0,0,400,280)],lan=(200,70))]
ground(P,S,base,1500,1000)
for h in hs: house(P,S,h,base)
P.leaves(190,270,130,80,620,S['green'],S['bloom'],size=16,ratio=.5)
P.leaves(620,215,140,55,420,S['green'],S['bloom'],size=15,ratio=.3)
P.leaves(1190,250,150,110,900,S['green'],['#E0315F','#F0688C','#C2264E'],size=17,ratio=.55)
P.leaves(120,520,60,170,520,S['green'],S['bloom'],size=15,ratio=.45)
for x in (470,905,1290): pot(P,S,x,base+14,52,1.05,tree=True)
save(P.finish(),'/tmp/claude-1000/s/663868139750/scratchpad/t1.png'.replace('png','webp')); print(round(time.time()-t,1),'s')
from PIL import Image; Image.open('/tmp/claude-1000/s/663868139750/scratchpad/t1.webp').save('/tmp/claude-1000/s/663868139750/scratchpad/t1.png')
