// Un equipo = una entrada aquí + su carpeta en equipos/ (frente.webp, reverso.webp, datos.js).
const INF='https://www.infineon.com/assets/row/public/documents/10/49/infineon-tle7209-2r-datasheet-en.pdf', ST='https://www.st.com/resource/en/datasheet/st10f276e.pdf', EE='https://www.st.com/resource/en/datasheet/m95040-r.pdf';
const EP='https://ecupinouts.com/en/', RF='https://reflashecu.com/en/docs/m7-9-7-m7-9-7/';
window.EQUIPOS=[{
  id:'ecu-bosch-1038310890', marca:'Bosch', nombre:'ECU de motor 1038 310 890', sub:'Probable ME7.9.7, hecha en China en 2011',
  tresd:'3d.html', tresdBytes:10062966,
  banco:[
    ['ME7.9.7 (Chery, MG)','12, 13','51 (variante 2: 3)','71','',EP+'bosch-me7-9-7-chery/'],
    ['ME7.8.8','12, 13, 63','3','71','',EP+'bosch-me7-8-8/'],
    ['M7.9.7 (Chery)','12, 13','3','71','',EP+'bosch-m7-9-7-chery/'],
    ['M7.9.7 / ME7.9.7','12 permanente, 13 contacto','51, 53','71','43 a masa habilita programación; 44 y 63 vienen del relé principal',RF]],
  docs:[
    ['ST10F276E (vale para U1)','Microcontrolador, PQFP144',ST],['TLE7209-2R (U2)','Puente H',INF],['M95040 (U9)','EEPROM SPI',EE],
    ['LM2904 (U10, U11)','Amplificador operacional','https://www.ti.com/lit/ds/symlink/lm2904.pdf'],
    ['CD74HCT241 (U5)','Equivalente de TI','https://www.ti.com/lit/ds/symlink/cd74hct241.pdf'],['SN74HC08 (U8)','Equivalente de TI','https://www.ti.com/lit/ds/symlink/sn74hc08.pdf'],
    ['ZJYS51 (L1)','Choque de modo común','https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/2576/ZJYS51,%20ZJYS81.pdf']]
}];
