(() => {
const PAGE=window.POP_PAGE||{},TL=window.POP_TL||{},D=document,$=s=>D.getElementById(s),$$=s=>D.querySelectorAll(s);
const THEMES = ["dark", "light", "kagit"];
const UI_THEMES = ["light", "dark", "contrast"];
const THEME_KEY = "popustomat_gorunum";
const TM=Object.assign({},{"dark":"#161717","light":"#ffffff","kagit":"#f7f5f0"},{light:"#f3f1eb",dark:"#111214",contrast:"#ffffff"}),themeBtn=$("theme-btn"),img=$("pdp-main-img"),sw=$("theme-sw");
window.POP_TL=TL;window.POP_PAGE=PAGE;
const isLight = (th) => th === "light" || th === "kagit";
const norm=v=>v==="raf"?"kagit":(v==="crna"||v==="grafit")?"dark":(v==="contrast"||THEMES.includes(v))?v:"";
if(sw)sw.innerHTML=UI_THEMES.map(x=>'<button type="button" class="theme-opt" data-theme-pick="'+x+'" aria-label="'+(TL[x]||x)+'">'+(TL[x]||x)+'</button>').join("");
let theme="light";
try{
const x=norm(localStorage.getItem(THEME_KEY)||localStorage.getItem("popustomat_kuhinja_theme"));
if(x)theme=x;
if(localStorage.getItem("popustomat_daha_net")==="1"&&theme!=="dark")theme="contrast";
}catch(_){}
const apply=th=>{
theme=norm(th)||"light";
D.documentElement.dataset.theme=theme;
D.documentElement.setAttribute("data-contrast",theme==="contrast"?"high":"normal");
const m=D.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",TM[theme]||TM.light);
if(themeBtn){themeBtn.textContent=TL[theme]||theme;themeBtn.dataset.activeTheme=theme;}
$$("[data-theme-pick]").forEach(b=>{const p=b.dataset.themePick;const on=p===theme||(theme==="kagit"&&p==="light");b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));});
if(img&&img.dataset.gd){const lightImg=(isLight(theme)?img.dataset.gf:img.dataset.gd);const n=(theme==="contrast"?img.dataset.gf:lightImg)||img.dataset.gf||img.dataset.gd||"";if(n&&img.getAttribute("src")!==n)img.setAttribute("src",n);}
if(window.popTgSyncTheme)window.popTgSyncTheme();
};
apply(theme);
if(themeBtn)themeBtn.addEventListener("click",()=>{const idx=UI_THEMES.indexOf(theme==="kagit"?"light":theme);saveTh(UI_THEMES[(idx+1)%UI_THEMES.length]);});
$$("[data-theme-pick]").forEach(b=>b.addEventListener("click",()=>{const p=norm(b.dataset.themePick);if(p)saveTh(p);}));
function saveTh(t){apply(t);try{localStorage.setItem(THEME_KEY,theme);localStorage.setItem("popustomat_daha_net",theme==="contrast"?"1":"0");}catch(_){}}
const AK=new Set(["yt", "ig", "tt", "fb", "rd", "tg", "vb", "wa", "g", "x"]),ck=v=>{const s=String(v||"").trim().toLowerCase();return AK.has(s)?s:"";};
const qs=new URLSearchParams(location.search),g=(qs.get("g")||"").slice(0,24);
let k=ck(qs.get("k"));
try{if(k)sessionStorage.setItem("popustomat_k", k);else k=ck(sessionStorage.getItem("popustomat_k"));}catch(_){}
if(k){document.querySelectorAll('a[href^="../../#"]').forEach((a) => {const hash=(a.getAttribute("href")||"").slice(6);a.setAttribute("href", "../../?k=" + encodeURIComponent(k) + hash);});}
const phTrack=(ev,pr)=>{try{if(window.popTrack)window.popTrack(ev,pr);else(window._phQ=window._phQ||[]).push([ev,pr]);}catch(_){}};
const sendPing=(tur,ek,ea)=>{
try{
const pl=JSON.stringify({tur,kaynak:ek||PAGE.kaynak||"",anahtar:ea||PAGE.id||"",gonderi:g,kanal:k,ulke:PAGE.ulke||"rs"});
const isLocal = location.hostname === "127.0.0.1" || location.hostname === "localhost";
const url = isLocal ? "/popustomat/ping" : (PAGE.ping_url || "");
if(url){if(navigator.sendBeacon)navigator.sendBeacon(url,new Blob([pl],{type:"text/plain"}));else fetch(url,{method:"POST",body:pl,keepalive:true,mode:"no-cors"}).catch(() => {});}
}catch(_){}
const b={kaynak:PAGE.kaynak||"",urun_id:PAGE.id||"",ulke:PAGE.ulke||"rs",kanal:k||"direct"},ex={gonderi:g,affiliate:Boolean(PAGE.affiliate),fiyat:PAGE.fiyat,para:PAGE.para||""};
if(ek)phTrack("channel_click",Object.assign({tur},b,{kaynak:ek}));
else if(tur==="gelis")phTrack("product_view",Object.assign(b,ex));
else if(tur==="satin_al")phTrack("outbound_click",Object.assign({tur:"satin_al",sayfa:"urun"},b,ex));
};
const DL=PAGE.diller||[],NL=PAGE.dil,ds=$("dil-sel");let w=null;
try{w=localStorage.getItem("popustomat_dil");if(PAGE.ulke==="rs"&&localStorage.getItem("popustomat_country")==="ru")w="ru";}catch(_){}
if(window.POP_TG)w="";
if(w===null){const l0 = String((navigator.languages || [navigator.language || ""])[0] || "").toLowerCase().split("-")[0];const d0=l0==="cnr"?"me":l0;w=DL.includes(d0)?d0:"";}
const dilYukle=l=>{
if(l===NL&&!window.popustomatDil)return;
if(window.popustomatDil){window.popustomatDil(l);return;}
const sc=D.createElement("script");sc.src = "../../dil.js";sc.onload=()=>{if(window.popustomatDil)window.popustomatDil(l);};D.head.appendChild(sc);
};
if(ds){
ds.innerHTML=DL.map(l=>'<option value="'+l+'">'+l.toUpperCase()+"</option>").join("");ds.value=NL;
if(w&&w!==NL&&DL.includes(w)){ds.value=w;dilYukle(w);}
ds.addEventListener("change",()=>{const l=ds.value;try{localStorage.setItem("popustomat_dil",l);if(PAGE.ulke==="rs"||PAGE.ulke==="ru")localStorage.setItem("popustomat_country",l==="ru"?"ru":"rs");}catch(_){}dilYukle(l);});
}
if(PAGE.kampanya_bitis&&!PAGE.bitti){
const cd=$("cd-badge"),em=Date.parse(PAGE.kampanya_bitis),p2=n=>(n<10?"0":"")+n;
const syncCd=()=>{
if(!cd||!Number.isFinite(em))return false;
const df=em-Date.now();if(df<=0||df>604800000){cd.hidden=true;return false;}
const s=Math.floor(df/1000);
cd.textContent=s<=86400?p2(Math.floor(s/3600))+":"+p2(Math.floor((s%3600)/60))+":"+p2(s%60):Math.floor(s/86400)+"d "+p2(Math.floor((s%86400)/3600))+"h";
cd.classList.toggle("urgent",s<=86400);cd.hidden=false;return true;
};
if(syncCd()){const iv=setInterval(()=>{if(!syncCd())clearInterval(iv);},1000);}
}
sendPing("gelis");
const buy=$("buy-btn");if(buy)buy.addEventListener("click", () => sendPing("satin_al"));
$$("a.ctx-join,a.ctx-pill").forEach(el=>el.addEventListener("click",()=>sendPing(el.dataset.tur||"kanal","kanal_urun",el.href||"")));
$$(".copy-btn").forEach(b=>b.addEventListener("click",()=>{
const code=b.dataset.code||"";if(code&&navigator.clipboard)navigator.clipboard.writeText(code).catch(()=>{});
phTrack("coupon_copy",{kaynak:PAGE.kaynak||"",urun_id:PAGE.id||"",ulke:PAGE.ulke||"rs",kanal:k||"direct",kod:code});
const o=b.textContent;b.textContent=PAGE.copied_label||"OK";setTimeout(()=>{b.textContent=o;},1600);
}));
if(Array.isArray(PAGE.gecmis)&&PAGE.gecmis.length>=2){const gs=D.createElement("script");gs.src="../../grafik.js";D.head.appendChild(gs);}
if(PAGE.shop_detay&&!PAGE.bitti){
const sd=PAGE.shop_detay,oc=PAGE.odeme_katalog||{};
const escH=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const safeU=u=>{const s=String(u||"").trim();return /^https?:\/\/[^\s"'<>\\]+$/i.test(s)?s:"";};
const safeMail=v=>{const s=String(v||"").trim();return /^[^\s@<>?"'\\]+@[^\s@<>?"'\\]+\.[^\s@<>?"'\\]+$/.test(s)?"mailto:"+s:"";};
const safeTel=v=>{const c=String(v||"").replace(/[^+\d]/g,"");return /\d{5,}/.test(c)?"tel:"+c:"";};
const todayIso=()=>{const d=new Date(),p2=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());};
const curLg=()=>((ds&&ds.value)||PAGE.dil||"sr");
const loc=(o,fb)=>{if(!o)return fb||"";if(typeof o==="string")return o;const lg=curLg();const ml=(lg==="hr"||lg==="bs"||lg==="me")?"sr":lg;return o[lg]||o[ml]||o.sr||o.en||fb||"";};
const S_TXT={
sr:{pr:"Ekstra popusti",pa:"Načini plaćanja",inf:"Podaci o prodavnici",ch:"Popustomat provera",ht:"Dodirni kategoriju za detalje",tr:"30-dnevno praćenje cena",go:"U prodavnicu →",cl:"Zatvori",ok:"Praćenje",tm:"Uslovi ↗",sh:"Dostava i povrat ↗",vl:"Važi do {d}",ad:"Adresa",em:"E-pošta",ph:"Telefon",hr:"Radno vreme",lk:"Link",rt:"Povrat",dt:"Provera"},
hr:{pr:"Dodatni popusti",pa:"Načini plaćanja",inf:"Podaci o trgovini",ch:"Popustomat provjera",ht:"Dodirni kategoriju za detalje",tr:"30-dnevno praćenje cijena",go:"U trgovinu →",cl:"Zatvori",ok:"Praćenje",tm:"Uvjeti ↗",sh:"Dostava i povrat ↗",vl:"Vrijedi do {d}",ad:"Adresa",em:"E-pošta",ph:"Telefon",hr:"Radno vrijeme",lk:"Link",rt:"Povrat",dt:"Provjera"},
bs:{pr:"Ekstra popusti",pa:"Načini plaćanja",inf:"Podaci o prodavnici",ch:"Popustomat provjera",ht:"Dodirni kategoriju za detalje",tr:"30-dnevno praćenje cijena",go:"U prodavnicu →",cl:"Zatvori",ok:"Praćenje",tm:"Uslovi ↗",sh:"Dostava i povrat ↗",vl:"Važi do {d}",ad:"Adresa",em:"E-pošta",ph:"Telefon",hr:"Radno vrijeme",lk:"Link",rt:"Povrat",dt:"Provjera"},
me:{pr:"Ekstra popusti",pa:"Načini plaćanja",inf:"Podaci o prodavnici",ch:"Popustomat provjera",ht:"Dodirni kategoriju za detalje",tr:"30-dnevno praćenje cijena",go:"U prodavnicu →",cl:"Zatvori",ok:"Praćenje",tm:"Uslovi ↗",sh:"Dostava i povrat ↗",vl:"Važi do {d}",ad:"Adresa",em:"E-pošta",ph:"Telefon",hr:"Radno vrijeme",lk:"Link",rt:"Povrat",dt:"Provjera"},
sl:{pr:"Dodatni popusti",pa:"Načini plačila",inf:"Podatki o trgovini",ch:"Popustomat preverjanje",ht:"Tapni kategorijo za podrobnosti",tr:"30-dnevno spremljanje cen",go:"V trgovino →",cl:"Zapri",ok:"Sledenje",tm:"Pogoji ↗",sh:"Dostava in vračilo ↗",vl:"Velja do {d}",ad:"Naslov",em:"E-pošta",ph:"Telefon",hr:"Delovni čas",lk:"Povezava",rt:"Vračilo",dt:"Preverjeno"},
mk:{pr:"Дополнителни попусти",pa:"Начини на плаќање",inf:"Информации за продавница",ch:"Popustomat проверка",ht:"Допри категорија за детали",tr:"30-дневно следење цени",go:"Во продавница →",cl:"Затвори",ok:"Следење",tm:"Услови ↗",sh:"Достава и враќање ↗",vl:"Важи до {d}",ad:"Адреса",em:"Е-пошта",ph:"Телефон",hr:"Работно време",lk:"Линк",rt:"Враќање",dt:"Проверка"},
bg:{pr:"Допълнителни оферти",pa:"Начини на плащане",inf:"Данни за магазина",ch:"Popustomat проверка",ht:"Докосни категория за детайли",tr:"30-дневно следене на цени",go:"Към магазина →",cl:"Затвори",ok:"Следене",tm:"Условия ↗",sh:"Доставка и връщане ↗",vl:"Валидно до {d}",ad:"Адрес",em:"Имейл",ph:"Телефон",hr:"Работно време",lk:"Връзка",rt:"Връщане",dt:"Проверка"},
ro:{pr:"Oferte extra",pa:"Metode de plată",inf:"Detalii magazin",ch:"Verificare Popustomat",ht:"Atinge o categorie pentru detalii",tr:"Monitorizare preț 30 zile",go:"Spre magazin →",cl:"Închide",ok:"Verificat",tm:"Termeni ↗",sh:"Livrare și retur ↗",vl:"Valabil până la {d}",ad:"Adresă",em:"Email",ph:"Telefon",hr:"Program",lk:"Link",rt:"Retur",dt:"Verificat"},
el:{pr:"Επιπλέον προσφορές",pa:"Τρόποι πληρωμής",inf:"Στοιχεία καταστήματος",ch:"Έλεγχος Popustomat",ht:"Πατήστε κατηγορία για λεπτομέρειες",tr:"Παρακολούθηση τιμής 30 ημ.",go:"Στο κατάστημα →",cl:"Κλείσιμο",ok:"Έλεγχος",tm:"Όροι ↗",sh:"Αποστολή & επιστροφή ↗",vl:"Έως {d}",ad:"Διεύθυνση",em:"Email",ph:"Τηλέφωνο",hr:"Ωράριο",lk:"Σύνδεσμος",rt:"Επιστροφή",dt:"Έλεγχος"},
tr:{pr:"Ekstra kampanyalar",pa:"Ödeme yöntemleri",inf:"Mağaza bilgileri",ch:"Popustomat kontrolü",ht:"Detay için kategoriye dokun",tr:"30 günlük fiyat takibi",go:"Mağazaya git →",cl:"Kapat",ok:"Takip",tm:"Koşullar ↗",sh:"Kargo ve iade ↗",vl:"{d} tarihine kadar",ad:"Adres",em:"E-posta",ph:"Telefon",hr:"Saatler",lk:"Bağlantı",rt:"İade",dt:"Kontrol"},
en:{pr:"Extra perks",pa:"Payment methods",inf:"Store information",ch:"Popustomat check",ht:"Tap a category for details",tr:"30-day price tracking",go:"Go to shop →",cl:"Close",ok:"Tracked",tm:"Terms ↗",sh:"Shipping & returns ↗",vl:"Valid until {d}",ad:"Address",em:"Email",ph:"Phone",hr:"Hours",lk:"Link",rt:"Returns",dt:"Checked"},
ru:{pr:"Доп. скидки",pa:"Способы оплаты",inf:"О магазине",ch:"Проверка Popustomat",ht:"Нажмите на раздел для деталей",tr:"Отслеживание цены 30 дн.",go:"В магазин →",cl:"Закрыть",ok:"Проверка",tm:"Условия ↗",sh:"Доставка и возврат ↗",vl:"До {d}",ad:"Адрес",em:"Почта",ph:"Телефон",hr:"Часы",lk:"Ссылка",rt:"Возврат",dt:"Проверка"}
};
const stxt=()=>S_TXT[curLg()]||S_TXT.sr;
const payVis=pid=>{const e=oc[pid]||{};const l=loc(e.etiket,pid.toUpperCase());if(pid==="visa")return'<span class="pay-visa">VISA</span>';if(pid==="mastercard")return'<svg width="24" height="15" viewBox="0 0 28 18" fill="none"><circle cx="10.5" cy="9" r="7" fill="var(--pay-mc-red)"/><circle cx="17.5" cy="9" r="7" fill="var(--pay-mc-amber)"/><path d="M14 3.5a7 7 0 0 1 0 11 7 7 0 0 1 0-11Z" fill="var(--pay-mc-mid)"/></svg>';if(pid==="maestro")return'<svg width="24" height="15" viewBox="0 0 28 18" fill="none"><circle cx="10.5" cy="9" r="7" fill="var(--pay-mc-red)"/><circle cx="17.5" cy="9" r="7" fill="var(--pay-mae-blue)"/><path d="M14 3.5a7 7 0 0 1 0 11 7 7 0 0 1 0-11Z" fill="var(--pay-mae-mid)"/></svg>';if(pid==="amex")return'<span class="pay-amex">AMEX</span>';if(pid==="dinacard")return'<span class="pay-dina"><b>Dina</b>Card</span>';if(pid==="ips")return'<span class="pay-ips">IPS<b>QR</b></span>';if(pid==="paypal")return'<span class="pay-pp"><b>Pay</b><span>Pal</span></span>';if(pid==="applepay")return'Apple Pay';if(pid==="googlepay")return'Google Pay';return escH(l);};
let modal=null,st={sec:"pay",pay:""},retEl=null,prevOv="";
const closeSd=()=>{if(!modal||modal.hidden)return;modal.hidden=true;modal.innerHTML="";D.body.style.overflow=prevOv;prevOv="";if(retEl&&retEl.focus){try{retEl.focus();}catch(_){}}retEl=null;};
const drawSd=fSel=>{
if(!modal)return;
const T=stxt(),td=todayIso(),pays=Array.isArray(sd.odeme)?sd.odeme:[],taksit=loc(sd.taksit_not,"");
const promos=(Array.isArray(sd.kampanyalar)?sd.kampanyalar:[]).filter(km=>{if(!km||!km.id||!km.etiket)return false;const b=String(km.bitis||"").trim().slice(0,10);return !b||!/^\d{4}-\d{2}-\d{2}$/.test(b)||b>=td;});
const kU=safeU(sd.kosullar_url),iU=safeU(sd.iade_url),mH=safeMail(sd.eposta),tH=safeTel(sd.telefon);
const hasPr=promos.length>0||Boolean(taksit),hasPa=pays.length>0,hasInf=Boolean(sd.adres||mH||tH||sd.calisma_saati||kU||iU);
const cats=[];
if(hasPr)cats.push({id:"promos",ico:"%",ttl:T.pr,sub:promos.slice(0,2).map(x=>x.etiket).join(" · ")});
if(hasPa)cats.push({id:"pay",ico:"PAY",ttl:T.pa,sub:String(pays.length)});
if(hasInf)cats.push({id:"info",ico:"INFO",ttl:T.inf,sub:sd.domain||""});
cats.push({id:"check",ico:"OK",ttl:T.ch,sub:sd.iade_gun?sd.iade_gun+" d":"OK"});
if(st.sec&&!cats.some(c=>c.id===st.sec))st.sec="";
const grid='<div class="sd-cat-grid">'+cats.map((c,i)=>{const on=st.sec===c.id,fl=cats.length%2===1&&i===cats.length-1;return'<button type="button" class="sd-cat-tile'+(on?" active":"")+(fl?" is-full":"")+'" data-sdsec="'+c.id+'" aria-expanded="'+(on?"true":"false")+'"><div class="sd-cat-top"><span class="sd-cat-ico">'+escH(c.ico)+'</span><span class="sd-cat-bang">'+(on?"✕":"i")+'</span></div><div class="sd-cat-ttl">'+escH(c.ttl)+'</div>'+(c.sub?'<div class="sd-cat-sub">'+escH(c.sub)+'</div>':"")+'</button>';}).join("")+'</div>';
let pnl='<div class="sd-idle-hint">'+escH(T.ht)+'</div>';
if(st.sec==="promos"&&hasPr){
pnl='<div class="sd-detail-panel"><h4>'+escH(T.pr)+'</h4>'+promos.map(km=>{const ku=safeU(km.kaynak_url);const bt=km.bitis?'<span>'+escH(T.vl.replace("{d}",km.bitis))+'</span>':"";const lk=ku?'<a href="'+escH(ku)+'" target="_blank" rel="noopener">'+escH(T.tm)+'</a>':"";return'<div class="sd-promo-item"><strong>'+escH(loc(km.baslik,km.etiket))+'</strong><p>'+escH(loc(km.aciklama,""))+'</p>'+((bt||lk)?'<div class="sd-focus-meta">'+bt+lk+'</div>':"")+'</div>';}).join("")+(taksit?'<p class="sd-inline-note">'+escH(taksit)+'</p>':"")+'</div>';
}else if(st.sec==="pay"&&hasPa){
const pe=st.pay&&oc[st.pay]?oc[st.pay]:null;
const pNote=pe?'<div class="sd-pay-detail-note"><div class="sd-focus-head"><span class="sd-focus-pay-pill">'+payVis(st.pay)+'</span><strong>'+escH(loc(pe.etiket,st.pay))+'</strong></div><p>'+escH(loc(pe.aciklama,""))+'</p></div>':"";
pnl='<div class="sd-detail-panel"><h4>'+escH(T.pa)+' ('+pays.length+')</h4><div class="sd-pay-grid">'+pays.map(pid=>'<button type="button" class="sd-pay-card'+(st.pay===pid?" active":"")+'" data-sdp="'+escH(pid)+'" aria-pressed="'+(st.pay===pid?"true":"false")+'">'+payVis(pid)+'</button>').join("")+'</div>'+pNote+(taksit?'<p class="sd-inline-note">'+escH(taksit)+'</p>':"")+'</div>';
}else if(st.sec==="info"&&hasInf){
const rows=[sd.adres?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.ad)+'</span><span class="sd-kv-v">'+escH(sd.adres)+'</span></div>':"",mH?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.em)+'</span><span class="sd-kv-v"><a href="'+escH(mH)+'">'+escH(sd.eposta)+'</a></span></div>':"",tH?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.ph)+'</span><span class="sd-kv-v"><a href="'+escH(tH)+'">'+escH(sd.telefon)+'</a></span></div>':"",sd.calisma_saati?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.hr)+'</span><span class="sd-kv-v">'+escH(sd.calisma_saati)+'</span></div>':"",kU?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.lk)+'</span><span class="sd-kv-v"><a href="'+escH(kU)+'" target="_blank" rel="noopener">'+escH(T.tm)+'</a></span></div>':"",(iU&&iU!==kU)?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.rt)+'</span><span class="sd-kv-v"><a href="'+escH(iU)+'" target="_blank" rel="noopener">'+escH(T.sh)+'</a></span></div>':""].filter(Boolean).join("");
pnl='<div class="sd-detail-panel"><h4>'+escH(T.inf)+'</h4><div class="sd-info-list">'+rows+'</div></div>';
}else if(st.sec==="check"){
const cRows=['<div class="sd-kv"><span class="sd-kv-k">Popustomat</span><span class="sd-kv-v">'+escH(T.tr)+'</span></div>',sd.iade_gun?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.rt)+'</span><span class="sd-kv-v">'+escH(String(sd.iade_gun))+' d</span></div>':"",sd.kontrol_tarihi?'<div class="sd-kv"><span class="sd-kv-k">'+escH(T.dt)+'</span><span class="sd-kv-v">'+escH(sd.kontrol_tarihi)+'</span></div>':""].filter(Boolean).join("");
pnl='<div class="sd-detail-panel"><h4>'+escH(T.ch)+'</h4><div class="sd-info-list">'+cRows+'</div></div>';
}
const buyHref=buy?safeU(buy.getAttribute("href")):"";
const refAt=PAGE.affiliate?' referrerpolicy="no-referrer-when-downgrade"':"";
const sealTop=PAGE.affiliate?"PARTNER":"Popustomat",sealBot=PAGE.affiliate?"Popustomat":T.ok;
modal.innerHTML='<div class="sd-backdrop" data-sdc="1"></div><div class="sd-sheet" role="document"><div class="sd-grab"></div><div class="sd-hdr"><div class="sd-hdr-left"><h3 id="sd-st-title">'+escH(sd.domain||PAGE.magaza||"")+'</h3>'+(sd.unvan?'<div class="sd-unvan">'+escH(sd.unvan)+'</div>':"")+'</div><div class="sd-hdr-right"><div class="sd-seal'+(PAGE.affiliate?" is-partner":"")+'"><small>'+escH(sealTop)+'</small><b>'+escH(sealBot)+'</b></div><button type="button" class="sd-close" data-sdc="1" aria-label="'+escH(T.cl)+'">✕</button></div></div><div class="sd-body">'+grid+pnl+'</div>'+(buyHref?'<div class="sd-foot"><div class="sd-foot-prod"><div class="sd-foot-title">'+escH(D.querySelector("h1")?D.querySelector("h1").textContent:"")+'</div><div class="sd-foot-prc">'+escH(PAGE.fiyat_yaz||"")+'</div></div><a class="sd-foot-cta" id="sd-go" href="'+escH(buyHref)+'" target="_blank" rel="'+(PAGE.affiliate?"noopener sponsored":"noopener")+'"'+refAt+'>'+escH(T.go)+'</a></div>':"")+'</div>';
modal.querySelectorAll("[data-sdc]").forEach(el=>el.addEventListener("click",closeSd));
modal.querySelectorAll("[data-sdsec]").forEach(b=>b.addEventListener("click",()=>{const sc=b.dataset.sdsec;st.sec=(st.sec===sc)?"":sc;if(st.sec!=="pay")st.pay="";drawSd('[data-sdsec="'+sc+'"]');}));
modal.querySelectorAll("[data-sdp]").forEach(b=>b.addEventListener("click",()=>{const p=b.dataset.sdp;st.pay=(st.pay===p)?"":p;drawSd('[data-sdp="'+p+'"]');}));
const sg=modal.querySelector("#sd-go");if(sg)sg.addEventListener("click",()=>sendPing("satin_al"));
if(fSel){const ft=modal.querySelector(fSel);if(ft&&ft.focus)ft.focus();}
};
const openSd=trEl=>{if(!modal){modal=D.createElement("div");modal.className="shop-modal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-labelledby","sd-st-title");D.body.appendChild(modal);}retEl=trEl||D.activeElement;prevOv=D.body.style.overflow||"";D.body.style.overflow="hidden";st={sec:Array.isArray(sd.odeme)&&sd.odeme.length?"pay":"",pay:""};modal.hidden=false;drawSd(".sd-close");};
$$("[data-sd-open]").forEach(b=>b.addEventListener("click",()=>openSd(b)));
D.addEventListener("keydown",e=>{if(!modal||modal.hidden)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();closeSd();}},true);
}
const galTrack=$("gal-track");
if(galTrack){
const galCnt=$("gal-cnt"),galDots=Array.from($$("[data-gal-dot]")),galThumbs=Array.from($$("[data-gal-th]"));
const galN=galThumbs.length||galDots.length;let galIdx=0,galRaf=0;
const setGal=i=>{
galIdx=Math.max(0,Math.min(galN-1,i));
if(galCnt)galCnt.textContent=(galIdx+1)+" / "+galN;
galDots.forEach((d,j)=>{const on=j===galIdx;d.classList.toggle("active",on);d.setAttribute("aria-selected",String(on));});
galThumbs.forEach((b,j)=>{const on=j===galIdx;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));});
};
const goGal=i=>{
const clamped=Math.max(0,Math.min(galN-1,i));
setGal(clamped);
const w=galTrack.clientWidth||1;
try{galTrack.scrollTo({left:clamped*w,behavior:"smooth"});}catch(_){galTrack.scrollLeft=clamped*w;}
};
galThumbs.forEach((b,i)=>b.addEventListener("click",()=>goGal(i)));
galDots.forEach((d,i)=>d.addEventListener("click",()=>goGal(i)));
galTrack.addEventListener("scroll",()=>{if(galRaf)return;galRaf=requestAnimationFrame(()=>{galRaf=0;const w=galTrack.clientWidth||1;setGal(Math.round(galTrack.scrollLeft/w));});},{passive:true});
}
const escX=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const safeImgX=u=>{const s=String(u||"").trim();if(/^\.\.\/\.\.\/galeri\/\d{13}\/[A-Za-z0-9._-]+\.(?:jpg|jpeg|png|webp)$/i.test(s)&&!/\/\.\./.test(s.slice(5)))return s;if(/^(?:\.\.\/\.\.|\.)\/(?:img|studyo)\/[A-Za-z0-9._-]+$/.test(s)&&!s.slice(6).includes(".."))return s;if(/^https?:\/\/[^\s"'<>\\]+$/i.test(s)){try{const h=new URL(s).hostname.toLowerCase();if(h&&!/(?:^|\.)icecat\.biz$/.test(h))return s;}catch(_){}}return "";};
const safeLocPage=p=>{const s=String(p||"").trim();return /^p\/rs\/[A-Za-z0-9._-]+\.html$/.test(s)&&!s.includes("..")?"./"+s.slice(5):"";};
const foldTxt=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
const curLgX=()=>((ds&&ds.value)||PAGE.dil||"sr");
const U_TXT={
sr:{spT:"Sve tehničke karakteristike",spSub:"{n} stavki",spPh:"Pretraži... (HDMI, USB, HDR, težina)",spAll:"Sve",spNone:"Nema rezultata.",spSrc:"Izvor podataka",spYerel:"Podaci iz specifikacije proizvoda",cl:"Zatvori",ekran:"Ekran",baglanti:"Povezivanje",enerji:"Energija",boyut:"Dimenzije",diger:"Ostalo",cmT:"Uporedi modele",cmDiff:"Samo razlike",cmLow:"Najniža",cmCheaper:"Jeftiniji",cmSel:"Izabrani",cmOpen:"Otvori stranicu →",cmGo:"U prodavnicu →",cmNoData:"Nema podatka",cmPriceDiff:"Razlika u ceni",cmCheaperTxt:"{d} jeftinije",cmScreen:"Veličina ekrana",cmRes:"Rezolucija",cmHz:"Osvežavanje",cmPanel:"Panel",cmPorts:"USB / HDMI",cmRam:"RAM",cmSto:"Memorija",cmBat:"Baterija",cmPow:"Snaga",cmCap:"Kapacitet",cmBt:"Bluetooth",cmIp:"IP zaštita",cmEn:"Energetska klasa",cmClass:"Klasa",cmEq:"Jednako",cmPick:"Izaberi model za poređenje"},
hr:{spT:"Sve tehničke karakteristike",spSub:"{n} stavki",spPh:"Pretraži... (HDMI, USB, HDR, težina)",spAll:"Sve",spNone:"Nema rezultata.",spSrc:"Izvor podataka",spYerel:"Podaci iz specifikacije proizvoda",cl:"Zatvori",ekran:"Zaslon",baglanti:"Povezivanje",enerji:"Energija",boyut:"Dimenzije",diger:"Ostalo",cmT:"Usporedi modele",cmDiff:"Samo razlike",cmLow:"Najniža",cmCheaper:"Jeftiniji",cmSel:"Odabrani",cmOpen:"Otvori stranicu →",cmGo:"U trgovinu →",cmNoData:"Nema podatka",cmPriceDiff:"Razlika u cijeni",cmCheaperTxt:"{d} jeftinije",cmScreen:"Veličina zaslona",cmRes:"Rezolucija",cmHz:"Osvježavanje",cmPanel:"Panel",cmPorts:"USB / HDMI",cmRam:"RAM",cmSto:"Memorija",cmBat:"Baterija",cmPow:"Snaga",cmCap:"Kapacitet",cmBt:"Bluetooth",cmIp:"IP zaštita",cmEn:"Energetski razred",cmClass:"Razred",cmEq:"Jednako",cmPick:"Odaberi model za usporedbu"},
en:{spT:"All technical specifications",spSub:"{n} items",spPh:"Search... (HDMI, USB, HDR, weight)",spAll:"All",spNone:"No matching specs.",spSrc:"Source data",spYerel:"Data from product specifications",cl:"Close",ekran:"Display",baglanti:"Connectivity",enerji:"Energy",boyut:"Dimensions",diger:"Other",cmT:"Compare models",cmDiff:"Only differences",cmLow:"Lowest",cmCheaper:"Cheaper",cmSel:"Selected",cmOpen:"Open page →",cmGo:"Go to shop →",cmNoData:"No data",cmPriceDiff:"Price difference",cmCheaperTxt:"{d} cheaper",cmScreen:"Screen size",cmRes:"Resolution",cmHz:"Refresh rate",cmPanel:"Panel",cmPorts:"USB / HDMI",cmRam:"RAM",cmSto:"Storage",cmBat:"Battery",cmPow:"Power",cmCap:"Capacity",cmBt:"Bluetooth",cmIp:"IP rating",cmEn:"Energy class",cmClass:"Class",cmEq:"Same",cmPick:"Choose model to compare"},
tr:{spT:"Tüm Teknik Özellikler",spSub:"{n} kayıtlı satır",spPh:"Özellik ara... (HDMI, USB, HDR, ağırlık)",spAll:"Tümü",spNone:"Sonuç bulunamadı.",spSrc:"Orijinal veri",spYerel:"Ürün teknik verilerinden",cl:"Kapat",ekran:"Ekran",baglanti:"Bağlantı",enerji:"Enerji",boyut:"Boyut",diger:"Diğer",cmT:"Model Karşılaştır",cmDiff:"Yalnız farklar",cmLow:"En ucuz",cmCheaper:"Daha ucuz",cmSel:"Seçili model",cmOpen:"Sayfaya Git →",cmGo:"Mağazaya Git →",cmNoData:"Bilgi yok",cmPriceDiff:"Fiyat farkı",cmCheaperTxt:"{d} daha ucuz",cmScreen:"Ekran boyutu",cmRes:"Çözünürlük",cmHz:"Yenileme hızı",cmPanel:"Panel",cmPorts:"USB / HDMI",cmRam:"RAM",cmSto:"Depolama",cmBat:"Pil",cmPow:"Güç",cmCap:"Kapasite",cmBt:"Bluetooth",cmIp:"IP sınıfı",cmEn:"Enerji sınıfı",cmClass:"Sınıf",cmEq:"Aynı",cmPick:"Karşılaştırılacak model"},
ru:{spT:"Все технические характеристики",spSub:"{n} параметров",spPh:"Поиск... (HDMI, USB, HDR, вес)",spAll:"Все",spNone:"Ничего не найдено.",spSrc:"Исходные данные",spYerel:"Данные из спецификации товара",cl:"Закрыть",ekran:"Экран",baglanti:"Подключения",enerji:"Энергия",boyut:"Габариты",diger:"Прочее",cmT:"Сравнить модели",cmDiff:"Только отличия",cmLow:"Мин. цена",cmCheaper:"Дешевле",cmSel:"Выбран",cmOpen:"Открыть →",cmGo:"В магазин →",cmNoData:"Нет данных",cmPriceDiff:"Разница в цене",cmCheaperTxt:"дешевле на {d}",cmScreen:"Диагональ",cmRes:"Разрешение",cmHz:"Частота",cmPanel:"Панель",cmPorts:"USB / HDMI",cmRam:"ОЗУ",cmSto:"Память",cmBat:"Батарея",cmPow:"Мощность",cmCap:"Объём",cmBt:"Bluetooth",cmIp:"Защита IP",cmEn:"Класс энергии",cmClass:"Класс",cmEq:"Одинаково",cmPick:"Выберите модель для сравнения"}
};
const utxt=()=>{const l=curLgX();return U_TXT[l]||((l==="bs"||l==="me")?U_TXT.sr:U_TXT.sr);};
const icAttr='Product data powered by Icecat';
const icLink='<a href="https://icecat.com" target="_blank" rel="noopener noreferrer">'+icAttr+'</a>';
if(PAGE.spec_detay&&!PAGE.bitti){
const spD=PAGE.spec_detay,groups=Array.isArray(spD.gruplar)?spD.gruplar:[];
let spModal=null,spRet=null,spPrev="",spTab="all",spQ="";
const closeSp=()=>{if(!spModal||spModal.hidden)return;spModal.hidden=true;spModal.innerHTML="";D.body.style.overflow=spPrev;spPrev="";if(spRet&&spRet.focus){try{spRet.focus();}catch(_){}}spRet=null;};
const renderSpBody=()=>{
if(!spModal)return;
const T=utxt(),q=foldTxt(spQ.trim()),body=spModal.querySelector("#sp-body");
if(!body)return;
let html="",found=0;
groups.forEach(g=>{
if(spTab!=="all"&&g[0]!==spTab)return;
const rows=(g[1]||[]).filter(r=>!q||foldTxt(r[0]+" "+r[1]).includes(q));
if(!rows.length)return;
found+=rows.length;
html+='<div class="sp-grp"><div class="sp-grp-h">'+escX(T[g[0]]||g[0])+'</div>'+rows.map(r=>'<div class="sp-row"><span class="sp-k">'+escX(r[0])+'</span><span class="sp-v">'+escX(r[1])+'</span></div>').join("")+'</div>';
});
body.innerHTML=found?html:'<div class="sp-empty">'+escX(T.spNone)+'</div>';
};
const openSp=trEl=>{
if(!spModal){spModal=D.createElement("div");spModal.className="shop-modal";spModal.setAttribute("role","dialog");spModal.setAttribute("aria-modal","true");spModal.setAttribute("aria-labelledby","sp-st-title");D.body.appendChild(spModal);}
const T=utxt(),tot=Number(spD.n)||groups.reduce((a,g)=>a+(g[1]||[]).length,0);
spRet=trEl||D.activeElement;spPrev=D.body.style.overflow||"";D.body.style.overflow="hidden";spTab="all";spQ="";
const sub=T.spSub.replace("{n}",String(tot))+(spD.icecat?" · Icecat":"");
const tabs='<button type="button" class="sp-tab on" data-spt="all">'+escX(T.spAll)+' ('+tot+')</button>'+groups.map(g=>'<button type="button" class="sp-tab" data-spt="'+escX(g[0])+'">'+escX(T[g[0]]||g[0])+' ('+(g[1]||[]).length+')</button>').join("");
const fLeft=(spD.enerji?escX(T.cmClass+" "+spD.enerji)+" · ":"")+escX(spD.icecat?T.spSrc:(T.spYerel||T.spSrc));
const foot='<div class="sp-foot"><span>'+fLeft+'</span>'+(spD.icecat?icLink:"")+'</div>';
spModal.innerHTML='<div class="sd-backdrop" data-spc="1"></div><div class="sd-sheet" role="document"><div class="sd-grab"></div><div class="sd-hdr"><div class="sd-hdr-left"><h3 id="sp-st-title">'+escX(T.spT)+'</h3><div class="sd-unvan">'+escX((D.querySelector("h1")?D.querySelector("h1").textContent:"")+" · "+sub)+'</div></div><div class="sd-hdr-right"><button type="button" class="sd-close" data-spc="1" aria-label="'+escX(T.cl)+'">✕</button></div></div><div class="sp-search-wrap"><input type="search" class="sp-search" id="sp-q" placeholder="'+escX(T.spPh)+'" aria-label="'+escX(T.spPh)+'" autocomplete="off"><div class="sp-tabs" role="tablist">'+tabs+'</div></div><div class="sd-body" id="sp-body"></div>'+foot+'</div>';
spModal.hidden=false;renderSpBody();
spModal.querySelectorAll("[data-spc]").forEach(el=>el.addEventListener("click",closeSp));
const inp=spModal.querySelector("#sp-q");if(inp)inp.addEventListener("input",()=>{spQ=inp.value||"";renderSpBody();});
spModal.querySelectorAll("[data-spt]").forEach(b=>b.addEventListener("click",()=>{spTab=b.dataset.spt||"all";spModal.querySelectorAll("[data-spt]").forEach(x=>x.classList.toggle("on",x===b));renderSpBody();}));
const cb=spModal.querySelector(".sd-close");if(cb&&cb.focus)cb.focus();
};
$$("[data-spec-open]").forEach(b=>b.addEventListener("click",()=>openSp(b)));
D.addEventListener("keydown",e=>{if(!spModal||spModal.hidden)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();closeSp();}},true);
}
if(PAGE.varyant&&!PAGE.bitti){
const vList=Array.isArray(PAGE.varyant.ogeler)?PAGE.varyant.ogeler:[],curId=PAGE.id||"";
const curItem=vList.find(x=>x.id===curId)||vList[0]||null;
const peers=vList.filter(x=>x.id!==curId);
if(curItem&&peers.length){
let cmModal=null,cmRet=null,cmPrev="",cmOnlyDiff=true,cmPeerId=peers[0].id;
const fmtP=n=>{const v=Number(n);if(!Number.isFinite(v)||v<=0)return"";return Math.round(v).toLocaleString("sr-RS")+" "+(PAGE.para||"RSD");};
const enRank=s=>{const m=/^([A-G])(\+*)$/i.exec(String(s||"").trim());if(!m)return 0;return (72-m[1].toUpperCase().charCodeAt(0))*10+m[2].length;};
const parseNum=v=>{const m=/-?\d+(?:[.,]\d+)?/.exec(String(v==null?"":v));return m?parseFloat(m[0].replace(",",".")):NaN;};
const closeCm=()=>{if(!cmModal||cmModal.hidden)return;cmModal.hidden=true;cmModal.innerHTML="";D.body.style.overflow=cmPrev;cmPrev="";if(cmRet&&cmRet.focus){try{cmRet.focus();}catch(_){}}cmRet=null;};
const drawCm=focusSel=>{
if(!cmModal)return;
const T=utxt(),peer=peers.find(x=>x.id===cmPeerId)||peers[0];
const a=peer,b=curItem,sa=a.spec||{},sb=b.spec||{};
const aP=Number(a.fiyat)||0,bP=Number(b.fiyat)||0,diffP=(aP>0&&bP>0)?(bP-aP):0;
const aWin=diffP>0,bWin=diffP<0;
const aImg=safeImgX(a.gorsel),bImg=safeImgX(b.gorsel);
const aHref=safeLocPage(a.sayfa);
const buyEl=$("buy-btn"),buyHref=buyEl?String(buyEl.getAttribute("href")||""):"";
const mkRow=(lbl,va,vb,mode)=>{
const sA=va==null||va===""?"":String(va),sB=vb==null||vb===""?"":String(vb);
if(!sA&&!sB)return"";
if(cmOnlyDiff&&sA.toLowerCase()===sB.toLowerCase())return"";
let wA=false,wB=false;
if(sA&&sB&&sA.toLowerCase()!==sB.toLowerCase()){
if(mode==="max"){const nA=parseNum(sA),nB=parseNum(sB);if(Number.isFinite(nA)&&Number.isFinite(nB)&&nA!==nB){wA=nA>nB;wB=nB>nA;}}
else if(mode==="en"){const rA=enRank(sA),rB=enRank(sB);if(rA&&rB&&rA!==rB){wA=rA>rB;wB=rB>rA;}}
else if(mode==="min"){const nA=parseNum(sA),nB=parseNum(sB);if(Number.isFinite(nA)&&Number.isFinite(nB)&&nA!==nB){wA=nA<nB;wB=nB<nA;}}
else if(mode==="diff"){wA=true;wB=true;}
}else if(sA&&!sB){wA=true;}else if(sB&&!sA){wB=true;}
return'<div class="cm-r-h">'+escX(lbl)+'</div><div class="cm-r-v"><div class="cm-c'+(wA?" win":"")+'">'+escX(sA||T.cmNoData)+'</div><div class="cm-c'+(wB?" win":"")+'">'+escX(sB||T.cmNoData)+'</div></div>';
};
const rows=[];
if(aP>0&&bP>0){
const dAbs=fmtP(Math.abs(diffP));
const rA=diffP===0?T.cmEq:(diffP>0?T.cmCheaperTxt.replace("{d}",dAbs):"+"+dAbs);
const rB=diffP===0?T.cmEq:(diffP<0?T.cmCheaperTxt.replace("{d}",dAbs):"+"+dAbs);
if(!cmOnlyDiff||diffP!==0)rows.push('<div class="cm-r-h">'+escX(T.cmPriceDiff)+'</div><div class="cm-r-v"><div class="cm-c'+(aWin?" win":"")+'">'+escX(rA)+'</div><div class="cm-c'+(bWin?" win":"")+'">'+escX(rB)+'</div></div>');
}
const fInc=v=>v==null||v===""?"":(String(v).includes('"')?String(v):String(v)+'"');
const fHz=v=>v==null||v===""?"":(String(v).toLowerCase().includes("hz")?String(v):String(v)+" Hz");
const fGb=v=>{if(v==null||v==="")return"";const n=Number(v);if(Number.isFinite(n)&&n>=1000&&n%1000===0)return(n/1000)+" TB";return String(v).toLowerCase().includes("b")?String(v):String(v)+" GB";};
const fMah=v=>v==null||v===""?"":(String(v).toLowerCase().includes("mah")?String(v):String(v)+" mAh");
const fW=v=>v==null||v===""?"":(String(v).toLowerCase().includes("w")?String(v):String(v)+" W");
const fL=v=>v==null||v===""?"":(String(v).toLowerCase().includes("l")?String(v):String(v)+" L");
const fEn=v=>v==null||v===""?"":T.cmClass+" "+String(v).toUpperCase();
rows.push(mkRow(T.cmScreen,fInc(sa.ekran_inc),fInc(sb.ekran_inc),"diff"));
rows.push(mkRow(T.cmRes,sa.cozunurluk,sb.cozunurluk,"diff"));
rows.push(mkRow(T.cmHz,fHz(sa.yenileme_hz),fHz(sb.yenileme_hz),"max"));
rows.push(mkRow(T.cmPanel,sa.panel,sb.panel,"diff"));
rows.push(mkRow(T.cmPorts,sa.baglanti,sb.baglanti,"diff"));
rows.push(mkRow(T.cmRam,fGb(sa.ram_gb),fGb(sb.ram_gb),"max"));
rows.push(mkRow(T.cmSto,fGb(sa.depolama_gb),fGb(sb.depolama_gb),"max"));
rows.push(mkRow(T.cmBat,fMah(sa.pil_mah),fMah(sb.pil_mah),"max"));
rows.push(mkRow(T.cmPow,fW(sa.guc_w),fW(sb.guc_w),"max"));
rows.push(mkRow(T.cmCap,fL(sa.kapasite_l),fL(sb.kapasite_l),"max"));
rows.push(mkRow(T.cmBt,sa.bt_surum,sb.bt_surum,"max"));
rows.push(mkRow(T.cmIp,sa.ip_sinifi,sb.ip_sinifi,"diff"));
rows.push(mkRow(T.cmEn,fEn(sa.enerji_sinifi),fEn(sb.enerji_sinifi),"en"));
const tblHtml=rows.filter(Boolean).join("");
const pick=peers.length>1?'<select class="cm-pick" id="cm-pick" aria-label="'+escX(T.cmPick)+'">'+peers.map(p=>'<option value="'+escX(p.id)+'"'+(p.id===peer.id?" selected":"")+'>'+escX(p.etiket+(p.fiyat?" · "+fmtP(p.fiyat):""))+'</option>').join("")+'</select>':"";
const refAt=PAGE.affiliate?' referrerpolicy="no-referrer-when-downgrade"':"";
const useIc=Boolean(a.icecat_var||b.icecat_var||PAGE.varyant.icecat);
const cards='<div class="cm-cards">'
+'<div class="cm-card'+(aWin?" win":"")+'"><span class="cm-b'+(aWin?" low":"")+'">'+escX(aWin?T.cmCheaper:(a.en_ucuz?T.cmLow:(a.magaza||"")))+'</span><div class="cm-img">'+(aImg?'<img src="'+escX(aImg)+'" alt="" referrerpolicy="no-referrer">':'<span class="var-ph"></span>')+'</div><div class="cm-t">'+escX(a.etiket||"")+'</div><div class="cm-p">'+escX(fmtP(aP))+'</div>'+(aHref?'<a class="cm-go" href="'+escX(aHref)+'">'+escX(T.cmOpen)+'</a>':"")+'</div>'
+'<div class="cm-card'+(bWin?" win":"")+'"><span class="cm-b'+(bWin?" low":"")+'">'+escX(bWin?T.cmCheaper:T.cmSel)+'</span><div class="cm-img">'+(bImg?'<img src="'+escX(bImg)+'" alt="" referrerpolicy="no-referrer">':'<span class="var-ph"></span>')+'</div><div class="cm-t">'+escX(b.etiket||"")+'</div><div class="cm-p">'+escX(fmtP(bP))+'</div>'+(buyHref?'<a class="cm-go" id="cm-buy" href="'+escX(buyHref)+'" target="_blank" rel="'+(PAGE.affiliate?"noopener sponsored":"noopener")+'"'+refAt+'>'+escX(T.cmGo)+'</a>':"")+'</div>'
+'</div>';
const foot=useIc?'<div class="sp-foot"><span>'+escX(T.spSrc)+'</span>'+icLink+'</div>':"";
cmModal.innerHTML='<div class="sd-backdrop" data-cmc="1"></div><div class="sd-sheet" role="document"><div class="sd-grab"></div><div class="sd-hdr"><div class="sd-hdr-left"><h3 id="cm-st-title">'+escX(T.cmT)+'</h3></div><div class="sd-hdr-right"><button type="button" class="cm-diff-btn'+(cmOnlyDiff?" on":"")+'" id="cm-diff" aria-pressed="'+String(cmOnlyDiff)+'">✓ '+escX(T.cmDiff)+'</button><button type="button" class="sd-close" data-cmc="1" aria-label="'+escX(T.cl)+'">✕</button></div></div><div class="sd-body">'+pick+cards+(tblHtml?'<div class="cm-tbl">'+tblHtml+'</div>':'<div class="sp-empty">'+escX(T.spNone)+'</div>')+'</div>'+foot+'</div>';
cmModal.querySelectorAll("[data-cmc]").forEach(el=>el.addEventListener("click",closeCm));
const db=cmModal.querySelector("#cm-diff");if(db)db.addEventListener("click",()=>{cmOnlyDiff=!cmOnlyDiff;drawCm("#cm-diff");});
const pk=cmModal.querySelector("#cm-pick");if(pk)pk.addEventListener("change",()=>{cmPeerId=pk.value;drawCm("#cm-pick");});
const cb=cmModal.querySelector("#cm-buy");if(cb)cb.addEventListener("click",()=>sendPing("satin_al"));
if(focusSel){const ft=cmModal.querySelector(focusSel);if(ft&&ft.focus)ft.focus();}
};
const openCm=trEl=>{
if(!cmModal){cmModal=D.createElement("div");cmModal.className="shop-modal";cmModal.setAttribute("role","dialog");cmModal.setAttribute("aria-modal","true");cmModal.setAttribute("aria-labelledby","cm-st-title");D.body.appendChild(cmModal);}
cmRet=trEl||D.activeElement;cmPrev=D.body.style.overflow||"";D.body.style.overflow="hidden";cmOnlyDiff=true;cmPeerId=peers[0].id;cmModal.hidden=false;drawCm(".sd-close");
};
$$("[data-cmp-open]").forEach(b=>b.addEventListener("click",()=>openCm(b)));
D.addEventListener("keydown",e=>{if(!cmModal||cmModal.hidden)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();closeCm();}},true);
}
}
})();