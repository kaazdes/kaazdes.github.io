export function technicalArticle(text:string, all:any[], esc:(s:string)=>string, badge:(w:any)=>string){
 const blocks=text.trim().split(/\r?\n\s*\n/)
 const headings=blocks.filter(b=>b.startsWith('## ')).map(b=>b.split('\n')[0].slice(3).trim())
 const key=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-')
 const nav='<details class="contents"><summary>In this article</summary>'+headings.map(t=>'<a href="#'+key(t)+'">'+esc(t)+'</a>').join('')+'</details>'
 return nav+blocks.map(b=>{
 const [line,...rest]=b.split(/\r?\n/)
 if(line.startsWith('@@'))return '<div class="mathblock">'+line.slice(2)+'</div>'
 if(line.startsWith('#### '))return '<h4>'+esc(line.slice(5))+'</h4>'
 if(line.includes('<math '))return '<p>'+line+'</p>'
 if(line.startsWith('### '))return '<h3>'+esc(line.slice(4))+'</h3>'
 if(line.startsWith('='))return '<div class="equations">'+[line.slice(1),...rest].map(t=>'<div>'+esc(t)+'</div>').join('')+'</div>'
 if(line.startsWith(':')&&rest[0]?.startsWith('|')){
 const row=(s:string,k:string)=>'<tr>'+s.slice(1,-1).split('|').map(v=>'<'+k+'>'+esc(v.trim())+'</'+k+'>').join('')+'</tr>'
 return '<div class="results" tabindex="0"><table><caption>'+esc(line.slice(1))+'</caption><thead>'+row(rest[0],'th')+'</thead><tbody>'+rest.slice(2).map(s=>row(s,'td')).join('')+'</tbody></table></div>'
 }
 if(line.startsWith('## '))return '<h2 id="'+key(line.slice(3))+'">'+esc(line.slice(3))+'</h2><p>'+esc(rest.join(' '))+'</p>'
 const fig=line.match(/^!\[(.+)\]\((assets\/[\w./-]+)\)$/)
 if(fig)return '<figure><a href="'+fig[2]+'" title="Open full-size figure"><img loading="lazy" src="'+fig[2]+'" alt="'+esc(fig[1])+'"></a><figcaption>'+esc(rest.join(' '))+'</figcaption></figure>'
 if(line==='[roi-demo]')return `<figure class="roi"><figcaption>How far does a 2-pixel shift move the ROI?</figcaption>
 <div class="strip" aria-hidden="true"><div class="fin">Fin</div><div class="box"></div></div>
 <label for="shift">Lateral shift <output id="offset">2 px</output></label>
 <input id="shift" type="range" min="-4" max="4" value="2" step="1">
 <div id="overlap" aria-live="polite">25% of the ROI width lies outside the fin.</div>
 <small>Illustration with an 8-pixel fin and an equally wide ROI (blue outline). The shaded band shows the fin. This is a geometric example, not a defect measurement.</small></figure>`
 if(line.startsWith('|')){
 let cells=(s:string,tag:string)=>'<tr>'+s.slice(1,-1).split('|').map(v=>'<'+tag+'>'+esc(v.trim())+'</'+tag+'>').join('')+'</tr>'
 return '<table><caption>Model selection by landmark count</caption><thead>'+cells(line,'th')+'</thead><tbody>'+rest.slice(1).map(s=>cells(s,'td')).join('')+'</tbody></table>'
 }
 if(line.startsWith('> '))return '<p class="warning">'+esc(line.slice(2))+'</p>'
 if(line.startsWith('[related:')){
 const w=all.find(w=>w.id===line.slice(9,-1))
 if(!w)throw Error('Missing related article '+line)
 return '<aside><h3><a href="article-'+w.slug+'.html">'+esc(w.title)+'</a></h3><em>'+esc(rest[0])+'</em> '+badge(w)+rest.slice(1).map(t=>'<p>'+esc(t)+'</p>').join('')+'</aside>'
 }
 return '<p>'+esc(b)+'</p>'
 }).join('')
}
