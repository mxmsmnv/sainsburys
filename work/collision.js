// Distances are in metres in the horizontal plane. Route searches use only
// persistent obstacles. A pedestrian crossing an aisle can leave it again.
export const radius=.29
export function touches(p,x,z,r){
 return (p.x-x)**2+(p.z-z)**2<(r+radius)**2
}
export function walkingSpace(walls,blocked=()=>false){
 const fixed=[],moving=[]
 function post(x,z,r){fixed.push({x,z,r})}
 function clear(list,x,z){
  for(const body of list)if(touches(body,x,z,body.r))return false
  return true
 }
 function open(x,z){
  if(z<=-23.5||z>=54.1)return false
  if(z<.42?Math.abs(x)>=11.45:z<13.8?x<=-13.45||x>=15.7:x<=-41.6||x>=26.5)return false
  for(const b of walls)if(Math.abs(x-b.x)<b.w/2+radius&&Math.abs(z-b.z)<b.d/2+radius)return false
  return clear(fixed,x,z)
 }
 function available(x,z){return open(x,z)&&!blocked(x,z)&&clear(moving,x,z)}
 function move(p,dx,dz){
  // Bound the step even when travelling diagonally at a low frame rate.
  const n=Math.ceil(Math.hypot(dx,dz)/.045)
  if(!n)return
  const u=dx/n,v=dz/n
  for(let i=0;i<n;i++){
   const x=p.x+u,z=p.z+v
   if(available(x,z)){p.x=x;p.z=z;continue}
   // Preserve the unobstructed component when brushing a car or wall.
   if(u&&available(x,p.z)){p.x=x;continue}
   if(v&&available(p.x,z)){p.z=z;continue}
   break
  }
 }
 return {post,moving,open,available,move}
}
