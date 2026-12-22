from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys
if len(sys.argv) != 2:
 raise SystemExit("用法：python tools/atlas.py <09_背景文件夹>")
p=Path(sys.argv[1]).resolve(strict=True)
q=Path(__file__).resolve().parent/'preview'
q.mkdir(exist_ok=True)
imgs=sorted(p.glob('*.png'))
import math, json, random, itertools, base64
from PIL import ImageOps, ImageChops, ImageFilter
site=Path(__file__).resolve().parents[1]/'site'
out=site/'atlas'
out.mkdir(exist_ok=True)
src=[Image.open(a).convert('RGBA') for a in imgs]
# Capture only props, tile pieces and furniture from the user-supplied PNG sheets.
def crop(n,box,keys=[],trim=True):
 a=src[n].crop(box)
 if keys:
  keys=set(src[n].getpixel(x)[:3] if len(x)==2 else x for x in keys)
  a.putdata([c if c[:3] not in keys else (0,0,0,0) for c in a.get_flattened_data()])
 if n in (0,1,2,3,10,11,13,16,19,20):
  bg={(138,90,157),(55,177,182),(56,179,184),(195,134,255)}
  if n==10 and box[0]==248:bg.add((34,177,76))
  if n in (3,19):bg.add((121,230,234))
  a.putdata([c if c[:3] not in bg else (0,0,0,0) for c in a.get_flattened_data()])
  cols=[x for x in range(a.width) if a.crop((x,0,x+1,a.height)).getbbox() or not (n in [1,10,11] and (x+box[0])%21 in [0,6])]
  rows=[y for y in range(a.height) if a.crop((0,y,a.width,y+1)).getbbox() or not (n in [1,10,11] and (y+box[1])%21==0)]
  tmp=Image.new('RGBA',(len(cols),len(rows)))
  tmp.putdata([a.getpixel((x,y)) for y in rows for x in cols])
  a=tmp
 if trim and a.getbbox():a=a.crop(a.getbbox())
 return a
d={}
def item(k,n,x,y,x1,y1,keys=[]):d[k]=crop(n,(x,y,x1,y1),keys)
pu=[(7,346),(2,472)]
pr=[(1,365),(0,0)]
wt=[(420,180)]
wc=[(358,334)]
hot=[(110,630)]
co=[(367,593)]
ca=[(50,204)]
item('arch',10,471,234,575,314,pu)
item('pillar',10,42,190,82,250,pu)
item('vine',10,84,190,124,250,pu)
item('stump',10,126,190,164,250,pu)
item('baretree',10,100,341,200,432,pu)
item('leaf',10,248,101,278,132,pu)
item('flowers',10,296,85,356,125,pu)
item('red',10,420,798,501,841,[(420,798)])
item('brick',10,0,0,42,20)
item('hallwin',10,169,158,229,230)
a=d['hallwin'];d['hallwin']=Image.new('RGBA',a.size)
for y in range(a.height):
 for x in range(a.width):
  d['hallwin'].putpixel((x,y),a.getpixel((x,y)) if a.getpixel((x,y))[3] else a.getpixel((max(0,x-1),max(0,y-1))))
item('pagoda',10,0,748,321,910,[(16,756)])
item('sign',10,64,168,85,189,pu)
item('switch',10,2,153,20,168,pu)
item('fir',11,316,252,379,357,pr)
item('firSmall',11,379,294,441,357,pr)
item('firBig',11,105,252,210,357,pr)
item('snow',11,389,253,451,294,pr)
item('snowy',11,0,358,213,561,pr)
item('inn',11,506,420,639,561,pr)
item('shop',11,325,420,458,561,pr)
item('shed',11,213,448,326,561,pr)
item('library',11,864,423,1112,561,pr)
item('pub',11,864,254,1078,423,pr)
item('igloo',11,1138,320,1192,374,pr)
item('ice',11,358,0,461,102)
item('snowman',11,810,198,841,242,pr)
item('spaghetti',11,938,162,1013,198,pr)
item('snowgate',11,1085,376,1268,421,pr)
item('fence',11,487,317,524,356,pr)
item('mail',11,275,394,323,447,pr)
item('willow',19,328,402,362,451,[(330,403)])
item('echo',19,50,182,70,211,[(51,183)])
item('bench',19,1,318,43,345,[(1,319)])
item('statue',19,84,306,124,365,[(85,307)])
item('piano',19,171,301,217,332,[(172,301)])
item('telescope',19,218,295,242,331,[(218,296)])
item('pool',19,0,214,43,258,wt)
item('fall',19,596,280,682,401,[(597,281)])
item('castle',19,1,367,107,452,[(3,369)])
item('shell',19,148,333,327,451,[(149,334)])
item('mushroom',20,122,359,143,379,wc)
item('crystal',20,180,300,200,320,wc)
item('ruby',20,199,300,219,320,wc)
item('tall',20,280,0,320,100,[(281,2)])
item('bloom',19,84,154,107,176,wt)
item('unit',0,0,1,126,126)
item('chem',0,334,150,434,226)
item('lab',0,1,127,176,315)
for j in range(d['lab'].height):
 for i in range(d['lab'].width):
  if (j>=74 and (i<20 or j>74+i*.87 or j>177)) or (i>161 and j>174):d['lab'].putpixel((i,j),(0,0,0,0))
item('book',0,324,0,524,62)
item('vat',3,245,141,365,242,hot)
item('pipe',3,245,242,329,346,hot)
item('web',3,393,333,462,395,hot)
item('spider',3,392,450,527,510,hot+[(394,455)])
item('gear',3,820,0,945,126,hot+[(845,4),(832,8)])
item('machine',3,883,141,1118,297,[(885,145)])
item('valve',3,67,677,98,758)
item('hatch',3,392,141,472,241)
item('cad',13,644,250,722,327,co)
item('tank',13,643,470,664,530,co)
item('reactor',13,0,190,320,458,[(4,196)])
item('rim',13,642,190,700,250,co)
item('fan',16,486,258,526,297)
item('panel',16,0,190,70,215)
item('pod',16,485,300,536,369,[(490,300)])
item('plant',16,405,440,430,475,[(405,441)])
item('castleWin',1,594,27,657,126,[(595,28),(531,22)])
item('tower',1,8,1002,92,1128,ca)
item('tower2',1,234,1002,317,1128,ca)
item('throne',1,435,203,473,268,ca)
item('column',1,532,1,594,126,ca)
item('ruinTree',1,516,211,578,268,ca)
item('coffin',1,390,269,423,320,ca)
item('crown',1,88,346,236,484,ca)
item('shelter',1,46,724,127,806,ca)
item('bedroom',2,652,322,871,520)
item('kitchen',2,478,524,674,687)
item('armchair',2,1251,637,1300,688,[(1252,638)])
item('carpet',2,696,412,803,482)
item('shelf',2,216,16,276,79,[(216,16),(218,78)])
item('table',2,878,637,967,687,[(880,638)])
item('houseplant',2,1063,637,1102,685,[(1063,637),(1252,638)])
item('dining',11,655,653,733,707,[(655,653)])
item('stool',11,655,743,697,790,pr)
for v in range(27,d['stool'].height):
 for u in range(32,d['stool'].width):
  if u>32 or v<36 or v>42:d['stool'].putpixel((u,v),(0,0,0,0))
item('paper',2,740,361,763,395,[(740,361)])
item('plates',2,1106,637,1183,659,[(1107,637)])
item('stairs',2,880,538,1018,636)
item('drapes',16,183,420,245,474,[(183,420)])
# Export a palette-matched spritesheet. It carries the same crops as the collision setup.
parts=Image.new('RGBA',(1024,2048));x=y=row=0
rect={}
for k,im in sorted(d.items(),key=lambda item:-item[1].height):
 if x+im.width>1024:x=0;y+=row+2;row=0
 rect[k]=[x,y,im.width,im.height]
 parts.alpha_composite(im,(x,y));row=max(row,im.height);x+=im.width+2
parts=parts.crop((0,0,1024,y+row));parts.save(out/'objects.png',optimize=True)


W,H,step=1920,960,4
N=Image.Resampling.NEAREST
# authored chapter routes. Lines imply broad traversable terraces, not belts of square rooms.
plans=[
dict(posts=[(644,474),(1484,332)],bridge=(1032,458),gems=[(818,308),(886,640),(582,684),(1280,586),(1540,146),(1706,708)],main=[(343,466),(540,466),(646,474),(767,460),(826,458),(1156,458),(1248,458),(1348,332),(1510,332),(1612,382),(1612,516),(1792,516),(1920,516)],side=[
 [(509,466),(509,626),(582,684),(756,684),(886,640),(886,458)],
 [(674,472),(674,338),(746,308),(818,308),(885,366),(885,460)],
 [(1194,458),(1194,546),(1280,586),(1426,586),(1500,512),(1500,332)],
 [(1348,332),(1348,180),(1452,146),(1540,146),(1612,224),(1612,382)],
 [(1612,516),(1540,607),(1540,708),(1706,708),(1778,640),(1778,516)]],
 pads=[(641,448,184,100),(540,660,110,70),(776,300,132,88),(865,646,88,73),(1224,449,105,88),(1470,332,183,98),(1358,585,117,74),(1680,666,126,90)]),
dict(posts=[(374,322),(1480,564)],bridge=(1008,528),gems=[(744,654),(624,208),(160,760),(1130,268),(1518,758),(1690,342)],main=[(0,516),(110,516),(218,486),(218,322),(374,322),(510,322),(600,414),(600,528),(975,528),(1210,528),(1324,564),(1610,564),(1740,470),(1848,470),(1920,470)],side=[
 [(132,516),(132,760),(322,760),(428,640),(428,456),(374,322)],
 [(378,322),(398,208),(624,208),(786,222),(820,358),(820,528)],
 [(592,507),(526,606),(595,698),(744,654),(820,528)],
 [(1130,528),(1130,268),(1264,188),(1448,188),(1518,320),(1518,554)],
 [(1190,528),(1190,690),(1340,758),(1518,758),(1644,674),(1644,530)],
 [(1500,320),(1690,342),(1792,470)]],
 pads=[(188,565,100,142),(374,316,144,112),(634,206,98,63),(678,648,138,85),(1348,536,248,128),(1330,255,224,112),(1598,504,160,116),(1556,732,137,80)]),
dict(posts=[(398,532),(1538,303)],bridge=(966,368),gems=[(697,612),(604,240),(235,234),(1230,715),(1390,186),(1750,528)],main=[(0,470),(190,470),(190,532),(448,532),(514,465),(514,368),(718,368),(1120,368),(1120,506),(1290,506),(1290,303),(1540,303),(1630,303),(1630,520),(1738,580),(1820,580),(1920,580)],side=[
 [(190,470),(190,270),(235,234),(404,234),(514,368)],
 [(514,368),(514,240),(700,240),(808,368)],
 [(398,532),(424,678),(468,744),(612,744),(697,612),(697,368)],
 [(1120,506),(1080,613),(1130,715),(1348,715),(1456,601),(1456,496),(1290,496)],
 [(1290,303),(1338,186),(1490,186),(1540,303)],
 [(1476,585),(1624,678),(1750,580),(1750,428),(1630,390)]],
 pads=[(210,249,142,86),(414,531,123,72),(589,251,113,68),(641,664,111,84),(1121,482,102,126),(1240,694,147,76),(1488,286,194,112),(1698,518,106,79)]),
dict(posts=[(368,470),(1521,667)],bridge=(978,406),gems=[(649,183),(774,626),(204,287),(1144,782),(1482,244),(1759,485)],main=[(0,580),(172,580),(280,470),(516,470),(516,334),(650,334),(722,406),(1144,406),(1220,482),(1220,584),(1300,667),(1600,667),(1696,570),(1696,444),(1920,444)],side=[
 [(172,580),(172,318),(204,287),(393,287),(516,334)],
 [(516,334),(516,183),(698,183),(860,280),(860,406)],
 [(367,470),(367,715),(520,715),(608,626),(774,626),(774,406)],
 [(1144,406),(1144,244),(1482,244),(1579,330),(1579,444),(1696,444)],
 [(1310,244),(1310,468),(1440,468),(1440,667)],
 [(1220,584),(1144,660),(1144,782),(1418,782),(1518,667)],
 [(1696,570),(1759,570),(1759,444)]],
 pads=[(367,459,136,92),(602,190,125,62),(759,624,106,79),(1144,438,112,84),(1380,256,139,90),(1506,655,185,111),(1740,459,110,79)]),


dict(posts=[(328,628),(1452,396)],bridge=(932,567),gems=[(550,788),(680,245),(250,206),(1212,640),(1516,772),(1652,206)],main=[(0,444),(210,444),(210,628),(570,628),(570,567),(1140,567),(1140,396),(1700,396),(1784,480),(1920,480)],side=[
 [(184,444),(184,206),(398,206),(398,444),(398,628)],
 [(398,280),(680,280),(680,206),(804,206),(804,567)],
 [(314,628),(314,788),(610,788),(730,678),(730,567)],
 [(1108,567),(1212,642),(1212,772),(1596,772),(1596,583),(1452,583),(1452,396)],
 [(1140,396),(1140,180),(1400,180),(1400,396)],
 [(1440,182),(1652,182),(1652,396)],
 [(1596,585),(1712,585),(1784,480)]],
 pads=[(255,211,143,76),(350,606,136,99),(700,243,137,66),(562,757,128,92),(1156,558,122,86),(1214,203,134,82),(1440,396,181,114),(1499,750,148,80),(1652,204,95,72)]),
dict(posts=[(494,480),(1650,481)],bridge=(980,480),gems=[(604,237),(607,725),(183,292),(1360,250),(1410,683),(1830,481)],main=[(0,480),(1824,480)],side=[
 [(184,480),(184,292),(274,236),(688,236),(798,340),(798,480)],
 [(264,480),(264,624),(364,724),(687,724),(798,612),(798,480)],
 [(492,236),(492,724)],
 [(1190,480),(1190,282),(1286,220),(1410,270),(1410,480)],
 [(1190,480),(1190,656),(1320,720),(1410,683),(1410,480)],
 [(1570,480),(1570,336),(1700,336),(1776,418),(1776,536),(1700,620),(1570,620),(1570,480)]],
 pads=[(490,480,185,112),(626,234,135,82),(590,718,137,82),(1354,250,126,87),(1363,680,110,79),(1640,482,196,165),(1800,482,97,70)])]
def fill(pen,box,color):
 pen.rectangle(box,fill=color)
def rect8(x,y,w,h,r):
 return [(x-w+r,y-h),(x+w-r,y-h),(x+w,y-h+r),(x+w,y+h-r),(x+w-r,y+h),(x-w+r,y+h),(x-w,y+h-r),(x-w,y-h+r)]
def ribbon(pic,lines,width,col,r=0):
 pp=ImageDraw.Draw(pic)
 for line in lines:
  pp.line(line,col,width=width,joint='curve')
  for x,y in line:pp.polygon(rect8(x,y,width//2,width//2,width//4),fill=col)
def texture(a):
 b=Image.new(a.mode,(W,H));b.paste(a)
 u,v=a.size
 while u<W:
  b.paste(b.crop((0,0,u,v)),(u,0));u*=2
 while v<H:
  b.paste(b.crop((0,0,W,v)),(0,v));v*=2
 return b
def shift(im,x,y):
 b=Image.new('L',im.size);b.paste(im,(x,y));return b
def block(im,k):return im.resize((W//k,H//k),N).resize((W,H),N)
def pal(v):return tuple(bytes.fromhex(v))
# Materials for the six locations (abyss, high wall, cliff, shadow, outline, ground, track, stitch, light).
colors=[
 ['0f081b','563366','2c153f','3e2054','8e5caa','633d7a','8f6095','714585','d8adf1'],
 ['081528','233765','385078','5b79a2','a8cef7','bdd8fc','dceafe','b9d8fa','f0f7ff'],
 ['03091c','172650','0d1336','131d4c','3b6093','172559','223775','25396b','46cddb'],
 ['150719','42122d','571b23','692d30','f77e36','742d25','9a4938','763425','ffd163'],
 ['020915','102557','091b44','13275a','2982c8','142e63','22518a','153968','49d9ed'],
 ['170e20','75411d','532337','864828','ef9f38','b1722c','eeb552','d19239','ffea88']]
def bg(z,p):
 global b,mask,lay,im,rand,c,things,lights,propMask
 c=list(map(pal,colors[z]));rand=random.Random(z+661)
 b=Image.new('RGB',(W,H),c[0]);mask=Image.new('L',(W,H));propMask=Image.new('L',(W,H))
 things=[];lights=[]
 lay=ImageDraw.Draw(mask);im=ImageDraw.Draw(b)
 # The landscape is painted into its own native-pixel plane; back walls are carved by the walking mask.
 if z==1:
  distant=src[11].crop((1,634,653,703)).convert('RGB')
  for j in range(-1,16):
   for i in range(-1,4):
    b.paste(distant,(i*652+(j%2)*200,j*66))
  b.paste(Image.blend(b,Image.new('RGB',(W,H),'#0a1121'),.57))
 if z==0:
  for i in [689,1244,1630]:
   deco('pagoda',i,327,1.4)
 if z==2:
  for x in [272,936,1760]:
   deco('castle',x,236,2)
 if z==3:
  for y in range(0,H,5):
   k=math.sin(y*.046)
   im.rectangle((0,y,W,y+4),(int(149+24*k),27+int(7*k),17+int(k*6)))
  for j in range(4000):
   x=rand.randrange(W);y=rand.randrange(H)
   fill(im,(x,y,x+rand.randint(2,37),y+rand.randrange(1,4)),rand.choice(['#ad3211','#ba3618','#de5713','#8c2118','#bd3f0a']))


 if z==4:
  for u in range(20,W,145):
   fill(im,(u,0,u+5,H),'#0b1c44')
   for y in range(0,H,58):
    fill(im,(u-3,y,u+8,y+14),'#122545')
    fill(im,(u-2,y+3,u+7,y+4),'#1c427c')
  for u in [116,690,1260,1620]:
   deco('reactor',u,480,1.6)
 if z==5:
  skyline=src[1].crop((1,2,320,160)).convert('L')
  skyline=ImageOps.colorize(skyline,'#170d21','#a56323')
  for u in range(0,W,638):b.paste(skyline.resize((638,316),N),(u,48))
  for u in [155,891,1560]:deco('crown',u,318,1.8)
 for _ in range(1100 if z in [2,4] else 380):
  x,y=rand.randrange(W),rand.randrange(H)
  if z!=1:fill(im,(x,y,x+rand.randrange(1,5),y+1),c[rand.choice([3,2,4])])
  if z in [0,2,4,5] and _%4==0:fill(im,(x-5,y,x+11,y),c[1])
 # Twin broad paths split at different places in each zone. Clearance is shared with the rendered floor.
 bridgeX,bridgeY=p['bridge'];m=p['main'];s=p['side']
 ribbon(mask,s,[78,86,73,84,85,72][z],255)
 ribbon(mask,[m],[97,110,84,96,103,102][z],255)
 for x,y,u,v in p['pads']:lay.polygon(rect8(x,y,u,v,min(45,min(u,v)//2)),255)
 for x,y in p['gems'][:2]:lay.polygon(rect8(x,y,74,60,32),255)
 for x,y in p['posts']:lay.polygon(rect8(x,y,109,78,40),255)
 fill(lay,(bridgeX-70,0,bridgeX+70,H),0)
 fill(lay,(bridgeX-74,bridgeY-23,bridgeX+74,bridgeY+23),255)
 if z==0:fill(lay,(0,0,388,H),0)
 if z==5:fill(lay,(1882,0,W,H),0)
 mask=block(mask,[8,4,4,8,8,4][z]);lay=ImageDraw.Draw(mask)
 # Layer northern retaining walls, southern cliffs and side shadows below the floor.
 if z==0:
  wall=texture(src[10].crop((1,1,42,21)).convert('RGB'))
 elif z==1:
  wall=Image.new('RGB',(W,H),c[1])
 elif z==2:
  wall=texture(src[20].crop((4,154,57,191)).convert('RGB'))
 elif z==3:
  wall=texture(src[3].crop((295,64,315,84)).convert('RGB'))
 elif z==4:
  wall=texture(src[13].crop((43,1,63,21)).convert('RGB'))
 else:
  wall=texture(src[2].crop((649+11,10,722,64)).convert('RGB'))
  wall=Image.blend(wall,Image.new('RGB',(W,H),c[1]),.7)
 for yy in range(68,0,-6):
  b.paste(wall,(0,0),shift(mask,0,-yy))
 for yy in range(62,1,-3):
  b.paste(c[2 if yy>24 else 1],(0,0,W,H),shift(mask,0,yy))
 # Add layered trim where the terrain drops over the dug-out bedrock.
 for yy,i in [(20,3),(16,1),(10,3),(8,2),(5,4),(3,3),(0,4)]:
  b.paste(c[i],(0,0,W,H),shift(mask,0,yy))
 inner=mask.resize((W//4,H//4),N).filter(ImageFilter.MinFilter(3)).resize((W,H),N)
 b.paste(c[5],(0,0,W,H),inner)
 walk=Image.new('L',(W,H));ribbon(walk,s,42,255);ribbon(walk,[m],62,255)
 for x,y in p['posts']:ImageDraw.Draw(walk).polygon(rect8(x,y,86,48,22),255)
 walk=ImageChops.darker(inner,block(walk,4))
 b.paste(c[6],(0,0,W,H),walk)
 grain=Image.new('RGBA',(W,H));gra=ImageDraw.Draw(grain)
 if z in [0,3,4,5]:
  for v in range(1,H,16 if z!=4 else 22):
   for u in range((v//16%2)*-14 if z in [0,3] else 0,W,28 if z!=4 else 22):
    dx,dy=(28,16) if z!=4 else (22,22)
    fill(gra,(u,v,u+dx-1,v),(*c[3],63));fill(gra,(u,v,u,v+dy-1),(*c[3],63))
    fill(gra,(u+1,v+1,u+dx-2,v+1),(*c[8],24))
    if z==4:
     fill(gra,(u+1,v+1,u+3,v+3),(*c[4],65))
     fill(gra,(u+5,v+dy-3,u+dx-4,v+dy-3),(*c[3],67))
    if z==5 and u%56==0 and (v-1)%32==0:
     gra.polygon([(u+14,v+3),(u+20,v+8),(u+14,v+13),(u+8,v+8)],outline=(*c[3],58))


 for j in range(3700 if z in [1,2,3] else 1150):
  u,v=rand.randrange(W),rand.randrange(H);r=rand.randrange(1,6)
  fill(gra,(u,v,u+r,v+rand.randrange(0,2)),(*c[rand.choice([7,3,4,8])],rand.randrange(26,84)))
 b.paste(grain,(0,0),ImageChops.darker(grain.getchannel('A'),mask))
 # Each bridge has a unique material; the deck and locked entrance are interactive in the game.
 for j in range(-74,74,12):
  col=[('#63385c','#d79772'),('#52354c','#d89f57'),('#21435f','#5da8af'),('#421b25','#d36723'),('#132258','#3069b2'),('#974b21','#ffcf4d')][z]
  fill(im,(bridgeX+j,bridgeY-22,bridgeX+j+11,bridgeY+22),col[0])
  fill(im,(bridgeX+j+1,bridgeY-21,bridgeX+j+10,bridgeY+21),col[1])
  fill(im,(bridgeX+j+5,bridgeY-18,bridgeX+j+6,bridgeY-17),col[0])
  fill(im,(bridgeX+j+5,bridgeY+17,bridgeX+j+6,bridgeY+18),col[0])
 for y in (bridgeY-22,bridgeY+22):
  for u in range(bridgeX-74,bridgeX+75,37):
   fill(im,(u-2,y-16,u+2,y+3),col[0]);fill(im,(u-1,y-15,u,y),col[1])
  fill(im,(bridgeX-74,y-14,bridgeX+74,y-12),col[0])
  fill(im,(bridgeX-74,y-14,bridgeX+74,y-14),col[1])
 # Curate background detail just outside the visible path.
 floorOnly=b.copy()
 for u in range(0,W-16,[98,34,66,122,97,93][z]):
  if abs(u-bridgeX)<94 or z==0 and u<450:continue
  for v in range(12,H-5,4):
   if mask.getpixel((u,v)) and not mask.getpixel((u,v-4)):
    a=rand.sample(['vine','pillar','baretree','stump'],1)[0] if z==0 else ['fir','firSmall','firBig'][rand.randrange(3)] if z==1 else rand.choice(['crystal','willow','mushroom','echo']) if z==2 else rand.choice(['valve','gear','pipe']) if z==3 else rand.choice(['cad','panel','pod','tank']) if z==4 else rand.choice(['column','castleWin','column'])
    deco(a,u,v,rand.choice([.8,1,1,1.125]) if z<3 else 1)
    if z==1 and v>96:deco('firSmall',u+16,v-54,.85)
 b.paste(floorOnly,(0,0),mask)
# Anchored sprite helper. Non-interactive items are baked into terrain; interactive props depth-sort against Chara.
def deco(k,x,y,s=1):
 a=d[k]
 if s!=1:a=a.resize((round(a.width*s),round(a.height*s)),N)
 b.paste(a,(round(x-a.width/2),round(y-a.height)),a)
def actor(k,x,y,s=1,rad=None,deep=None):
 a=d[k];w,h=round(a.width*s),round(a.height*s)
 things.append([k,x,y,w,h])
 if rad==None:rad=max(4,w//3)
 if deep==None:deep=min(16,max(4,h//4))
 if rad>0:fill(ImageDraw.Draw(propMask),(x-rad,y-deep,x+rad,y+2),255)
def light(x,y,kind):lights.append([x,y,kind])
def house():
 # A bedroom, kitchen and reading room share an open floor plan around Toriel's hearth.
 fill(im,(0,40,389,844),'#100a19')
 fill(lay,(0,0,384,H),0)
 def furniture(box,p):
  a=src[2].crop(box);b.paste(a,p,a)
 def wood(x,y,x1,y1):
  a=src[2].crop((24,83,302,208))
  for v in range(y,y1,125):
   for u in range(x,x1,278):b.paste(a.crop((0,0,min(278,x1-u),min(125,y1-v))),(u,v))
  fill(lay,(x+2,y+2,x1-2,y1-2),255)
 # soft wall trim and long wood floor, increased width for dining corner.
 fill(im,(19,291,385,573),'#4c292b')
 fill(im,(22,294,382,570),'#f6dfb6')
 furniture((54,4,305,82),(105,294))
 wood(24,372,381,568);wood(345,445,426,490)
 # passage towards the guest room
 wood(66,246,109,388)
 deco('bedroom',31+109,255,1)
 fill(im,(109,236,249,256),'#100a19')
 wood(66,219,109,265)
 fill(lay,(54,136,206,227),255);fill(lay,(66,216,110,268),255)
 fill(ImageDraw.Draw(propMask),(185,132,216,171),255)
 # kitchen is reached via the southern passage.
 # single clear exit to kitchen
 kitchen=ImageOps.flip(d['kitchen'])
 # keep kitchen readable, put passage just left of its counter
 deco('kitchen',272,782)
 wood(136,556,180,746);wood(156,709,225,743)
 fill(im,(211,758,264,783),'#100a19')
 fill(lay,(196,705,346,758),255)


 deco('carpet',212,511,1.2)
 actor('armchair',306,407,1,18,20);actor('houseplant',49,418)
 actor('dining',76,541,1,37,37);actor('stool',316,549,1,14,8)
 actor('houseplant',362,550);actor('houseplant',363,398)
 # Door jamb, skirting boards and usable exit.
 fill(im,(374,371,380,444),'#b97d48');fill(im,(374,491,380,563),'#b97d48')
 for x,y in [(111,366),(351,366)]:
  furniture((547,29,562,55),(x,y-38))
 for xy in [(222,365,'fire'),(82,504,'food')]:light(*xy)
def landmarks(z):
 if z==0:
  house()
  deco('flowers',642,491,1.16)
  for x,y in [(568,401),(731,407),(697,637),(1264,377),(1360,528),(1427,258),(1548,264)]:
   actor('vine' if x%2==0 else 'pillar',x,y)
  for x,y in [(580,656),(859,282),(764,475),(674,290),(1490,147),(1630,685),(1560,620),(1336,557),(1194,428)]:deco('leaf',x,y)
  for x,y in [(496,430),(708,650),(1232,509),(1570,308),(1422,373),(1660,556)]:
   actor('stump',x,y)
  actor('baretree',517,646,1.05,20,12)
  actor('baretree',1334,332,1.1,21,12)
  actor('baretree',1712,650,1,21,12)
  actor('arch',1480,262,1.2,46,10)
  actor('arch',1750,463,.875,38,11)
  for x,y in [(550,485),(893,550),(1248,570),(1608,448)]:actor('sign',x,y)
  for x,y in [(792,253),(1284,240),(1410,262),(1549,262)]:
   deco('hallwin',x,y)
 elif z==1:
  for x,y in [(214,571),(296,278),(466,242),(537,178),(594,609),(591,698),(452,508),(1120,608),(1610,635),(1778,448),(1510,710)]:
   actor('fir',x,y,1,12,8)
  for x,y in [(221,391),(414,698),(520,322),(780,565),(1310,614),(1698,508)]:
   actor('snow',x,y,.7)
  actor('snowman',453,308)
  actor('spaghetti',663,633,1,26,11)
  actor('mail',176,711)
  actor('snowy',1213,476,1,82,90);actor('pub',1442,482,1,98,100)
  actor('library',1328,200,.92,103,48)
  actor('inn',1640,300,1,58,39)
  actor('shop',1514,285,.9,53,32)
  actor('igloo',1456,757)
  for x in range(1287,1398,37):actor('fence',x,595,1,15,6)
  actor('snowgate',1344,287,1,0,0)
  for x,y in [(225,511),(653,343),(1198,579),(1536,490)]:actor('sign',x,y)
  for x in range(600,781,24):
   for y in range(171,269,26):deco('ice',x,y,.24)
 elif z==2:
  for x,y in [(200,382),(356,470),(508,315),(300,495),(610,683),(1106,445),(1301,255),(1710,372),(1501,620)]:
   light(x,y,'spray')
  for x,y in [(239,538),(468,585),(392,681),(663,270),(1264,394),(1606,472),(1668,559),(1372,610),(1150,717)]:
   actor('willow',x,y,.95,7,5);actor('mushroom',x+17,y+3)
  for x,y in [(484,538),(344,588),(233,251),(576,780),(783,354),(1131,507),(1510,362)]:actor('echo',x,y,.95,5,3)
  actor('statue',600,726)
  actor('bench',342,231);actor('telescope',256,192)
  actor('piano',483,715);actor('shell',1247,679,1,74,42)
  actor('lab',1408,286,.72,35,35);actor('chem',1604,279,.8,29,34)
  actor('bench',1508,218)
  for x,y in [(355,500),(648,363),(781,228),(1434,386),(1251,493),(1646,568),(1613,679),(1103,586)]:
   actor('crystal',x,y,1.5);actor('ruby',x+20,y+5)


 elif z==3:
  for x,y in [(185,569),(255,286),(424,389),(516,662),(648,277),(831,395),(1212,412),(1425,249),(1579,365),(1668,610),(1720,453)]:
   actor('vat',x,y,.63,20,19);light(x,y-64,'steam')
  for x,y in [(346,445),(525,197),(672,642),(1304,471),(1214,759),(1560,422),(1652,631)]:deco('spider',x,y,.82)
  actor('web',288,453);actor('web',459,444)
  actor('machine',1507,590,1.06,94,51)
  actor('chem',394,703,.76,31,19)
  actor('hatch',1442,411,.87)
  actor('gear',1330,203,.9)
  for x,y in [(162,333),(566,329),(1320,690),(1550,750),(1708,381)]:
   actor('valve',x,y);actor('pipe',x+32,y+4,.47)
 elif z==4:
  for x,y in [(224,607),(271,559),(417,588),(510,214),(792,541),(1120,348),(1328,339),(1561,326),(1584,619),(1690,148)]:
   actor('tank',x,y);actor('tank',x+24,y);actor('tank',x+48,y)
  for x,y in [(124,401),(470,752),(675,200),(1136,153),(1214,581),(1350,720),(1612,203)]:
   actor('cad',x,y,1,24,10)
  for x,y in [(376,168),(713,679),(1166,657),(1420,699),(1392,151),(1608,391),(1568,541)]:
   actor('panel',x,y);light(x,y-18,'meter')
  actor('reactor',1461,316,.74,82,29)
  actor('chem',326,590,.78,28,16);actor('chem',1168,503,.8)
  actor('rim',278,248);actor('rim',1731,482)
  for x in [1274,1310,1346,1382,1418,1454,1490,1526,1562,1598,1634]:
   actor('fan',x,466,.86,0,0)
 elif z==5:
  for u in [110,245,350,645,760,1140,1250,1350,1470]:
   actor('column',u,439,1,22,4);actor('column',u,547,.73,17,4)
  for x,y in [(454,367),(516,367),(578,367),(1644,310),(1706,310),(1582,310)]:
   deco('castleWin',x,y);light(x,y,'shards')
  for u in [354,508,692,1290,1444]:actor('ruinTree',u,696)
  for u in range(298,598,54):actor('coffin',u,219,.82,10,14)
  for u in range(1570,1790,46):
   for y in [426,532]:deco('flowers',u,y,.8)
  actor('tower',1510,445);actor('tower2',1808,448)
  actor('throne',1650,419,1.27)
  actor('arch',1840,420,1,41,10)
  actor('shelter',1270,254)
  actor('bench',580,552);actor('bench',447,552)
  actor('sign',250,488)
def saveLevel(z,p):
 # Stop scenery collisions from overlapping a matching collectible or plot character.
 for x,y in p['gems']+p['posts']:
  fill(ImageDraw.Draw(propMask),(x-12,y-14,x+12,y+19),0)
 # Mark only foot contact; reach the entire chamber away from cliff edges.
 obstacles=mask.resize((W//4,H//4),N).filter(ImageFilter.MinFilter(3))
 free=ImageChops.subtract(obstacles,propMask.resize((W//4,H//4),N).filter(ImageFilter.MaxFilter(3)))
 bits=base64.b64encode(free.convert('1').tobytes()).decode('ascii')
 data.append(dict(posts=p['posts'],bridge=p['bridge'],gems=p['gems'],items=things,fx=lights,bits=bits))
 b.save(out/f'land{z}.png',optimize=True)
 thumb=b.copy()
 for k,x,y,w,h in sorted(things,key=lambda a:a[2]):
  a=d[k].resize((w,h),N)
  thumb.paste(a,(round(x-w/2),y-h),a)
 cover=ImageDraw.Draw(thumb)
 for x,y in p['posts']:cover.ellipse((x-8,y-8,x+8,y+8),'#ffffff','#000000',3)
 for x,y in p['gems']:cover.ellipse((x-7,y-7,x+7,y+7),'#aaff52','#220011',2)
 thumb.thumbnail((1024,512),N)
 thumb.save(q/f'zone{z}-overview.png')
data=[]
for z,p in enumerate(plans):
 bg(z,p);landmarks(z);saveLevel(z,p)
(site/'machines.js').write_text('/* Terrain data: indexed sprite frames, chapter geometry and packed 4 px collision masks. */\nwindow.Underground='+json.dumps(dict(W=W,H=H,step=step,atlas=rect,maps=data),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
