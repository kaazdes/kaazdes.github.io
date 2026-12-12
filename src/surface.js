const canvas=document.querySelector('canvas')
if(canvas){
const c=canvas.getContext('2d')
c.scale(2,2)
const line=(pts,col,w=1)=>{c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
const blue='30,92,245'
const ink=a=>'rgba('+blue+','+a+')'
for(let x=28;x<710;x+=32)for(let y=18;y<470;y+=32){c.fillStyle=ink(.25);c.fillRect(x,y,1.4,1.4)}
for(let [x,y] of [[92,114],[604,82],[540,402],[252,50],[60,306],[668,274]]){
line([[x-5,y],[x+5,y]],ink(.55));line([[x,y-5],[x,y+5]],ink(.55))}
function point(u,v){
let x=346+258*u+104*v,y=293+87*v-27*u
const g=(x,y)=>Math.exp(-x*x-y*y)
y-=213*g((u-.24+.26*v)/.365,(v+.27)/.69)+103*g((u+.59-.2*v)/.38,(v-.05)/.72)-58*g((u+.18)/.47,(v-.19)/.68)+44*Math.sin(4*u-2.8*v+.3)
return [x,y]}
c.setLineDash([4,5])
for(let [x,y,h] of [[359,82,355],[193,174,380],[541,170,346]])line([[x,y-32],[x,h]],ink(.37))
c.setLineDash([])
for(let k=0;k<=104;k++){
let v=k/52-1,pts=[],opacity=.16+.72*Math.sin(Math.PI*k/113)**.65
for(let j=0;j<=180;j++){
let u=j/90-1,p=point(u,v)
pts.push(p)
if(j%3==0&&k>0)line([point(u,v-1/52),p],ink(opacity*.61),.75)
if(j%6==0&&k%6==0){c.beginPath();c.arc(...p,1.48,0,7);c.fillStyle=ink(.9);c.fill()}}
line(pts,ink(opacity),.93)}
for(let [u,v] of [[.31,-.27],[-.62,.02],[.64,.35],[-.22,.63]]){
let [x,y]=point(u,v);c.beginPath();c.arc(x,y,4.7,0,7);c.fillStyle='#1754fc';c.fill();c.strokeStyle='white';c.lineWidth=1.6;c.stroke()}
c.font='italic 16px Georgia'
c.fillStyle=ink(.83)
for(let [x,y,t] of [[134,411,'x'],[39,409,'y'],[75,337,'z']]){
line([[81,388],[x,y-6]],ink(.66));c.fillText(t,x-3,y+(t=='z'?-10:11))}
}
