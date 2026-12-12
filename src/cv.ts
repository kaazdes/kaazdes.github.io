import fs from 'node:fs'
fs.mkdirSync('dist',{recursive:true})
let body=''
function line(y:number,s:string,size=12,blue=false){
body+='BT /F '+size+' Tf '+(blue?'0.08 0.3 0.83':'0.07 0.13 0.24')+' rg 52 '+y+' Td ('+s+') Tj ET\n'
}
line(760,'Aleksei Kaliuzhnyi',29)
line(725,'Applied AI & Engineering Research',19,true)
line(695,'Research CV    /    Slovakia    /    linkedin.com/in/aleksei-kaliuzhnyi-53846aa2',11)
line(635,'Engineering experience',18,true)
line(600,'Agricultural robotics',15)
line(576,'Crop-row perception, geometric modeling and synthetic training data.')
line(531,'Industrial inspection',15)
line(507,'Ultrasonic scan stitching, registration, defect evaluation and Python / C# integration.')
line(462,'Measurement and control',15)
line(438,'LabVIEW development, signal processing and active compensation systems.')
line(383,'Research methods',18,true)
line(355,'Mathematical modeling, machine learning, computer vision and experimental design.')
line(300,'Selected publications',18,true)
line(267,'2024   Search for Rail Defects, Part 3. DZone.')
line(232,'2023   Application of Machine Learning Methods To Search for Rail Defects, Part 2.')
line(212,'           DZone.')
line(177,'2023   Application of Model Data for Training the Classifier of Defects in Rail Bolt')
line(157,'           Holes in Ultrasonic Diagnostics. Artificial Intelligence Evolution.')
line(137,'           DOI 10.37256/aie.4120232339')
line(102,'2021   Using Machine Learning To Detect Railway Defects. DZone.')
let pdf='%PDF-1.4\n',offsets=[]
for(let o of ['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Count 1/Kids[3 0 R]>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 4 0 R>>>>/Contents 5 0 R>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>','<</Length '+body.length+'>>\nstream\n'+body+'endstream']){
offsets.push(pdf.length);pdf+=offsets.length+' 0 obj\n'+o+'\nendobj\n'}
let start=pdf.length
pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+start+'\n%%EOF'
fs.writeFileSync('dist/Aleksei-Kaliuzhnyi.pdf',pdf)
