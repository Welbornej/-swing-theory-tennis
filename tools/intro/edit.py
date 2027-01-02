# the ten opening promos, cut to the beat. Times are in beats at 124 a minute, 16 beats each. At beat 12 the app writes the game's name itself, so nothing else is written after that
import sys,subprocess,math,random,json
B=60/124;BEATS=16;W,H=810,1754;FPS=30
V=dict(again=[(.04,1.02),(1.54,2.33),(2.85,3.62),(3.86,4.36)],beach=[(.02,1.9),(2.43,3.34)],clay=[(.03,.91),(1.42,2.84)],night=[(.03,.52),(1.0,1.49),(1.92,2.54),(2.98,3.9)],point=[(.04,.76),(1.24,1.99),(2.46,3.47)],quiet=[(.03,1.09),(1.6,2.52)],rocket=[(.06,2.08),(2.55,4.31)],six=[(0,.94),(1.34,2.98)],sorry=[(.05,2.5),(3.31,4.54)],tag=[(.03,1.61)],world=[(.02,1.62),(2.03,3.11)])
v=lambda t,n,i,*g:(t,n,*V[n][i],*g);TAG=v(12.3,'tag',0,.95)
def mix(lo,drop,hi=(1,.9,.55),end=13.2):return dict(beat=[(0,0),(drop-.06,lo*.5),(drop,hi[0]),(end,hi[0]),(16,.7)],tune=[(0,lo),(drop-.06,lo),(drop,hi[1]),(end,hi[1]),(16,.8)],heat=[(0,0),(drop-.06,0),(drop,hi[2]),(end,hi[2]),(16,.3)])
# cuts: (beat, clip, seconds into the clip, speed, looks). words: (from, to, kind, big, small)
P=dict(
night=dict(song='nova',drop=8,mix=mix(.75,8),cuts=[(0,'n_air',0,1,'fade'),(3,'n_nova',0,1,'flash'),(5,'n_kay',0,1,'flash'),(7,'split:n_nova:n_kay',1.1,.15,'flash shake'),(8,'g_nova',.72,1,'flash'),(10.55,'z_nova','R-.05',1,'flash shake'),(12,'n_pose',0,1,'flash shake')],
 words=[(.6,2.85,'big','TONIGHT','Neon Heights'),(3.15,4.95,'name','NOVA','ENCORE'),(5.15,6.95,'name','KAY','POPP'),(7,8,'vs','VS','')],
 vo=[v(.55,'night',0),v(3.15,'night',1),v(5.15,'night',2),v(8.15,'night',3),TAG],fx=[(.5,'soft',.9),(3,'boom',.8),(5,'boom',.8),(7,'big',.9),(8,'riser',.0),(8,'riseL',.5),(9.95,'servea',1.5),(10.55,'big',.7),(10.6,'roar',.7),(12,'big',1.1),(12,'ovation',.55)]),
beach=dict(song='chip',drop=7,mix=mix(.7,7,(.85,.9,.4)),cuts=[(0,'c_air',0,.95,'fade'),(2.3,'c_walk',0,1.15,'flash'),(5,'c_chip',0,1,'flash'),(6,'c_lobbo',0,1,'flash'),(7,'c_face',0,1,'flash shake'),(9.4,'c_sweat',0,1,''),(12,'c_pose',0,1,'flash shake')],
 words=[(.5,2.2,'cap','CHIP’S COVE','Sunset session'),(5.05,5.98,'name','CHIP','CHARGEWELL'),(6.05,6.98,'name','LOBBO','TOPSPINELLI'),(10.7,11.95,'low','UNTIL NOW','')],
 vo=[v(2.6,'beach',0),v(10.6,'beach',1),TAG],fx=[(.3,'soft',.7),(2.3,'boom',.5),(5,'boom',.8),(6,'boom',.8),(7,'big',.9),(9.4,'scratch',.5),(10.15,'drop',.9),(12,'big',1.1),(12,'ovation',.5),(12.2,'whistlea',.3)],hush=(9.4,12)),
rocket=dict(song='ace',drop=8,mix=mix(.75,8),cuts=[(0,'r_air',0,.9,'fade'),(2.5,'r_eyes',0,.95,'flash'),(4.1,'r_hand',0,1,'flash'),(5.5,'g_ace',.50,1,'flash'),(8,'z_ace','R-.25',1,'flash shake'),(10.5,'r_boom',0,1,'flash'),(12,'r_pose',0,1,'flash shake')],
 words=[(.4,2.3,'cap','SKYLOB TOWER','Launch window open'),(2.6,4,'name','ACE','LAUNCHPAD'),(5.5,6.3,'count','3',''),(6.33,7.13,'count','2',''),(7.16,7.95,'count','1',''),(8.05,10.3,'low','LIFT-OFF','')],
 vo=[v(1,'rocket',0),v(8.3,'rocket',1),TAG],fx=[(.3,'soft',.8),(2.5,'boom',.7),(4.1,'boom',.6),(5.5,'beep',.35),(6.33,'beep',.35),(7.16,'beep',.35),(8,'riseL',.6),(7.95,'servea',1.5),(8,'big',1.1),(8.05,'t_rocket',.9),(8.2,'roar',.6),(10.5,'t_boom',.8),(12,'big',1.1),(12,'ovation',.5)]),
sorry=dict(song='hana',drop=9.7,mix=mix(.85,9.7),dark=900,cuts=[(0,'s_air',0,1.1,'fade'),(3.3,'s_bow',0,1,''),(7.1,'s_eyes',0,1,'flash'),(9.7,'z_hana','H-.15',1.3,'flash shake'),(10.9,'z_hana','R+0',1,'flash shake'),(12,'s_pose',0,1,'flash shake')],
 words=[(3.5,6.9,'name','MIKO','RALLY'),(10.95,11.95,'low','SORRY!','')],
 vo=[v(1.5,'sorry',0),v(7.25,'sorry',1),TAG],fx=[(.3,'soft',.5),(7.1,'big',.9),(9.7,'rise',.5),(9.7,'top3a',1.7),(9.7,'big',.9),(10.9,'boom',.9),(11,'roar',.6),(12,'big',1.1),(12,'ovation',.5)]),
again=dict(song='dasi',drop=8,mix=mix(.7,8),cuts=[(0,'k_air',0,1,'fade'),(2.6,'k_push',0,1,'flash'),(4.8,'k_face',0,1,'flash'),(7.0,'k_bar',0,1.3,''),(8,'k_eight',0,1,'flash shake'),(9,'g_kay',1.15,1,'flash shake'),(10,'k_head',0,1,'flash shake'),(11,'z_dasi','R+0',1,'flash shake'),(12,'k_pose',0,1,'flash shake')],
 words=[(.4,2.45,'big','5:00 A.M.','Riverside'),(5,7.9,'name','KAY','POPP'),(8,8.9,'low','AGAIN',''),(9,9.9,'low','AGAIN',''),(10,10.9,'big','AGAIN',''),(11,11.9,'low','AGAIN','')],
 vo=[v(.45,'again',0),v(2.9,'again',1),v(5.6,'again',2),v(8.0,'again',3),v(9.0,'again',3,.85),v(10.0,'again',3,.72),v(11.0,'again',3,.6),TAG],fx=[(.3,'soft',.6),(2.6,'boom',.6),(4.8,'boom',.6),(8,'riseL',.55),(8,'big',1),(9,'boom',1),(9.1,'servea',1.1),(10,'boom',1),(11,'boom',1),(11,'top3a',1.2),(12,'big',1.1),(12,'ovation',.5)]),
clay=dict(song='lobbo',drop=4.7,mix=mix(.8,4.7,(.9,.95,.4)),cuts=[(0,'y_air',0,1,'fade'),(2.6,'y_feet',0,1.05,'flash'),(4.7,'z_lobbo','H-.35',1.25,'flash shake'),(6.4,'z_lobbo','R-.1',1,'flash'),(8.3,'y_hide',0,1,''),(12,'y_pose',0,1,'flash shake')],
 words=[(.4,2.4,'cap','THE DUST BOWL','Red clay'),(2.8,4.6,'name','LOBBO','TOPSPINELLI'),(10.3,11.9,'low','FOUND HIM','')],
 vo=[v(1.3,'clay',0),v(5.2,'clay',1),TAG],fx=[(.3,'soft',.7),(2.6,'boom',.5),(2.75,'f_claya',2.5),(3.8,'f_clayb',2.5),(4.7,'rise',.5),(4.7,'big',.9),(6.4,'top3a',1.5),(6.4,'boom',.7),(6.5,'roar',.5),(8.3,'scratch',.5),(9.2,'f_clayc',2),(10.3,'t_ding',.5),(10.5,'laugha',.8),(12,'big',1.1),(12,'ovation',.5)],hush=(8.3,12)),
quiet=dict(song='chip',bar=8,drop=8,mix=mix(.30,8,(1,.9,.9)),dark=420,cuts=[(0,'q_air',0,1,'fade'),(2.6,'q_crowd',0,1,''),(4.4,'q_miko',0,1,''),(8,'q_guitar',0,1,'flash shake'),(10,'q_wild',0,1,'flash shake'),(12,'q_pose',0,1,'flash shake')],
 words=[(.4,2.45,'cap','THE GOOD LAWN','Est. quite a while ago'),(5,7.4,'place','Quiet, please.',''),(8.1,9.9,'low','NEVER MIND','')],
 vo=[v(1.5,'quiet',0),v(5,'quiet',1),TAG],fx=[(.4,'softa',.35),(4.4,'f_grassa',1.5),(6.9,'t_tick',.5),(7.4,'t_tick',.5),(8,'big',1.1),(8,'roar',1),(8,'d_rock',.55),(10,'boom',.9),(10,'yella',.9),(11,'whistleb',.5),(12,'big',1.1),(12,'ovation',.6)],hush=(6.8,7.95)),
point=dict(song='nova',bar=16,drop=9.55,mix=mix(.34,9.55),dark=300,cuts=[(0,'p_eyes',0,1,'fade'),(3.1,'p_ball',0,1,''),(6,'p_eyes2',0,1,''),(7.85,'g_point',.86,1,''),(9.65,'z_point','R-.55',1,'flash shake'),(12,'p_cup',0,1,'flash shake')],
 words=[(7.9,9.55,'low','MATCH POINT','Midnight Park')],
 vo=[v(.7,'point',0),v(3.3,'point',1),v(6.1,'point',2),TAG],fx=[(0,'heart',.9),(1.5,'heart',.9),(3,'heart',.95),(3.75,'b_harda',2.2),(4.5,'heart',1),(5.03,'b_hardb',2.2),(6,'heart',1.05),(7.2,'heart',1.1),(8.3,'heart',1.15),(9.55,'riseL',.55),(9.6,'servea',1.7),(9.65,'big',1.1),(9.9,'gaspa',.8),(10.9,'roar',.9),(12,'big',1.1),(12,'ovation',.6)]),
world=dict(song='ace',bar=8,drop=4,mix=mix(.75,4,(.9,.9,.5)),cuts=[(i,f'w_{i:02d}',0,1,'flash' if i else 'fade') for i in range(12)]+[(12,'w_pose',0,1,'flash shake')],
 words=[(i+.04,i+.98,'place',n,'') for i,n in enumerate(('Chip’s Cove','The Dust Bowl','Neon Heights','The Good Lawn','Santo Lobbo','Midnight Park','The Bathhouse','Lobb Lagoon','Skylob Tower','Sunscreen Park','Piazza Topspinelli','Riverside'))],
 vo=[v(1,'world',0),v(8,'world',1),TAG],fx=[(i,'soft' if i%4 else 'boom',.5 if i%4 else .75) for i in range(12)]+[(i,k,1.3) for i,k in enumerate(('b_sanda','b_claya','b_harda','b_grassa','b_hardb','b_hardc','b_hardd' if 0 else 'b_harda','b_wooda','b_hardb','b_hardc','b_harda','b_hardb'))]+[(12,'riseL',.5),(12,'big',1.1),(12,'servea',1.2),(12,'ovation',.5)]),
six=dict(song='dasi',bar=16,drop=6,mix=mix(.7,6),cuts=[(0,'grid:x_chip:x_lobbo:x_nova:x_ace:x_hana:x_dasi',0,1,''),(9,'z_chip','R+.02',1,'flash'),(9.5,'z_lobbo','R+.02',1,'flash'),(10,'z_nova','R+.02',1,'flash'),(10.5,'z_ace','R+.02',1,'flash'),(11,'z_hana','R+.02',1,'flash'),(11.5,'z_dasi','R+.02',1,'flash'),(12,'x_pose',0,1,'flash shake')],
 words=[],vo=[v(1.1,'six',0),v(6.2,'six',1),TAG],fx=[(i,'boom',.75) for i in range(6)]+[(6,'big',.8),(9,'riseL',.45)]+[(9+i*.5,k,1.2) for i,k in enumerate(('top3a','slice3a','flat3a','servea','top3b','flat3b'))]+[(9+i*.5,'soft',.6) for i in range(6)]+[(12,'big',1.1),(12,'ovation',.55)]),
)
if __name__=='__main__':
    from cut import main;main(sys.argv[1:])
