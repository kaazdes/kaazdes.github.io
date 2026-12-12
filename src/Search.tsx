import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import './ui.js'

type RecordRow={tags:string,html:string}
function Search({rows,topics}:{rows:RecordRow[],topics:string[]}){
 const [query,update]=useState('')
 const [topic,choose]=useState('')
 const matches=rows.filter(({tags})=>tags.toLowerCase().includes(query.trim().toLowerCase())&&(!topic||tags.split('|').includes(topic)))
 return <><div className="fields"><input type="search" aria-label="Search research" placeholder="Search research…" value={query} onChange={e=>update(e.target.value)}/><select aria-label="Technical topic" value={topic} onChange={e=>choose(e.target.value)}><option value="">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}</select></div>
 <small role="status">{matches.length?matches.length+' matching works':'No matches. Try another keyword or topic.'}</small>
 <div dangerouslySetInnerHTML={{__html:matches.map(r=>r.html).join('')}}/></>
}
document.querySelectorAll<HTMLElement>('.filter').forEach(el=>{
 const rows=Array.from(el.querySelectorAll<HTMLElement>('[data-tags]'),a=>({tags:a.dataset.tags!,html:a.outerHTML}))
 const topics=Array.from(el.querySelectorAll('option'),o=>o.value).slice(1)
 el.oninput=null
 createRoot(el).render(<Search rows={rows} topics={topics}/>)
})
