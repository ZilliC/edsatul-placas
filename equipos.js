// Un equipo = una entrada aquí + su carpeta en equipos/ (frente.webp, reverso.webp, datos.js).
const INF='https://www.infineon.com/assets/row/public/documents/10/49/infineon-tle7209-2r-datasheet-en.pdf', ST='https://www.st.com/resource/en/datasheet/st10f276e.pdf', EE='https://www.st.com/resource/en/datasheet/m95040-r.pdf';
const EP='https://ecupinouts.com/en/', RF='https://reflashecu.com/en/docs/m7-9-7-m7-9-7/';
window.EQUIPOS=[{
  id:'ecu-bosch-1038310890', marca:'Bosch', nombre:'ECU de motor 1038 310 890', sub:'Probable ME7.9.7, hecha en China en 2011',
  tresd:'3d.html',
  nota:'Las referencias (U1, R12…) son propias de este visor: la placa no trae impresas las de Bosch. No hay esquemático público de esta placa.',
  banco:[
    ['ME7.9.7 (Chery, MG)','12, 13','51 (variante 2: 3)','71','',EP+'bosch-me7-9-7-chery/'],
    ['ME7.8.8','12, 13, 63','3','71','',EP+'bosch-me7-8-8/'],
    ['M7.9.7 (Chery)','12, 13','3','71','',EP+'bosch-m7-9-7-chery/'],
    ['M7.9.7 / ME7.9.7','12 permanente, 13 contacto','51, 53','71','43 a masa habilita programación; 44 y 63 vienen del relé principal',RF]],
  soluciones:[
    {t:'Alimentar la ECU en banco',s:'Para probarla fuera del auto',pasos:[
      'Con todo desconectado, mide continuidad entre la masa de la placa y los pines 3, 51 y 53 del conector. El disipador de U2 es masa. Usa solo los pines que den continuidad.',
      'Comprueba que +12 V y masa no estén en corto.',
      'Conecta +12 V a los pines 12 y 13 con una fuente limitada en corriente.',
      'Conecta K-Line al pin 71 e intenta leer la identificación.'],
      ojo:'La numeración viene de otras ECU de la misma familia. En esta placa no se ha comprobado.',pts:['U2.1','U2.10','U2.11','U2.20'],f:[['ecupinouts',EP+'bosch-me7-9-7-chery/'],['reflashecu',RF]]},
    {t:'La mariposa no se mueve',s:'Puente H U2 (TLE7209-2R)',pasos:[
      'Mide VS en las patas 5 y 16: debe estar entre 5 y 28 V.',
      'Mide EN (13) y DIS (18). Para que haya salida, EN debe estar en alto y DIS en bajo.',
      'Mide IN1 (3) e IN2 (19) mientras se pide movimiento. Con una en alto y otra en bajo, las salidas deben ser opuestas.',
      'Sin alimentación, mide OUT1 (6, 7) y OUT2 (14, 15) contra masa y entre sí para buscar un corto.'],
      ojo:'Baja tensión, exceso de temperatura o de corriente también apagan las dos salidas. Revisa el motor y el cableado antes de cambiar el chip.',pts:['U2.5','U2.16','U2.13','U2.18','U2.3','U2.19','U2.6','U2.7','U2.14','U2.15'],f:[['Hoja TLE7209-2R',INF]]},
    {t:'No comunica: el micro no arranca',s:'Alimentación, reset y reloj de U1',pasos:[
      'Mide +5 V en las patas VDD: 17, 46, 72, 82, 93, 109, 126 y 136.',
      'Mide V18 (56). Es la salida interna de 1,8 V, solo lleva un condensador.',
      'Mide RSTIN# (140): en bajo, el micro está en reset. Debe quedar en alto.',
      'Con osciloscopio, busca oscilación en XTAL2 (137) y en el cristal Y1.'],
      ojo:'La hoja es del ST10F276E, que según ST usa el mismo silicio que el ST10F275E.',pts:['U1.17','U1.46','U1.72','U1.82','U1.93','U1.109','U1.126','U1.136','U1.56','U1.140','U1.137','U1.138','Y1'],f:[['Hoja ST10F276E',ST]]},
    {t:'Leer la EEPROM',s:'U9, ST 95040 por SPI',pasos:[
      'Con la ECU sin alimentación, ubica U9 en el reverso y confirma la pata 1 con lupa.',
      'Conecta la pinza: S# (1), Q (2), W# (3), VSS (4), D (5), C (6), HOLD# (7), VCC (8).',
      'Lee dos veces y compara los archivos antes de escribir nada.',
      'Si las lecturas no coinciden, desuelda el chip y léelo fuera de la placa.'],
      ojo:'Guarda la lectura original. La letra final del modelo no se ve en la foto, así que confirma la tensión en el programador.',pts:['U9.1','U9.2','U9.3','U9.4','U9.5','U9.6','U9.7','U9.8'],f:[['Hoja M95040',EE]]}],
  docs:[
    ['ST10F276E (vale para U1)','Microcontrolador, PQFP144',ST],['TLE7209-2R (U2)','Puente H',INF],['M95040 (U9)','EEPROM SPI',EE],
    ['LM2904 (U10, U11)','Amplificador operacional','https://www.ti.com/lit/ds/symlink/lm2904.pdf'],
    ['CD74HCT241 (U5)','Equivalente de TI','https://www.ti.com/lit/ds/symlink/cd74hct241.pdf'],['SN74HC08 (U8)','Equivalente de TI','https://www.ti.com/lit/ds/symlink/sn74hc08.pdf'],
    ['ZJYS51 (L1)','Choque de modo común','https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/2576/ZJYS51,%20ZJYS81.pdf']],
  sinhoja:'Bosch 30639, 48007 y 30490, y Freescale 1037382497: no tienen hoja de datos pública.'
}];
