import {technicalArticle} from './technical.ts'
import fs from 'node:fs'
import {icon} from './icons.ts'
import './cv.ts'
const read=(f:string)=>fs.readFileSync(f,'utf8')
const searchPolicy='<meta name="robots" content="noindex, noimageindex">'
const write=(f:string,s:string)=>fs.writeFileSync('dist/'+f,f.endsWith('.html')?s.replace('<head>','<head>'+searchPolicy):s)
write('robots.txt','User-agent: Googlebot-Image\nDisallow: /\n\nUser-agent: *\nAllow: /\n')
const projects=JSON.parse(read('content/projects.json')).filter(p=>p.visibility!=='private')
const topics:string[]=JSON.parse(read('content/topics.json'))
const all=projects.flatMap(p=>p.works.filter(w=>w.visibility==='public').sort((a,b)=>a.order-b.order).map(w=>({...w,p})))
const pubs=all.filter(w=>w.publication==='Published').sort((a,b)=>b.date.localeCompare(a.date))
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const href=s=>(s||'index')+'.html'
const link=(s,t,c='link')=>'<a class="'+c+'" href="'+href(s)+'">'+t+'</a>'
const cv='<a class="link" href="Aleksei-Kaliuzhnyi.pdf" download>'+icon(18)+'Download CV</a>'
const linkedin='<a class="btn primary" href="https://www.linkedin.com/in/aleksei-kaliuzhnyi-53846aa2/">Connect on LinkedIn</a>'
const badge=w=>'<span class="badge '+(w.publication==='Published'?'published':w.publication==='In Preparation'?'prep':'')+'">'+w.publication+'</span>'
const article=w=>'article-'+w.slug
const numberLabel=w=>w.p.numbered?String(w.order).padStart(2,'0')+' \u00b7 ':''
const row=w=>'<a class="row" data-tags="'+esc([w.title,w.p.title,w.p.series,w.abstract,w.technologies,w.publication,...w.topics].join('|'))+'" href="'+href(article(w))+'"><span>'+numberLabel(w)+esc(w.title)+'<small>'+(w.publisher?w.publisher+' · '+w.date.slice(0,4):w.p.title)+'</small></span>'+badge(w)+'</a>'
const rows=ws=>ws.map(row).join('')
const filter=ws=>'<div class="filter"><div class="fields"><input type="search" aria-label="Search research" placeholder="Search research…"><select aria-label="Technical topic"><option value="">All topics</option>'+topics.filter(t=>ws.some(w=>w.topics.includes(t))).map(t=>'<option>'+t+'</option>').join('')+'</select></div>'+rows(ws)+'<p class="empty" hidden>No matches. Try another keyword or topic.</p></div>'
const nav={'index':'Home',about:'About',projects:'Engineering Projects',series:'Research Series',domains:'Technical Domains',publications:'Publications',experience:'Experience',cv:'CV',contact:'Contact'}
const site=process.env.SITE_URL||'https://kaazdes.github.io'
const routes:string[]=[]
const owner='Aleksei Kaliuzhnyi'
const field='Applied AI & Engineering Research'
const logo='<a class="logo" aria-label="Aleksei Kaliuzhnyi home" href="index.html"><svg viewBox="0 0 74 44"><path d="M0 40L20 4H29L42 40H32L24 15L10 40ZM17 33L21 26H30L33 33ZM37 4H46V19L61 4H73L55 21L73 40H60L46 24V40H44L37 20Z"/></svg></a>'
const search='<dialog aria-label="Search"><div class="between"><h3>Search research</h3><button id="close" aria-label="Close">'+icon(20)+'</button></div>'+filter([...pubs,...all.filter(w=>!pubs.includes(w))])+'</dialog>'
write('search.js','document.body.insertAdjacentHTML("beforeend",'+JSON.stringify(search)+')')
function page(path:string,title:string,content:string,active=path,desc=field,narrow=false){
routes.push(path)
const paper=all.find(w=>w.format==='technical'&&article(w)===path)
const extra=paper?'<link rel="stylesheet" href="assets/ultrasonic-inspection/reader.css"><script defer src="assets/ultrasonic-inspection/reader.js"></script><meta property="og:image" content="'+site+'/'+paper.cover+'"><meta property="article:published_time" content="'+paper.date+'"><meta name="author" content="'+owner+'">':''
let url=site+'/'+href(path)
write(href(path),`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | ${owner}</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="${path.startsWith('article-')?'article':'website'}"><link rel="canonical" href="${url}"><script>try{document.documentElement.dataset.theme='light'}catch{}</script><link rel="stylesheet" href="style.css">${extra}</head><body><header><div class="wrap bar">${logo}<nav>${Object.entries(nav).map(([k,v])=>'<a '+(active===k?'class="current" aria-current="page"':'')+' href="'+href(k)+'">'+v+'</a>').join('')}</nav><div class="tools"><button id="search" aria-label="Search">${icon(16)}</button><i></i><button id="theme" aria-label="Toggle color theme">${icon(17)+icon(21)}</button><button id="menu" aria-label="Menu" aria-expanded="false">${icon(19)}</button></div></div></header><main class="${path==='index'?'':'wrap page '+(narrow?'narrow':'')}">${content}</main><footer><div class="wrap"><strong>${owner}</strong>${link('publications','Publications')+link('contact','Contact')+cv}</div></footer><script src="search.js"></script><script src="ui.js"></script>${path==='index'?'<script src="surface.js"></script>':''}</body></html>`)
}
function tiles(ids:number[]){return '<div class="grid">'+ids.map(i=>link('topic-'+slug(topics[i]),icon(i)+'<span>'+(i===12?'Robust and Reliable Intelligent Systems':topics[i])+'</span>','tile')).join('')+'</div>'}
const section=(title,body,more='',cls='')=>'<section class="'+cls+'"><div class="wrap"><div class="between"><h2>'+title+'</h2>'+more+'</div>'+body+'</div></section>'
const works=p=>all.filter(w=>w.p===p)
const project=p=>'project-'+p.id,series=p=>'series-'+p.id
const cards=(list,mode='')=>'<div class="grid two">'+list.map(p=>`<div class="panel"><h3>${icon([0,5,4,9,14][projects.indexOf(p)]??0)}${link(mode==='series'?series(p):project(p),mode==='series'?p.series:p.title,'')}</h3><small>${mode==='series'?p.title:p.series}</small><p>${p.description}</p><small>${p.skills}</small>${mode?'':'<div>'+rows(works(p).slice().sort((a,b)=>Number(b.featured)-Number(a.featured)).slice(0,4))+'</div>'}${mode==='projects'?link(project(p),'Explore project'):link(series(p),'Explore full series')}</div>`).join('')+'</div>'
const feature='<div class="grid three">'+all.filter(w=>w.featured).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(w=>`<div class="panel">${badge(w)}<h3>${link(article(w),w.title,'')}</h3><small>${link(series(w.p),w.p.series,'')}</small><p>${w.abstract}</p><small>${w.technologies||w.topics.slice(0,3).join(' · ')}</small>${link(article(w),w.format==='technical'?'Read article':w.publisher?'Publication overview'+(w.pdf?' · PDF':''):'Read preview')}</div>`).join('')+'</div>'
const experience='<p class="lead">My engineering work spans industrial measurement and control, ultrasonic inspection and camera-based guidance for agricultural robotics. I develop models and algorithms, test them against observed signals and integrate them into engineering software.</p>'
page('index',field,`<div class="hero"><div class="wrap"><div class="intro"><h1>${owner}</h1><h2>${field}</h2><p>From Mathematical Modeling and Signal Processing to Intelligent Industrial Systems</p><div class="actions">${link('series','Explore Research','btn primary')+link('projects','Engineering Projects','btn')+cv}</div></div><canvas width="1420" height="940" aria-label="Illustrative mathematical wireframe surface"></canvas></div></div>`+section('Technical Expertise',tiles([0,2,4,15,7,9,11,12]),link('domains','View all domains'),'expertise')+section('Featured Research',feature,'','tinted')+section('Selected Research & Engineering Works',cards([projects[0],projects[1],projects[2],projects[3]]),link('projects','All projects'))+section('Latest Publications',rows(pubs.slice(0,4)),link('publications','All publications'),'tinted')+section('Professional Experience',experience+link('experience','Explore experience')))
const heading=s=>'<h1>'+s+'</h1>'
page('projects',nav.projects,heading(nav.projects)+cards(projects,'projects'))
page('series',nav.series,heading(nav.series)+cards(projects,'series')+'<h2>Research index</h2>'+filter(all))
page('publications','Publications',heading('Publications')+filter(pubs))
page('domains',nav.domains,heading(nav.domains)+tiles(topics.map((_,i)=>i)))
for(let t of topics)page('topic-'+slug(t),t,link('domains',nav.domains)+heading(t)+filter(all.filter(w=>w.topics.includes(t))),'domains')
for(let p of projects){
const intro='<p class="lead">'+p.description+'</p><p>'+p.skills+'</p>'
page(project(p),p.title,link('projects',nav.projects)+heading(p.title)+intro+'<h2>'+p.series+'</h2>'+link(series(p),'Explore full series')+filter(works(p)),'projects',p.description)
page(series(p),p.series,link(project(p),p.title)+heading(p.series)+(p.id==='ultrasonic-inspection'?'<p class="lead">From Laboratory Prototypes to Automated End-of-Line Quality Assessment</p>':'')+intro+p.chapters.map((ch,i)=>'<details open><summary>'+(p.numbered?'Chapter '+(i+1)+'. ':'')+ch+'</summary>'+rows(works(p).filter(w=>w.chapter===i+1))+'</details>').join(''),'series',p.description)}

function markdown(id:string){
 if(all.some(w=>w.id===id&&w.format==="technical"))return technicalArticle(read("content/"+id+".md"),all,esc,badge)
let file='content/'+id+'.md'
if(!fs.existsSync(file))return ''
return read(file).trim().split(/\r?\n\s*\n/).map(b=>b.startsWith('## ')?'<h2>'+esc(b.slice(3).split('\n')[0])+'</h2><p>'+esc(b.slice(b.indexOf('\n')+1))+'</p>':b.startsWith('```')?'<pre><code>'+esc(b.split('\n').slice(1,-1).join('\n'))+'</code></pre>':b.startsWith('<math')?b:'<p>'+esc(b)+'</p>').join('')
}
const redirects=new Set<string>()
for(let w of all){
 for(const alias of w.aliases||[]){
  const from='article-'+alias, to=href(article(w))
  if(redirects.has(from)||all.some(a=>article(a)===from))throw Error('Duplicate alias '+alias)
  redirects.add(from)
  write(href(from),`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(w.title)}</title><link rel="canonical" href="${site}/${to}"><meta http-equiv="refresh" content="0;url=${to}"></head><body><a href="${to}">${esc(w.title)}</a></body></html>`)
 }
const list=works(w.p),i=list.indexOf(w)
const related=all.filter(a=>a.p!==w.p&&a.topics.some(t=>w.topics.includes(t))).sort((a,b)=>Number(b.featured)-Number(a.featured)).slice(0,3)
const summary=w.abstract||'This article is planned for the “'+w.p.chapters[w.chapter-1]+'” chapter. The manuscript is not yet available.'
const media=['external','pdf','video','presentation','articleLink'].filter(k=>w[k]).map(k=>'<a class="btn" href="'+esc(w[k])+'">'+({external:'Read original publication',pdf:'PDF',video:'Watch video',presentation:'Presentation',articleLink:'Article'})[k]+'</a>').join('')
const gallery=(w.images||[]).map(img=>'<img alt="'+esc(img.alt)+'" src="'+esc(img.src)+'">').join('')
const plot=w.plot?'<div class="plot" data-values="'+w.plot+'"><svg viewBox="0 0 300 100"><polyline points="'+w.plot.map((n,j)=>[j*300/(w.plot.length-1),95-90*(n-Math.min(...w.plot))/(Math.max(...w.plot)-Math.min(...w.plot)||1)].join(',')).join(' ')+'"/></svg><input aria-label="Sample" type="range" min="0"><output></output></div>':''
page(article(w),w.title,`<article>${link(series(w.p),w.p.series)}${w.p.numbered?'<small>Chapter '+w.chapter+' / '+esc(w.p.chapters[w.chapter-1])+' &middot; Article '+String(w.order).padStart(2,'0')+' of '+list.length+'</small>':''}${w.format==='technical'?'<div class="paper-intro"><div>':''}${heading(esc(w.title))}${w.subtitle?'<p>'+esc(w.subtitle)+'</p>':''}${w.format==='technical'?'</div><a href="'+(w.hero||w.cover)+'"><img src="'+(w.hero||w.cover)+'" alt="'+(w.hero?'Depth slices of the same part':'Fitted mounting hole with boundary points and refined center')+'"></a></div>':''}<div class="meta">${badge(w)}<span>${w.research}</span>${w.format==='technical'?owner+' &middot; '+new Date(w.date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):w.publisher?owner+' · '+w.publisher+' · '+w.date.slice(0,4):''}</div><p>${esc(summary)}</p>${w.reference?'<small>'+esc(w.reference)+'</small>':''}${w.format==="technical"&&!media?"":'<div class="actions">'+media+'</div>'}${markdown(w.id)+gallery+plot}<div class="actions">${w.topics.map(t=>link('topic-'+slug(t),t,'badge')).join('')}</div><h2>In this series</h2>${i?link(article(list[i-1]),'Previous · '+list[i-1].title,'row'):''}${i+1<list.length?link(article(list[i+1]),'Next · '+list[i+1].title,'row'):''}<h2>Related research</h2>${rows(related)}</article>`,w.publisher?'publications':'series',summary,true)
}
page('about','About',heading('About '+owner)+experience+'<h2>How I approach research</h2><p>I start with a failure that can be observed. A crop row changes identity between frames, or a feature falls outside its inspection region. I look for a mathematical description of the failure, compare approaches and define a test that can distinguish them.</p>'+link('series','Explore research series'),'about',field,true)
page('experience','Professional Experience',heading('Professional Experience')+experience+['Perception for agricultural robotics','Industrial inspection software','Ultrasonic signal analysis','Measurement and control'].map((t,i)=>'<h2>'+t+'</h2><p>'+['I work on crop-row heatmaps, spatial prediction and the transition from synthetic training data to camera images.','My work includes stitching overlapping scans, registering parts to templates and connecting Python image analysis to C# test systems.','I investigated how mathematical models can supply training examples for classifiers of rail defects. The published studies address both bolt holes and longer rail sections.','My automation background includes LabVIEW, precision measurement, signal processing and active compensation.'][i]+'</p>'+link(project(projects[[0,1,2,4][i]]),'View project')).join(''),'experience',field,true)
page('cv','Research CV',heading(owner)+'<h2>Research CV</h2>'+experience+cv+'<h2>Selected publications</h2>'+rows(pubs),'cv',field,true)
page('contact','Contact',heading('Contact')+'<p>For engineering roles, research collaborations or questions about a publication, contact me on LinkedIn.</p>'+linkedin,'contact',field,true)
for(const f of ['surface.js','style.css','ui.js'])fs.copyFileSync(f,'dist/'+f)
if(fs.existsSync('assets'))fs.cpSync('assets','dist/assets',{recursive:true})
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(r=>'<url><loc>'+site+'/'+href(r)+'</loc></url>').join('')+'</urlset>')
if(new Set(routes).size!==routes.length)throw Error('Duplicate URL')
write('redirects.json',JSON.stringify([...redirects].map(href)))
for(let r of [...routes,...redirects])for(let [,ref] of read('dist/'+href(r)).matchAll(/(?:href|src)="([^"]+)"/g))if(!ref.startsWith('#')&&!ref.startsWith('https://')&&!fs.existsSync('dist/'+ref))throw Error(ref)
console.log(routes.length,'pages verified')
