// Fittings shared by the three checkout bays. Keep the queue and exit clear.
export function checkoutZone({box,sign,cyl,solid,light,contact}){
 const charcoal=0x303236,brushed=0x929390,orange=0xef6708,oak=0xb17244
 const glow=light(0xffefcb)
 box(0,1.97,-23.78,15.15,3.95,.17,charcoal)
 for(let i=-58;i<=58;i++){
 const x=i*.129
 box(x,2.17,-23.652,.107,3.55,.083,[0xb97a49,oak,0xc58958][(i+60)%3])
 }
 for(let y of [.12,.54,1.07])box(0,y,-23.57,15.15,.077,.081,brushed)
 box(0,.57,-23.61,15.13,1.14,.06,0x48474a)
 box(0,2.92,-23.515,14.97,.95,.23,0xebe7e3)
 box(0,2.415,-23.43,14.97,.047,.12,glow)
 sign('Good food for all of us',0,2.93,-23.377,5.11,.68,null,'#cf5400',0,'bold',.71)
 for(const x of [-3,0,3]){
 box(x,3.56,-21.83,2.35,.14,.82,charcoal)
 box(x,3.48,-21.83,2.23,.03,.72,glow)
 for(const s of [-1,1])cyl(x+s*.89,3.8,-21.83,.019,.48,charcoal)
 contact(x,.013,-21.77,3.3,2.62)
 box(x,.009,-20.69,1.84,.009,.065,orange)
 for(let i=0;i<3;i++)box(x+.71-i*.117,.01,-20.52,.061,.008,.15,orange,-.38)
 }
 for(const s of [-1,1]){
 const x=4.69*s
 box(x,1.1,-22.46,.093,2.2,1.85,charcoal)
 box(x,2.22,-22.46,.125,.062,1.9,orange)
 solid(x,-22.46,.12,1.9,2.24)
 box(x,.5,-21.14,.47,1,.47,0x48474a)
 box(x,1.01,-21.14,.48,.054,.49,brushed)
 box(x,1.04,-21.14,.34,.018,.23,charcoal)
 sign('Recycling',x,.74,-20.898,.434,.146,'#187052')
 solid(x,-21.14,.47,.47)
 const u=s*5.98
 box(u,1.34,-23.42,1.7,1.93,.17,charcoal)
 box(u,1.34,-23.317,1.6,1.81,.05,s<0?0x42216d:orange)
 sign(s<0?'Nectar':'Reusable',u,1.69,-23.282,1.45,.46,null)
 sign(s<0?'Prices':'bags',u,1.21,-23.282,1.44,.51,null)
 sign(s<0?'Scan & save':'Use it again',u,.69,-23.282,1.42,.23,null)
 }
}
