'use strict';
/* CodeVault v1.0.14 - guest use on this device; optional Google, GitHub or email sign-in syncs snippets. No AI. */
const KEY='codevault_v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const LANGUAGES=['Python','JavaScript','HTML/CSS','C','C++','Java'];
const cleanStr=(v,max,fallback)=>{if(typeof v==='string')return v.slice(0,max);if(typeof v==='number'||typeof v==='boolean')return String(v).slice(0,max);return fallback||'';};
const cleanId=v=>(typeof v==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(v))?v:uid();
const cleanDate=v=>(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v))?v:null;
function cleanCollections(v){if(!Array.isArray(v))return [];const out=[];v.forEach(c=>{const n=cleanStr(c,60,'').trim();if(n&&out.indexOf(n)<0&&out.length<100)out.push(n);});return out;}
function cleanFiles(v,fallbackCode){
 const files=[];
 if(Array.isArray(v)){v.slice(0,20).forEach(f=>{if(f&&typeof f==='object'&&typeof f.code==='string')files.push({name:cleanStr(f.name,120,'main').trim()||'main',code:f.code.slice(0,100000)});});}
 if(!files.length&&typeof fallbackCode==='string')files.push({name:'main',code:fallbackCode.slice(0,100000)});
 return files;
}
function cleanComments(v){
 if(!Array.isArray(v))return [];
 const out=[];
 v.slice(0,100).forEach(c=>{if(!c||typeof c!=='object')return;const line=Math.floor(Number(c.line));const text=cleanStr(c.text,500,'');if(Number.isFinite(line)&&line>=1&&line<=100000&&text)out.push({line:line,text:text});});
 return out;
}
function cleanSnippet(x,opts){
 opts=opts||{};
 if(!x||typeof x!=='object'||Array.isArray(x))return null;
 const title=cleanStr(x.title,120,'').trim();
 const files=cleanFiles(x.files,x.code);
 const code=files.map(f=>f.code).join('\n');
 if(!title||!code.trim())return null;
 let tags=[];
 if(Array.isArray(x.tags))tags=x.tags.map(t=>cleanStr(t,40,'').trim()).filter(Boolean).slice(0,20);
 else if(typeof x.tags==='string')tags=x.tags.split(',').map(t=>t.trim().slice(0,40)).filter(Boolean).slice(0,20);
 return {id:opts.keepId?cleanId(x.id):uid(),title:title,language:LANGUAGES.indexOf(x.language)>=0?x.language:'Python',collection:cleanStr(x.collection,60,'Python').trim()||'Python',tags:tags,description:cleanStr(x.description,500,''),notes:cleanStr(x.notes,5000,''),code:code,files:files,comments:cleanComments(x.comments),favourite:!!x.favourite,pinned:!!x.pinned,locked:opts.keepLocked?!!x.locked:false,revision:!!x.revision,createdAt:Number.isFinite(x.createdAt)?x.createdAt:Date.now(),updatedAt:Number.isFinite(x.updatedAt)?x.updatedAt:Date.now(),isStarter:!!x.isStarter,nextReview:cleanDate(x.nextReview),lastRevised:cleanDate(x.lastRevised)};
}
function findSnippetEl(id){const els=document.querySelectorAll('.snippet');for(let i=0;i<els.length;i++){if(els[i].dataset.id===id)return els[i];}return null;}
const todayStr=()=>new Date().toISOString().slice(0,10);
function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;setTimeout(()=>{t.hidden=true;},2600);}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type||'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const STARTERS=[
 {title:'Reverse a list',language:'Python',collection:'Exam Codes',tags:['list','exam'],description:'Reverse a list without using reverse().',code:'nums = [1, 2, 3, 4]\nreversed_nums = nums[::-1]\nprint(reversed_nums)  # [4, 3, 2, 1]',notes:'Slicing [::-1] is the fastest way in an exam.'},
 {title:'Count words with a dictionary',language:'Python',collection:'Python',tags:['dict','loop'],description:'Count how often each word appears.',code:'words = ["a", "b", "a", "c", "b", "a"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nprint(counts)',notes:'dict.get(key, 0) avoids a KeyError.'},
 {title:'Function with default argument',language:'Python',collection:'Python',tags:['function'],description:'A reusable function with a default value.',code:'def greet(name="Prateek"):\n    return f"Hello, {name}!"\n\nprint(greet())\nprint(greet("Maxx"))',notes:'Default arguments make a function easy to reuse.'},
 {title:'Read a text file safely',language:'Python',collection:'Projects',tags:['file','io'],description:'Read a file line by line with with-open.',code:'with open("notes.txt", "r", encoding="utf-8") as f:\n    for line in f:\n        print(line.strip())',notes:'with closes the file for you, even on error.'},
 {title:'NumPy basics - array mean',language:'Python',collection:'Exam Codes',tags:['numpy','array'],description:'Create an array and find its mean.',code:'import numpy as np\narr = np.array([10, 20, 30, 40])\nprint(arr.mean())  # 25.0\nprint(arr + 5)     # [15 25 35 45]',notes:'NumPy works on whole arrays at once - no loop needed.'}
];
const TEMPLATES={
 python:{title:'Python - main + function',language:'Python',code:'def main():\n    print("Hello, CodeVault!")\n\nif __name__ == "__main__":\n    main()'},
 'python-class':{title:'Python - class',language:'Python',code:'class Student:\n    def __init__(self, name):\n        self.name = name\n\n    def greet(self):\n        return f"Hello, {self.name}"\n\ns = Student("Prateek")\nprint(s.greet())'},
 js:{title:'JavaScript - function',language:'JavaScript',code:'function greet(name) {\n  return "Hello, " + name + "!";\n}\n\nconsole.log(greet("CodeVault"));'},
 html:{title:'HTML - starter page',language:'HTML/CSS',code:'<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>My Page</title>\n</head>\n<body>\n  <h1>Hello</h1>\n</body>\n</html>'},
 c:{title:'C - main',language:'C',code:'#include <stdio.h>\n\nint main(void) {\n    printf("Hello, CodeVault!\\n");\n    return 0;\n}'}
};
const BADGES=[
 {id:'first',label:'First Snippet',test:s=>s.snippets.length>=1},
 {id:'ten',label:'10 Snippets',test:s=>s.snippets.length>=10},
 {id:'poly',label:'Polyglot (3 languages)',test:s=>new Set(s.snippets.map(x=>x.language)).size>=3},
 {id:'fav5',label:'5 Favourites',test:s=>s.snippets.filter(x=>x.favourite).length>=5},
 {id:'streak3',label:'3-Day Streak',test:s=>(s.streak.count||0)>=3}
];
const ONBOARD=[
 {id:'signin',label:'Sign in with Google, GitHub or an email code (optional; phone number required for an account)'},
 {id:'create',label:'Create your first snippet'},
 {id:'fav',label:'Favourite a snippet'},
 {id:'export',label:'Export a JSON backup'},
 {id:'run',label:'Run a JavaScript snippet'},
 {id:'flash',label:'Open Flashcards once'}
];
let state={snippets:[],collections:['Python','Web Dev','Exam Codes','Projects'],settings:{theme:'light',fontSize:14,tabSize:4,pinHash:'',pinSalt:'',pinKdf:0},streak:{lastDate:'',count:0},badges:[],onboard:{},unlocked:{}};
let activeCollection='',currentFiles=[{name:'main',code:''}],currentFileIdx=0,currentComments=[],studyIndex=0,studyMode='flash',studyItems=[],pinTarget=null,pinAction=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(Object.assign({},state,{unlocked:{}})));}catch(e){toast('Could not save - browser storage is full or blocked.');}}
let legacyPin='';
function load(){
 try{
  const raw=localStorage.getItem(KEY);if(!raw)return false;
  const d=JSON.parse(raw);
  if(!d||typeof d!=='object'||!Array.isArray(d.snippets))return false;
  const seen={};
  state.snippets=d.snippets.map(x=>cleanSnippet(x,{keepId:true,keepLocked:true})).filter(Boolean).map(sn=>{if(seen[sn.id])sn.id=uid();seen[sn.id]=true;return sn;});
  const colls=cleanCollections(d.collections);
  if(colls.length)state.collections=colls;
  const ds=(d.settings&&typeof d.settings==='object')?d.settings:{};
  const pinHash=(typeof ds.pinHash==='string'&&/^[0-9a-f]{64}$/.test(ds.pinHash))?ds.pinHash:'';
  const pinSalt=(typeof ds.pinSalt==='string'&&/^[0-9a-f]{16,64}$/.test(ds.pinSalt)&&pinHash)?ds.pinSalt:'';
  const pinKdf=(Number.isInteger(ds.pinKdf)&&ds.pinKdf>=100000&&ds.pinKdf<=2000000)?ds.pinKdf:0;
  state.settings={theme:ds.theme==='dark'?'dark':'light',fontSize:[13,14,16,18].indexOf(ds.fontSize)>=0?ds.fontSize:14,tabSize:[2,4,8].indexOf(ds.tabSize)>=0?ds.tabSize:4,pinHash:pinSalt?pinHash:'',pinSalt:pinSalt,pinKdf:pinSalt?pinKdf:0};
  if(!state.settings.pinHash&&typeof ds.pin==='string'&&/^\d{4}$/.test(ds.pin))legacyPin=ds.pin;
  const st=(d.streak&&typeof d.streak==='object')?d.streak:{};
  state.streak={lastDate:cleanDate(st.lastDate)||'',count:Number.isFinite(st.count)?Math.max(0,Math.floor(st.count)):0};
  state.badges=Array.isArray(d.badges)?d.badges.filter(id=>BADGES.some(b=>b.id===id)):[];
  state.onboard={};
  if(d.onboard&&typeof d.onboard==='object')ONBOARD.forEach(o=>{if(d.onboard[o.id])state.onboard[o.id]=true;});
  state.unlocked={};
  return true;
 }catch(e){return false;}
}
const hasPin=()=>!!(state.settings.pinHash&&state.settings.pinSalt);
function bytesToHex(b){return Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');}
function hexToBytes(h){const b=new Uint8Array(h.length/2);for(let i=0;i<b.length;i++)b[i]=parseInt(h.substr(i*2,2),16);return b;}
const PIN_KDF_ITERATIONS=600000;
async function hashPin(pin,saltHex,iterations){
 const subtle=globalThis.crypto&&globalThis.crypto.subtle;
 if(!subtle)throw new Error('WebCrypto is not available in this browser context.');
 const salt=hexToBytes(saltHex),pinBytes=new TextEncoder().encode(String(pin));
 if(iterations){
  /* Slow salted hash (PBKDF2-HMAC-SHA256): even if the synced data
     leaks, a 4-digit PIN cannot be brute-forced quickly. */
  const material=await subtle.importKey('raw',pinBytes,'PBKDF2',false,['deriveBits']);
  const bits=await subtle.deriveBits({name:'PBKDF2',salt:salt,iterations:iterations,hash:'SHA-256'},material,256);
  return bytesToHex(new Uint8Array(bits));
 }
 /* Legacy fast hash, only to verify PINs saved by older versions.
    A successful verify rehashes with PBKDF2 (see verifyPin). */
 const data=new Uint8Array(salt.length+pinBytes.length);
 data.set(salt);data.set(pinBytes,salt.length);
 return bytesToHex(new Uint8Array(await subtle.digest('SHA-256',data)));
}
async function setPin(pin){
 const salt=bytesToHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
 const hash=await hashPin(pin,salt,PIN_KDF_ITERATIONS);
 state.settings.pinSalt=salt;state.settings.pinHash=hash;state.settings.pinKdf=PIN_KDF_ITERATIONS;delete state.settings.pin;save();
}
async function verifyPin(pin){
 if(!hasPin())return false;
 const h=await hashPin(pin,state.settings.pinSalt,state.settings.pinKdf||0),stored=state.settings.pinHash;
 let diff=h.length^stored.length;
 for(let i=0;i<Math.min(h.length,stored.length);i++)diff|=h.charCodeAt(i)^stored.charCodeAt(i);
 if(diff!==0)return false;
 if(!state.settings.pinKdf){try{await setPin(pin);}catch(e){}}
 return true;
}
async function migrateLegacyPin(){
 if(!legacyPin)return;
 const pin=legacyPin;legacyPin='';
 try{await setPin(pin);applySettings();toast('Your saved PIN was upgraded to a salted hash.');}
 catch(e){toast('Could not upgrade the saved PIN in this browser. Please set a new PIN in Data & settings.');}
}
function markOnboard(id){if(!state.onboard[id]){state.onboard[id]=true;save();renderOnboard();}}
function recordSaveStreak(){const t=todayStr(),st=state.streak;if(st.lastDate===t)return;const y=new Date(Date.now()-86400000).toISOString().slice(0,10);st.count=(st.lastDate===y)?(st.count||0)+1:1;st.lastDate=t;checkBadges();}
function checkBadges(){BADGES.forEach(b=>{if(b.test(state)&&state.badges.indexOf(b.id)<0){state.badges.push(b.id);toast('Badge earned: '+b.label);}});}
function detectLanguage(code){
 if(/<\s*html|<\s*div|<\s*body|<!DOCTYPE/i.test(code))return 'HTML/CSS';
 if(/#include|int\s+main\s*\(/.test(code))return /std::|cout/.test(code)?'C++':'C';
 if(/public\s+class|System\.out/.test(code))return 'Java';
 if(/def\s+\w+|import\s+\w+|print\(/.test(code))return 'Python';
 if(/function\s+\w+|const\s+\w+\s*=|console\.log/.test(code))return 'JavaScript';
 return '';
}
function highlight(code){
 const h=esc(code);
 return h.replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|\b(?:def|class|return|import|from|if|else|elif|for|while|try|except|with|as|function|const|let|var|new|public|static|void|int|include)\b|\b\d+(?:\.\d+)?\b)/g,function(m){
  if(m.indexOf('&quot;')===0||m.indexOf('&#39;')===0)return '<span class="str">'+m+'</span>';
  if(/^\d/.test(m))return '<span class="num">'+m+'</span>';
  return '<span class="kw">'+m+'</span>';
 });
}
function mainCode(s){if(Array.isArray(s.files)&&s.files.length)return s.files.map(f=>typeof f.code==='string'?f.code:'').join('\n');return typeof s.code==='string'?s.code:'';}
function applySettings(){document.body.classList.toggle('dark',state.settings.theme==='dark');document.documentElement.style.setProperty('--code-font',state.settings.fontSize+'px');document.documentElement.style.setProperty('--tab',state.settings.tabSize);$('setTheme').value=state.settings.theme;$('setFont').value=String(state.settings.fontSize);$('setTab').value=String(state.settings.tabSize);$('setPin').value='';$('setPin').placeholder=hasPin()?'PIN is set - enter a new PIN to change it':'Set a PIN';const rp=$('btnRemovePin');if(rp)rp.hidden=!hasPin();}

function getFiltered(){
 const q=$('searchInput').value.trim(),useRegex=$('regexToggle').checked,favOnly=$('favOnly').checked,lang=$('langFilter').value,coll=$('collFilter').value;
 let re=null;
 if(q&&useRegex){try{re=new RegExp(q,'i');}catch(e){toast('Invalid regex - using plain text search.');}}
 return state.snippets.filter(s=>{
  if(favOnly&&!s.favourite)return false;
  if(lang&&s.language!==lang)return false;
  if(coll&&s.collection!==coll)return false;
  if(activeCollection&&s.collection!==activeCollection)return false;
  if(!q)return true;
  const hay=s.title+' '+s.description+' '+(s.tags||[]).join(' ')+((s.locked&&!state.unlocked[s.id])?'':' '+mainCode(s)+' '+(s.notes||''));
  if(re)return re.test(hay);
  return hay.toLowerCase().indexOf(q.toLowerCase())>=0;
 }).sort((a,b)=>((b.pinned?1:0)-(a.pinned?1:0))||((b.favourite?1:0)-(a.favourite?1:0))||(b.updatedAt-a.updatedAt));
}
function renderStats(){
 $('statTotal').textContent=state.snippets.length;
 const counts={};state.snippets.forEach(s=>{counts[s.language]=(counts[s.language]||0)+1;});
 let top='—',n=0;Object.keys(counts).forEach(k=>{if(counts[k]>n){n=counts[k];top=k;}});
 $('statLang').textContent=top;
 $('statFav').textContent=state.snippets.filter(s=>s.favourite).length;
 $('statStreak').textContent=String(state.streak.count||0);
 $('statLines').textContent=state.snippets.reduce((a,s)=>a+mainCode(s).split('\n').length,0)+' lines saved';
 $('badgeRow').innerHTML=BADGES.filter(b=>state.badges.indexOf(b.id)>=0).map(b=>'<span class="badge">'+esc(b.label)+'</span>').join('')||'<span class="muted small">No badges yet — save a snippet to earn one.</span>';
 const due=state.snippets.filter(s=>s.revision&&(!s.nextReview||s.nextReview<=todayStr()));
 $('revisionList').innerHTML=due.length?due.map(s=>'<li>'+esc(s.title)+' <button class="btn small" data-revised="'+esc(s.id)+'">Mark revised</button></li>').join(''):'<li class="muted">Nothing due. Mark a snippet for exam revision to see it here.</li>';
 document.querySelectorAll('[data-revised]').forEach(b=>b.onclick=()=>{const s=state.snippets.find(x=>x.id===b.dataset.revised);if(s){s.nextReview=new Date(Date.now()+3*86400000).toISOString().slice(0,10);s.lastRevised=todayStr();save();renderAll();toast('Revision done — next review in 3 days.');}});
}
function renderOnboard(){
 const done=ONBOARD.filter(o=>state.onboard[o.id]).length;
 $('onboardProgress').textContent=done+' of '+ONBOARD.length+' done';
 $('onboardBar').style.width=(done/ONBOARD.length*100)+'%';
 $('onboardList').innerHTML=ONBOARD.map(o=>'<li><input type="checkbox" '+(state.onboard[o.id]?'checked':'')+' data-ob="'+esc(o.id)+'"> <span>'+esc(o.label)+'</span></li>').join('');
 document.querySelectorAll('[data-ob]').forEach(c=>c.onchange=()=>{state.onboard[c.dataset.ob]=c.checked;save();renderOnboard();});
}
function renderCollections(){
 $('collectionList').innerHTML=state.collections.map(c=>'<li><button class="btn small ghost" data-coll="'+esc(c)+'">'+esc(c)+'</button> '+state.snippets.filter(s=>s.collection===c).length+' <span class="muted small">'+(activeCollection===c?'(active — click again to clear)':'')+'</span></li>').join('');
 document.querySelectorAll('[data-coll]').forEach(b=>b.onclick=()=>{activeCollection=(activeCollection===b.dataset.coll)?'':b.dataset.coll;renderAll();});
 $('collFilter').innerHTML='<option value="">All collections</option>'+state.collections.map(c=>'<option'+( $('collFilter').value===c?' selected':'')+'>'+esc(c)+'</option>').join('');
 $('fColl').innerHTML=state.collections.map(c=>'<option>'+esc(c)+'</option>').join('');
}
function copyText(txt,msg){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(()=>toast(msg||'Copied.')).catch(()=>fallbackCopy(txt,msg));}else fallbackCopy(txt,msg);}
function fallbackCopy(txt,msg){const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg||'Copied.');}catch(e){toast('Copy failed — select the text manually.');}ta.remove();}
function requestUnlock(s,action){
 if(!s.locked||state.unlocked[s.id]){action();return;}
 if(!hasPin()){toast('This snippet is locked but no PIN is set. Set a PIN in Data & settings first.');return;}
 pinTarget=s.id;pinAction=action;$('pinInput').value='';$('pinError').hidden=true;$('pinModal').hidden=false;$('pinInput').focus();
}
function codeLinesHtml(code){
 const lines=highlight(code).split('\n');
 return lines.map((l,i)=>'<span class="cl"><span class="ln">'+(i+1)+'</span><span class="lc">'+(l||' ')+'</span></span>').join('');
}
function renderList(){
 const list=getFiltered(),el=$('snippetList');
 $('emptyState').hidden=list.length>0;
 el.innerHTML=list.map(s=>{
  const locked=s.locked&&!state.unlocked[s.id];
  const fileNames=(s.files||[]).map(f=>esc(f.name)).join(', ');
  const fileLabel=(s.files||[]).length>1?esc(s.files[0].name)+' +'+((s.files||[]).length-1)+' more':(fileNames||'main');
  const codeInner=locked?'••••••••••••••••••••\n••••••••••••••••••••\nLocked — enter your PIN to view this code.':codeLinesHtml(mainCode(s));
  const codeHtml='<div class="code-block"><div class="code-head"><span class="file-name">'+fileLabel+'</span><span class="lang">'+esc(s.language)+'</span><span class="spacer"></span>'+(locked?'<span class="muted small">Locked</span>':'<button class="btn small" data-act="copy" data-id="'+esc(s.id)+'">Copy</button>'+(['JavaScript','Python','HTML/CSS'].includes(s.language)?'<button class="btn small" data-act="run" data-id="'+esc(s.id)+'">Run</button>':''))+'</div><pre class="code'+(locked?' locked-code':'')+'">'+codeInner+'</pre></div>';
  return '<article class="snippet'+(s.pinned?' pinned':'')+'" data-id="'+esc(s.id)+'">'
  +'<div class="snippet-head"><div><span class="lang">'+esc(s.language)+'</span> <strong>'+esc(s.title)+'</strong> '+(s.isStarter?'<span class="tag">Starter</span>':'')+(s.pinned?' <span class="tag">Pinned</span>':'')+(s.favourite?' <span class="tag">★ Favourite</span>':'')+(s.locked?' <span class="tag">Locked</span>':'')+(s.revision?' <span class="tag">Revision</span>':'')+'</div><span class="muted small">'+esc(s.collection||'')+'</span></div>'
  +(s.description?'<p>'+esc(s.description)+'</p>':'')
  +'<p>'+(s.tags||[]).map(t=>'<span class="tag">#'+esc(t)+'</span>').join('')+'</p>'
  +codeHtml
  +(!locked&&s.notes?'<p class="small"><strong>Notes:</strong> '+esc(s.notes)+'</p>':'')
  +(!locked&&(s.comments||[]).length?'<p class="small"><strong>Line comments:</strong> '+(s.comments||[]).map(c=>'Line '+esc(c.line)+': '+esc(c.text)).join(' | ')+'</p>':'')
  +'<div class="row wrap">'
  +'<button class="btn small" data-act="copy" data-id="'+esc(s.id)+'">Copy</button>'
  +'<button class="btn small" data-act="edit" data-id="'+esc(s.id)+'">Edit</button>'
  +'<button class="btn small" data-act="dup" data-id="'+esc(s.id)+'">Duplicate</button>'
  +'<button class="btn small" data-act="fav" data-id="'+esc(s.id)+'">'+(s.favourite?'★ Unfavourite':'☆ Favourite')+'</button>'
  +'<button class="btn small" data-act="pin" data-id="'+esc(s.id)+'">'+(s.pinned?'Unpin':'Pin')+'</button>'
  +(['JavaScript','Python','HTML/CSS'].includes(s.language)?'<button class="btn small" data-act="run" data-id="'+esc(s.id)+'">▶ Run</button>':'')
  +'<button class="btn small" data-act="img" data-id="'+esc(s.id)+'">Save as image</button>'
  +'<button class="btn small" data-act="embed" data-id="'+esc(s.id)+'">Embed code</button>'
  +'<button class="btn small" data-act="print" data-id="'+esc(s.id)+'">Print / PDF</button>'
  +'<button class="btn small danger" data-act="del" data-id="'+esc(s.id)+'">Delete</button>'
  +'</div><div class="run-out" id="out-'+esc(s.id)+'"></div></article>';
 }).join('');
 el.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>handleAction(b.dataset.act,b.dataset.id));
}
function handleAction(act,id){
 const s=state.snippets.find(x=>x.id===id);if(!s)return;
 if(act==='copy'){requestUnlock(s,()=>copyText(mainCode(s),'Code copied.'));return;}
 if(act==='edit'){requestUnlock(s,()=>openEditor(s));return;}
 if(act==='dup'){requestUnlock(s,()=>{const c=JSON.parse(JSON.stringify(s));c.id=uid();c.title=s.title+' (copy)';c.isStarter=false;c.createdAt=Date.now();c.updatedAt=Date.now();state.snippets.unshift(c);save();renderAll();toast('Duplicated.');});return;}
 if(act==='fav'){s.favourite=!s.favourite;if(s.favourite)markOnboard('fav');save();renderAll();checkBadges();return;}
 if(act==='pin'){s.pinned=!s.pinned;save();renderAll();return;}
 if(act==='del'){if(confirm('Delete "'+s.title+'"? This cannot be undone.')){state.snippets=state.snippets.filter(x=>x.id!==id);save();renderAll();toast('Deleted.');}return;}
 if(act==='run'){requestUnlock(s,()=>{if(s.language==='Python')runPython(s);else if(s.language==='HTML/CSS')previewHtml(s);else runSnippet(s);});return;}
 if(act==='img'){requestUnlock(s,()=>snippetToImage(s));return;}
 if(act==='embed'){requestUnlock(s,()=>{const code='<pre><code>'+esc(mainCode(s))+'</code></pre>';copyText(code,'Embed code copied. Paste it in your blog or docs.');});return;}
 if(act==='print'){requestUnlock(s,()=>printSnippet(s));return;}
}
/* Static runner harness. It lives in runner.html, a separate same-origin
   page loaded in a sandboxed iframe with an opaque origin (no
   allow-same-origin), so the snippet it executes cannot reach this page's
   DOM or localStorage. runner.html carries its own CSP allowing eval
   there only, which keeps 'unsafe-eval' out of this page's CSP.
   RUNNER_CODE below is kept as the reference copy; runner.html must
   contain the same harness text. */
const RUNNER_CODE="(function(){var logs=[];function fmt(a){try{return (typeof a==='object'&&a!==null)?JSON.stringify(a):String(a);}catch(e){return String(a);}}function push(prefix,args){if(logs.length<200)logs.push(prefix+Array.prototype.map.call(args,fmt).join(' '));}var fakeConsole={log:function(){push('',arguments);},error:function(){push('Error: ',arguments);},warn:function(){push('Warn: ',arguments);},info:function(){push('',arguments);}};window.addEventListener('message',function handler(e){if(e.source!==window.parent)return;var d=e.data;if(!d||d.type!=='codevault-run'||typeof d.code!=='string')return;window.removeEventListener('message',handler);var error='';try{if(window.origin&&window.origin!=='null')throw new Error('Sandbox unavailable: runner is not isolated, code was not run.');var storageReachable=false;try{void window.localStorage;storageReachable=true;}catch(ignore){}if(storageReachable)throw new Error('Sandbox unavailable: storage is reachable, code was not run.');new Function('console','localStorage','sessionStorage','indexedDB','document','window','self','globalThis','parent','top','frames','location','navigator','fetch','XMLHttpRequest','WebSocket','EventSource','importScripts','caches','cookieStore',d.code)(fakeConsole);}catch(err){error=String((err&&err.message)||err);}window.parent.postMessage({type:'codevault-run-result',token:d.token,logs:logs,error:error},'*');});})();";
function runSnippet(s){
 markOnboard('run');
 const out=$('out-'+s.id);if(!out)return;
 out.innerHTML='';
 const pre=document.createElement('pre');pre.className='code';pre.textContent='\u25b6 Running\u2026';out.appendChild(pre);
 const frame=document.createElement('iframe');
 frame.setAttribute('sandbox','allow-scripts');
 frame.hidden=true;frame.title='Sandboxed code runner';
 const token=(globalThis.crypto&&globalThis.crypto.getRandomValues)?bytesToHex(globalThis.crypto.getRandomValues(new Uint8Array(16))):String(Date.now())+'-'+Math.random().toString(36).slice(2);
 let done=false,timer=null;
 function finish(text){if(done)return;done=true;if(timer)clearTimeout(timer);window.removeEventListener('message',onMessage);frame.remove();pre.textContent=text;}
 function onMessage(e){
  if(e.source!==frame.contentWindow)return;
  const d=e.data;
  if(!d||d.type!=='codevault-run-result'||d.token!==token)return;
  if(d.error){finish('\u25b6 Error:\n'+cleanStr(d.error,2000,''));return;}
  const logsText=Array.isArray(d.logs)?d.logs.slice(0,200).map(x=>cleanStr(x,5000,'')).join('\n'):'';
  finish('\u25b6 Output:\n'+(logsText||'(no output)'));
 }
 window.addEventListener('message',onMessage);
 timer=setTimeout(()=>finish('\u25b6 Error:\nTimed out after 3 seconds. The code may contain an infinite loop.'),3000);
 frame.onload=()=>{try{frame.contentWindow.postMessage({type:'codevault-run',token:token,code:mainCode(s)},'*');}catch(e){finish('\u25b6 Error:\nCould not start the sandboxed runner.');}};
 frame.src='runner.html';
 out.appendChild(frame);
}

/* ---- Python compiler (Pyodide in a Web Worker, no server) ----
   Pyodide is lazy-loaded from a pinned CDN version only on the first
   Python Run, inside a worker so an infinite loop can be terminated
   without freezing the page. The worker has no access to this page's
   DOM or localStorage. */
const PYODIDE_VERSION='0.26.4';
const PYODIDE_CDN='https://cdn.jsdelivr.net/pyodide/v'+PYODIDE_VERSION+'/full/';
const PY_WORKER_CODE=[
"let pyodide=null,loading=null;",
"async function ensure(){if(pyodide)return pyodide;if(!loading){loading=(async()=>{importScripts('"+PYODIDE_CDN+"pyodide.js');pyodide=await loadPyodide({indexURL:'"+PYODIDE_CDN+"'});return pyodide;})();}return loading;}",
"self.onmessage=async e=>{const d=e.data;if(d&&d.type==='preload-python'){try{await ensure();self.postMessage({type:'python-preloaded',token:d.token});}catch(ex){self.postMessage({type:'python-preload-error',token:d.token,error:String((ex&&ex.message)||ex)});}return;}if(!d||d.type!=='run-python')return;let out='',err='';try{const py=await ensure();self.postMessage({type:'python-loaded',token:d.token});const lines=String(d.stdin||'').split('\\n');let li=0;py.setStdout({batched:t=>{out+=t+'\\n';}});py.setStderr({batched:t=>{err+=t+'\\n';}});py.setStdin({stdin:()=>li<lines.length?lines[li++]:null});await py.runPythonAsync(d.code);self.postMessage({type:'python-result',token:d.token,output:out,error:err});}catch(ex){self.postMessage({type:'python-result',token:d.token,output:out,error:err+String((ex&&ex.message)||ex)});}};"
].join('\n');
let pyWorker=null,pyWorkerUrl=null,pyLoaded=false,pyPreloading=false;
function getPyWorker(){
 if(pyWorker)return pyWorker;
 pyWorkerUrl=URL.createObjectURL(new Blob([PY_WORKER_CODE],{type:'text/javascript'}));
 pyWorker=new Worker(pyWorkerUrl);
 return pyWorker;
}
function killPyWorker(){if(pyWorker){pyWorker.terminate();pyWorker=null;}if(pyWorkerUrl){URL.revokeObjectURL(pyWorkerUrl);pyWorkerUrl=null;}pyLoaded=false;pyPreloading=false;}
function setEditorResultPlaceholder(text){const eo=$('out-editor');if(!eo)return;const ph=eo.querySelector('.run-placeholder');if(ph)ph.textContent=text;}
function preloadPython(){
 if(pyLoaded){setEditorResultPlaceholder('Python is ready. Press Run and the result will appear here.');return;}
 if(pyPreloading)return;
 pyPreloading=true;
 setEditorResultPlaceholder('Loading Python in the background\u2026 You can write code now; press Run when ready.');
 try{
  const worker=getPyWorker();
  const onPreload=e=>{
   const d=e.data;if(!d||d.token!=='preload')return;
   if(d.type==='python-preloaded'){pyLoaded=true;pyPreloading=false;worker.removeEventListener('message',onPreload);setEditorResultPlaceholder('Python is ready. Press Run and the result will appear here.');}
   else if(d.type==='python-preload-error'){pyPreloading=false;worker.removeEventListener('message',onPreload);setEditorResultPlaceholder('Python could not load yet. Press Run to try again.');}
  };
  worker.addEventListener('message',onPreload);
  worker.postMessage({type:'preload-python',token:'preload'});
 }catch(e){pyPreloading=false;setEditorResultPlaceholder('Python could not load yet. Press Run to try again.');}
}
function runPython(s){
 markOnboard('run');
 const out=$('out-'+s.id);if(!out)return;
 const code=mainCode(s);
 out.innerHTML='';
 const pre=document.createElement('pre');pre.className='code';
 const needsInput=/\binput\s*\(/.test(code);
 function execute(stdinText){
  pre.textContent=pyLoaded?'\u25b6 Running Python\u2026':'\u25b6 Loading Python\u2026 (first run downloads the Python runtime, this can take a few seconds)';
  if(!pre.parentNode)out.appendChild(pre);
  const token=String(Date.now())+'-'+Math.random().toString(36).slice(2);
  let done=false,execTimer=null;
  const worker=getPyWorker();
  function finish(text){if(done)return;done=true;if(execTimer)clearTimeout(execTimer);clearTimeout(loadTimer);worker.removeEventListener('message',onMessage);pre.textContent=text;}
  function onMessage(e){
   const d=e.data;if(!d||d.token!==token)return;
   if(d.type==='python-loaded'){pyLoaded=true;pre.textContent='\u25b6 Running Python\u2026';execTimer=setTimeout(()=>{killPyWorker();finish('\u25b6 Error:\nTimed out after 10 seconds. The code may contain an infinite loop.');},10000);return;}
   if(d.type==='python-result'){
    const output=cleanStr(d.output||'',20000,'').replace(/\n+$/,'');
    const error=cleanStr(d.error||'',5000,'').replace(/\n+$/,'');
    if(error&&!output)finish('\u25b6 Error:\n'+error);
    else finish('\u25b6 Output:\n'+(output||'(no output)')+(error?'\n\u25b6 Error:\n'+error:''));
   }
  }
  worker.addEventListener('message',onMessage);
  worker.onerror=()=>{killPyWorker();finish('\u25b6 Error:\nPython runtime failed to load. Check your internet connection and try again.');};
  const loadTimer=setTimeout(()=>{if(!pyLoaded){killPyWorker();finish('\u25b6 Error:\nPython runtime took too long to load. Check your internet connection and try again.');}},60000);
  worker.postMessage({type:'run-python',token:token,code:code,stdin:stdinText||''});
 }
 if(needsInput){
  const label=document.createElement('label');label.className='field';
  label.innerHTML='<span>Program input (one value per line, for input())</span>';
  const ta=document.createElement('textarea');ta.className='stdin-box';ta.rows=3;ta.placeholder='Type input values here, one per line';
  const btn=document.createElement('button');btn.className='btn small';btn.type='button';btn.textContent='\u25b6 Run Python';
  btn.onclick=()=>execute(ta.value);
  label.appendChild(ta);out.appendChild(label);out.appendChild(btn);out.appendChild(pre);
  pre.textContent='\u25b6 Ready. Add input above, then run.';
  ta.focus();
 }else{
  out.appendChild(pre);execute('');
 }
}
/* ---- HTML/CSS live preview in a sandboxed iframe (opaque origin) ---- */
function previewHtml(s){
 markOnboard('run');
 const out=$('out-'+s.id);if(!out)return;
 out.innerHTML='';
 const files=(s.files&&s.files.length)?s.files:[{name:'main',code:s.code||''}];
 const htmlFile=files.find(f=>/\.html?$/i.test(f.name))||files[0];
 const css=files.filter(f=>/\.css$/i.test(f.name)).map(f=>f.code).join('\n');
 const js=files.filter(f=>/\.js$/i.test(f.name)).map(f=>f.code).join('\n');
 let doc=htmlFile.code||'';
 const isFullDoc=/<html[\s>]/i.test(doc);
 if(!isFullDoc){
  const looksCss=!/<[a-z][\s\S]*>/i.test(doc)&&/[{}]/.test(doc);
  doc='<!DOCTYPE html><html><head><meta charset="UTF-8">'+(looksCss?'<style>'+doc.replace(/<\/style/gi,'<\\/style')+'</style>':'')+'</head><body>'+(looksCss?'<h1>Preview</h1><p>Your CSS is applied to this sample page.</p><button>Button</button>':doc)+'</body></html>';
 }
 if(css&&isFullDoc){
  const styleTag='<style>'+css.replace(/<\/style/gi,'<\\/style')+'</style>';
  doc=/<\/head>/i.test(doc)?doc.replace(/<\/head>/i,styleTag+'</head>'):styleTag+doc;
 }
 if(js){
  const scriptTag='<script>'+js.replace(/<\/script/gi,'<\\/script')+'<\/script>';
  doc=/<\/body>/i.test(doc)?doc.replace(/<\/body>/i,scriptTag+'</body>'):doc+scriptTag;
 }
 const label=document.createElement('div');label.className='preview-label';label.textContent='\u25b6 Preview';
 const frame=document.createElement('iframe');
 frame.className='preview-frame';frame.title='HTML preview';
 frame.setAttribute('sandbox','allow-scripts');
 frame.srcdoc=doc;
 out.appendChild(label);out.appendChild(frame);
}

/* Run the code currently in the editor (saved or not) into the result
   panel beside it. The temp snippet id 'editor' matches #out-editor. */
function runEditorCode(){
 const out=$('out-editor');
 try{
  if(!Array.isArray(currentFiles)||!currentFiles.length)currentFiles=[{name:'main',code:''}];
  if(!currentFiles[currentFileIdx])currentFileIdx=0;
  currentFiles[currentFileIdx].code=$('fCode').value;
  const lang=$('fLang').value;
  const temp={id:'editor',language:lang,code:mainCode({files:currentFiles}),files:JSON.parse(JSON.stringify(currentFiles))};
  if(!temp.code.trim()){toast('Write some code first, then press Run.');return;}
  if(out)out.innerHTML='<p class="run-placeholder">Running '+esc(lang)+'\u2026</p>';
  if(lang==='Python')runPython(temp);
  else if(lang==='HTML/CSS')previewHtml(temp);
  else if(lang==='JavaScript')runSnippet(temp);
  else if(out)out.innerHTML='<p class="run-placeholder">Running '+esc(lang)+' needs a server compiler, so it is not available here. Python, JavaScript and HTML/CSS run in your browser.</p>';
 }catch(err){
  if(out)out.innerHTML='<pre class="code">\u25b6 Error:\n'+esc(String((err&&err.message)||err))+'</pre>';
 }
}
function snippetToImage(s){
 const code=mainCode(s);const lines=code.split('\n').slice(0,30);
 const c=document.createElement('canvas');c.width=900;c.height=60+lines.length*22+40;
 const ctx=c.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#111111';ctx.font='bold 20px sans-serif';ctx.fillText(s.title.slice(0,50),20,36);
 ctx.fillStyle='#6b6b6b';ctx.font='14px monospace';ctx.fillText(s.language+'  •  CodeVault',20,58);
 ctx.fillStyle='#111111';ctx.font='15px monospace';
 lines.forEach((ln,i)=>ctx.fillText(ln.slice(0,80),20,92+i*22));
 ctx.fillStyle='#9a9a9a';ctx.fillText('Made with CodeVault — Tech-X-Ventures',20,c.height-16);
 c.toBlob(b=>{if(!b){toast('Image export failed in this browser.');return;}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(s.title||'snippet').replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Image downloaded.');},'image/png');
}
function printSnippet(s){
 document.querySelectorAll('.snippet').forEach(el=>el.classList.remove('printing'));
 const el=findSnippetEl(s.id);if(el)el.classList.add('printing');
 setTimeout(()=>window.print(),50);
}
function renderAll(){renderStats();renderOnboard();renderCollections();renderList();}

function renderFileTabs(){
 $('fileTabs').innerHTML=currentFiles.map((f,i)=>'<button type="button" class="btn small'+(i===currentFileIdx?' active':'')+'" data-file="'+i+'">'+esc(f.name)+'</button>').join('');
 document.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>{currentFiles[currentFileIdx].code=$('fCode').value;currentFileIdx=Number(b.dataset.file);$('fCode').value=currentFiles[currentFileIdx].code;renderFileTabs();});
 $('fCode').value=currentFiles[currentFileIdx]?currentFiles[currentFileIdx].code:'';
 updateEditorLines();
}
function updateEditorLines(){
 const g=$('codeGutter');if(!g)return;
 const n=($('fCode').value||'').split('\n').length;
 let s='';for(let i=1;i<=n;i++)s+=i+(i<n?'\n':'');
 g.textContent=s;
 g.scrollTop=$('fCode').scrollTop;
}
function openEditor(s){
 currentComments=s?JSON.parse(JSON.stringify(s.comments||[])):[];
 currentFiles=s?JSON.parse(JSON.stringify(s.files&&s.files.length?s.files:[{name:'main',code:s.code||''}])):[{name:'main',code:''}];
 currentFileIdx=0;
 $('editId').value=s?s.id:'';$('editorTitle').textContent=s?'Edit Snippet':'New Snippet';
 $('fTitle').value=s?s.title:'';$('fLang').value=s?s.language:'Python';$('fColl').value=s?s.collection:state.collections[0];
 $('fTags').value=s?(s.tags||[]).join(', '):'';$('fDesc').value=s?s.description:'';
 $('fNotes').value=s?s.notes:'';$('fRevision').checked=!!(s&&s.revision);$('fLocked').checked=!!(s&&s.locked);
 $('detectHint').textContent='';renderComments();renderFileTabs();
 const eo=$('out-editor');if(eo)eo.innerHTML='<p class="run-placeholder">Press Run and the result will appear here.</p>';
 $('editorModal').hidden=false;$('fTitle').focus();
 if($('fLang').value==='Python')preloadPython();
}
function renderComments(){$('commentList').innerHTML=currentComments.map((c,i)=>'<li>Line '+esc(c.line)+': '+esc(c.text)+' <button type="button" class="btn small" data-cdel="'+i+'">Remove</button></li>').join('');document.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=()=>{currentComments.splice(Number(b.dataset.cdel),1);renderComments();});}
function formatCode(code,lang){
 const tab=' '.repeat(state.settings.tabSize||4);
 if(lang==='Python'){return code.split('\n').map(l=>l.replace(/\s+$/,'')).join('\n').replace(/\t/g,tab);}
 let out='',ind=0;
 code.split('\n').forEach(raw=>{
  let line=raw.trim();if(!line)return;
  if(line.startsWith('}')||line.startsWith(']')||line.startsWith(')'))ind=Math.max(0,ind-1);
  out+=tab.repeat(ind)+line+'\n';
  if(line.endsWith('{')||line.endsWith('[')||line.endsWith('('))ind++;
 });
 return out.trim()+'\n';
}
function openPalette(){$('palette').hidden=false;$('paletteInput').value='';renderPalette('');$('paletteInput').focus();}
function renderPalette(q){
 const actions=[{label:'+ New snippet',fn:()=>openEditor(null)},{label:'Export backup',fn:exportBackup},{label:'Open Flashcards',fn:()=>openStudy('flash')},{label:'Open Practice mode',fn:()=>openStudy('practice')},{label:'Toggle light / dark theme',fn:()=>{state.settings.theme=state.settings.theme==='light'?'dark':'light';save();applySettings();}}];
 const hits=state.snippets.filter(s=>!q||(s.title+' '+s.description+((s.locked&&!state.unlocked[s.id])?'':' '+mainCode(s))).toLowerCase().indexOf(q.toLowerCase())>=0).slice(0,8);
 $('paletteList').innerHTML=actions.filter(a=>!q||a.label.toLowerCase().indexOf(q.toLowerCase())>=0).map((a,i)=>'<li><button class="btn small" data-pal-act="'+i+'">'+esc(a.label)+'</button></li>').join('')
  +hits.map(s=>'<li><button class="btn small ghost" data-pal-snip="'+esc(s.id)+'">'+esc(s.title)+' — '+esc(s.language)+'</button></li>').join('');
 document.querySelectorAll('[data-pal-act]').forEach(b=>b.onclick=()=>{$('palette').hidden=true;actions[Number(b.dataset.palAct)].fn();});
 document.querySelectorAll('[data-pal-snip]').forEach(b=>b.onclick=()=>{$('palette').hidden=true;const el=findSnippetEl(b.dataset.palSnip);if(el)el.scrollIntoView({behavior:'smooth',block:'center'});});
}
function openStudy(mode){
 if(!state.snippets.length){toast('Save a snippet first.');return;}
 studyMode=mode;studyIndex=0;
 studyItems=state.snippets.filter(s=>!s.locked||state.unlocked[s.id]).sort(()=>Math.random()-0.5);
 if(!studyItems.length){toast('All snippets are locked. Unlock one with your PIN first.');return;}
 if(mode==='flash')markOnboard('flash');
 $('studyPanel').hidden=false;renderStudy();
 $('studyPanel').scrollIntoView({behavior:'smooth'});
}
function renderStudy(){
 const s=studyItems[studyIndex%studyItems.length];if(!s)return;
 if(studyMode==='flash'){
  $('studyTitle').textContent='Flashcards ('+(studyIndex+1)+' of '+studyItems.length+')';
  $('studyBody').innerHTML='<div class="flash"><h3>'+esc(s.title)+'</h3><p>'+esc(s.description||'What does this code do?')+'</p><p class="muted">Language: '+esc(s.language)+' • Collection: '+esc(s.collection||'')+'</p><button class="btn" id="btnFlip">Show code</button><div class="back" id="flashBack" hidden><pre class="code">'+highlight(mainCode(s))+'</pre></div></div>';
  $('studyNav').innerHTML='<button class="btn" id="btnPrevCard">← Previous</button><button class="btn" id="btnNextCard">Next →</button><button class="btn ghost" id="btnShuffle">Shuffle</button>';
  $('btnFlip').onclick=()=>{const b=$('flashBack');b.hidden=!b.hidden;$('btnFlip').textContent=b.hidden?'Show code':'Hide code';};
  $('btnPrevCard').onclick=()=>{studyIndex=(studyIndex-1+studyItems.length)%studyItems.length;renderStudy();};
  $('btnNextCard').onclick=()=>{studyIndex=(studyIndex+1)%studyItems.length;renderStudy();};
  $('btnShuffle').onclick=()=>{studyItems.sort(()=>Math.random()-0.5);studyIndex=0;renderStudy();};
 } else {
  const lines=mainCode(s).split('\n').filter(l=>l.trim());
  const hiddenIdx=lines.length?Math.floor(Math.random()*lines.length):0;
  const correct=lines[hiddenIdx]||'';
  const pool=state.snippets.filter(x=>!x.locked||state.unlocked[x.id]).flatMap(x=>mainCode(x).split('\n')).filter(l=>l.trim()&&l.trim()!==correct.trim());
  const options=[correct].concat(pool.sort(()=>Math.random()-0.5).slice(0,3)).sort(()=>Math.random()-0.5);
  const shown=lines.map((l,i)=>i===hiddenIdx?'  ???  (missing line)':l).join('\n');
  $('studyTitle').textContent='Practice mode — fill in the missing line ('+(studyIndex+1)+' of '+studyItems.length+')';
  $('studyBody').innerHTML='<p><strong>'+esc(s.title)+'</strong> — '+esc(s.description||'')+'</p><pre class="code">'+highlight(shown)+'</pre><p>Which line belongs here?</p><div id="quizOpts" class="row wrap">'+options.map((o,i)=>'<button class="btn small" data-opt="'+i+'">'+esc(o.trim())+'</button>').join('')+'</div><p id="quizResult"></p>';
  $('studyNav').innerHTML='<button class="btn" id="btnNextQuiz">Next question →</button>';
  document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const ok=options[Number(b.dataset.opt)]===correct;$('quizResult').textContent=ok?'Correct! Well done.':'Not quite — the correct line is: '+correct;$('quizResult').style.color=ok?'var(--text)':'var(--muted)';});
  $('btnNextQuiz').onclick=()=>{studyIndex=(studyIndex+1)%studyItems.length;renderStudy();};
 }
}
/* ---- Backups: password-encrypted (v2 envelope) + plain (v1) ----
 Encrypted envelope: {app:'CodeVault',encrypted:true,version:2,exportedAt,
  kdf:{name:'PBKDF2',hash:'SHA-256',iterations,salt(base64)},
  cipher:{name:'AES-GCM',iv(base64)},data(base64 ciphertext)}.
 The plaintext inside is the same v1 backup object as a plain export, and
 old plain v1 backup files still import exactly as before. The password is
 never stored anywhere; without it an encrypted backup cannot be opened. */
const BACKUP_KDF_ITERATIONS=600000;
const BACKUP_MIN_ITERATIONS=100000,BACKUP_MAX_ITERATIONS=2000000;
function bytesToBase64(bytes){let bin='';const CHUNK=0x8000;for(let i=0;i<bytes.length;i+=CHUNK)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CHUNK));return btoa(bin);}
function base64ToBytes(b64){if(typeof b64!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(b64))throw new Error('bad base64');const bin=atob(b64);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;}
function backupSubtle(){const s=globalThis.crypto&&globalThis.crypto.subtle;if(!s)throw new Error('Encryption is not available here. Open CodeVault over HTTPS or localhost and try again.');return s;}
async function deriveBackupKey(password,salt,iterations){
 const subtle=backupSubtle();
 const base=await subtle.importKey('raw',new TextEncoder().encode(String(password)),'PBKDF2',false,['deriveKey']);
 return subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:iterations,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function encryptBackupData(data,password){
 const subtle=backupSubtle();
 const salt=globalThis.crypto.getRandomValues(new Uint8Array(16));
 const iv=globalThis.crypto.getRandomValues(new Uint8Array(12));
 const key=await deriveBackupKey(password,salt,BACKUP_KDF_ITERATIONS);
 const cipher=await subtle.encrypt({name:'AES-GCM',iv:iv},key,new TextEncoder().encode(JSON.stringify(data)));
 return {app:'CodeVault',encrypted:true,version:2,exportedAt:new Date().toISOString(),kdf:{name:'PBKDF2',hash:'SHA-256',iterations:BACKUP_KDF_ITERATIONS,salt:bytesToBase64(salt)},cipher:{name:'AES-GCM',iv:bytesToBase64(iv)},data:bytesToBase64(new Uint8Array(cipher))};
}
function isEncryptedBackup(d){return !!(d&&typeof d==='object'&&!Array.isArray(d)&&d.encrypted===true&&typeof d.data==='string'&&d.kdf&&typeof d.kdf==='object'&&d.cipher&&typeof d.cipher==='object');}
async function decryptBackupData(envelope,password){
 const subtle=backupSubtle();
 const kdf=envelope.kdf||{},cipher=envelope.cipher||{};
 const iterations=Number(kdf.iterations);
 /* Iteration bounds stop a crafted file from making the browser run an
    absurd number of PBKDF2 rounds, or silently weakening the key. */
 if(kdf.name!=='PBKDF2'||kdf.hash!=='SHA-256'||cipher.name!=='AES-GCM'||!Number.isInteger(iterations)||iterations<BACKUP_MIN_ITERATIONS||iterations>BACKUP_MAX_ITERATIONS)throw new Error('unsupported backup encryption');
 const salt=base64ToBytes(kdf.salt),iv=base64ToBytes(cipher.iv),data=base64ToBytes(envelope.data);
 if(salt.length<8||salt.length>64||iv.length!==12||!data.length)throw new Error('unsupported backup encryption');
 const key=await deriveBackupKey(password,salt,iterations);
 let plain;
 try{plain=await subtle.decrypt({name:'AES-GCM',iv:iv},key,data);}
 catch(e){const err=new Error('Wrong password for this encrypted backup.');err.code='WRONG_PASSWORD';throw err;}
 return JSON.parse(new TextDecoder().decode(plain));
}
function backupPasswordProblem(pw){return pw.length<8?'Password must be at least 8 characters long.':null;}
function isWeakBackupPassword(pw){
 const classes=[/[a-z]/,/[A-Z]/,/[0-9]/,/[^A-Za-z0-9]/].filter(r=>r.test(pw)).length;
 const common=['password','password123','12345678','123456789','qwerty123','codevault','letmein123','11111111'];
 return pw.length<12||classes<2||common.indexOf(pw.toLowerCase())>=0;
}
function backupDataObject(){return {app:'CodeVault',version:1,exportedAt:new Date().toISOString(),snippets:state.snippets,collections:state.collections,settings:{theme:state.settings.theme,fontSize:state.settings.fontSize,tabSize:state.settings.tabSize}};}
let backupMode='export',pendingEncryptedImport=null;
function openBackupModal(mode){
 backupMode=mode;
 $('backupTitle').textContent=mode==='export'?'Export encrypted backup':'Import encrypted backup';
 $('backupText').textContent=mode==='export'
  ?'Set a password for this backup. It encrypts every snippet, including locked ones. You will need the same password to import it - it cannot be recovered if you forget it.'
  :'This backup is password-encrypted. Enter its password to import it.';
 $('backupConfirmField').hidden=mode!=='export';
 $('btnBackupPlain').hidden=mode!=='export';
 $('btnBackupOk').textContent=mode==='export'?'Export encrypted backup':'Decrypt and import';
 $('backupPassword').value='';$('backupPassword2').value='';$('backupError').hidden=true;
 $('backupModal').hidden=false;$('backupPassword').focus();
}
function closeBackupModal(){pendingEncryptedImport=null;$('backupPassword').value='';$('backupPassword2').value='';$('backupModal').hidden=true;}
function backupModalError(msg){const e=$('backupError');e.textContent=msg;e.hidden=false;}
async function submitBackupModal(){
 const pw=$('backupPassword').value;
 if(backupMode==='export'){
  const problem=backupPasswordProblem(pw);
  if(problem){backupModalError(problem);return;}
  if(pw!==$('backupPassword2').value){backupModalError('The two passwords do not match. Type the same password twice.');return;}
  if(isWeakBackupPassword(pw)&&!confirm('This password looks weak. A longer password with a mix of letters, numbers and symbols protects the backup much better. Export with this password anyway?'))return;
  try{
   const envelope=await encryptBackupData(backupDataObject(),pw);
   download('codevault-backup-encrypted-'+todayStr()+'.json',JSON.stringify(envelope,null,2),'application/json');
   closeBackupModal();markOnboard('export');toast('Encrypted backup exported. Keep the password safe - it cannot be recovered.');
  }catch(e){backupModalError(e&&e.message?e.message:'Could not encrypt the backup in this browser.');}
  return;
 }
 if(!pw){backupModalError('Enter the backup password.');return;}
 try{
  const d=await decryptBackupData(pendingEncryptedImport,pw);
  const added=applyImportedBackup(d);
  closeBackupModal();toast('Imported '+added+' snippet(s).');
 }catch(e){
  if(e&&e.code==='WRONG_PASSWORD')backupModalError('Wrong password. Check it and try again - nothing was imported.');
  else backupModalError('Import failed - that file is not a valid CodeVault backup.');
 }
}
function exportBackup(){openBackupModal('export');}
function exportPlainBackup(){
 if(!confirm('Warning: a plain backup is NOT encrypted. It includes the full code of locked snippets in readable form, and anyone with the file can read them. Export a plain backup anyway?'))return;
 download('codevault-backup-'+todayStr()+'.json',JSON.stringify(backupDataObject(),null,2),'application/json');
 closeBackupModal();markOnboard('export');toast('Plain backup exported. Keep the file private.');
}
function applyImportedBackup(d){
 const arr=Array.isArray(d)?d:(d&&d.snippets);
 if(!Array.isArray(arr))throw new Error('bad file');
 let added=0;
 arr.slice(0,1000).forEach(x=>{
  const sn=cleanSnippet(x,{});
  if(!sn)return;
  sn.id=uid();sn.locked=false;sn.isStarter=false;sn.createdAt=Date.now();sn.updatedAt=Date.now();
  state.snippets.unshift(sn);added++;
 });
 if(d&&!Array.isArray(d)&&d.collections)state.collections=Array.from(new Set(state.collections.concat(cleanCollections(d.collections)))).slice(0,100);
 save();renderAll();
 return added;
}
function importBackup(file){
 if(file.size>25*1024*1024){toast('Import failed - that file is too large to be a CodeVault backup.');return;}
 const r=new FileReader();
 r.onload=()=>{
  let d;
  try{d=JSON.parse(r.result);}catch(e){toast('Import failed - that file is not a valid CodeVault backup.');return;}
  if(isEncryptedBackup(d)){pendingEncryptedImport=d;openBackupModal('import');return;}
  try{toast('Imported '+applyImportedBackup(d)+' snippet(s).');}
  catch(e){toast('Import failed - that file is not a valid CodeVault backup.');}
 };
 r.onerror=()=>toast('Import failed - the file could not be read.');
 r.readAsText(file);
}
function bulkImportFiles(files){
 const extMap={py:'Python',js:'JavaScript',html:'HTML/CSS',css:'HTML/CSS',c:'C',cpp:'C++',java:'Java',txt:'Python'};
 let pending=files.length,added=0;
 if(!pending)return;
 Array.prototype.forEach.call(files,f=>{
  const ext=(f.name.split('.').pop()||'').toLowerCase();
  const r=new FileReader();
  r.onload=()=>{const code=String(r.result||'').slice(0,100000);const lang=extMap[ext]||detectLanguage(code)||'Python';state.snippets.unshift({id:uid(),title:f.name.replace(/\.[^.]+$/,'').slice(0,120)||'Imported snippet',language:lang,collection:'Projects',tags:['imported'],description:'Imported from '+f.name,notes:'',code:code,files:[{name:f.name.slice(0,120),code:code}],comments:[],favourite:false,pinned:false,locked:false,revision:false,createdAt:Date.now(),updatedAt:Date.now(),isStarter:false});added++;if(--pending===0){save();renderAll();toast('Imported '+added+' file(s) as snippets.');}};
  r.onerror=()=>{if(--pending===0){save();renderAll();}};
  r.readAsText(f);
 });
}
function initShellUI(){
 const hr=new Date().getHours(),g=$('greetWord');
 if(g)g.textContent=hr<12?'Good morning':(hr<18?'Good afternoon':'Good evening');
 const p=$('periodLabel');
 if(p)p.textContent='Overview \u00b7 '+new Date().toLocaleString('en-US',{month:'long',year:'numeric'});
 const items=document.querySelectorAll('[data-nav]');
 items.forEach(a=>a.addEventListener('click',()=>{items.forEach(x=>x.classList.remove('active'));a.classList.add('active');}));
}
function init(){
 const had=load();
// New users start completely empty — no starter snippets are seeded.
// Untouched built-in starters from older versions are removed; anything
// the user edited (updatedAt changed) or added themselves is kept.
if(had&&state.snippets.length&&state.snippets.every(x=>x.isStarter&&x.createdAt===x.updatedAt)){state.snippets=[];save();}
 applySettings();renderAll();initShellUI();migrateLegacyPin();
 $('btnNew').onclick=()=>openEditor(null);
 $('btnTheme').onclick=()=>{state.settings.theme=state.settings.theme==='light'?'dark':'light';save();applySettings();};
 $('btnHideOnboard').onclick=()=>{$('onboardingCard').style.display='none';};
 $('btnCloseEditor').onclick=()=>{$('editorModal').hidden=true;};
 $('btnCancelEdit').onclick=()=>{$('editorModal').hidden=true;};
 $('fLang').addEventListener('change',()=>{if($('fLang').value==='Python')preloadPython();});
 $('btnAddFile').onclick=()=>{currentFiles[currentFileIdx].code=$('fCode').value;const name=prompt('File name (e.g. utils.py):','file'+(currentFiles.length+1));if(name){currentFiles.push({name:name,code:''});currentFileIdx=currentFiles.length-1;renderFileTabs();}};
 $('btnFormat').onclick=()=>{currentFiles[currentFileIdx].code=$('fCode').value;$('fCode').value=formatCode($('fCode').value,$('fLang').value);currentFiles[currentFileIdx].code=$('fCode').value;updateEditorLines();toast('Code formatted (basic indent).');};
 $('btnAddComment').onclick=()=>{const ln=Number($('cLine').value),tx=$('cText').value.trim();if(!ln||!tx){toast('Enter a line number and comment text.');return;}currentComments.push({line:ln,text:tx});$('cLine').value='';$('cText').value='';renderComments();};
 $('fCode').addEventListener('paste',()=>{setTimeout(()=>{const d=detectLanguage($('fCode').value);if(d&&d!==$('fLang').value){$('detectHint').textContent='Detected: '+d+' — language updated.';$('fLang').value=d;if(d==='Python')preloadPython();}},50);});
 $('fCode').addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const s=$('fCode');const tab=' '.repeat(state.settings.tabSize||4);const a=s.selectionStart;s.value=s.value.slice(0,a)+tab+s.value.slice(s.selectionEnd);s.selectionStart=s.selectionEnd=a+tab.length;updateEditorLines();}});
 $('fCode').addEventListener('input',updateEditorLines);
 $('fCode').addEventListener('scroll',()=>{const g=$('codeGutter');if(g)g.scrollTop=$('fCode').scrollTop;});
 $('snippetForm').addEventListener('submit',e=>{
  e.preventDefault();
  currentFiles[currentFileIdx].code=$('fCode').value;
  const title=$('fTitle').value.trim();if(!title){toast('Title is required.');return;}
  const code=mainCode({files:currentFiles});if(!code.trim()){toast('Code is required.');return;}
  const id=$('editId').value;
  const data={title:title,language:$('fLang').value,collection:$('fColl').value,tags:$('fTags').value.split(',').map(t=>t.trim()).filter(Boolean),description:$('fDesc').value.trim(),notes:$('fNotes').value.trim(),code:code,files:JSON.parse(JSON.stringify(currentFiles)),comments:currentComments.slice(),revision:$('fRevision').checked,locked:$('fLocked').checked,updatedAt:Date.now()};
  if($('fLocked').checked&&!hasPin()){toast('Set a 4-digit PIN in Data & settings first, then save again.');return;}
  if(id){const s=state.snippets.find(x=>x.id===id);if(s)Object.assign(s,data);}
  else{state.snippets.unshift(Object.assign({id:uid(),favourite:false,pinned:false,createdAt:Date.now(),isStarter:false,nextReview:data.revision?todayStr():null},data));recordSaveStreak();markOnboard('create');}
  const saved=state.snippets.find(x=>x.id===id)||state.snippets[0];
  if(data.revision&&!saved.nextReview)saved.nextReview=todayStr();
  save();checkBadges();$('editorModal').hidden=true;renderAll();toast('Snippet saved.');
 });
 $('searchInput').addEventListener('input',renderList);
 $('regexToggle').addEventListener('change',renderList);
 $('favOnly').addEventListener('change',renderList);
 $('langFilter').addEventListener('change',renderList);
 $('collFilter').addEventListener('change',renderList);
 $('btnAddCollection').onclick=()=>{const n=$('newCollectionName').value.trim();if(!n)return;if(state.collections.indexOf(n)<0)state.collections.push(n);$('newCollectionName').value='';save();renderAll();toast('Collection added.');};
 $('btnExport').onclick=exportBackup;
 $('btnBackupOk').onclick=submitBackupModal;
 $('btnBackupCancel').onclick=closeBackupModal;
 $('btnBackupPlain').onclick=exportPlainBackup;
 [$('backupPassword'),$('backupPassword2')].forEach(inp=>inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitBackupModal();}}));
 $('btnImport').onclick=()=>$('importFile').click();
 $('importFile').addEventListener('change',e=>{if(e.target.files[0])importBackup(e.target.files[0]);e.target.value='';});
 $('btnClearStarter').onclick=()=>{if(confirm('Remove the 5 starter snippets? Your own snippets stay.')){state.snippets=state.snippets.filter(s=>!s.isStarter);save();renderAll();toast('Starter snippets removed.');}};
 $('btnResetAll').onclick=()=>{if(confirm('Reset ALL CodeVault data? This deletes every snippet, collection and setting in this browser.')){localStorage.removeItem(KEY);location.reload();}};
 $('setTheme').onchange=e=>{state.settings.theme=e.target.value;save();applySettings();};
 $('setFont').onchange=e=>{state.settings.fontSize=Number(e.target.value);save();applySettings();};
 $('setTab').onchange=e=>{state.settings.tabSize=Number(e.target.value);save();applySettings();};
 $('setPin').onchange=async e=>{
  const v=e.target.value.trim();e.target.value='';
  if(!v)return;
  if(!/^\d{4}$/.test(v)){toast('PIN must be exactly 4 digits.');return;}
  try{await setPin(v);applySettings();toast('PIN set. It is stored only as a salted hash in this browser.');}
  catch(err){toast('Could not set the PIN in this browser. Open CodeVault over HTTPS or localhost and try again.');}
 };
 $('btnRemovePin').onclick=()=>{state.settings.pinHash='';state.settings.pinSalt='';state.settings.pinKdf=0;delete state.settings.pin;save();applySettings();toast('PIN removed. Locked snippets can no longer be unlocked until you set a new PIN.');};
 $('btnPalette').onclick=openPalette;
 $('paletteInput').addEventListener('input',e=>renderPalette(e.target.value));
 $('btnFlashcards').onclick=()=>openStudy('flash');
 $('btnPractice').onclick=()=>openStudy('practice');
 $('btnCloseStudy').onclick=()=>{$('studyPanel').hidden=true;};
 $('btnTemplates').onclick=()=>{$('templateModal').hidden=true===false?'':'';$('templateModal').hidden=false;};
 $('btnCloseTemplates').onclick=()=>{$('templateModal').hidden=true;};
 document.querySelectorAll('.tpl').forEach(b=>b.onclick=()=>{const t=TEMPLATES[b.dataset.tpl];if(!t)return;$('templateModal').hidden=true;openEditor(null);$('fTitle').value=t.title;$('fLang').value=t.language;currentFiles=[{name:'main',code:t.code}];currentFileIdx=0;renderFileTabs();if(t.language==='Python')preloadPython();});
 $('btnPinOk').onclick=async ()=>{
  let ok=false;
  try{ok=await verifyPin($('pinInput').value);}catch(e){ok=false;}
  $('pinInput').value='';
  if(ok){state.unlocked[pinTarget]=true;$('pinModal').hidden=true;const a=pinAction;pinAction=null;renderAll();if(a)a();}
  else{$('pinError').hidden=false;}
 };
 $('btnPinCancel').onclick=()=>{$('pinModal').hidden=true;pinAction=null;};
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('palette').hidden?openPalette():$('palette').hidden=true;}
  if(e.key==='Escape'){$('palette').hidden=true;$('editorModal').hidden=true;$('pinModal').hidden=true;$('templateModal').hidden=true;if(!$('backupModal').hidden)closeBackupModal();}
 });
 ['dragover','dragenter'].forEach(ev=>document.addEventListener(ev,e=>{e.preventDefault();$('dropHint').hidden=false;}));
 ['dragleave','drop'].forEach(ev=>document.addEventListener(ev,e=>{if(ev==='dragleave'&&e.relatedTarget)return;$('dropHint').hidden=true;}));
 document.addEventListener('drop',e=>{e.preventDefault();const fs=e.dataTransfer&&e.dataTransfer.files;if(fs&&fs.length)bulkImportFiles(fs);});
 if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){navigator.serviceWorker.register('sw.js?v=10',{updateViaCache:'none'}).catch(()=>{});}
}
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#btnRunEditor'))runEditorCode();});
document.addEventListener('DOMContentLoaded',init);
