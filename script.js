'use strict';
/* CodeVault v1 - localStorage only. No login, no cloud, no AI. */
const KEY='codevault_v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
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
 {id:'create',label:'Create your first snippet'},
 {id:'fav',label:'Favourite a snippet'},
 {id:'export',label:'Export a JSON backup'},
 {id:'run',label:'Run a JavaScript snippet'},
 {id:'flash',label:'Open Flashcards once'}
];
let state={snippets:[],collections:['Python','Web Dev','Exam Codes','Projects'],settings:{theme:'light',fontSize:14,tabSize:4,pin:''},streak:{lastDate:'',count:0},badges:[],onboard:{},unlocked:{}};
let activeCollection='',currentFiles=[{name:'main',code:''}],currentFileIdx=0,currentComments=[],studyIndex=0,studyMode='flash',studyItems=[],pinTarget=null,pinAction=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){toast('Could not save - browser storage is full or blocked.');}}
function load(){try{const raw=localStorage.getItem(KEY);if(!raw)return false;const d=JSON.parse(raw);if(d&&Array.isArray(d.snippets)){state=Object.assign(state,d);state.settings=Object.assign({theme:'light',fontSize:14,tabSize:4,pin:''},d.settings||{});state.streak=d.streak||{lastDate:'',count:0};state.unlocked={};return true;}}catch(e){}return false;}
function seed(){state.snippets=STARTERS.map(s=>({id:uid(),title:s.title,language:s.language,collection:s.collection,tags:s.tags.slice(),description:s.description,notes:s.notes,code:s.code,files:[{name:'main',code:s.code}],comments:[],favourite:false,pinned:false,locked:false,revision:false,createdAt:Date.now(),updatedAt:Date.now(),isStarter:true}));save();}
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
function mainCode(s){if(s.files&&s.files.length)return s.files.map(f=>f.code).join('\n');return s.code||'';}
function applySettings(){document.body.classList.toggle('dark',state.settings.theme==='dark');document.documentElement.style.setProperty('--code-font',state.settings.fontSize+'px');document.documentElement.style.setProperty('--tab',state.settings.tabSize);$('setTheme').value=state.settings.theme;$('setFont').value=String(state.settings.fontSize);$('setTab').value=String(state.settings.tabSize);$('setPin').value=state.settings.pin||'';}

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
  const hay=s.title+' '+s.description+' '+(s.tags||[]).join(' ')+' '+mainCode(s)+' '+(s.notes||'');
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
 $('revisionList').innerHTML=due.length?due.map(s=>'<li>'+esc(s.title)+' <button class="btn small" data-revised="'+s.id+'">Mark revised</button></li>').join(''):'<li class="muted">Nothing due. Mark a snippet for exam revision to see it here.</li>';
 document.querySelectorAll('[data-revised]').forEach(b=>b.onclick=()=>{const s=state.snippets.find(x=>x.id===b.dataset.revised);if(s){s.nextReview=new Date(Date.now()+3*86400000).toISOString().slice(0,10);s.lastRevised=todayStr();save();renderAll();toast('Revision done — next review in 3 days.');}});
}
function renderOnboard(){
 const done=ONBOARD.filter(o=>state.onboard[o.id]).length;
 $('onboardProgress').textContent=done+' of '+ONBOARD.length+' done';
 $('onboardBar').style.width=(done/ONBOARD.length*100)+'%';
 $('onboardList').innerHTML=ONBOARD.map(o=>'<li><input type="checkbox" '+(state.onboard[o.id]?'checked':'')+' data-ob="'+o.id+'"> <span>'+esc(o.label)+'</span></li>').join('');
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
 if(!state.settings.pin){toast('This snippet is locked but no PIN is set. Set a PIN in Data & settings first.');return;}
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
  const codeInner=locked?esc(mainCode(s).slice(0,200)):codeLinesHtml(mainCode(s));
  const codeHtml='<div class="code-block"><div class="code-head"><span class="file-name">'+fileLabel+'</span><span class="lang">'+esc(s.language)+'</span><span class="spacer"></span>'+(locked?'<span class="muted small">Locked</span>':'<button class="btn small" data-act="copy" data-id="'+s.id+'">Copy</button>'+(s.language==='JavaScript'?'<button class="btn small" data-act="run" data-id="'+s.id+'">Run</button>':''))+'</div><pre class="code'+(locked?' locked-code':'')+'">'+codeInner+'</pre></div>';
  return '<article class="snippet'+(s.pinned?' pinned':'')+'" data-id="'+s.id+'">'
  +'<div class="snippet-head"><div><span class="lang">'+esc(s.language)+'</span> <strong>'+esc(s.title)+'</strong> '+(s.isStarter?'<span class="tag">Starter</span>':'')+(s.pinned?' <span class="tag">Pinned</span>':'')+(s.favourite?' <span class="tag">★ Favourite</span>':'')+(s.locked?' <span class="tag">Locked</span>':'')+(s.revision?' <span class="tag">Revision</span>':'')+'</div><span class="muted small">'+esc(s.collection||'')+'</span></div>'
  +(s.description?'<p>'+esc(s.description)+'</p>':'')
  +'<p>'+(s.tags||[]).map(t=>'<span class="tag">#'+esc(t)+'</span>').join('')+'</p>'
  +codeHtml
  +(s.notes?'<p class="small"><strong>Notes:</strong> '+esc(s.notes)+'</p>':'')
  +((s.comments||[]).length?'<p class="small"><strong>Line comments:</strong> '+(s.comments||[]).map(c=>'Line '+c.line+': '+esc(c.text)).join(' | ')+'</p>':'')
  +'<div class="row wrap">'
  +'<button class="btn small" data-act="copy" data-id="'+s.id+'">Copy</button>'
  +'<button class="btn small" data-act="edit" data-id="'+s.id+'">Edit</button>'
  +'<button class="btn small" data-act="dup" data-id="'+s.id+'">Duplicate</button>'
  +'<button class="btn small" data-act="fav" data-id="'+s.id+'">'+(s.favourite?'★ Unfavourite':'☆ Favourite')+'</button>'
  +'<button class="btn small" data-act="pin" data-id="'+s.id+'">'+(s.pinned?'Unpin':'Pin')+'</button>'
  +(s.language==='JavaScript'?'<button class="btn small" data-act="run" data-id="'+s.id+'">▶ Run</button>':'')
  +'<button class="btn small" data-act="img" data-id="'+s.id+'">Save as image</button>'
  +'<button class="btn small" data-act="embed" data-id="'+s.id+'">Embed code</button>'
  +'<button class="btn small" data-act="print" data-id="'+s.id+'">Print / PDF</button>'
  +'<button class="btn small danger" data-act="del" data-id="'+s.id+'">Delete</button>'
  +'</div><div class="run-out" id="out-'+s.id+'"></div></article>';
 }).join('');
 el.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>handleAction(b.dataset.act,b.dataset.id));
}
function handleAction(act,id){
 const s=state.snippets.find(x=>x.id===id);if(!s)return;
 if(act==='copy'){requestUnlock(s,()=>copyText(mainCode(s),'Code copied.'));return;}
 if(act==='edit'){openEditor(s);return;}
 if(act==='dup'){const c=JSON.parse(JSON.stringify(s));c.id=uid();c.title=s.title+' (copy)';c.isStarter=false;c.createdAt=Date.now();c.updatedAt=Date.now();state.snippets.unshift(c);save();renderAll();toast('Duplicated.');return;}
 if(act==='fav'){s.favourite=!s.favourite;if(s.favourite)markOnboard('fav');save();renderAll();checkBadges();return;}
 if(act==='pin'){s.pinned=!s.pinned;save();renderAll();return;}
 if(act==='del'){if(confirm('Delete "'+s.title+'"? This cannot be undone.')){state.snippets=state.snippets.filter(x=>x.id!==id);save();renderAll();toast('Deleted.');}return;}
 if(act==='run'){runSnippet(s);return;}
 if(act==='img'){requestUnlock(s,()=>snippetToImage(s));return;}
 if(act==='embed'){const code='<pre><code>'+esc(mainCode(s))+'</code></pre>';copyText(code,'Embed code copied. Paste it in your blog or docs.');return;}
 if(act==='print'){requestUnlock(s,()=>printSnippet(s));return;}
}
function runSnippet(s){
 markOnboard('run');
 const out=$('out-'+s.id);if(!out)return;
 const logs=[];
 const fakeConsole={log:function(){logs.push(Array.prototype.map.call(arguments,function(a){return typeof a==='object'?JSON.stringify(a):String(a);}).join(' '));},error:function(){logs.push('Error: '+Array.prototype.join.call(arguments,' '));},warn:function(){logs.push('Warn: '+Array.prototype.join.call(arguments,' '));}};
 try{const fn=new Function('console',mainCode(s));fn(fakeConsole);out.innerHTML='<pre class="code">▶ Output:\n'+esc(logs.join('\n')||'(no output)')+'</pre>';}
 catch(e){out.innerHTML='<pre class="code">▶ Error:\n'+esc(String(e.message||e))+'</pre>';}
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
 const el=document.querySelector('.snippet[data-id="'+s.id+'"]');if(el)el.classList.add('printing');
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
 $('editorModal').hidden=false;$('fTitle').focus();
}
function renderComments(){$('commentList').innerHTML=currentComments.map((c,i)=>'<li>Line '+c.line+': '+esc(c.text)+' <button type="button" class="btn small" data-cdel="'+i+'">Remove</button></li>').join('');document.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=()=>{currentComments.splice(Number(b.dataset.cdel),1);renderComments();});}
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
 const actions=[{label:'+ New snippet',fn:()=>openEditor(null)},{label:'Export backup (JSON)',fn:exportBackup},{label:'Open Flashcards',fn:()=>openStudy('flash')},{label:'Open Practice mode',fn:()=>openStudy('practice')},{label:'Toggle light / dark theme',fn:()=>{state.settings.theme=state.settings.theme==='light'?'dark':'light';save();applySettings();}}];
 const hits=state.snippets.filter(s=>!q||(s.title+' '+s.description+' '+mainCode(s)).toLowerCase().indexOf(q.toLowerCase())>=0).slice(0,8);
 $('paletteList').innerHTML=actions.filter(a=>!q||a.label.toLowerCase().indexOf(q.toLowerCase())>=0).map((a,i)=>'<li><button class="btn small" data-pal-act="'+i+'">'+esc(a.label)+'</button></li>').join('')
  +hits.map(s=>'<li><button class="btn small ghost" data-pal-snip="'+s.id+'">'+esc(s.title)+' — '+esc(s.language)+'</button></li>').join('');
 document.querySelectorAll('[data-pal-act]').forEach(b=>b.onclick=()=>{$('palette').hidden=true;actions[Number(b.dataset.palAct)].fn();});
 document.querySelectorAll('[data-pal-snip]').forEach(b=>b.onclick=()=>{$('palette').hidden=true;const el=document.querySelector('.snippet[data-id="'+b.dataset.palSnip+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});});
}
function openStudy(mode){
 if(!state.snippets.length){toast('Save a snippet first.');return;}
 studyMode=mode;studyIndex=0;
 studyItems=state.snippets.slice().sort(()=>Math.random()-0.5);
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
  const pool=state.snippets.flatMap(x=>mainCode(x).split('\n')).filter(l=>l.trim()&&l.trim()!==correct.trim());
  const options=[correct].concat(pool.sort(()=>Math.random()-0.5).slice(0,3)).sort(()=>Math.random()-0.5);
  const shown=lines.map((l,i)=>i===hiddenIdx?'  ???  (missing line)':l).join('\n');
  $('studyTitle').textContent='Practice mode — fill in the missing line ('+(studyIndex+1)+' of '+studyItems.length+')';
  $('studyBody').innerHTML='<p><strong>'+esc(s.title)+'</strong> — '+esc(s.description||'')+'</p><pre class="code">'+highlight(shown)+'</pre><p>Which line belongs here?</p><div id="quizOpts" class="row wrap">'+options.map((o,i)=>'<button class="btn small" data-opt="'+i+'">'+esc(o.trim())+'</button>').join('')+'</div><p id="quizResult"></p>';
  $('studyNav').innerHTML='<button class="btn" id="btnNextQuiz">Next question →</button>';
  document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const ok=options[Number(b.dataset.opt)]===correct;$('quizResult').textContent=ok?'Correct! Well done.':'Not quite — the correct line is: '+correct;$('quizResult').style.color=ok?'var(--text)':'var(--muted)';});
  $('btnNextQuiz').onclick=()=>{studyIndex=(studyIndex+1)%studyItems.length;renderStudy();};
 }
}
function exportBackup(){
 const data={app:'CodeVault',version:1,exportedAt:new Date().toISOString(),snippets:state.snippets,collections:state.collections,settings:{theme:state.settings.theme,fontSize:state.settings.fontSize,tabSize:state.settings.tabSize}};
 download('codevault-backup-'+todayStr()+'.json',JSON.stringify(data,null,2),'application/json');
 markOnboard('export');toast('Backup exported.');
}
function importBackup(file){
 const r=new FileReader();
 r.onload=()=>{try{const d=JSON.parse(r.result);const arr=d.snippets||d;if(!Array.isArray(arr))throw new Error('bad file');let added=0;arr.forEach(x=>{if(x&&x.title&&(x.code||(x.files&&x.files.length))){const s={id:uid(),title:String(x.title),language:x.language||'Python',collection:x.collection||'Python',tags:Array.isArray(x.tags)?x.tags:[],description:x.description||'',notes:x.notes||'',code:x.code||'',files:x.files||[{name:'main',code:x.code||''}],comments:x.comments||[],favourite:!!x.favourite,pinned:!!x.pinned,locked:false,revision:!!x.revision,createdAt:Date.now(),updatedAt:Date.now(),isStarter:false};state.snippets.unshift(s);added++;}});if(d.collections)state.collections=Array.from(new Set(state.collections.concat(d.collections)));save();renderAll();toast('Imported '+added+' snippet(s).');}catch(e){toast('Import failed — that file is not a valid CodeVault backup.');}};
 r.readAsText(file);
}
function bulkImportFiles(files){
 const extMap={py:'Python',js:'JavaScript',html:'HTML/CSS',css:'HTML/CSS',c:'C',cpp:'C++',java:'Java',txt:'Python'};
 let pending=files.length,added=0;
 if(!pending)return;
 Array.prototype.forEach.call(files,f=>{
  const ext=(f.name.split('.').pop()||'').toLowerCase();
  const r=new FileReader();
  r.onload=()=>{const code=String(r.result||'');const lang=extMap[ext]||detectLanguage(code)||'Python';state.snippets.unshift({id:uid(),title:f.name.replace(/\.[^.]+$/,''),language:lang,collection:'Projects',tags:['imported'],description:'Imported from '+f.name,notes:'',code:code,files:[{name:f.name,code:code}],comments:[],favourite:false,pinned:false,locked:false,revision:false,createdAt:Date.now(),updatedAt:Date.now(),isStarter:false});added++;if(--pending===0){save();renderAll();toast('Imported '+added+' file(s) as snippets.');}};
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
 const had=load();if(!had||!state.snippets.length){if(!had)seed();}
 applySettings();renderAll();initShellUI();
 $('btnNew').onclick=()=>openEditor(null);
 $('btnTheme').onclick=()=>{state.settings.theme=state.settings.theme==='light'?'dark':'light';save();applySettings();};
 $('btnHideOnboard').onclick=()=>{$('onboardingCard').style.display='none';};
 $('btnCloseEditor').onclick=()=>{$('editorModal').hidden=true;};
 $('btnCancelEdit').onclick=()=>{$('editorModal').hidden=true;};
 $('btnAddFile').onclick=()=>{currentFiles[currentFileIdx].code=$('fCode').value;const name=prompt('File name (e.g. utils.py):','file'+(currentFiles.length+1));if(name){currentFiles.push({name:name,code:''});currentFileIdx=currentFiles.length-1;renderFileTabs();}};
 $('btnFormat').onclick=()=>{currentFiles[currentFileIdx].code=$('fCode').value;$('fCode').value=formatCode($('fCode').value,$('fLang').value);currentFiles[currentFileIdx].code=$('fCode').value;updateEditorLines();toast('Code formatted (basic indent).');};
 $('btnAddComment').onclick=()=>{const ln=Number($('cLine').value),tx=$('cText').value.trim();if(!ln||!tx){toast('Enter a line number and comment text.');return;}currentComments.push({line:ln,text:tx});$('cLine').value='';$('cText').value='';renderComments();};
 $('fCode').addEventListener('paste',()=>{setTimeout(()=>{const d=detectLanguage($('fCode').value);if(d&&d!==$('fLang').value){$('detectHint').textContent='Detected: '+d+' — language updated.';$('fLang').value=d;}},50);});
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
  if($('fLocked').checked&&!state.settings.pin){toast('Set a 4-digit PIN in Data & settings first, then save again.');return;}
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
 $('btnImport').onclick=()=>$('importFile').click();
 $('importFile').addEventListener('change',e=>{if(e.target.files[0])importBackup(e.target.files[0]);e.target.value='';});
 $('btnClearStarter').onclick=()=>{if(confirm('Remove the 5 starter snippets? Your own snippets stay.')){state.snippets=state.snippets.filter(s=>!s.isStarter);save();renderAll();toast('Starter snippets removed.');}};
 $('btnResetAll').onclick=()=>{if(confirm('Reset ALL CodeVault data? This deletes every snippet, collection and setting in this browser.')){localStorage.removeItem(KEY);location.reload();}};
 $('setTheme').onchange=e=>{state.settings.theme=e.target.value;save();applySettings();};
 $('setFont').onchange=e=>{state.settings.fontSize=Number(e.target.value);save();applySettings();};
 $('setTab').onchange=e=>{state.settings.tabSize=Number(e.target.value);save();applySettings();};
 $('setPin').onchange=e=>{const v=e.target.value.trim();if(v&&!/^\d{4}$/.test(v)){toast('PIN must be exactly 4 digits.');e.target.value=state.settings.pin||'';return;}state.settings.pin=v;save();toast(v?'PIN set (local only).':'PIN removed.');};
 $('btnPalette').onclick=openPalette;
 $('paletteInput').addEventListener('input',e=>renderPalette(e.target.value));
 $('btnFlashcards').onclick=()=>openStudy('flash');
 $('btnPractice').onclick=()=>openStudy('practice');
 $('btnCloseStudy').onclick=()=>{$('studyPanel').hidden=true;};
 $('btnTemplates').onclick=()=>{$('templateModal').hidden=true===false?'':'';$('templateModal').hidden=false;};
 $('btnCloseTemplates').onclick=()=>{$('templateModal').hidden=true;};
 document.querySelectorAll('.tpl').forEach(b=>b.onclick=()=>{const t=TEMPLATES[b.dataset.tpl];if(!t)return;$('templateModal').hidden=true;openEditor(null);$('fTitle').value=t.title;$('fLang').value=t.language;currentFiles=[{name:'main',code:t.code}];currentFileIdx=0;renderFileTabs();});
 $('btnPinOk').onclick=()=>{if($('pinInput').value===state.settings.pin&&state.settings.pin){state.unlocked[pinTarget]=true;$('pinModal').hidden=true;const a=pinAction;pinAction=null;if(a)a();renderAll();}else{$('pinError').hidden=false;}};
 $('btnPinCancel').onclick=()=>{$('pinModal').hidden=true;pinAction=null;};
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('palette').hidden?openPalette():$('palette').hidden=true;}
  if(e.key==='Escape'){$('palette').hidden=true;$('editorModal').hidden=true;$('pinModal').hidden=true;$('templateModal').hidden=true;}
 });
 ['dragover','dragenter'].forEach(ev=>document.addEventListener(ev,e=>{e.preventDefault();$('dropHint').hidden=false;}));
 ['dragleave','drop'].forEach(ev=>document.addEventListener(ev,e=>{if(ev==='dragleave'&&e.relatedTarget)return;$('dropHint').hidden=true;}));
 document.addEventListener('drop',e=>{e.preventDefault();const fs=e.dataTransfer&&e.dataTransfer.files;if(fs&&fs.length)bulkImportFiles(fs);});
 if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){navigator.serviceWorker.register('sw.js').catch(()=>{});}
}
document.addEventListener('DOMContentLoaded',init);
