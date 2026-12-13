import {execFileSync} from "node:child_process"
import {chdir} from "node:process"
import {cpSync, readdirSync, rmSync, existsSync, readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
chdir(fileURLToPath(new URL(".", import.meta.url)))
if (!process.argv.includes("--built")) {
  execFileSync(process.execPath, ["build.ts"], {cwd:"src",stdio:"inherit"})
}
const files = readdirSync("src/dist")
const map = readFileSync("src/dist/sitemap.xml","utf8")
const redirects = new Set(JSON.parse(readFileSync("src/dist/redirects.json","utf8")))
for (const file of files) {
  if(file==="redirects.json") continue
  if(file.endsWith(".html") && !redirects.has(file) && !map.includes("/"+file+"</loc>")) continue
  cpSync("src/dist/"+file,file,{recursive:true})
}
for(const file of readdirSync(".")){
  if(/^(topic|series|project|article)-[a-z0-9-]+\.html$/.test(file) && !redirects.has(file) && !map.includes("/"+file+"</loc>") && existsSync(file) && readFileSync(file,"utf8").includes('class="logo" aria-label="Aleksei Kaliuzhnyi home"')) rmSync(file)
}
