const slider=document.getElementById('shift')
function showShift(){
 const x=Number(slider.value)
 document.querySelector('.roi .box').style.left=(25+6.25*x)+'%'
 document.getElementById('offset').value=x+' px'
 document.getElementById('overlap').textContent=(Math.abs(x)*12.5)+'% of the ROI width lies outside the fin.'
}
if(slider){slider.addEventListener('input',showShift)
showShift()}
