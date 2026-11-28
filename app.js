// Konfigurasi: gunakan simulasi sampai backend Blynk siap.
const CONFIG = { DEMO_MODE: true, API_URL: "/api/latest", REFRESH_MS: 5000, MAX_HISTORY: 20 };
const $ = id => document.getElementById(id);
let historyData = [];
let current = { moisture: 2180, light: 1240, timestamp: new Date().toISOString() };

function timeLabel(value){ return new Date(value).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'}); }
function formatNumber(value){ return Number(value).toLocaleString('id-ID',{maximumFractionDigits:1}); }

function render(){
  $('soil-value').textContent = formatNumber(current.moisture);
  $('light-value').textContent = formatNumber(current.light);
  $('soil-unit').textContent = 'ADC';
  $('soil-status').textContent = 'Nilai mentah FC-28';
  $('light-status').textContent = current.light < 100 ? 'Cahaya rendah' : current.light < 10000 ? 'Cahaya terukur' : 'Cahaya tinggi';
  $('soil-bar').style.width = Math.min(100, current.moisture/4095*100)+'%';
  $('light-bar').style.width = Math.min(100, current.light/20000*100)+'%';
  $('last-update').textContent = timeLabel(current.timestamp);
  $('d-soil').textContent = formatNumber(current.moisture);
  $('d-light').textContent = formatNumber(current.light);
  $('d-info-text').textContent = `Pembacaan FC-28 saat ini ${formatNumber(current.moisture)} ADC dan BH1750 ${formatNumber(current.light)} lux.`;
  $('rec-light-text').textContent = current.light < 100 ? 'Pembacaan cahaya tergolong rendah pada posisi sensor saat ini. Pastikan sensor tidak tertutup dan bandingkan dengan kondisi luar.' : 'Sensor sedang merekam intensitas cahaya. Bandingkan nilai lux pada waktu dan posisi sensor yang konsisten serta sesuaikan dengan kebutuhan tanaman.';
  $('connection-label').textContent = CONFIG.DEMO_MODE ? 'Data simulasi aktif' : 'Data backend aktif';
  $('connection-detail').textContent = CONFIG.DEMO_MODE ? 'Menampilkan data contoh. Hubungkan backend untuk data ESP32.' : 'Data diambil melalui backend dari Blynk IoT.';
  $('mode-chip').textContent = CONFIG.DEMO_MODE ? '● MODE SIMULASI' : '● MODE REAL-TIME';
  $('source-label').textContent = CONFIG.DEMO_MODE ? 'Data simulasi lokal' : 'ESP32 melalui Blynk';
  $('d-data').textContent = CONFIG.DEMO_MODE ? 'Nilai sensor simulasi' : 'Nilai sensor aktual';
  renderTable(); drawChart('soil-chart','moisture','#3b91c9'); drawChart('light-chart','light','#d99b32');
}
function renderTable(){
  $('history-body').innerHTML = historyData.slice().reverse().map(d=>`<tr><td>${timeLabel(d.timestamp)}</td><td>${formatNumber(d.moisture)}</td><td>${formatNumber(d.light)}</td><td>${d.source}</td></tr>`).join('') || '<tr><td colspan="4">Belum ada riwayat</td></tr>';
}
function drawChart(id,key,color){
  const canvas=$(id),ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=180,dpr=window.devicePixelRatio||1;
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
  const vals=historyData.map(x=>Number(x[key]));if(!vals.length)return;
  const min=Math.min(...vals),max=Math.max(...vals),range=max-min||1,pad=16;
  ctx.strokeStyle='#edf1ee';ctx.lineWidth=1;
  for(let i=0;i<4;i++){let y=pad+i*(h-2*pad)/3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.beginPath();
  vals.forEach((v,i)=>{let x=pad+(w-2*pad)*(vals.length===1?0:i/(vals.length-1));let y=h-pad-((v-min)/range)*(h-2*pad);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
}
async function refresh(){
  if(CONFIG.DEMO_MODE){
    current={moisture:Math.max(500,Math.min(3900,current.moisture+Math.round((Math.random()-.5)*180))),light:Math.max(0,Math.round(current.light+(Math.random()-.5)*350)),timestamp:new Date().toISOString()};
  } else {
    const response=await fetch(CONFIG.API_URL,{cache:'no-store'});if(!response.ok)throw new Error('API tidak merespons');
    const data=await response.json();current={moisture:Number(data.moisture),light:Number(data.light),timestamp:data.timestamp||new Date().toISOString()};
  }
  historyData.push({...current,source:CONFIG.DEMO_MODE?'Simulasi':'Blynk'});historyData=historyData.slice(-CONFIG.MAX_HISTORY);render();
}
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x===btn));
  document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+btn.dataset.page));
  const titles={dashboard:'Dashboard Sensor',history:'Grafik & Riwayat',dikw:'Analisis DIKW',recommendation:'Rekomendasi Kondisi Tanaman'};
  $('page-title').textContent=titles[btn.dataset.page];render();
}));
$('refresh-btn').addEventListener('click',()=>refresh().catch(e=>{$('connection-detail').textContent='Gagal mengambil data: '+e.message;}));
$('clear-history').addEventListener('click',()=>{historyData=[];render();});
refresh();setInterval(()=>refresh().catch(e=>{$('connection-detail').textContent='Gagal mengambil data: '+e.message;}),CONFIG.REFRESH_MS);
window.addEventListener('resize',()=>{drawChart('soil-chart','moisture','#3b91c9');drawChart('light-chart','light','#d99b32');});
