var db = null;
var terkonfigurasi = SUPABASE_URL.indexOf("ISI_") === -1 && SUPABASE_KEY.indexOf("ISI_") === -1;
if (terkonfigurasi && window.supabase) {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

// ===== State =====
var transaksi = [];
var idEdit = null;      // null = mode tambah, angka = mode edit
var sortKey = "";
var sortAsc = true;
var sedangProses = false;

function $(id){ return document.getElementById(id); }
function rp(n){ return "Rp" + Math.round(n).toLocaleString("id-ID"); }
function setStatus(pesan, error){
  var s = $("status");
  s.textContent = pesan || "";
  s.className = error ? "error" : "";
}
function tanggal(iso){
  if (!iso) return "–";
  var d = new Date(iso);
  if (isNaN(d.getTime())) return "–";
  return d.toLocaleDateString("id-ID", {day:"2-digit", month:"short", year:"numeric"}) + " " +
         d.toLocaleTimeString("id-ID", {hour:"2-digit", minute:"2-digit"});
}

// Fitur 1: hitung diskon (percabangan if-else)
function hitungDiskon(jumlah){
  var persen;
  if (jumlah >= 10) { persen = 10; }
  else if (jumlah >= 5) { persen = 5; }
  else { persen = 0; }
  return persen;
}

// ===== Akses database (Supabase) =====
async function muat(){
  if (!db){
    setStatus("Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_KEY di config.js.", true);
    render();
    return;
  }
  setStatus("Memuat data…");
  try{
    var res = await db.from("transaksi").select("*").order("id", {ascending:true});
    if (res.error){ setStatus("Gagal memuat: " + res.error.message, true); return; }
    transaksi = res.data || [];
    for (var i = 0; i < transaksi.length; i++){
      transaksi[i].harga = Number(transaksi[i].harga);
      transaksi[i].total = Number(transaksi[i].total);
    }
    setStatus("");
    render();
  }catch(e){
    setStatus("Gagal memuat: periksa koneksi internet Anda.", true);
  }
}

function bangunData(nama, kategori, harga, jumlah){
  var persen = hitungDiskon(jumlah);
  var total = harga * jumlah * (1 - persen/100);
  return {nama:nama, kategori:kategori, harga:harga, jumlah:jumlah, diskon:persen, total:total};
}

// Fitur 2: tambah, ubah, hapus
async function simpanData(nama, kategori, harga, jumlah){
  if (!db){ $("err").textContent = "Supabase belum dikonfigurasi."; return; }
  var data = bangunData(nama, kategori, harga, jumlah);
  sedangProses = true; $("btnSimpan").disabled = true;
  try{
    var res;
    if (idEdit === null){ res = await db.from("transaksi").insert(data); }
    else { res = await db.from("transaksi").update(data).eq("id", idEdit); }
    if (res.error){ $("err").textContent = "Gagal menyimpan: " + res.error.message; return; }
    $("err").textContent = "";
    keluarModeEdit();
    await muat();
  }catch(e){
    $("err").textContent = "Gagal menyimpan: periksa koneksi internet Anda.";
  }finally{
    sedangProses = false; $("btnSimpan").disabled = false;
  }
}

async function hapus(id){
  if (!db) return;
  try{
    var res = await db.from("transaksi").delete().eq("id", id);
    if (res.error){ setStatus("Gagal menghapus: " + res.error.message, true); return; }
    if (idEdit === id) keluarModeEdit();
    await muat();
  }catch(e){
    setStatus("Gagal menghapus: periksa koneksi internet Anda.", true);
  }
}

// ===== Mode edit =====
function masukModeEdit(id){
  var t = null;
  for (var i = 0; i < transaksi.length; i++){ if (transaksi[i].id === id){ t = transaksi[i]; break; } }
  if (!t) return;
  idEdit = id;
  $("nama").value = t.nama;
  $("kategori").value = t.kategori;
  $("harga").value = t.harga;
  $("jumlah").value = t.jumlah;
  $("judulForm").textContent = "Edit Transaksi";
  $("btnSimpan").textContent = "Perbarui";
  $("btnBatal").style.display = "";
  $("kartuForm").classList.add("editmode");
  $("err").textContent = "";
  $("kartuForm").scrollIntoView({behavior:"smooth", block:"center"});
  $("nama").focus();
}
function keluarModeEdit(){
  idEdit = null;
  $("nama").value = ""; $("harga").value = ""; $("jumlah").value = 1;
  $("judulForm").textContent = "Transaksi Baru";
  $("btnSimpan").textContent = "Simpan";
  $("btnBatal").style.display = "none";
  $("kartuForm").classList.remove("editmode");
}

// ===== Tampilan =====
function dataTampil(){
  var kata = $("cari").value.toLowerCase().trim();
  var kat = $("filter").value;
  var hasil = [];
  for (var i = 0; i < transaksi.length; i++){
    var t = transaksi[i];
    if (kat !== "" && t.kategori !== kat) continue;
    if (kata !== "" && t.nama.toLowerCase().indexOf(kata) === -1) continue;
    hasil.push(t);
  }
  if (sortKey !== ""){
    hasil.sort(function(a, b){
      var x = a[sortKey], y = b[sortKey];
      if (typeof x === "string") { x = x.toLowerCase(); y = String(y).toLowerCase(); }
      if (x < y) return sortAsc ? -1 : 1;
      if (x > y) return sortAsc ? 1 : -1;
      return 0;
    });
  }
  return hasil;
}

function gambarBar(wadah, peta, maksItem){
  var kunci = Object.keys(peta).sort(function(a, b){ return peta[b].total - peta[a].total; });
  wadah.innerHTML = "";
  if (kunci.length === 0){ wadah.innerHTML = '<div class="empty">Belum ada data.</div>'; return; }
  var puncak = peta[kunci[0]].total || 1;
  for (var r = 0; r < kunci.length && r < maksItem; r++){
    var row = document.createElement("div"); row.className = "bar";
    row.innerHTML = '<span></span><div class="track"><div class="fill"></div></div><span></span>';
    row.children[0].textContent = peta[kunci[r]].label;
    row.children[1].children[0].style.width = (peta[kunci[r]].total / puncak * 100) + "%";
    row.children[2].textContent = rp(peta[kunci[r]].total);
    wadah.appendChild(row);
  }
}

// Fitur 3: tabel, ringkasan, rekap (perulangan for)
function render(){
  var tampilData = dataTampil();
  var tb = $("tbody");
  tb.innerHTML = "";

  for (var i = 0; i < tampilData.length; i++){
    var t = tampilData[i];
    var tr = document.createElement("tr");
    var cells = [i+1, t.nama, t.kategori, rp(t.harga), t.jumlah, null, rp(t.total), tanggal(t.created_at)];
    for (var c = 0; c < cells.length; c++){
      var td = document.createElement("td");
      if (c === 5){
        if (t.diskon > 0){ var b = document.createElement("span"); b.className = "badge"; b.textContent = t.diskon + "%"; td.appendChild(b); }
        else { td.textContent = "–"; }
      } else { td.textContent = cells[c]; }
      tr.appendChild(td);
    }
    var tdx = document.createElement("td");
    var be = document.createElement("button"); be.className = "edit"; be.type = "button";
    be.textContent = "Edit"; be.setAttribute("data-aksi", "edit"); be.setAttribute("data-id", t.id);
    var bh = document.createElement("button"); bh.className = "alt"; bh.type = "button";
    bh.textContent = "Hapus"; bh.setAttribute("data-aksi", "hapus"); bh.setAttribute("data-id", t.id);
    tdx.appendChild(be); tdx.appendChild(bh); tr.appendChild(tdx);
    tb.appendChild(tr);
  }
  if (tampilData.length === 0){
    tb.innerHTML = '<tr><td colspan="9" class="empty">Belum ada transaksi yang cocok.</td></tr>';
  }

  // indikator urutan pada judul kolom
  var ths = document.querySelectorAll("th[data-sort]");
  for (var h = 0; h < ths.length; h++){
    var panah = ths[h].querySelector(".arrow");
    panah.textContent = ths[h].getAttribute("data-sort") === sortKey ? (sortAsc ? "▲" : "▼") : "";
  }

  // statistik (seluruh data)
  var totalPendapatan = 0, totalItem = 0, n = transaksi.length, maks = 0;
  for (var j = 0; j < n; j++){
    totalPendapatan += transaksi[j].total;
    totalItem += transaksi[j].jumlah;
    if (transaksi[j].total > maks) maks = transaksi[j].total;
  }
  var rata = n > 0 ? totalPendapatan / n : 0;
  var data = [["Total pendapatan", rp(totalPendapatan)],["Transaksi", n],["Barang terjual", totalItem],["Rata-rata", rp(rata)],["Terbesar", rp(maks)]];
  var st = $("stats"); st.innerHTML = "";
  for (var s = 0; s < data.length; s++){
    var d = document.createElement("div"); d.className = "stat";
    d.innerHTML = "<small></small><b></b>";
    d.children[0].textContent = data[s][0]; d.children[1].textContent = data[s][1];
    st.appendChild(d);
  }

  // rekap per barang (huruf besar/kecil dianggap sama) dan per kategori
  var rekapBarang = {}, rekapKat = {};
  for (var m = 0; m < n; m++){
    var nm = transaksi[m].nama.trim();
    var kb = nm.toLowerCase();
    if (!rekapBarang[kb]) rekapBarang[kb] = {label:nm, total:0};
    rekapBarang[kb].total += transaksi[m].total;
    var kk = transaksi[m].kategori || "Lainnya";
    if (!rekapKat[kk]) rekapKat[kk] = {label:kk, total:0};
    rekapKat[kk].total += transaksi[m].total;
  }
  gambarBar($("rekap"), rekapBarang, 6);
  gambarBar($("rekapKat"), rekapKat, 6);
}

// ===== Ekspor CSV =====
function amanCsv(v){
  var s = String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // cegah formula injection di Excel
  return '"' + s.replace(/"/g, '""') + '"';
}
function eksporCsv(){
  var tampilData = dataTampil();
  if (tampilData.length === 0){ setStatus("Tidak ada data untuk diekspor.", true); return; }
  var baris = [["No","Barang","Kategori","Harga","Jumlah","Diskon (%)","Total","Tanggal"].join(",")];
  for (var i = 0; i < tampilData.length; i++){
    var t = tampilData[i];
    baris.push([i+1, amanCsv(t.nama), amanCsv(t.kategori), t.harga, t.jumlah, t.diskon, t.total, amanCsv(tanggal(t.created_at))].join(","));
  }
  var blob = new Blob(["\uFEFF" + baris.join("\r\n")], {type:"text/csv;charset=utf-8;"});
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url; a.download = "penjualan.csv";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  setStatus("");
}

// ===== Event =====
$("form").addEventListener("submit", function(e){
  e.preventDefault();
  if (sedangProses) return;
  var nama = $("nama").value.trim();
  var kategori = $("kategori").value;
  var harga = Number($("harga").value);
  var jumlah = parseInt($("jumlah").value, 10);
  var err = $("err");
  if (nama === ""){ err.textContent = "Nama barang wajib diisi."; return; }
  if (!(harga > 0)){ err.textContent = "Harga harus lebih dari 0."; return; }
  if (!(jumlah >= 1)){ err.textContent = "Jumlah minimal 1."; return; }
  err.textContent = "";
  simpanData(nama, kategori, harga, jumlah);
});
$("btnBatal").onclick = function(){ keluarModeEdit(); $("err").textContent = ""; };
$("cari").addEventListener("input", render);
$("filter").addEventListener("change", render);
$("csv").onclick = eksporCsv;

// Urutkan saat judul kolom diklik
document.querySelector("thead").addEventListener("click", function(e){
  var th = e.target.closest("th[data-sort]");
  if (!th) return;
  var k = th.getAttribute("data-sort");
  if (sortKey === k){ sortAsc = !sortAsc; } else { sortKey = k; sortAsc = true; }
  render();
});

// Edit / hapus per baris (event delegation). Hapus perlu klik 2x (tanpa confirm()).
var hapusTimer = null, hapusTombol = null;
$("tbody").addEventListener("click", function(e){
  var b = e.target.closest("button[data-aksi]");
  if (!b) return;
  var id = Number(b.getAttribute("data-id"));
  if (b.getAttribute("data-aksi") === "edit"){ masukModeEdit(id); return; }
  if (hapusTombol === b){
    clearTimeout(hapusTimer); hapusTombol = null;
    hapus(id);
  } else {
    if (hapusTombol){ hapusTombol.textContent = "Hapus"; }
    clearTimeout(hapusTimer);
    hapusTombol = b; b.textContent = "Yakin?";
    hapusTimer = setTimeout(function(){ if (hapusTombol){ hapusTombol.textContent = "Hapus"; hapusTombol = null; } }, 3000);
  }
});

// Data contoh (satu kali insert untuk banyak baris)
$("contoh").onclick = async function(){
  if (!db){ setStatus("Supabase belum dikonfigurasi.", true); return; }
  var contoh = [["Kopi Susu","Minuman",18000,3],["Roti Bakar","Makanan",15000,6],["Buku Tulis","Alat Tulis",5000,12],["Teh Botol","Minuman",6000,10],["Pulpen","Alat Tulis",3000,5]];
  var rows = [];
  for (var i = 0; i < contoh.length; i++){ var c = contoh[i]; rows.push(bangunData(c[0], c[1], c[2], c[3])); }
  this.disabled = true;
  try{
    var res = await db.from("transaksi").insert(rows);
    if (res.error){ setStatus("Gagal menambah data contoh: " + res.error.message, true); }
    else { await muat(); }
  }catch(e){
    setStatus("Gagal menambah data contoh: periksa koneksi internet Anda.", true);
  }
  this.disabled = false;
};

// Mode gelap / terang
function efektifGelap(){
  var t = document.documentElement.getAttribute("data-theme");
  if (t) return t === "dark";
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function labelTema(){ $("tema").textContent = efektifGelap() ? "Mode terang" : "Mode gelap"; }
$("tema").onclick = function(){
  var baru = efektifGelap() ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", baru);
  try{ localStorage.setItem("tema_penjualan", baru); }catch(e){}
  labelTema();
};
try{ var tersimpan = localStorage.getItem("tema_penjualan"); if (tersimpan){ document.documentElement.setAttribute("data-theme", tersimpan); } }catch(e){}
labelTema();

muat();
