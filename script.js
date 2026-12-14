const CATS=["Torte i slatkiši","Pekarski proizvodi","Kuvana jela","Voće i povrće","Mliječni proizvodi","Ostalo"];
const KEY="onari-food-chain-v2";
const seed=[
 {id:1,title:"Torta od oraha",cat:"Torte i slatkiši",qty:"cijela torta, 12 kriški",place:"Sarajevo, Centar",until:"danas do 21:00",contact:"061 000 111",note:"Ostala nakon proslave. Sadrži orahe i jaja.",taken:false},
 {id:2,title:"Svježi hljeb i peciva",cat:"Pekarski proizvodi",qty:"6 komada",place:"Banja Luka",until:"danas do 19:00",contact:"065 222 333",note:"",taken:false},
 {id:3,title:"Grah i pečenica",cat:"Kuvana jela",qty:"4 porcije",place:"Tuzla",until:"sutra do 12:00",contact:"kontakt@primjer.ba",note:"Kuvano jučer, čuvano u frižideru.",taken:true}
];
let items=load();
function load(){try{const s=localStorage.getItem(KEY);if(s)return JSON.parse(s)}catch(e){}return seed}
function save(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

$("cat").innerHTML='<option value="">Sve kategorije</option>'+CATS.map(c=>`<option>${c}</option>`).join("");
$("catForm").innerHTML=CATS.map(c=>`<option>${c}</option>`).join("");

function card(i){return `<article class="item ${i.taken?"taken":""}">
 <span class="badge">${esc(i.cat)}</span><span class="badge ${i.taken?"r":"g"}">${i.picked?"Preuzeto":i.taken?"Rezervisano":"Dostupno"}</span>
 <h3>${esc(i.title)}</h3>
 <div class="meta"><span>Količina: ${esc(i.qty)}</span><span>Lokacija: ${esc(i.place)}</span><span>Do: ${esc(i.until)}</span></div>
 ${i.note?`<div>${esc(i.note)}</div>`:""}
 ${i.taken?"":`<div class="meta">Kontakt: ${esc(i.contact)}</div>`}
 <div class="actions">
  ${i.picked?"":i.taken?`${i.code?`<button class="btn" data-a="pick" data-id="${i.id}">Preuzmi hranu</button>`:""}<button class="btn alt" data-a="free" data-id="${i.id}">Vrati u ponudu</button>`:`<button class="btn" data-a="take" data-id="${i.id}">Rezerviši</button>`}
  <button class="btn alt" data-a="del" data-id="${i.id}">Ukloni</button>
 </div></article>`}

function render(){
 $("sAvail").textContent=items.filter(i=>!i.taken).length;
 $("sTaken").textContent=items.filter(i=>i.taken&&!i.picked).length;
 $("sAll").textContent=items.length;
 $("latest").innerHTML=items.slice(0,3).map(card).join("")||'<div class="empty">Još nema objava.</div>';
 const q=$("q").value.trim().toLowerCase(),c=$("cat").value,s=$("st").value;
 const shown=items.filter(i=>(!c||i.cat===c)&&(!s||!i.taken)&&(!q||(i.title+" "+i.place).toLowerCase().includes(q)));
 $("list").innerHTML=shown.length?shown.map(card).join(""):'<div class="empty">Nema ponuda za ovaj filter. Probaj drugu kategoriju ili objavi svoju ponudu.</div>';
}

function ask(text,input,cancel){return new Promise(res=>{
 const d=$("dlg");$("dlgText").textContent=text;$("dlgIn").hidden=!input;$("dlgIn").value="";$("dlgNo").hidden=!cancel;
 $("dlgOk").onclick=()=>{d.close();res(input?$("dlgIn").value:true)};
 $("dlgNo").onclick=()=>{d.close();res(null)};
 d.oncancel=()=>res(null);
 d.showModal();
})}

async function reserve(i){
 if(!await ask("Da li želite da rezervišete: "+i.title+"?",false,true))return;
 i.taken=true;
 i.code=String(Math.floor(100000+Math.random()*900000));
 await ask("Rezervacija je potvrđena. Vaš kod za preuzimanje je: "+i.code+"\nSačuvajte ga.");
}

async function pickUp(i){
 const code=await ask("Unesite kod za preuzimanje:",true,true);
 if(code===null)return;
 if(code.trim()!==i.code){await ask("Pogrešan kod.");return}
 i.picked=true;
 await ask("Kod je ispravan. Hrana je preuzeta.");
}

function route(){
 let v=location.hash.slice(1);
 if(!["pocetna","ponude","objavi","kako-radi"].includes(v))v="pocetna";
 document.querySelectorAll(".view").forEach(e=>e.classList.toggle("on",e.id==="v-"+v));
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.v===v));
 $("menu").classList.remove("open");$("burger").setAttribute("aria-expanded","false");
 window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
$("burger").onclick=()=>{const o=$("menu").classList.toggle("open");$("burger").setAttribute("aria-expanded",o)};
["q","cat","st"].forEach(id=>$(id).addEventListener("input",render));
document.addEventListener("click",async e=>{
 const b=e.target.closest("button[data-a]");if(!b)return;
 const id=+b.dataset.id,a=b.dataset.a;
 if(a==="del")items=items.filter(i=>i.id!==id);
 else{
  const i=items.find(i=>i.id===id);
  if(a==="take")await reserve(i);
  else if(a==="pick")await pickUp(i);
  else{i.taken=false;delete i.code}
 }
 save();render();
});
$("form").onsubmit=e=>{
 e.preventDefault();
 items.unshift({id:Date.now(),...Object.fromEntries(new FormData(e.target)),taken:false});
 save();e.target.reset();render();location.hash="#ponude";
};
render();route();
