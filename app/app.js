"use strict";
/* ===== 小家账本 Family Budget — fully offline, no network requests =====
   Language follows the system on first run (navigator.language); the user can
   override it and the choice is remembered. Country/currency likewise follows
   the system locale and can be changed in the settings bar. Switching currency
   only changes how amounts are displayed — stored numbers are never converted. */
var LS_KEY = "family-budget-v1";
var CATS = {
  expense: [
    {id:"food", zh:"餐饮", en:"Food & dining", idn:"Makanan"},
    {id:"groceries", zh:"买菜日用", en:"Groceries", idn:"Belanja harian"},
    {id:"housing", zh:"房租住房", en:"Housing", idn:"Tempat tinggal"},
    {id:"transport", zh:"交通", en:"Transport", idn:"Transportasi"},
    {id:"kids", zh:"孩子教育", en:"Kids & school", idn:"Anak & sekolah"},
    {id:"health", zh:"医疗健康", en:"Health", idn:"Kesehatan"},
    {id:"fun", zh:"娱乐休闲", en:"Fun", idn:"Hiburan"},
    {id:"bills", zh:"水电通讯", en:"Bills & utilities", idn:"Tagihan & utilitas"},
    {id:"other-exp", zh:"其他支出", en:"Other expense", idn:"Pengeluaran lain"}
  ],
  income: [
    {id:"salary", zh:"工资", en:"Salary", idn:"Gaji"},
    {id:"business", zh:"生意收入", en:"Business", idn:"Usaha"},
    {id:"bonus", zh:"奖金补贴", en:"Bonus", idn:"Bonus"},
    {id:"other-inc", zh:"其他收入", en:"Other income", idn:"Pemasukan lain"}
  ]
};
var MEMBERS = [
  {id:"dad", zh:"爸爸", en:"Dad", idn:"Ayah"},
  {id:"mom", zh:"妈妈", en:"Mom", idn:"Ibu"},
  {id:"family", zh:"全家", en:"Whole family", idn:"Keluarga"}
];
/* Country -> currency + the locale used for all number/currency formatting. */
var COUNTRIES = [
  {cc:"ID", code:"IDR", locale:"id-ID", zh:"印尼", en:"Indonesia", idn:"Indonesia"},
  {cc:"CN", code:"CNY", locale:"zh-CN", zh:"中国", en:"China", idn:"Tiongkok"},
  {cc:"US", code:"USD", locale:"en-US", zh:"美国", en:"United States", idn:"Amerika Serikat"},
  {cc:"SG", code:"SGD", locale:"en-SG", zh:"新加坡", en:"Singapore", idn:"Singapura"},
  {cc:"MY", code:"MYR", locale:"ms-MY", zh:"马来西亚", en:"Malaysia", idn:"Malaysia"},
  {cc:"JP", code:"JPY", locale:"ja-JP", zh:"日本", en:"Japan", idn:"Jepang"},
  {cc:"GB", code:"GBP", locale:"en-GB", zh:"英国", en:"United Kingdom", idn:"Inggris"},
  {cc:"EU", code:"EUR", locale:"de-DE", zh:"欧元区", en:"Eurozone", idn:"Zona Euro"},
  {cc:"AU", code:"AUD", locale:"en-AU", zh:"澳大利亚", en:"Australia", idn:"Australia"},
  {cc:"IN", code:"INR", locale:"en-IN", zh:"印度", en:"India", idn:"India"}
];
var I18N = {
  zh: {appName:"小家账本", appSub:"家庭收支 · 离线可用 · 数据只存本机", navOverview:"总览", navAdd:"记一笔", navList:"明细", navStats:"分类统计", navBudgets:"月度预算",
    balance:"本月结余", income:"本月收入", expense:"本月支出", count:"本月笔数", type:"类型", expense2:"支出", income2:"收入", amount:"金额", category:"分类",
    date:"日期", member:"成员", note:"备注", save:"保存这笔", update:"更新这笔", cancelEdit:"取消编辑", searchPh:"搜索备注或分类…", allCats:"全部分类", allTypes:"全部类型",
    exportCsv:"导出本月 CSV", exportAllCsv:"导出全部 CSV", importCsv:"导入 CSV", confirmDel:"确定要删除这笔记录吗？", confirmImport:"把 CSV 里的记录追加到现有数据中吗？不会覆盖现有记录。", importOk1:"导入完成：新增 ", importOk2:" 笔，跳过 ", importOk3:" 行。", importNone:"没有从这个文件里读到可导入的记录（请确认是本应用导出的 CSV）。", overTitle:"预算超支", cap:"上限", seed:"恢复演示数据", clear:"清空全部数据", budgetHint:"给每个支出分类设一个月度上限，本月花费会自动对比，超支会标红。",
    footer:"小家账本 · 数据保存在浏览器本机 (localStorage)，不联网、不上传。刷新或换设备前请先导出 CSV 备份。",
    thDate:"日期", thCat:"分类", thMember:"成员", thNote:"备注", thAmt:"金额", edit:"编辑", del:"删除", empty:"这个月还没有符合条件的记录，先去记一笔吧。",
    spent:"已花", of:"/", noBudget:"未设预算", overBy:"超支", nearLimit:"接近上限", left:"还剩", catHintExp:"本月暂无支出。", confirmClear:"确定要清空全部记录和预算吗？此操作不可恢复。", confirmSeed:"恢复演示数据会覆盖当前全部记录，确定吗？",
    errAmount:"金额不对：请输入大于 0 的金额（千分位可写 50.000）。", errDate:"请选择日期。", savedOk:"已保存 ✓", savedToMonth:"已保存 ✓ · 这笔记在 {m}，点月份可切换查看", savedOver:"注意：{cat} 已超支 {amt}", importDup:"（其中 {n} 笔与现有记录完全重复，已跳过）", demoNote:"当前是演示数据，不是你的真实账目。", demoStart:"清空并开始记账", memberStats:"按成员支出",
    langLabel:"语言", countryLabel:"国家 / 货币", followSystem:"跟随系统", noConvert:"切换国家只改变币种显示与统计口径，金额不做汇率换算。", totalExp:"本月支出共 "},
  en: {appName:"Family Budget", appSub:"Household money · Works offline · Data stays on this device", navOverview:"Overview", navAdd:"Add", navList:"Transactions", navStats:"Categories", navBudgets:"Budgets",
    balance:"Balance this month", income:"Income this month", expense:"Expenses this month", count:"Records this month", type:"Type", expense2:"Expense", income2:"Income", amount:"Amount", category:"Category",
    date:"Date", member:"Member", note:"Note", save:"Save record", update:"Update record", cancelEdit:"Cancel edit", searchPh:"Search notes or categories…", allCats:"All categories", allTypes:"All types",
    exportCsv:"Export this month (CSV)", exportAllCsv:"Export all (CSV)", importCsv:"Import CSV", confirmDel:"Delete this record?", confirmImport:"Append the records in this CSV to your current data? Nothing is overwritten.", importOk1:"Import done: ", importOk2:" added, ", importOk3:" skipped.", importNone:"No importable records found in that file (expected a CSV exported by this app).", overTitle:"Over budget", cap:"Cap", seed:"Restore demo data", clear:"Clear all data", budgetHint:"Set a monthly cap per expense category; this month's spending is compared automatically and overspending turns red.",
    footer:"Family Budget · Data is stored locally in your browser (localStorage). Nothing is uploaded. Export a CSV before switching devices.",
    thDate:"Date", thCat:"Category", thMember:"Member", thNote:"Note", thAmt:"Amount", edit:"Edit", del:"Delete", empty:"No records match for this month yet. Add your first one above.",
    spent:"Spent", of:"of", noBudget:"No budget set", overBy:"Over by", nearLimit:"Near limit", left:"Left", catHintExp:"No expenses this month.", confirmClear:"Clear ALL records and budgets? This cannot be undone.", confirmSeed:"Restoring demo data will replace all current records. Continue?",
    errAmount:"Amount looks wrong: enter a value above 0 (50,000 or 50000 both work).", errDate:"Please pick a date.", savedOk:"Saved ✓", savedToMonth:"Saved ✓ · recorded in {m}; switch the month above to view it", savedOver:"Heads up: {cat} is over budget by {amt}", importDup:"({n} exact duplicates were skipped)", demoNote:"This is demo data, not your real records.", demoStart:"Clear & start fresh", memberStats:"Spending by member",
    langLabel:"Language", countryLabel:"Country / Currency", followSystem:"Follow system", noConvert:"Changing country only changes the currency shown — amounts are not converted.", totalExp:"Total expenses this month: "},
  id: {appName:"Buku Kas Keluarga", appSub:"Keuangan keluarga · Bisa offline · Data hanya di perangkat ini", navOverview:"Ringkasan", navAdd:"Catat", navList:"Transaksi", navStats:"Kategori", navBudgets:"Anggaran",
    balance:"Saldo bulan ini", income:"Pemasukan bulan ini", expense:"Pengeluaran bulan ini", count:"Transaksi bulan ini", type:"Jenis", expense2:"Pengeluaran", income2:"Pemasukan", amount:"Jumlah", category:"Kategori",
    date:"Tanggal", member:"Anggota", note:"Catatan", save:"Simpan catatan", update:"Perbarui catatan", cancelEdit:"Batal edit", searchPh:"Cari catatan atau kategori…", allCats:"Semua kategori", allTypes:"Semua jenis",
    exportCsv:"Ekspor CSV bulan ini", exportAllCsv:"Ekspor semua CSV", importCsv:"Impor CSV", confirmDel:"Hapus catatan ini?", confirmImport:"Tambahkan catatan dari CSV ini ke data yang ada? Data lama tidak akan ditimpa.", importOk1:"Impor selesai: ", importOk2:" ditambahkan, ", importOk3:" baris dilewati.", importNone:"Tidak ada catatan yang bisa diimpor dari file ini (gunakan CSV hasil ekspor aplikasi ini).", overTitle:"Melebihi anggaran", cap:"Batas", seed:"Pulihkan data demo", clear:"Hapus semua data", budgetHint:"Tetapkan batas bulanan untuk tiap kategori pengeluaran; pengeluaran bulan ini dibandingkan otomatis dan yang melebihi batas ditandai merah.",
    footer:"Buku Kas Keluarga · Data disimpan lokal di browser (localStorage), tidak diunggah. Ekspor CSV sebelum ganti perangkat.",
    thDate:"Tanggal", thCat:"Kategori", thMember:"Anggota", thNote:"Catatan", thAmt:"Jumlah", edit:"Edit", del:"Hapus", empty:"Belum ada catatan yang cocok bulan ini. Tambahkan yang pertama di atas.",
    spent:"Terpakai", of:"dari", noBudget:"Belum ada anggaran", overBy:"Lebih", nearLimit:"Mendekati batas", left:"Sisa", catHintExp:"Belum ada pengeluaran bulan ini.", confirmClear:"Hapus SEMUA catatan dan anggaran? Tindakan ini tidak bisa dibatalkan.", confirmSeed:"Memulihkan data demo akan mengganti semua catatan saat ini. Lanjutkan?",
    errAmount:"Jumlah tidak valid: masukkan angka di atas 0 (ribuan boleh ditulis 50.000).", errDate:"Pilih tanggal terlebih dahulu.", savedOk:"Tersimpan ✓", savedToMonth:"Tersimpan ✓ · tercatat di {m}; ganti bulan di atas untuk melihatnya", savedOver:"Perhatian: {cat} melebihi anggaran sebesar {amt}", importDup:"({n} catatan yang sama persis dilewati)", demoNote:"Ini data demo, bukan catatan asli Anda.", demoStart:"Hapus & mulai mencatat", memberStats:"Pengeluaran per anggota",
    langLabel:"Bahasa", countryLabel:"Negara / Mata uang", followSystem:"Ikuti sistem", noConvert:"Mengganti negara hanya mengubah mata uang yang ditampilkan — jumlah tidak dikonversi.", totalExp:"Total pengeluaran bulan ini: "}
};
var LS_FLAG = LS_KEY + "-init";
var LS_LANG = LS_KEY + "-lang";
var LS_COUNTRY = LS_KEY + "-country";

/* ---- language & country: follow the system unless the user chose otherwise ---- */
function inferLang(){
  var p = String(navigator.language || "en").toLowerCase().split("-")[0];
  if (p === "zh") return "zh";
  if (p === "id" || p === "in") return "id"; /* "in" is the legacy code for Indonesian */
  return "en";
}
var EU_REGIONS = {DE:1,FR:1,IT:1,ES:1,NL:1,BE:1,AT:1,IE:1,PT:1,FI:1,GR:1,LU:1,SK:1,SI:1,EE:1,LV:1,LT:1,MT:1,CY:1,HR:1};
function inferCountry(){
  var parts = String(navigator.language || "").split("-");
  var region = parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "";
  var byRegion = {ID:"ID", CN:"CN", US:"US", SG:"SG", MY:"MY", JP:"JP", GB:"GB", AU:"AU", IN:"IN"};
  if (byRegion[region]) return byRegion[region];
  if (EU_REGIONS[region]) return "EU";
  var byLang = {id:"ID", in:"ID", zh:"CN", ja:"JP", ms:"MY", en:"US"};
  return byLang[parts[0].toLowerCase()] || "ID";
}
function countryByCc(cc){ for (var i=0;i<COUNTRIES.length;i++) if (COUNTRIES[i].cc===cc) return COUNTRIES[i]; return COUNTRIES[0]; }
var langPref = localStorage.getItem(LS_LANG) || "auto";
if (["auto","zh","id","en"].indexOf(langPref) === -1) langPref = "auto";
var lang = langPref === "auto" ? inferLang() : langPref;
var storedCc = localStorage.getItem(LS_COUNTRY);
var countryCode = storedCc && COUNTRIES.some(function(c){ return c.cc === storedCc; }) ? storedCc : inferCountry();
var CUR = countryByCc(countryCode);
var NF_CUR = null, NF_NUM = null, DEC = 0, CUR_SYMBOL = "";
function setupMoney(){
  CUR = countryByCc(countryCode);
  NF_CUR = new Intl.NumberFormat(CUR.locale, {style:"currency", currency:CUR.code});
  DEC = NF_CUR.resolvedOptions().maximumFractionDigits;
  NF_NUM = new Intl.NumberFormat(CUR.locale, {maximumFractionDigits:DEC});
  var parts = NF_CUR.formatToParts(1);
  for (var i=0;i<parts.length;i++) if (parts[i].type === "currency") CUR_SYMBOL = parts[i].value;
}
setupMoney();
function fmt(n){ return NF_CUR.format(n).replace(/[\u00a0\u202f]/g, " "); }
function fmtNum(n){ return NF_NUM.format(n); }
/* Round to the currency's minor unit: 0 dp for IDR/JPY (whole-unit bookkeeping,
   keeps totals exact), 2 dp for USD/CNY/etc. Stored values are plain numbers in
   the CURRENT currency's units; switching country never rescales them. */
function roundAmt(v){ var f = Math.pow(10, DEC); return Math.round(v * f) / f; }

var state = load();
if (!state) {
  // If this browser has run the app before (init flag set) but the data itself is gone or
  // unreadable, start EMPTY — never silently refill demo data over a real user's loss.
  if (localStorage.getItem(LS_FLAG)) { state = {txs:[], budgets:{}, demo:false}; save(); }
  else state = seedData();
}
var curType = "expense";
var editingId = null;
var curMonth = ymOf(new Date());

function ymOf(d){ return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0"); }
function todayStr(){ var d = new Date(); return dstr(d.getFullYear(), d.getMonth()+1, d.getDate()); }
function load(){ try { var s = JSON.parse(localStorage.getItem(LS_KEY)); return (s && s.txs) ? s : null; } catch(e){ return null; } }
function save(){ localStorage.setItem(LS_FLAG, "1"); localStorage.setItem(LS_KEY, JSON.stringify(state)); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function dstr(y,m,day){ return y + "-" + String(m).padStart(2,"0") + "-" + String(day).padStart(2,"0"); }
function seedData(){
  var now = new Date(), y = now.getFullYear(), m = now.getMonth()+1;
  var pm = m === 1 ? 12 : m-1, py = m === 1 ? y-1 : y;
  var txs = [
    {id:uid(), type:"income", cat:"salary", amount:18500000, date:dstr(y,m,1), member:"dad", note:"月工资 Salary"},
    {id:uid(), type:"income", cat:"business", amount:3200000, date:dstr(y,m,6), member:"mom", note:"小店收入 Shop income"},
    {id:uid(), type:"expense", cat:"housing", amount:4500000, date:dstr(y,m,2), member:"family", note:"房租 Rent"},
    {id:uid(), type:"expense", cat:"groceries", amount:685000, date:dstr(y,m,3), member:"mom", note:"超市采购 Supermarket"},
    {id:uid(), type:"expense", cat:"food", amount:235000, date:dstr(y,m,4), member:"family", note:"全家晚餐 Family dinner"},
    {id:uid(), type:"expense", cat:"transport", amount:300000, date:dstr(y,m,5), member:"dad", note:"加油和停车 Fuel & parking"},
    {id:uid(), type:"expense", cat:"kids", amount:1200000, date:dstr(y,m,7), member:"family", note:"孩子学费 School fee"},
    {id:uid(), type:"expense", cat:"bills", amount:890000, date:dstr(y,m,8), member:"dad", note:"电费和网络 Electricity & internet"},
    {id:uid(), type:"expense", cat:"groceries", amount:412000, date:dstr(y,m,10), member:"mom", note:"市场买菜 Market"},
    {id:uid(), type:"expense", cat:"fun", amount:350000, date:dstr(y,m,12), member:"family", note:"周末电影 Weekend movie"},
    {id:uid(), type:"income", cat:"salary", amount:18500000, date:dstr(py,pm,1), member:"dad", note:"月工资 Salary"},
    {id:uid(), type:"expense", cat:"housing", amount:4500000, date:dstr(py,pm,2), member:"family", note:"房租 Rent"},
    {id:uid(), type:"expense", cat:"groceries", amount:930000, date:dstr(py,pm,9), member:"mom", note:"超市采购 Supermarket"},
    {id:uid(), type:"expense", cat:"food", amount:480000, date:dstr(py,pm,15), member:"family", note:"朋友聚餐 Dinner with friends"}
  ];
  var budgets = {food:3000000, groceries:2500000, housing:5000000, transport:1000000, kids:2000000, health:1000000, fun:800000, bills:1200000, "other-exp":500000};
  var s = {txs:txs, budgets:budgets, demo:true};
  localStorage.setItem(LS_FLAG, "1");
  localStorage.setItem(LS_KEY, JSON.stringify(s));
  return s;
}
function t(k){ return I18N[lang][k] || k; }
function pickName(o){ return lang === "zh" ? o.zh : lang === "id" ? o.idn : o.en; }
function catName(type, id){ var list = CATS[type] || []; for (var i=0;i<list.length;i++) if (list[i].id===id) return pickName(list[i]); return id; }
function memberName(id){ for (var i=0;i<MEMBERS.length;i++) if (MEMBERS[i].id===id) return pickName(MEMBERS[i]); return id; }
function monthTxs(){ return state.txs.filter(function(x){ return x.date.slice(0,7) === curMonth; }); }
function validDateStr(s){
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
  if (!m) return false;
  var y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  var dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}
/* Amount parsing is separator-tolerant across locales: users habitually type
   thousand separators ("50.000" in id/de habits, "50,000" in en habits) and both
   must mean fifty thousand, never 50. A single separator followed by exactly
   3 digits is a thousand separator; otherwise it is a decimal separator. When
   both separators appear, the last one is the decimal separator. This is the
   round-2 anti-trap logic, kept locale-independent on purpose: it gives the
   right answer for the id, en and de conventions alike. */
function parseAmount(raw){
  var s = String(raw == null ? "" : raw).trim().replace(/\s+/g, "");
  if (!s || !/^[0-9.,]+$/.test(s)) return NaN;
  var hasDot = s.indexOf(".") !== -1, hasComma = s.indexOf(",") !== -1;
  if (hasDot && hasComma) {
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) s = s.replace(/\./g, "").replace(",", ".");
    else s = s.replace(/,/g, "");
  } else if (hasComma) {
    var cp = s.split(",");
    if (cp.length === 2 && cp[1].length !== 3) s = cp[0] + "." + cp[1];
    else s = s.replace(/,/g, "");
  } else if (hasDot) {
    var dp = s.split(".");
    if (!(dp.length === 2 && dp[1].length !== 3)) s = s.replace(/\./g, "");
  }
  var v = parseFloat(s);
  return isFinite(v) ? v : NaN;
}

function applyI18n(){
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-ph]").forEach(function(el){ el.placeholder = t(el.getAttribute("data-i18n-ph")); });
  document.querySelectorAll(".gloss").forEach(function(el){ el.textContent = lang === "en" ? "" : el.getAttribute("data-gloss"); });
  document.getElementById("amountLabel").textContent = t("amount") + " (" + CUR.code + ")";
  document.getElementById("langSel").value = langPref;
  var cs = document.getElementById("countrySel");
  cs.innerHTML = COUNTRIES.map(function(c){ return '<option value="'+c.cc+'">'+pickName(c)+" · "+c.code+"</option>"; }).join("");
  cs.value = countryCode;
  document.getElementById("fAmount").placeholder = fmtNum(50000);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : lang === "id" ? "id" : "en";
}
function fillSelects(){
  var fc = document.getElementById("fCategory");
  fc.innerHTML = CATS[curType].map(function(c){ return '<option value="'+c.id+'">'+pickName(c)+"</option>"; }).join("");
  var fm = document.getElementById("fMember");
  fm.innerHTML = MEMBERS.map(function(mm){ return '<option value="'+mm.id+'">'+pickName(mm)+"</option>"; }).join("");
  var filter = document.getElementById("filterCat");
  var cur = filter.value;
  var all = CATS.expense.concat(CATS.income);
  filter.innerHTML = '<option value="">'+t("allCats")+"</option>" + all.map(function(c){ return '<option value="'+c.id+'">'+pickName(c)+"</option>"; }).join("");
  filter.value = cur;
}
function render(){
  applyI18n(); fillSelects();
  document.getElementById("monthPicker").value = curMonth;
  var txs = monthTxs();
  var inc = 0, exp = 0;
  txs.forEach(function(x){ if (x.type==="income") inc += x.amount; else exp += x.amount; });
  document.getElementById("sumIncome").textContent = fmt(inc);
  document.getElementById("sumExpense").textContent = fmt(exp);
  document.getElementById("sumBalance").textContent = fmt(inc - exp);
  document.getElementById("sumCount").textContent = txs.length;
  renderList(txs); renderStats(txs, exp); renderBudgets(txs); renderOverAlert(txs); renderDemoBanner();
}
function renderDemoBanner(){
  var el = document.getElementById("demoBanner");
  if (!el) return;
  if (state.demo && state.txs.length) {
    document.getElementById("demoNote").textContent = "👀 " + t("demoNote");
    document.getElementById("demoStartBtn").textContent = t("demoStart");
    el.style.display = "";
  } else el.style.display = "none";
}
function renderOverAlert(txs){
  var spent = {};
  txs.forEach(function(x){ if (x.type==="expense") spent[x.cat] = (spent[x.cat]||0) + x.amount; });
  var over = [];
  CATS.expense.forEach(function(c){
    var cap = state.budgets[c.id] || 0;
    if (cap && (spent[c.id]||0) > cap) over.push(catName("expense", c.id) + " " + t("overBy") + " " + fmt(spent[c.id]-cap));
  });
  var el = document.getElementById("overAlert");
  if (!over.length){ el.style.display = "none"; el.textContent = ""; return; }
  el.style.display = "";
  el.textContent = "⚠ " + t("overTitle") + (lang==="zh" ? "：" : ": ") + over.join(" · ");
}
function renderList(txs){
  var q = document.getElementById("q").value.trim().toLowerCase();
  var fc = document.getElementById("filterCat").value;
  var ft = document.getElementById("filterType").value;
  var rows = txs.filter(function(x){
    if (fc && x.cat !== fc) return false;
    if (ft && x.type !== ft) return false;
    if (q && (x.note + " " + catName(x.type, x.cat)).toLowerCase().indexOf(q) === -1) return false;
    return true;
  }).sort(function(a,b){ return a.date < b.date ? 1 : -1; });
  var wrap = document.getElementById("txWrap");
  if (!rows.length){ wrap.innerHTML = '<div class="empty">'+t("empty")+"</div>"; return; }
  var html = "<table><thead><tr><th>"+t("thDate")+"</th><th>"+t("thCat")+"</th><th class='hide-m'>"+t("thMember")+"</th><th>"+t("thNote")+"</th><th class='amt'>"+t("thAmt")+"</th><th></th></tr></thead><tbody>";
  rows.forEach(function(x){
    html += "<tr><td>"+x.date.slice(5)+"</td><td><span class='tag'>"+catName(x.type,x.cat)+"</span></td><td class='hide-m'>"+memberName(x.member)+"</td><td>"+escapeHtml(x.note||"")+"</td>"+
      "<td class='amt "+(x.type==="income"?"inc":"exp")+"'>"+(x.type==="income"?"+":"−")+" "+fmt(x.amount)+"</td>"+
      "<td class='rowbtns'><button class='iconbtn' data-edit='"+x.id+"'>"+t("edit")+"</button><button class='iconbtn del' data-del='"+x.id+"'>"+t("del")+"</button></td></tr>";
  });
  wrap.innerHTML = html + "</tbody></table>";
  wrap.querySelectorAll("[data-del]").forEach(function(b){ b.addEventListener("click", function(){
    if (!confirm(t("confirmDel"))) return;
    state.txs = state.txs.filter(function(x){ return x.id !== b.getAttribute("data-del"); });
    if (editingId === b.getAttribute("data-del")) cancelEdit();
    save(); render();
  });});
  wrap.querySelectorAll("[data-edit]").forEach(function(b){ b.addEventListener("click", function(){ startEdit(b.getAttribute("data-edit")); }); });
}
function renderStats(txs, totalExp){
  var byCat = {};
  txs.forEach(function(x){ if (x.type==="expense") byCat[x.cat] = (byCat[x.cat]||0) + x.amount; });
  var keys = Object.keys(byCat).sort(function(a,b){ return byCat[b]-byCat[a]; });
  var wrap = document.getElementById("catBars");
  var mw = document.getElementById("memberBars");
  if (!keys.length){ wrap.innerHTML = '<div class="empty">'+t("catHintExp")+"</div>"; document.getElementById("catHint").textContent=""; if (mw) mw.innerHTML=""; return; }
  var max = byCat[keys[0]];
  wrap.innerHTML = keys.map(function(k){
    var pct = totalExp ? Math.round(byCat[k]/totalExp*100) : 0;
    return "<div class='bar-row'><span>"+catName("expense",k)+"</span><div class='bar-track'><div class='bar-fill' style='width:"+Math.round(byCat[k]/max*100)+"%'></div></div><span class='num'>"+fmt(byCat[k])+" · "+pct+"%</span></div>";
  }).join("");
  document.getElementById("catHint").textContent = t("totalExp") + fmt(totalExp);
  if (mw) {
    var byMem = {};
    txs.forEach(function(x){ if (x.type==="expense") byMem[x.member] = (byMem[x.member]||0) + x.amount; });
    var mkeys = Object.keys(byMem).sort(function(a,b){ return byMem[b]-byMem[a]; });
    var mmax = byMem[mkeys[0]];
    mw.innerHTML = "<h3 class='sub-h'>"+t("memberStats")+"</h3>" + mkeys.map(function(k){
      var pct = totalExp ? Math.round(byMem[k]/totalExp*100) : 0;
      return "<div class='bar-row'><span>"+memberName(k)+"</span><div class='bar-track'><div class='bar-fill mem' style='width:"+Math.round(byMem[k]/mmax*100)+"%'></div></div><span class='num'>"+fmt(byMem[k])+" · "+pct+"%</span></div>";
    }).join("");
  }
}
function renderBudgets(txs){
  var spent = {};
  txs.forEach(function(x){ if (x.type==="expense") spent[x.cat] = (spent[x.cat]||0) + x.amount; });
  var wrap = document.getElementById("budgetRows");
  wrap.innerHTML = CATS.expense.map(function(c){
    var cap = state.budgets[c.id] || 0;
    var used = spent[c.id] || 0;
    var pct = cap ? Math.min(100, Math.round(used/cap*100)) : 0;
    var status;
    if (!cap) status = "<span style='color:var(--muted)'>"+t("noBudget")+"</span>";
    else if (used > cap) status = "<span class='over'>"+t("overBy")+" "+fmt(used-cap)+"</span>";
    else if (used >= cap * 0.8) status = "<span class='warn'>"+t("nearLimit")+" · "+t("left")+" "+fmt(cap-used)+"</span>";
    else status = "<span class='ok'>"+t("left")+" "+fmt(cap-used)+"</span>";
    return "<div class='budget-row'><div class='budget-head'><span class='budget-name'>"+pickName(c)+"</span>"+status+"</div>"+
      "<div class='bar-track'><div class='bar-fill' style='width:"+pct+"%;"+(used>cap&&cap?"background:var(--red)":(cap&&used>=cap*0.8?"background:var(--amber)":""))+"'></div></div>"+
      "<div class='budget-meta'><span>"+t("spent")+" "+fmt(used)+"</span><span class='budget-cap'>"+t("cap")+" "+CUR_SYMBOL+" <input type='text' inputmode='decimal' data-budget='"+c.id+"' value='"+(cap?fmtNum(cap):"")+"' placeholder='0'></span></div></div>";
  }).join("");
  wrap.querySelectorAll("[data-budget]").forEach(function(inp){ inp.addEventListener("change", function(){
    var v = parseAmount(inp.value);
    v = isNaN(v) || v < 0 ? 0 : roundAmt(v);
    state.budgets[inp.getAttribute("data-budget")] = v;
    save(); render();
  });});
}
function escapeHtml(s){ return s.replace(/[&<>"']/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]; }); }
function setType(type){
  curType = type;
  document.getElementById("segExpense").className = type==="expense" ? "on-expense" : "";
  document.getElementById("segIncome").className = type==="income" ? "on-income" : "";
  fillSelects();
}
function startEdit(id){
  var x = null;
  state.txs.forEach(function(tx){ if (tx.id===id) x = tx; });
  if (!x) return;
  editingId = id;
  setType(x.type);
  document.getElementById("fAmount").value = fmtNum(x.amount);
  document.getElementById("fCategory").value = x.cat;
  document.getElementById("fDate").value = x.date;
  document.getElementById("fMember").value = x.member;
  document.getElementById("fNote").value = x.note || "";
  document.getElementById("submitBtn").textContent = t("update");
  document.getElementById("cancelEdit").style.display = "";
  document.getElementById("add").scrollIntoView({behavior:"smooth"});
}
function cancelEdit(){
  editingId = null;
  document.getElementById("addForm").reset();
  document.getElementById("fDate").value = todayStr();
  document.getElementById("submitBtn").textContent = t("save");
  document.getElementById("cancelEdit").style.display = "none";
}
function toCsv(list){
  /* Amounts are written as plain numbers (dot decimal, no grouping) so the file
     stays machine-readable in every locale; the header names the currency the
     amounts are denominated in. Import accepts any of this app's headers. */
  var lines = ["date,type,category,member,amount_" + CUR.code.toLowerCase() + ",note"];
  list.forEach(function(x){
    lines.push([x.date, x.type, catName(x.type,x.cat), memberName(x.member), x.amount, '"' + String(x.note||"").replace(/"/g,'""') + '"'].join(","));
  });
  return lines.join("\n");
}
function catIdByName(type, name){
  var list = CATS[type] || [];
  for (var i=0;i<list.length;i++) if (list[i].zh===name || list[i].en===name || list[i].idn===name) return list[i].id;
  return null;
}
function memberIdByName(name){
  for (var i=0;i<MEMBERS.length;i++) if (MEMBERS[i].zh===name || MEMBERS[i].en===name || MEMBERS[i].idn===name) return MEMBERS[i].id;
  return "family";
}
function parseImportLine(line){
  var m = line.match(/^(\d{4}-\d{2}-\d{2}),(income|expense),([^,]*),([^,]*),(\d+(?:\.\d+)?),"((?:[^"]|"")*)"\s*$/);
  var date, type, catIn, memIn, amount, note;
  if (m){ date=m[1]; type=m[2]; catIn=m[3]; memIn=m[4]; amount=parseFloat(m[5]); note=m[6].replace(/""/g, '"'); }
  else {
    var parts = line.split(",");
    if (parts.length < 6) return null;
    date=parts[0].trim(); type=parts[1].trim(); catIn=parts[2].trim(); memIn=parts[3].trim();
    amount=parseFloat(parts[4]); note=parts.slice(5).join(",").replace(/^"|"$/g, "");
  }
  // Shared validation for BOTH parse paths (the strict-regex path used to skip these
  // checks, which let a "2026-13-45" ghost record and Rp 0 records in).
  if (!validDateStr(date)) return null;
  if (type !== "income" && type !== "expense") return null;
  if (!amount || isNaN(amount)) return null;
  amount = roundAmt(amount);
  if (amount <= 0) return null;
  return {id:uid(), type:type, cat:catIdByName(type, catIn) || (type==="income" ? "other-inc" : "other-exp"),
    amount:amount, date:date, member:memberIdByName(memIn), note:note};
}
function importCsvText(text){
  var lines = String(text || "").replace(/^﻿/, "").split(/\r?\n/);
  var recs = [], skipped = 0;
  lines.forEach(function(line, idx){
    if (!line.trim()) return;
    if (idx === 0 && line.indexOf("date,") === 0) return;
    var rec = parseImportLine(line);
    if (rec) recs.push(rec); else skipped++;
  });
  if (!recs.length){ alert(t("importNone")); return; }
  if (!confirm(t("confirmImport"))) return;
  // Dedupe: importing the same backup twice (the classic restore slip) must not
  // double the books. Exact matches on all six fields are skipped and reported.
  var keyOf = function(x){ return [x.date, x.type, x.cat, x.member, x.amount, x.note || ""].join("|"); };
  var seen = {};
  state.txs.forEach(function(x){ seen[keyOf(x)] = true; });
  var added = 0, dups = 0;
  recs.forEach(function(r){
    var k = keyOf(r);
    if (seen[k]) { dups++; return; }
    seen[k] = true; state.txs.push(r); added++;
  });
  if (added) state.demo = false;
  save(); render();
  alert(t("importOk1") + added + t("importOk2") + skipped + t("importOk3") + (dups ? " " + t("importDup").replace("{n}", dups) : ""));
}
function download(name, text){
  var blob = new Blob(["\ufeff" + text], {type:"text/csv;charset=utf-8"});
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(a.href); }, 500);
}

/* events */
document.getElementById("segExpense").addEventListener("click", function(){ setType("expense"); });
document.getElementById("segIncome").addEventListener("click", function(){ setType("income"); });
document.getElementById("langSel").addEventListener("change", function(){
  langPref = this.value;
  localStorage.setItem(LS_LANG, langPref);
  lang = langPref === "auto" ? inferLang() : langPref;
  render();
});
document.getElementById("countrySel").addEventListener("change", function(){
  countryCode = this.value;
  localStorage.setItem(LS_COUNTRY, countryCode);
  setupMoney();
  render();
});
function showSaveHint(rec){
  var el = document.getElementById("saveHint");
  if (!el) return;
  var savedMonth = rec.date.slice(0,7);
  var msg = (savedMonth === curMonth) ? t("savedOk") : t("savedToMonth").replace("{m}", savedMonth);
  if (rec.type === "expense") {
    var cap = state.budgets[rec.cat] || 0;
    if (cap) {
      var spent = 0;
      state.txs.forEach(function(x){ if (x.type==="expense" && x.cat===rec.cat && x.date.slice(0,7)===savedMonth) spent += x.amount; });
      if (spent > cap) msg += " · " + t("savedOver").replace("{cat}", catName("expense", rec.cat)).replace("{amt}", fmt(spent - cap));
    }
  }
  el.textContent = msg;
  el.style.display = "";
}
function hideSaveHint(){ var el = document.getElementById("saveHint"); if (el) { el.style.display = "none"; el.textContent = ""; } }
document.getElementById("addForm").addEventListener("submit", function(e){
  e.preventDefault();
  var errEl = document.getElementById("formError");
  var amount = parseAmount(document.getElementById("fAmount").value);
  var date = document.getElementById("fDate").value;
  function fail(msg, field){ errEl.textContent = msg; errEl.style.display = ""; field.focus(); }
  if (isNaN(amount) || roundAmt(amount) <= 0) { fail(t("errAmount"), document.getElementById("fAmount")); return; }
  if (!validDateStr(date)) { fail(t("errDate"), document.getElementById("fDate")); return; }
  errEl.style.display = "none"; errEl.textContent = "";
  var rec = {type:curType, amount:roundAmt(amount), cat:document.getElementById("fCategory").value,
    date:date, member:document.getElementById("fMember").value, note:document.getElementById("fNote").value.trim()};
  var wasEditing = !!editingId;
  if (wasEditing){
    state.txs.forEach(function(x){ if (x.id===editingId) Object.assign(x, rec); });
    cancelEdit();
  } else {
    rec.id = uid(); state.txs.push(rec);
    state.demo = false;
    document.getElementById("addForm").reset();
    document.getElementById("fDate").value = todayStr();
  }
  // Stay on the month the user is viewing: yanking the whole view to the record's
  // month after a backdated entry reads like the app "jumped away" (round-2 finding).
  save(); render();
  showSaveHint(rec);
});
document.getElementById("fAmount").addEventListener("blur", function(){
  var v = parseAmount(this.value);
  if (!isNaN(v) && roundAmt(v) > 0) this.value = fmtNum(roundAmt(v));
});
document.getElementById("cancelEdit").addEventListener("click", cancelEdit);
document.getElementById("monthPicker").addEventListener("change", function(e){ if (e.target.value) { curMonth = e.target.value; hideSaveHint(); render(); } });
document.getElementById("prevMonth").addEventListener("click", function(){ shiftMonth(-1); });
document.getElementById("nextMonth").addEventListener("click", function(){ shiftMonth(1); });
function shiftMonth(delta){
  var parts = curMonth.split("-");
  var d = new Date(parseInt(parts[0],10), parseInt(parts[1],10)-1+delta, 1);
  curMonth = ymOf(d); hideSaveHint(); render();
}
["q","filterCat","filterType"].forEach(function(id){
  document.getElementById(id).addEventListener("input", function(){ renderList(monthTxs()); });
  document.getElementById(id).addEventListener("change", function(){ renderList(monthTxs()); });
});
document.getElementById("exportCsv").addEventListener("click", function(){ download("family-budget-" + curMonth + ".csv", toCsv(monthTxs())); });
document.getElementById("exportAllCsv").addEventListener("click", function(){ download("family-budget-all.csv", toCsv(state.txs)); });
document.getElementById("importBtn").addEventListener("click", function(){ document.getElementById("importFile").click(); });
document.getElementById("importFile").addEventListener("change", function(e){
  var f = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!f) return;
  var reader = new FileReader();
  reader.onload = function(){ importCsvText(reader.result); };
  reader.readAsText(f);
});
document.getElementById("clearBtn").addEventListener("click", function(){
  if (confirm(t("confirmClear"))){ state = {txs:[], budgets:{}, demo:false}; save(); cancelEdit(); hideSaveHint(); render(); }
});
document.getElementById("demoStartBtn").addEventListener("click", function(){ document.getElementById("clearBtn").click(); });
document.getElementById("seedBtn").addEventListener("click", function(){
  if (confirm(t("confirmSeed"))){ state = seedData(); cancelEdit(); render(); }
});
document.querySelectorAll("#tabs a").forEach(function(a){ a.addEventListener("click", function(){
  document.querySelectorAll("#tabs a").forEach(function(x){ x.classList.remove("active"); });
  a.classList.add("active");
});});

/* init */
document.getElementById("fDate").value = todayStr();
setType("expense");
render();
