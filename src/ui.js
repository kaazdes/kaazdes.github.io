const qs=s=>document.querySelector(s)
qs('#theme').onclick=()=>{let t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.theme=t}catch{}}
qs('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',qs('nav').classList.toggle('open'))
let d=qs('dialog')
qs('#search').onclick=()=>{d.showModal();d.querySelector('input').focus()}
qs('#close').onclick=()=>d.close()
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key=='k'){e.preventDefault();qs('#search').click()}})
for(let box of document.querySelectorAll('.filter')){
let input=box.querySelector('input'),select=box.querySelector('select')
box.oninput=()=>{let n=0;for(let a of box.querySelectorAll('[data-tags]')){
a.hidden=!(a.dataset.tags.toLowerCase().includes(input.value.toLowerCase().trim())&&(!select.value||a.dataset.tags.split('|').includes(select.value)))
if(!a.hidden)n++}
box.querySelector('.empty').hidden=!!n}}
for(let plot of document.querySelectorAll('.plot')){let nums=plot.dataset.values.split(',').map(Number),s=plot.querySelector('input');s.max=nums.length-1;s.oninput=()=>plot.querySelector('output').textContent='Sample '+(+s.value+1)+'  ·  '+nums[s.value];s.value=0;s.oninput()}
