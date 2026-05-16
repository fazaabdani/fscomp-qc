const qcKey = "fscomp_qc_records_v1";
const components = ["LCD","Keyboard","Touchpad","Speaker","Microphone","Webcam","WiFi","Bluetooth","USB","HDMI","Charger","Baterai","Body","Engsel","Suhu/Kipas","Windows","Office","Driver"];
const statuses = ["✅ Normal","⚠️ Minus ringan","❌ Rusak","➖ Tidak tersedia"];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function records(){ return JSON.parse(localStorage.getItem(qcKey) || "[]"); }
function saveRecords(data){ localStorage.setItem(qcKey, JSON.stringify(data)); refreshStats(); renderData(); }
function esc(s){ return String(s ?? "").replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

function showPage(id){
  $$(".page").forEach(p=>p.classList.remove("active"));
  $("#"+id).classList.add("active");
  $$(".navbtn").forEach(b=>b.classList.toggle("active", b.dataset.page===id));
  window.scrollTo({top:0,behavior:"smooth"});
}
$$(".navbtn").forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$$("[data-go]").forEach(b=>b.onclick=()=>showPage(b.dataset.go));

function buildChecklist(){
  const wrap = $("#checklist");
  wrap.innerHTML = components.map(c => `
    <div class="checkitem">
      <strong>${c}</strong>
      <select name="komponen_${c}">
        ${statuses.map(s=>`<option>${s}</option>`).join("")}
      </select>
    </div>
  `).join("");
}

function formDataObj(){
  const fd = new FormData($("#qcForm"));
  const obj = Object.fromEntries(fd.entries());
  obj.tanggal = new Date().toLocaleString("id-ID");
  obj.id = Date.now().toString(36);
  return obj;
}

function summaryFrom(obj){
  const rows = components.map(c => `- ${c}: ${obj["komponen_"+c] || "-"}`).join("\n");
  return `HASIL QC LAPTOP FS COMP

Tanggal: ${obj.tanggal || "-"}
Kode Unit: ${obj.kodeUnit || "-"}
Unit: ${obj.merek || "-"} ${obj.tipe || "-"}
Processor: ${obj.processor || "-"}
RAM: ${obj.ram || "-"}
Storage: ${obj.storage || "-"}
Layar: ${obj.layar || "-"}
Lokasi: ${obj.lokasi || "-"}
Petugas QC: ${obj.petugas || "-"}

CHECKLIST:
${rows}

SSD Health: ${obj.ssdHealth || "-"}
Battery Test: ${obj.battery || "-"}
Grade: ${obj.grade || "-"}
Status: ${obj.status || "-"}
Catatan: ${obj.catatan || "-"}
Link Foto: ${obj.foto || "-"}
Link Screenshot Spek: ${obj.spekFoto || "-"}

Rekomendasi:
${obj.status === "Siap jual" ? "Unit siap diposting ke katalog.fscomp.id / marketplace." : "Unit perlu ditindaklanjuti sebelum dijual."}`;
}

$("#qcForm").addEventListener("submit", e => {
  e.preventDefault();
  const obj = formDataObj();
  const list = records();
  list.unshift(obj);
  saveRecords(list);
  navigator.clipboard?.writeText(summaryFrom(obj));
  alert("Hasil QC tersimpan. Ringkasan juga dicopy kalau browser mengizinkan.");
  showPage("data");
});
$("#copyDraft").onclick=()=>{
  navigator.clipboard?.writeText(summaryFrom(formDataObj()));
  alert("Draft ringkasan dicopy.");
}
$("#resetForm").onclick=()=>$("#qcForm").reset();

function refreshStats(){
  const list = records();
  $("#statTotal").textContent = list.length;
  $("#statReady").textContent = list.filter(x=>x.status==="Siap jual").length;
  $("#statService").textContent = list.filter(x=>x.status==="Perlu servis").length;
}

function renderData(){
  const list = records();
  const el = $("#qcList");
  if(!list.length){ el.innerHTML = `<div class="panel"><h3>Belum ada data QC</h3><p class="muted">Silakan input dari Form QC.</p></div>`; return; }
  el.innerHTML = list.map((r,i)=>{
    const readyClass = r.status==="Siap jual" ? "ready" : r.status==="Perlu servis" ? "service" : "";
    return `<article class="qc-item">
      <div class="qc-item-head">
        <div>
          <h3>${esc(r.kodeUnit)} — ${esc(r.merek)} ${esc(r.tipe)}</h3>
          <p class="muted">${esc(r.tanggal)} • ${esc(r.lokasi)} • Petugas: ${esc(r.petugas || "-")}</p>
        </div>
        <span class="pill ${readyClass}">${esc(r.status)} • Grade ${esc(r.grade)}</span>
      </div>
      <p>${esc(r.processor)} • ${esc(r.ram)} • ${esc(r.storage)} • ${esc(r.layar)}</p>
      <details>
        <summary>Lihat / copy ringkasan</summary>
        <pre class="summary">${esc(summaryFrom(r))}</pre>
        <div class="actions">
          <button class="secondary" onclick="copyRecord(${i})">Copy Ringkasan</button>
          <button class="danger" onclick="deleteRecord(${i})">Hapus Data Ini</button>
        </div>
      </details>
    </article>`
  }).join("");
}
window.copyRecord = i => { navigator.clipboard?.writeText(summaryFrom(records()[i])); alert("Ringkasan dicopy."); }
window.deleteRecord = i => { const list=records(); list.splice(i,1); saveRecords(list); }

function download(filename, text, type="text/plain"){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], {type}));
  a.download = filename; a.click(); URL.revokeObjectURL(a.href);
}
$("#exportJson").onclick=()=>download("hasil-qc-fscomp.json", JSON.stringify(records(), null, 2), "application/json");
$("#exportCsv").onclick=()=>{
  const list = records();
  if(!list.length) return alert("Belum ada data.");
  const keys = [...new Set(list.flatMap(o=>Object.keys(o)))];
  const csv = [keys.join(",")].concat(list.map(o=>keys.map(k=>`"${String(o[k]??"").replaceAll('"','""')}"`).join(","))).join("\n");
  download("hasil-qc-fscomp.csv", csv, "text/csv");
}
$("#clearData").onclick=()=>{ if(confirm("Hapus semua data QC lokal?")) saveRecords([]); }

$$(".tool-card").forEach(b=>b.onclick=()=>renderTool(b.dataset.tool));
function renderTool(tool){
  const p = $("#toolPanel");
  if(tool==="keyboard") return keyboardTool(p);
  if(tool==="screen") return screenTool(p);
  if(tool==="speaker") return speakerTool(p);
  if(tool==="mic") return micTool(p);
  if(tool==="webcam") return webcamTool(p);
  if(tool==="mouse") return mouseTool(p);
  if(tool==="battery") return batteryTool(p);
  if(tool==="ssd") return ssdTool(p);
  if(tool==="network") return networkTool(p);
  if(tool==="install") return installTool(p);
}

function keyboardTool(p){
  const keys = "Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 PrtSc ` 1 2 3 4 5 6 7 8 9 0 - = Backspace Tab Q W E R T Y U I O P [ ] \\ CapsLock A S D F G H J K L ; ' Enter Shift Z X C V B N M , . / Shift Ctrl Fn Win Alt Space Alt Ctrl ← ↑ ↓ →".split(" ");
  p.innerHTML = `<h3>⌨️ Keyboard Tester</h3><p class="muted">Klik area ini lalu tekan semua tombol. Tombol yang terdeteksi akan berubah warna.</p><div class="keyboard-grid">${keys.map(k=>`<div class="key" data-key="${esc(k.toLowerCase())}">${esc(k)}</div>`).join("")}</div><div class="actions"><button class="secondary" id="clearKeys">Reset</button></div>`;
  const map = {" ":"space","arrowleft":"←","arrowup":"↑","arrowdown":"↓","arrowright":"→","escape":"esc","control":"ctrl"};
  document.onkeydown = e => {
    const k = (map[e.key.toLowerCase()] || e.key).toLowerCase();
    $$(".key").forEach(el=>{ if(el.dataset.key===k) el.classList.add("hit"); });
  };
  $("#clearKeys").onclick=()=>$$(".key").forEach(x=>x.classList.remove("hit"));
}

function screenTool(p){
  p.innerHTML = `<h3>🖥️ LCD / Dead Pixel Tester</h3><p class="muted">Klik warna, layar akan full screen. Tekan ESC / klik layar untuk keluar.</p><div class="color-buttons">${["white","black","red","green","blue","gray"].map(c=>`<button class="secondary swatch" data-color="${c}">${c}</button>`).join("")}</div><div id="screenTest" class="screen-test">Klik / ESC untuk keluar</div>`;
  $$(".swatch").forEach(b=>b.onclick=()=>{
    const st=$("#screenTest"); st.style.background=b.dataset.color; st.style.color=b.dataset.color==="white"?"black":"white"; st.classList.add("active"); st.requestFullscreen?.();
  });
  $("#screenTest").onclick=exitScreen;
  document.onkeydown = e=>{ if(e.key==="Escape") exitScreen(); };
  function exitScreen(){ $("#screenTest")?.classList.remove("active"); document.exitFullscreen?.().catch(()=>{}); }
}

function speakerTool(p){
  p.innerHTML = `<h3>🔊 Speaker Tester</h3><p class="muted">Test sederhana memakai Web Audio API.</p><div class="actions"><button class="primary" id="leftTone">Test Kiri</button><button class="primary" id="rightTone">Test Kanan</button><button class="secondary" id="stereoTone">Test Stereo</button></div>`;
  const tone = pan => {
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const osc = ctx.createOscillator(); const gain = ctx.createGain(); const panner = ctx.createStereoPanner();
    osc.frequency.value=440; gain.gain.value=.2; panner.pan.value=pan; osc.connect(gain).connect(panner).connect(ctx.destination); osc.start(); setTimeout(()=>{osc.stop();ctx.close()},900);
  };
  $("#leftTone").onclick=()=>tone(-1); $("#rightTone").onclick=()=>tone(1); $("#stereoTone").onclick=()=>tone(0);
}

function micTool(p){
  p.innerHTML = `<h3>🎙️ Microphone Tester</h3><p class="muted">Butuh HTTPS. Klik mulai, bicara, lalu stop untuk playback.</p><div class="actions"><button class="primary" id="micStart">Mulai Rekam</button><button class="secondary" id="micStop">Stop</button></div><div id="micResult"></div>`;
  let rec, chunks=[];
  $("#micStart").onclick=async()=>{ const stream=await navigator.mediaDevices.getUserMedia({audio:true}); rec=new MediaRecorder(stream); chunks=[]; rec.ondataavailable=e=>chunks.push(e.data); rec.onstop=()=>{$("#micResult").innerHTML=`<audio controls src="${URL.createObjectURL(new Blob(chunks))}"></audio>`; stream.getTracks().forEach(t=>t.stop());}; rec.start(); };
  $("#micStop").onclick=()=>rec?.stop();
}

function webcamTool(p){
  p.innerHTML = `<h3>📷 Webcam Tester</h3><p class="muted">Butuh HTTPS. Klik mulai untuk membuka kamera.</p><div class="actions"><button class="primary" id="camStart">Mulai Kamera</button><button class="secondary" id="camStop">Stop</button></div><video id="camVideo" autoplay playsinline style="width:100%;max-width:720px;border-radius:18px;margin-top:12px;background:#000"></video>`;
  let stream;
  $("#camStart").onclick=async()=>{ stream=await navigator.mediaDevices.getUserMedia({video:true}); $("#camVideo").srcObject=stream; };
  $("#camStop").onclick=()=>stream?.getTracks().forEach(t=>t.stop());
}

function mouseTool(p){
  p.innerHTML = `<h3>🖱️ Touchpad / Mouse Tester</h3><p class="muted">Gerakkan pointer, klik kiri/kanan, dan scroll di area ini.</p><div class="mouse-area" id="mouseArea">Area test mouse/touchpad</div><p id="mouseLog" class="muted">Belum ada input.</p>`;
  const area=$("#mouseArea"), log=$("#mouseLog");
  area.onmousemove=e=>log.textContent=`Gerak: X ${e.offsetX}, Y ${e.offsetY}`;
  area.onclick=()=>log.textContent="Klik kiri terdeteksi";
  area.oncontextmenu=e=>{e.preventDefault();log.textContent="Klik kanan terdeteksi";};
  area.onwheel=e=>{log.textContent=`Scroll ${e.deltaY>0?"turun":"naik"}`;};
}

function batteryTool(p){
  p.innerHTML = `<h3>🔋 Battery Estimator</h3><div class="formgrid"><label>Persen Awal<input id="batStart" type="number" placeholder="100"></label><label>Persen Akhir<input id="batEnd" type="number" placeholder="90"></label><label>Durasi Menit<input id="batMin" type="number" placeholder="30"></label></div><div class="actions"><button class="primary" id="batCalc">Hitung</button></div><div id="batResult" class="testbox"></div>`;
  $("#batCalc").onclick=()=>{ const s=+$("#batStart").value,e=+$("#batEnd").value,m=+$("#batMin").value; if(!s||!m) return; const drop=s-e; const perHour=(drop/m)*60; let status=perHour<=15?"Normal/irit":perHour<=25?"Sedang":"Boros, perlu catatan"; $("#batResult").innerHTML=`Turun <b>${drop}%</b> dalam ${m} menit.<br>Estimasi turun per jam: <b>${perHour.toFixed(1)}%</b>.<br>Status: <b>${status}</b>`; };
}

function ssdTool(p){
  p.innerHTML = `<h3>💽 SSD Health Helper</h3><p class="muted">Input dari CrystalDiskInfo.</p><div class="formgrid"><label>Health %<input id="ssdPct" type="number" placeholder="98"></label><label>Status CrystalDiskInfo<select id="ssdStatus"><option>Good</option><option>Caution</option><option>Bad</option></select></label><label>Power On Hours<input id="ssdHours" placeholder="1200 jam"></label></div><div class="actions"><button class="primary" id="ssdCheck">Cek Rekomendasi</button></div><div id="ssdResult" class="testbox"></div>`;
  $("#ssdCheck").onclick=()=>{ const pct=+$("#ssdPct").value, st=$("#ssdStatus").value; let rec = (st==="Bad"||pct<70)?"Ganti SSD sebelum dijual":(st==="Caution"||pct<85)?"Bisa dijual hanya dengan catatan jelas / lebih aman ganti SSD":"Layak jual"; $("#ssdResult").innerHTML=`Rekomendasi: <b>${rec}</b>`; };
}

function networkTool(p){
  p.innerHTML = `<h3>🌐 Network Tester</h3><div class="testbox">Status browser: <b>${navigator.onLine ? "Online" : "Offline"}</b><br>User Agent: ${esc(navigator.userAgent)}</div><div class="actions"><button class="secondary" id="reloadNet">Refresh</button></div>`;
  $("#reloadNet").onclick=()=>networkTool(p);
}

function installTool(p){
  const items=["Windows aktif","Driver lengkap","Office terpasang","Browser terpasang","PDF reader","Zoom / Google Meet","WinRAR / 7-Zip","Update Windows diatur","Nama user standar","Wallpaper/branding toko jika perlu"];
  p.innerHTML = `<h3>✅ Install Checklist</h3><div class="checkgrid">${items.map(i=>`<label class="checkitem"><input type="checkbox"> ${i}</label>`).join("")}</div><div class="actions"><button class="secondary" id="copyInstall">Copy Checklist</button></div>`;
  $("#copyInstall").onclick=()=>{ const txt=items.map((i,idx)=>`${p.querySelectorAll("input")[idx].checked?"✅":"⬜"} ${i}`).join("\n"); navigator.clipboard?.writeText(txt); alert("Checklist dicopy."); };
}

buildChecklist(); refreshStats(); renderData();
