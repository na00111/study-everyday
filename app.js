{
const CS=window.CS,CH=window.CH,$=s=>document.querySelector(s),by=id=>CS.find(c=>c.i===id),chOf=c=>CH.find(h=>h.i===c.i.replace(/\d+$/,'')),inCh=h=>CS.filter(c=>chOf(c)===h);
CS.sort((a,b)=>CH.indexOf(chOf(a))-CH.indexOf(chOf(b)));
const h=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){if(a==='html')e.innerHTML=p[a];else if(a.startsWith('on'))e[a]=p[a];else if(a==='cls')e.className=p[a];else if(a in e&&a!=='list'&&a!=='style')e[a]=p[a];else if(p[a]!=null)e.setAttribute(a,p[a])}k.flat(9).forEach(c=>c!=null&&c!==false&&e.append(c));return e};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 저장: 이 브라우저 + 계정(db) ---------- */
const KEY='cs-pixel-book-1';
let S={xp:0,read:{},quiz:{},due:{},notes:{},type:{},iv:{},days:{},boss:{},solved:{},snd:1,at:['ca1',0],u:0};
const merge=(a,b)=>{const o={...a,...((b.u||0)>(a.u||0)?b:{})};o.xp=Math.max(a.xp||0,b.xp||0);
 for(const k of['read','boss','iv'])o[k]={...b[k],...a[k]};
 o.solved={};for(const z of[a.solved||{},b.solved||{}])for(const d in z)if(d>=day(-14))o.solved[d]={...o.solved[d],...z[d]};
 for(const k of['notes','due']){o[k]={...a[k]};for(const i in b[k]||{})if(!o[k][i]||(b[k][i].u||0)>(o[k][i].u||0))o[k][i]=b[k][i]}
 o.quiz={...a.quiz};for(const i in b.quiz||{}){const x=o.quiz[i]||{},y=b.quiz[i];o.quiz[i]={ok:x.ok||y.ok||0,miss:Math.max(x.miss||0,y.miss||0)}}
 o.type={...a.type};for(const i in b.type||{})if(!o.type[i]||b.type[i].cpm>o.type[i].cpm)o.type[i]=b.type[i];
 o.days={...a.days};for(const d in b.days||{}){const x=o.days[d]||{},y=b.days[d];o.days[d]={};for(const k of['c','q','t','i'])o.days[d][k]=Math.max(x[k]||0,y[k]||0)}
 return JSON.parse(JSON.stringify(o))};
try{const l=JSON.parse(localStorage.getItem(KEY));if(l)S=merge(S,l)}catch{}
/* GitHub 잔디용 요약: 최근 14일과 과목별 완료 수만. 노트 내용은 넣지 않는다 */
const gitLog=()=>{const days={};for(let i=0;i>-14;i--){const k=day(i);if(S.days[k])days[k]={...S.days[k],done:CS.filter(c=>S.read[c.i]&&S.read[c.i].done===k).map(c=>c.t),quiz:Object.entries(S.solved[k]||{}).sort((a,b)=>a[1]<b[1]?-1:1).map(([q,m])=>q+'@'+m).join(',')}}return{u:Date.now(),xp:S.xp,days,ch:Object.fromEntries(CH.map(x=>[x.i,inCh(x).filter(c=>S.read[c.i]&&S.read[c.i].done).length])),size:Object.fromEntries(CH.map(x=>[x.i,inCh(x).length]))}};
let logDoc=null,doc=null,tm=0,busy=false,again=false,sync='이 브라우저에 저장';
const push=async()=>{if(!doc)return;if(busy){again=true;return}busy=true;try{await doc.set(JSON.parse(JSON.stringify(S)));sync='계정에 저장됨';if(logDoc)await logDoc.set(gitLog()).catch(()=>{})}catch{sync='이 브라우저에만 저장됨'}busy=false;bar();if(again){again=false;push()}};
const save=()=>{S.u=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}clearTimeout(tm);tm=setTimeout(push,1500);if(GH)saveProgress();bar()};
(async()=>{try{const c=window.claude;if(!c||!c.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
 const ref=db.collection('data/users/'+id).doc('save');let off=null,done=false;
 off=ref.onSnapshot(sn=>{if(done||(sn.metadata&&sn.metadata.fromCache))return;done=true;if(sn.exists)S=merge(S,sn.data());doc=ref;logDoc=db.collection('data/users/'+id).doc('log');if(off)off();save();const a=document.activeElement;if(!/TEXTAREA|INPUT/.test(a&&a.tagName)&&(view==='shelf'||view==='review'))render();drawPet()},()=>{sync='이 브라우저에만 저장됨';bar()})}catch{}})();

/* ---------- GitHub 바로 커밋: github.io에서 열었을 때만 ---------- */
const GH=/\.github\.io$/.test(location.hostname)||location.hostname==='127.0.0.1';
const REPO='na00111/study-everyday',ME={name:'na00111',email:'207137931+na00111@users.noreply.github.com'},KQ='cs-gh-queue',KT='cs-gh-key',KL='cs-gh-last';
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let token=GH?get(KT,''):'',Qe=GH?get(KQ,[]):[],last=GH?get(KL,[]):[],ghErr='',running=false,retryT=0;
/* 공개 저장소에 올리면 안 되는 것. 하나라도 걸리면 그 글은 올리지 않는다 */
const SECRET={'이메일':/[\w.%+-]+@[\w-]+\.[A-Za-z]{2,}/,'전화번호':/(?<!\d)01[016-9][-. ]?\d{3,4}[-. ]?\d{4}(?!\d)/,'주민등록번호':/(?<!\d)\d{6}[- ]?[1-8]\d{6}(?!\d)/,'카드번호':/(?<!\d)(?:\d{4}[- ]?){3}\d{4}(?!\d)/,'개인 키':/-----BEGIN [A-Z ]*PRIVATE KEY/,'API 키':/AKIA[0-9A-Z]{16}|gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-[\w-]{20,}|AIza[\w-]{30,}|xox[abprs]-[\w-]{10,}|eyJ[\w-]{10,}\.[\w-]{10,}/,'비밀번호':/(?:password|passwd|pwd|secret|api[_-]?key|token|비밀번호|패스워드|비번)\s*(?:[:=]|은|는)\s*["']?[A-Za-z0-9!@#$%^&*_-]{4,}/i,'서버 주소':/(?:jdbc:|mysql:\/\/|mongodb(?:\+srv)?:\/\/|redis:\/\/)\S+|(?<![\d.])\d{1,3}(?:\.\d{1,3}){3}(?![\d.])/i,'내 컴퓨터 경로':/[a-z]:\\users\\|\/Users\/\w+\/|\/home\/\w+\//i};
const leaks=s=>Object.keys(SECRET).filter(k=>SECRET[k].test(s));
const stamp=()=>{const d=new Date(),z=-d.getTimezoneOffset(),p=n=>String(Math.abs(n)).padStart(2,'0');return`${day()}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}${z<0?'-':'+'}${p(z/60|0)}:${p(z%60)}`};
const b64=s=>{let o='';new TextEncoder().encode(s).forEach(c=>o+=String.fromCharCode(c));return btoa(o)},un64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const api=async(path,o={})=>{const r=await fetch('https://api.github.com/repos/'+REPO+path,{cache:'no-store',...o,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});if(!r.ok){const e=new Error('github '+r.status);e.status=r.status;throw e}return r.json()};
const files={};
const read=async(path,ref='master')=>{const k=ref+':'+path;if(k in files)return files[k];try{const f=await api(`/contents/${path}?ref=${ref}`);return files[k]={sha:f.sha,text:un64(f.content)}}catch(e){if(e.status===404)return files[k]=null;throw e}};
const write=async(path,text,message,date,ref='master')=>{const k=ref+':'+path,cur=files[k],who=date?{...ME,date}:ME;try{const r=await api('/contents/'+path,{method:'PUT',body:JSON.stringify({message,content:b64(text),branch:ref,author:who,committer:who,...(cur?{sha:cur.sha}:{})})});files[k]={sha:r.content.sha,text}}catch(e){delete files[k];throw e}};
const plain=s=>{const e=document.createElement('template');e.innerHTML=s;return e.content.textContent.replace(/\s+/g,' ').trim()},md=s=>plain(s).replace(/[\\`*_\[\]<>|]/g,'\\$&');
const titleOf=id=>id==='free'?'자유 메모':plain(by(id).t);
/* 할 일 하나 → [파일, 새 내용, 커밋 제목]. 이미 올린 것이면 null */
const build=async it=>{const d=it.at.slice(0,10),hm=it.at.slice(11,16);
 if(it.kind==='note'){const path=`cs-log/notes/${it.k}.md`,cur=await read(path),body=`<!-- note -->\n${it.text.trim()}\n`;if(cur&&cur.text.endsWith(body))return null;return[path,`# ${titleOf(it.k)}\n\n${d} ${hm} 저장\n\n${body}`,`note: ${titleOf(it.k)} 정리 노트`]}
 if(it.kind==='iv'){const path=`cs-log/interview/${it.k}.md`,cur=await read(path);return[path,(cur?cur.text:`# ${titleOf(it.k)} 면접 연습\n\n질문: ${md(by(it.k).q)}\n`)+`\n## ${d} ${hm}\n\n${it.text.trim()}\n\n말한 핵심어: ${it.hit||'없음'}\n`,`interview: ${titleOf(it.k)} 답변 연습`]}
 const path=`cs-log/study/${d}.md`,cur=await read(path),id=it.kind==='quiz'?it.k:`${it.kind}:${it.k}`,c=by(it.k.split('.')[0]),tag=`<!-- ${id} -->`;if(!c||(cur&&cur.text.includes(tag)))return null;
 const[lb,msg]={quiz:['퀴즈',`quiz: ${titleOf(c.i)} (${it.k})`],done:['개념 완료',`done: ${titleOf(c.i)} 개념 완료`],type:['코드 따라치기',`code: ${titleOf(c.i)} 따라치기`]}[it.kind],q=it.kind==='quiz'&&c.z[it.k.split('.')[1]];
 return[path,(cur?cur.text:`# ${d} CS 공부 기록\n\n`)+`- ${hm} ${lb} **${md(c.t)}**${q?' '+md(q[0]):''} ${tag}\n`,msg]};
const ghState=()=>{if(!GH)return;sync=!token?`GitHub 연결하기${Qe.length?` (대기 ${Qe.length})`:''}`:ghErr||(Qe.length?`커밋 중 (${Qe.length})`:last[0]?`커밋됨 ${last[0].hm}`:'GitHub 연결됨');bar();const l=$('#ghlist');if(l)l.replaceWith(ghList())};
const flush=async()=>{if(!GH||running||!token)return ghState();running=true;clearTimeout(retryT);let tries=0;ghErr='';ghState();
 while(Qe.length){const it=Qe[0];try{const j=await build(it);if(j){if((it.kind==='note'||it.kind==='iv')&&leaks(it.text).length){it.bad=1}else{await write(j[0],j[1],j[2],it.at);last=[{hm:it.at.slice(11,16),m:j[2],p:j[0]},...last].slice(0,12);put(KL,last)}}Qe.shift();put(KQ,Qe);tries=0;ghState()}
  catch(e){if((e.status===409||e.status===422)&&tries++<3)continue;ghErr=e.status===401?'GitHub 키가 만료됐거나 틀립니다':e.status===403||e.status===404?'GitHub 키 권한을 확인해 주세요':'커밋 대기 중, 곧 다시 시도';if(!e.status||e.status>=409)retryT=setTimeout(flush,30000);else if(e.status===403)retryT=setTimeout(flush,120000);break}}
 running=false;ghState()};
const study=(kind,k,more={})=>{if(!GH)return;Qe.push({kind,k,at:stamp(),...more});put(KQ,Qe);flush()};
/* 진도 파일: 잔디와 상관없는 progress 가지에 둔다. 노트 글은 넣지 않는다 */
let pT=0,pReady=false;
const saveProgress=()=>{if(!GH||!token||!pReady)return;clearTimeout(pT);pT=setTimeout(async()=>{try{const{notes,...x}=S,s=JSON.stringify(x);await read('progress.json','progress');await write('progress.json',s,'진도 저장',null,'progress')}catch{delete files['progress:progress.json']}},20000)};
const loadProgress=async()=>{if(!GH||!token)return;try{delete files['progress:progress.json'];const f=await read('progress.json','progress');if(f){const n=S.notes;S=merge(S,JSON.parse(f.text));S.notes={...S.notes,...n}}pReady=true;
  try{const l=await api('/contents/cs-log/notes?ref=master');for(const f of l){const id=f.name.replace(/\.md$/,'');if((id==='free'||by(id))&&!(S.notes[id]&&S.notes[id].t)){const x=await read('cs-log/notes/'+f.name),m=x&&x.text.split('<!-- note -->\n')[1];if(m)S.notes[id]={t:m.trim(),u:Date.now()}}}}catch{}
  save();if(view==='shelf'||view==='review')render();drawPet()}catch{}};
const ghList=()=>h('div',{id:'ghlist'},Qe.length?h('p',{},`아직 올리지 않은 기록 ${Qe.length}개`):null,ghErr?h('p',{cls:'ex no'},ghErr):null,last.length?h('ul',{},last.map(x=>h('li',{},`${x.hm} `,h('a',{href:`https://github.com/${REPO}/blob/master/${x.p}`,target:'_blank',rel:'noopener'},x.m)))):h('p',{cls:'sm'},'아직 커밋이 없습니다. 퀴즈를 하나 맞혀 보세요.'));
addEventListener('online',()=>flush());addEventListener('beforeunload',e=>{if(GH&&token&&running)e.preventDefault()});

/* ---------- 소리 ---------- */
let ac;const beep=(...ns)=>{if(!S.snd)return;try{ac=ac||new AudioContext();ns.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.13)})}catch{}};
const SND={ok:[523,659,784],no:[220,165],win:[523,659,784,1047,784,1047],pg:[180,240],tk:[700]};

/* ---------- 픽셀 그림 ---------- */
const PAL={k:'#8f9dff',y:'#ffd35a',w:'#ffffff',o:'#ff8a3d',p:'#ff9fa0',g:'#4a5fb5',r:'#f0624d',s:'#8fd0c8',c:'#2f9e86',n:'#ffb400',h:'#7257b8',l:'#58b368',t:'#b5653a',m:'#a8c4d6',b:'#888'};
const spr=(rows,pal=PAL)=>{let d='';rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')d+=`<rect x="${x}" y="${y}" width="1.03" height="1.03" fill="${pal[c]||'#000'}"/>`}));return`<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${d}</svg>`};
/* 고양이 달콩이: 턱시도 고양이. 46x46 픽셀, 빛은 왼쪽 위. 레벨: 상자 아기 > 방울 > 헤드폰 > 안경 > 왕관 */
const CP={O:'#d5dcff',K:'#14152e',d:'#20213f',b:'#2d2f54',l:'#454a7d',L:'#646ba8',W:'#ffffff',w:'#f1f3ff',v:'#c5cdf0',p:'#f39bb0',P:'#d9708f',q:'#b5607f',e:'#1b1d3d',i:'#3f8df0',j:'#73c8ff',J:'#b9f0ff',r:'#ff6f82',R:'#d64a66',y:'#ffe08a',Y:'#e8b04a',m:'#e0566f',M:'#ffa3a8',t:'#d9a871',T:'#b98350',U:'#8f6038',g:'#eef1ff',G:'#9aa8ee'};
const cat=(lv,o={})=>{const W=46,H=46,G=Array.from({length:H},()=>Array(W).fill('.')),X=21,
 P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)G[y][x]=c},
 E=(cx,cy,rx,ry,c,pw=2)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i-cx)/rx,v=(j-cy)/ry;if(Math.abs(u)**pw+Math.abs(v)**pw<=1)G[j][i]=typeof c==='function'?c(u,v,i,j):c}},
 R=(x,y,w,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<w;i++)P(x+i,y+j,c)},D=(a,c)=>a.forEach(([i,j])=>P(i,j,c)),
 tri=(a,b,c,col)=>{const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=[i,j],d1=s(n,a,b),d2=s(n,b,c),d3=s(n,c,a);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))G[j][i]=col}},
 fur=(u,v)=>{const s=u*.55+v*.8;return s<-.88?'L':s<-.64?'l':s>.6?'d':'b'},wh=(u,v)=>u*.5+v*.8>.55?'v':'w',e=o.eye||'o',up=o.up,box=lv<2,sw=o.tail?1.6:0;
 /* 꼬리 */ for(let k=0;k<=24;k++){const q=k/24,a=1-q,x=a*a*28+2*a*q*44+q*q*(38+sw),y=a*a*40+2*a*q*41+q*q*(up?33:24);E(x,y,2.5+q*1.1,2.5+q*1.1,q>.82?wh:fur)}
 /* 몸 */ E(X,33.5,10.5,9.5,fur,2.3);E(X,32,5.4,7.5,wh);
 E(X-5,41,4,2.6,wh);E(X+5,41,4,2.6,wh);D([[X-6,42],[X-4,42],[X+4,42],[X+6,42]],'v');R(X,39,1,4,'v');
 if(up){E(X-14.5,29,3.4,5,fur);E(X+14.5,29,3.4,5,fur);E(X-15.5,25.5,3,2.8,wh);E(X+15.5,25.5,3,2.8,wh)}
 /* 귀 */ tri([X-14,4],[X-15.5,15],[X-4,9],'b');tri([X+14,4],[X+15.5,15],[X+4,9],'d');P(X-14,4,'l');P(X-13,5,'l');
 tri([X-12.5,7.5],[X-12.8,12],[X-8,10],'p');tri([X+12.5,7.5],[X+12.8,12],[X+8,10],'P');
 /* 머리 */ E(X,19,16,10.6,fur,2.35);
 /* 흰 얼굴 무늬 */ for(let j=10;j<24;j++)for(let i=0;i<W;i++){const k=.4+Math.max(0,j-11)*.3;if(Math.abs(i-X)<=k)P(i,j,'w')}E(X,24,8.6,5,(u,v)=>v>.55?'v':'w',2.2);
 /* 눈 */ [X-9,X+9].forEach((q,n)=>{const sd=n?1:-1;
  if(e==='o'||e==='s'){E(q,19,3.6,e==='s'?3.4:4.3,(u,v)=>v<-.45?'i':v<.4?'j':'J');E(q,19,2.1,e==='s'?2.6:3.3,'e');R(q-2,e==='s'?17:16,2,2,'W');P(q+1,21,'J');if(e==='s')D([[q-sd*2,13],[q-sd,13],[q,14],[q+sd,14],[q+sd*2,15]].map(([a,b])=>[a,b]),'G')}
  else if(e==='c')D([[q-3,19],[q-2,20],[q-1,21],[q,21],[q+1,21],[q+2,20],[q+3,19],[q-2,21],[q+2,21],[q-1,22],[q,22],[q+1,22]],'G');
  else D([[q-3,20],[q-3,19],[q-2,18],[q-2,17],[q-1,17],[q,16],[q+1,17],[q+2,17],[q+2,18],[q+3,19],[q+3,20],[q-1,18],[q,17],[q+1,18],[q-2,19],[q+2,19]],'O')});
 /* 볼, 코, 입 */ R(X-13,24,3,1,'q');R(X+11,24,3,1,'q');R(X-1,22,3,1,'p');P(X,23,'P');
 if(e==='h'){R(X-3,25,7,2,'m');R(X-2,27,5,1,'m');R(X-1,27,3,1,'M');D([[X-4,24],[X+4,24]],'K')}else if(e==='s')D([[X-2,26],[X-1,25],[X,25],[X+1,25],[X+2,26]],'K');else D([[X,24],[X-1,25],[X-2,25],[X-3,24],[X+1,25],[X+2,25],[X+3,24]],'K');
 /* 레벨 소품 */
 if(box){R(5,34,33,10,'t');R(5,34,33,2,'T');R(3,32,37,3,'t');R(3,34,37,1,'T');R(17,38,9,3,'T');R(18,39,7,1,'U');R(34,35,4,9,'T');if(!up){E(X-8,32,3,2.4,wh);E(X+8,32,3,2.4,wh)}}
 else{for(let i=-8;i<=8;i++){const yy=29+Math.round((1-(i/8)**2)*1.6);P(X+i,yy,i>3?'R':'r');P(X+i,yy+1,'R')}E(X,32,2.3,2.3,(u,v)=>u+v>.5?'Y':'y');P(X,32,'U');P(X,33,'U');P(X-1,31,'W');
 if(lv===3){for(let a=0;a<=60;a++){const q=Math.PI+a/60*Math.PI;P(X+Math.cos(q)*16,17+Math.sin(q)*12,'g');P(X+Math.cos(q)*16,16+Math.sin(q)*12,'G')}E(X-16,20,2.6,4.5,(u,v)=>u<-.2?'r':'R');E(X+16,20,2.6,4.5,(u,v)=>u>.2?'R':'r')}
 if(lv===4){[X-9,X+9].forEach(q=>{for(let a=0;a<48;a++){const n=a/48*Math.PI*2;P(q+Math.cos(n)*5.2,19+Math.sin(n)*5.4,'y')}});R(X-3,18,7,1,'Y')}
 if(lv>4){tri([X-7,1],[X-7,8],[X-2,8],'y');tri([X,-1],[X-4,8],[X+4,8],'y');tri([X+7,1],[X+7,8],[X+2,8],'Y');R(X-7,7,15,3,'y');R(X-7,9,15,1,'Y');D([[X,6],[X,7]],'r');D([[X-5,8],[X+5,8]],'j');P(X-7,0,'W');P(X+7,0,'W')}}
 /* 달빛 테두리 */ const Z=G.map(r=>[...r]);for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(G[j][i]==='.'&&[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>G[j+b]&&G[j+b][i+a]&&G[j+b][i+a]!=='.'))Z[j][i]='O';
 let s='';Z.forEach((r,j)=>{for(let i=0;i<W;){const c=r[i];let k=i;while(k<W&&r[k]===c)k++;if(c!=='.')s+=`<rect x="${i}" y="${j}" width="${k-i+.02}" height="1.02" fill="${CP[c]}"/>`;i=k}});
 return`<svg viewBox="0 0 46 46" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`};
const PROP={lift:['bb..............bb','bbkkkkkkkkkkkkkkbb','bb..............bb'],flag:['......k...........','......krrrrrrrr...','......krrrrrrrrr..','......krrrrrrrr...','......k...........','......k...........'],love:['..rr.rr.......pp..','.rrrrrrr.....pppp.','.rrrrrrr......pp..','..rrrrr...........','...rrr............','....r.............'],zz:['............kkkk..','..............k...','......kkk....k....','........k...kkkk..','.......k..........','......kkk.........']};
const PP={b:'#8f9dff',k:'#e6ecff',r:'#ff8fb0',p:'#ffc2d2'};
const PLANT=['.....l..l....','..l.ll.ll.l..','..llllllll...','...llllllll..','.llllllllll..','...lllll.l...','.....ll......','...ttttttt...','...ttttttt...','....ttttt....','....ttttt....'];
const mir=a=>a.map(r=>r+[...r].reverse().join(''));
const BUG=mir(['..k.....','...k..kk','....kkbb','..kkbbbb','k.kbwwbb','kkkbwkbb','..kbbbbb','kkkbbbkk','k.kbbkww','..kbbbkk','kkkbbbbb','k..kbbbb','....kkkk']);

/* ---------- 고양이 달콩이 ---------- */
const level=()=>Math.floor(Math.sqrt(S.xp/40))+1,need=l=>40*(l-1)**2;
let idleT=0,sayT=0,actT=0;
let up=false,eye='o',tail=false,frT=0;
const drawPet=()=>{$('#spr').innerHTML=cat(level(),{up,eye,tail})};
const say=(t,ms=4200)=>{const s=$('#say');s.textContent=t;s.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>s.classList.remove('on'),ms)};
const HAP=['jump','spin','dance','fly','love','lift','flag'];
const act=(a,ms=2400)=>{const p=$('#pet');p.className='';void p.offsetWidth;p.className=a;clearTimeout(actT);clearInterval(frT);const hp=HAP.includes(a),pr={lift:'lift',flag:'flag',love:'love',sleep:'zz'}[a];$('#prop').innerHTML=pr?spr(PROP[pr],PP):'';
 up=hp;eye=hp?'h':a==='sleep'?'c':a==='shake'?'s':'o';drawPet();if(a==='sleep')return;if(hp&&!calm)frT=setInterval(()=>{if(a!=='lift')up=!up;tail=!tail;drawPet()},260);
 actT=setTimeout(()=>{clearInterval(frT);up=false;eye='o';p.className='';$('#prop').innerHTML='';drawPet()},ms)};
const confetti=n=>{if(calm)return;const r=$('#pet').getBoundingClientRect();for(let i=0;i<n;i++){const b=h('div',{cls:'bit'});b.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+20}px;background:${pick(['#ffe9a8','#8f9dff','#86f0d8','#fff','#ff9db5'])};--x:${(Math.random()*2-1.5)*340}px;--y:${-Math.random()*420+80}px`;document.body.append(b);setTimeout(()=>b.remove(),1600)}};
const LINES={ok:['정답! 꼬리가 절로 살랑거려요','좋아요, 이 감각이에요!','딩동댕! 하나 더 갈까요?','머릿속에 저장 완료!','면접관도 고개를 끄덕였어요'],no:['괜찮아요. 틀린 게 제일 오래 남아요','아깝다! 해설 보고 한 번 더!','버그 하나 발견! 고치면 되죠'],done:['개념 하나 정복! 같이 한 세트 더!','빌드 성공! 오늘의 나, 배포 완료!','이 기세면 합격까지 단숨에 점프!','한 쪽 넘길 때마다 실력이 커밋돼요'],poke:['야옹! 다음 쪽 넘겨 볼까요?','면접 필수 개념부터 하나씩 가 봐요','말로 설명할 수 있으면 진짜 아는 거예요','물 한 잔 마시고 와요!','왜 그럴까? 한 번만 더 물어봐요'],sleep:['쿨쿨... 문제 하나 풀면 깰게요']};
const wake=()=>{idleT=Date.now();if($('#pet').className==='sleep'){act('shake',500);say('앗, 안 잤어요!')}};
['pointerdown','keydown'].forEach(e=>addEventListener(e,wake));
setInterval(()=>{const p=$('#pet');if(p.className)return;if(Date.now()-idleT>90000){act('sleep');say(LINES.sleep[0]);return}const z=Math.random();if(!calm&&z<.7){if(z<.35){eye='c';setTimeout(()=>{if(!p.className){eye='o';drawPet()}},150)}tail=!tail;drawPet()}if(Math.random()<.08&&!calm)p.style.right=(18+Math.random()*90)+'px'},2500);
$('#pet button').onclick=()=>{act(pick(['jump','dance','spin','love']));say(pick(LINES.poke));beep(...SND.ok)};
const today=k=>{const d=S.days[day()]=S.days[day()]||{};d[k]=(d[k]||0)+1};
const gain=(n,kind)=>{const l=level();S.xp+=n;save();
 if(level()>l){act('fly');say(`레벨 업! Lv.${level()} 달콩이로 자랐어요`,6000);confetti(50);beep(...SND.win);return}
 if(kind==='done'){act(pick(['lift','fly','dance','flag','love']),2600);say(pick(LINES.done));confetti(36);beep(...SND.win)}else if(kind==='ok'){act(pick(['jump','jump','love']),1600);say(pick(LINES.ok));confetti(10);beep(...SND.ok)}};
const miss=()=>{act('shake',900);say(pick(LINES.no));beep(...SND.no)};

/* ---------- 상태 줄 ---------- */
let foc=0,fi=0;
const streak=()=>{let n=0,i=S.days[day()]?0:-1;while(S.days[day(i)]){n++;i--}return n};
const bar=()=>{const l=level(),a=need(l),b=need(l+1);$('#bar').replaceChildren(h('span',{},`Lv.${l}`),h('div',{id:'xp',title:`${S.xp} XP`,html:`<b style="width:${(S.xp-a)/(b-a)*100}%"></b>`}),h('span',{},`${S.xp} XP`),h('button',{onclick:focus25},foc?`집중 ${String(foc/60|0).padStart(2,'0')}:${String(foc%60).padStart(2,'0')}`:'25분 집중'),h('button',{onclick:()=>{S.snd=S.snd?0:1;save();beep(...SND.ok)}},S.snd?'소리 켬':'소리 끔'),h('span',{},`연속 ${streak()}일`),GH?h('button',{onclick:()=>go('github')},sync):h('span',{},sync))};
const focus25=()=>{if(foc){foc=0;clearInterval(fi);say('집중을 멈췄어요');bar();return}const end=Date.now()+1500000;foc=1500;say('25분 집중 시작! 옆에 있을게요');act('flag');fi=setInterval(()=>{foc=Math.max(0,Math.round((end-Date.now())/1000));if(!foc){clearInterval(fi);gain(20,'done');say('25분 집중 성공! 5분 쉬어요',8000)}bar()},1000);bar()};

/* ---------- 그림 단계 보기 ---------- */
const flag=t=>{const m=t.match(/^(.+?)([*!~%]+)$/);return m?[m[1],{'*':'a','!':'g','~':'d','%':'x'}[m[2][0]]]:[t,'']};
const FILL={a:'#ffe9a8',g:'#86f0d8',d:'#1a1c5c',x:'#ff9db5','':'#2d319a'},LINE={a:'#ffe9a8',g:'#86f0d8',x:'#ff9db5',d:'#3a40a8','':'#7a86e0'},TX=f=>f&&f!=='d'?'#101243':f==='d'?'#98a2ee':'#eaeeff';
const tw=(s,f)=>[...s].reduce((a,c)=>a+(c.charCodeAt(0)>255?f:f*.6),0);
const parseG=s=>s.split(' / ').map(r=>{const m=r.match(/^(\S+): +(.*)$/);const[,nm,rest]=m||[0,'',r];return[nm.replace(/_/g,' '),rest.trim().split(/\s+/).map(c=>{const[v,p]=c.split('^');const[t,f]=flag(v);return[t.replace(/_/g,' '),f,(p||'').replace(/_/g,' ')]})]});
const vizGrid=(v,i,el)=>{const all=v.s.map(s=>parseG(s.slice(0,s.lastIndexOf('|')))),n=Math.max(...all.flat().map(r=>r[1].length)),W=el.clientWidth;
 el.style.minHeight=Math.max(...all.map(a=>a.length))*64+30+'px';
 el.innerHTML=all[i].map(([nm,c])=>`<div class="gr" style="grid-template-columns:${W<400?66:92}px repeat(${n},minmax(0,1fr))"><i>${esc(nm)}</i>${c.map(([t,f,p])=>`<div class="cell ${f}"><div>${esc(t)}</div>${p?`<small>${esc(p)}</small>`:''}</div>`).join('')}</div>`).join('')};
const vizG=(v,i,el)=>{const W=Math.max(240,el.clientWidth-24),H=270,fs=W<380?12:14,N={};
 v.n.split(' ').forEach(x=>{const[n,p]=x.split(':'),[a,b]=p.split(',');N[n]={x:a/100*W,y:b/100*H,l:n,f:''}});
 const E=v.e.split(' ').map(x=>{const[k,l]=x.split(':'),d=k.includes('>');const[a,b]=k.split(d?'>':'-');return{k,a,b,d,l,f:''}});
 v.s[i].split('|')[0].trim().split(/\s+/).forEach(t=>{const[k,f]=flag(t),e=E.find(e=>e.k===k);if(e)e.f=f;else{const[n,l]=k.split('=');if(N[n]){N[n].f=f;if(l)N[n].l=l}}});
 for(const k in N){const n=N[k];n.w=Math.max(42,tw(n.l,fs)+18);n.h=34;n.x=Math.min(W-n.w/2-2,Math.max(n.w/2+2,n.x));n.y=Math.min(H-n.h/2-2,Math.max(n.h/2+2,n.y))}
 const edge=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,s=Math.min((a.w/2+4)/Math.abs(dx||.01),(a.h/2+4)/Math.abs(dy||.01));return[a.x+dx*s,a.y+dy*s]};
 let o='';E.forEach(e=>{const a=N[e.a],b=N[e.b];if(!a||!b)return;const[x1,y1]=edge(a,b),[x2,y2]=edge(b,a),c=LINE[e.f],an=Math.atan2(y2-y1,x2-x1);
  o+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${e.f&&e.f!=='d'?5:3}"/>`;
  if(e.d)o+=`<polygon fill="${c}" points="${[[0,0],[-13,-8],[-13,8]].map(([p,q])=>(x2+p*Math.cos(an)-q*Math.sin(an))+','+(y2+p*Math.sin(an)+q*Math.cos(an))).join(' ')}"/>`;
  if(e.f==='a'&&!calm)o+=`<rect x="-6" y="-6" width="12" height="12" fill="#fff"><animateMotion dur="1.2s" repeatCount="indefinite" path="M${x1} ${y1}L${x2} ${y2}"/></rect>`;
  if(e.l){const mx=(x1+x2)/2,my=(y1+y2)/2;o+=`<rect x="${mx-11}" y="${my-11}" width="22" height="22" fill="#12144a"/><text x="${mx}" y="${my+5}" font-size="14" text-anchor="middle">${e.l}</text>`}});
 for(const k in N){const n=N[k];o+=`<rect x="${n.x-n.w/2}" y="${n.y-n.h/2}" width="${n.w}" height="${n.h}" fill="${FILL[n.f]}" stroke="#8f9dff" stroke-width="3" shape-rendering="crispEdges"/><text x="${n.x}" y="${n.y+fs*.36}" font-size="${fs}" text-anchor="middle" style="fill:${TX(n.f)}">${esc(n.l)}</text>`}
 el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="height:${H}px">${o}</svg>`};
const vizS=(v,i,el)=>{const W=Math.max(240,el.clientWidth-24),n=v.n.length,fs=W<380?12:13.5,H=54+v.s.length*44,X=j=>W*(.5+j)/n;let o='';
 v.n.forEach((l,j)=>{o+=`<line x1="${X(j)}" x2="${X(j)}" y1="38" y2="${H}" stroke="#5560d0" stroke-width="3" stroke-dasharray="6 6"/><rect x="${X(j)-Math.min(W/n-6,tw(l,fs)+16)/2}" y="2" width="${Math.min(W/n-6,tw(l,fs)+16)}" height="34" fill="#3b41b8" stroke="#8f9dff" stroke-width="3"/><text x="${X(j)}" y="24" font-size="${fs}" text-anchor="middle">${l}</text>`});
 v.s.slice(0,i+1).forEach((s,j)=>{const[r,l]=s.split('|'),[a,b]=r.split('>').map(Number),y=74+j*44,on=j===i,c=on?'#ffe9a8':'#7a86e0',lw=tw(l,fs),cx=a===b?X(a):(X(a)+X(b))/2,tx=Math.min(W-lw/2-4,Math.max(lw/2+4,cx));
  if(a===b)o+=`<rect x="${tx-lw/2-7}" y="${y-19}" width="${lw+14}" height="28" fill="${on?'#ffe9a8':'#2d319a'}" stroke="#8f9dff" stroke-width="2"/><text x="${tx}" y="${y}" font-size="${fs}" text-anchor="middle" style="fill:${on?'#101243':'#eaeeff'}">${esc(l)}</text>`;
  else{const d=b>a?1:-1,x1=X(a)+5*d,x2=X(b)-5*d;o+=`<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${on?5:3}"/><polygon fill="${c}" points="${x2},${y} ${x2-13*d},${y-8} ${x2-13*d},${y+8}"/><rect x="${tx-lw/2-3}" y="${y-24}" width="${lw+6}" height="18" fill="#12144a"/><text x="${tx}" y="${y-10}" font-size="${fs}" text-anchor="middle" style="fill:${on?'#ffe9a8':'#c9d1ff'}">${esc(l)}</text>`}});
 el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="height:${H}px">${o}</svg>`};
let playT=0;
const viz=v=>{let i=0;const el=h('div',{cls:'viz'}),cap=h('p',{cls:'cap','aria-live':'polite'}),cnt=h('span',{cls:'pf'}),pl=h('button',{cls:'w'},'자동 재생');
 const draw=()=>{if(!el.isConnected)return;({grid:vizGrid,g:vizG,seq:vizS})[v.t](v,i,el);cap.textContent=v.s[i].slice(v.s[i].lastIndexOf('|')+1);cnt.textContent=`${i+1} / ${v.s.length}`;pv.disabled=!i;nx.disabled=i===v.s.length-1};
 const stop=()=>{clearInterval(playT);playT=0;pl.textContent='자동 재생'};
 const go=d=>{i=Math.max(0,Math.min(v.s.length-1,i+d));beep(...SND.tk);draw()};
 const pv=h('button',{cls:'w',onclick:()=>{stop();go(-1)}},'이전 단계'),nx=h('button',{onclick:()=>{stop();go(1)}},'다음 단계');
 pl.onclick=()=>{if(playT)return stop();if(i===v.s.length-1)i=-1;pl.textContent='멈춤';go(1);playT=setInterval(()=>{if(!el.isConnected||i>=v.s.length-1)return stop();go(1)},2600)};
 requestAnimationFrame(()=>{draw();let w=el.clientWidth;const ro=new ResizeObserver(()=>{if(el.clientWidth!==w){w=el.clientWidth;draw()}});ro.observe(el)});
 return h('div',{},cap,el,h('div',{cls:'row'},pv,nx,pl,cnt))};

/* ---------- 퀴즈 ---------- */
const GAP=[1,3,7,14];
const setDue=(k,box,d)=>{S.due[k]={b:box,d:day(d),u:Date.now()}};
const quiz=(c,n,cb)=>{const q=c.z[n],k=c.i+'.'+n,el=h('div',{cls:'qz'});let tried=false,done=false;
 const ex=h('div',{});const show=(ok)=>{ex.className='ex'+(ok?'':' no');ex.innerHTML=(ok?'<b>정답!</b> ':'<b>다시 생각해 볼까요?</b> ')+(ok||cb?q[2]:'힌트: 앞쪽의 설명과 그림을 다시 보고 다른 답을 골라 보세요.')};
 const ans=(ok,btn)=>{if(done)return;const r=S.quiz[k]=S.quiz[k]||{ok:0,miss:0};
  if(ok){done=true;const first=!r.ok;r.ok=1;today('q');const sd=S.solved[day()]=S.solved[day()]||{},nw=new Date();study('quiz',k);if(!sd[k])sd[k]=String(nw.getHours()).padStart(2,'0')+String(nw.getMinutes()).padStart(2,'0');show(true);if(btn)btn.classList.add('ok');if(!cb)gain(first?(tried?5:10):0,'ok');else save();el.querySelectorAll('button,input').forEach(b=>b.disabled=true)}
  else{r.miss++;if(btn){btn.classList.add('no');btn.disabled=true}if(!tried)setDue(k,0,0);tried=true;show(false);save();miss();if(cb)done=true,el.querySelectorAll('button,input').forEach(b=>b.disabled=true)}
  if(cb)cb(ok,k);else if(ok)checkDone(c)};
 el.append(h('p',{html:(S.quiz[k]&&S.quiz[k].ok&&!cb?'<span class="sm">푼 문제 </span>':'')+q[0]}));
 if(typeof q[1]==='string')el.append(h('div',{cls:'row'},['O','X'].map(v=>{const b=h('button',{cls:'w',onclick:()=>ans(v===q[1],b)},v==='O'?'O 맞다':'X 틀리다');return b})));
 else if(q[1].f){const inp=h('input',{id:'f-'+k.replace('.','-')+(cb?'-r':''),'aria-label':'답 입력',autocomplete:'off',placeholder:'답을 입력하고 Enter'});inp.style.maxWidth='260px';const norm=s=>s.toLowerCase().replace(/\s/g,'');const go=()=>{if(inp.value.trim())ans(q[1].f.split('|').some(a=>norm(a)===norm(inp.value)))};inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go()};el.append(h('div',{cls:'row'},inp,h('button',{cls:'w',onclick:go},'확인')))}
 else shuf(q[1].map((t,i)=>[t,i])).forEach(([t,i])=>{const b=h('button',{cls:'op',onclick:()=>ans(i===0,b)},t);el.append(b)});
 el.append(ex);return el};
const isDone=c=>S.read[c.i]&&c.z.every((_,n)=>(S.quiz[c.i+'.'+n]||{}).ok);
const checkDone=c=>{if(isDone(c)&&!S.read[c.i].done){S.read[c.i].done=day();today('c');study('done',c.i);const k=c.i+'.0';if(!S.due[k])setDue(k,1,3);gain(15,'done')}bookMarks()};

/* ---------- 노트 ---------- */
const TPL='## 한 줄 요약\n\n## 왜 필요한가\n\n## 운영에서 깨지면\n\n## 아직 헷갈리는 것\n';
const noteBox=(id,ttl)=>{const ta=h('textarea',{id:'note-'+id,'aria-label':ttl+' 노트',value:(S.notes[id]||{}).t||'',placeholder:'책을 덮고 내 말로 설명해 보세요. 막히는 곳이 모르는 곳입니다.'});ta.oninput=()=>{const was=(S.notes[id]||{}).t;S.notes[id]={t:ta.value,u:Date.now()};if(!was&&ta.value)today('i');save()};
 return h('div',{},ta,h('div',{cls:'row'},h('button',{cls:'w',onclick:()=>{if(!ta.value.includes('## 한 줄 요약')){ta.value=(ta.value?ta.value+'\n\n':'')+TPL;ta.oninput()}ta.focus()}},'정리 틀 넣기'),GH?h('button',{onclick:()=>{const v=ta.value.trim(),bad=leaks(v);if(!v)return say('노트를 먼저 써 주세요');if(bad.length)return say(`${bad.join(', ')}처럼 보이는 내용이 있어 올리지 않았어요. 지우고 다시 저장해 주세요`,9000);study('note',id,{text:v});act('flag');beep(...SND.ok);say(token?'노트를 커밋할게요!':'저장했어요. GitHub를 연결하면 커밋돼요')}},'노트 저장하고 커밋'):null))};
const copy=async(t,b)=>{const l=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='복사했습니다'}catch{b.textContent='복사하지 못했습니다'}setTimeout(()=>b.textContent=l,1800)};

/* ---------- 화면 ---------- */
let view='shelf',selCh=CH[0],find='',seen='';
const V={};
const TABS=[['shelf','서재','.md'],['book','책','.java'],['typing','따라치기','.sh'],['notes','노트','.md'],['interview','면접','.txt'],['review','복습','.log'],['boss','보스전','.exe'],...(GH?[['github','연결','.yml']]:[])];
const nav=()=>{const due=dueList().length;$('nav').replaceChildren(...TABS.map(([k,l,x])=>h('button',{onclick:()=>go(k),'aria-current':k===view?'page':null},l,h('i',{},x),k==='review'&&due?` (${due})`:'')))};
const go=(v,top=true)=>{view=v;const hs=v==='book'?S.at[0]:v;if(location.hash.slice(1)!==hs){seen=hs;try{location.hash=hs}catch{}}render();if(top)scrollTo(0,0)};
const render=()=>{clearInterval(playT);playT=0;nav();$('#main').replaceChildren(...[V[view]()].flat(9));bar()};
const route=()=>{const x=location.hash.slice(1);if(x===seen){seen='';return}if(by(x)){S.at=[x,0];view='book';selCh=chOf(by(x))}else if(V[x])view=x;else view='shelf';render();scrollTo(0,0)};
addEventListener('hashchange',route);
const open=(id,p=0)=>{S.at=[id,p];selCh=chOf(by(id));save();go('book')};
const nextC=()=>CS.find(c=>!c.n&&!isDone(c))||CS.find(c=>!isDone(c))||CS[0];

V.shelf=()=>{const d=S.days[day()]||{},n=nextC(),dn=CS.filter(isDone).length;selCh=selCh||CH[0];
 const qs=[['개념 1개 완료',d.c||0,1],['퀴즈 5문제 맞히기',d.q||0,5],['코드 1개 따라치기',d.t||0,1],['노트나 면접 답변 쓰기',d.i||0,1]];
 const list=h('div',{});const fill=()=>{const r=find?CS.filter(c=>(c.t+c.g+c.k).toLowerCase().includes(find.toLowerCase())):inCh(selCh);const li=c=>h('li',{},h('button',{onclick:()=>open(c.i)},h('span',{cls:'ck'+(isDone(c)?' on':''),'aria-label':isDone(c)?'완료':'아직'}),c.t)),core=r.filter(c=>!c.n),more=r.filter(c=>c.n);list.replaceChildren(h('h2',{},find?`"${find}" 검색 결과 ${r.length}개`:`${selCh.t} ${r.length}개`),...(core.length?[h('h3',{},`면접 필수 ${core.length}개`),h('ol',{},core.map(li))]:[]),...(more.length?[h('h3',{},`더 넓게 ${more.length}개`),h('ol',{},more.map(li))]:[]))};
 const inp=h('input',{id:'find',type:'search','aria-label':'개념 검색',placeholder:'개념 검색 (예: 락, 인덱스, 캐시)',value:find,oninput:e=>{find=e.target.value.trim();fill()}});inp.style.maxWidth='360px';
 const sp=CH.map((x,i)=>{const a=inCh(x),k=a.filter(isDone).length;const b=h('button',{cls:'spine','aria-pressed':x===selCh&&!find?'true':'false','aria-label':`${x.t}, ${a.length}개 중 ${k}개 완료`,onclick:()=>{selCh=x;find='';inp.value='';document.querySelectorAll('.spine').forEach(s=>s.setAttribute('aria-pressed',s===b));fill();beep(...SND.pg)}},h('b',{},x.t),h('span',{},`${k}/${a.length}`));b.style.background=`linear-gradient(to top,#ffffff40 ${k/a.length*100}%,transparent 0),${x.co}`;b.style.height=[226,246,210,236,218,252,230,242,214,238,222][i]+'px';return h('div',{cls:'slot'},b)});
 fill();
 return[h('section',{cls:'hero'},h('div',{},h('h1',{},'CS 픽셀 모험책'),h('p',{},`${CS.length}개 개념을 그림으로 보고, 퀴즈로 확인하고, 내 말로 설명하면 한 개념이 끝납니다. 지금까지 ${dn}개를 끝냈습니다.`),h('button',{onclick:()=>open(n.i)},`${dn?'이어서':'첫 쪽'} 펼치기: ${n.t}`)),
  h('div',{cls:'quest box'},h('h3',{},'오늘의 퀘스트'),h('ul',{},qs.map(([t,a,b])=>h('li',{cls:'row'},h('span',{cls:'ck'+(a>=b?' on':'')}),`${t} ${Math.min(a,b)}/${b}`))))),
  h('section',{cls:'shelf','aria-label':'과목 책장'},sp,h('div',{cls:'slot deco',html:spr(PLANT)})),h('section',{cls:'box toc'},inp,h('br'),h('br'),list)]};

const bookMarks=()=>{const m=$('.marks');if(m)m.replaceWith(marks())};
const marks=()=>{const c=by(S.at[0]),a=inCh(chOf(c));return h('div',{cls:'marks'},a.map((x,i)=>h('button',{cls:(x===c?'on ':'')+(isDone(x)?'dn':''),onclick:()=>turn(x.i,0,CS.indexOf(x)>=CS.indexOf(c)?1:-1)},`${i+1}. ${x.t}`)))};
const spread=()=>{const[id,p]=S.at,c=by(id),ch=chOf(c),a=inCh(ch),num=Array.from({length:60},(_,i)=>i+1+p*40).join('\n');let L,R;
 if(!p){
  const rd=h('button',{onclick:()=>{if(!S.read[id]){S.read[id]={d:day()};gain(5,'ok')}checkDone(c);rd.textContent='이해 완료';rd.disabled=true;step(1)}},S.read[id]?'이해 완료':'이해했어요. 퀴즈 풀기');if(S.read[id])rd.disabled=true;
  L=[h('div',{cls:'cm'},`// ${ch.t} ${a.indexOf(c)+1}/${a.length}`),h('h2',{},c.t),h('div',{cls:'gist',html:c.g}),h('ul',{},c.b.map(x=>h('li',{html:x}))),h('div',{cls:'ops',html:`<b>운영에서 깨지면</b><br>${c.x}`}),h('div',{cls:'turn'},rd)];
  R=[h('div',{cls:'cm'},'/* 그림으로 보기 */'),h('h2',{},'한 단계씩 넘겨 보세요'),viz(c.v)];
  if(c.c)R.push(h('h3',{},'코드로 보기'),h('pre',{},c.c[1]),h('p',{cls:'cdw'},c.c[2]),h('button',{cls:'w',onclick:()=>{tyId=id;go('typing')}},'이 코드 따라치기'))
 }else{
  L=[h('div',{cls:'cm'},`@Test // ${c.t}`),h('h2',{},'퀴즈'),c.z.map((_,n)=>quiz(c,n))];
  R=[h('div',{cls:'cm'},'/* 내 말로 정리 */'),h('h2',{},'개념 정리 노트'),noteBox(id,c.t),h('h3',{},'면접에서는 이렇게 묻습니다'),h('p',{},c.q),h('button',{cls:'w',onclick:()=>{ivId=id;ivNew=true;go('interview')}},'면접 답변 연습')]
 }
 const pg=x=>{const d=h('div',{cls:'pg'},x);d.dataset.n=num;return d};return h('div',{cls:'spread'},pg(L),pg(R))};
const pos=()=>CS.findIndex(c=>c.i===S.at[0])*2+S.at[1];
const step=d=>{const n=pos()+d;if(n<0||n>=CS.length*2)return;turn(CS[n>>1].i,n%2,d)};
let turning=false;
const turn=(id,p,d)=>{if(turning)return;const b=$('.book');S.at=[id,p];selCh=chOf(by(id));save();beep(...SND.pg);const sw=()=>{view='book';render();seen=id;if(location.hash.slice(1)!==id)location.hash=id;else seen=''};
 if(!b||calm){sw();scrollTo(0,0);return}turning=true;scrollTo({top:0,behavior:'smooth'});const lf=h('div',{cls:'leaf '+(d>0?'f':'b')});b.append(lf);
 setTimeout(()=>{if(view==='book'){sw();lf.style.animationDelay='-.3s';const k=$('.book');if(k)k.append(lf)}},300);setTimeout(()=>{lf.remove();turning=false},620)};
V.book=()=>{if(!by(S.at[0]))S.at=['ca1',0];const n=pos();const chs=h('select',{id:'chsel','aria-label':'과목 고르기',onchange:e=>turn(inCh(CH[e.target.value])[0].i,0,1)},CH.map((x,i)=>h('option',{value:i,selected:x===chOf(by(S.at[0]))},x.t)));
 const cos=h('select',{id:'cosel','aria-label':'개념 고르기',onchange:e=>turn(e.target.value,0,1)},inCh(chOf(by(S.at[0]))).map((x,i)=>h('option',{value:x.i,selected:x.i===S.at[0]},`${isDone(x)?'✓ ':''}${i+1}. ${x.t}`)));
 requestAnimationFrame(()=>{const m=$('.marks'),on=m&&m.querySelector('.on');if(on)m.scrollLeft=on.offsetLeft-m.clientWidth/2+on.clientWidth/2});
 return[h('div',{cls:'row'},chs,cos,h('button',{cls:'w',disabled:!n,onclick:()=>step(-1),'aria-label':'앞쪽'},'◀'),h('button',{disabled:n===CS.length*2-1,onclick:()=>step(1),'aria-label':'다음 쪽'},'▶'),h('span',{cls:'sm keyhint',style:'color:#eaeeff'},'키보드 ← → 로도 넘깁니다')),marks(),h('div',{cls:'book'},spread()),h('div',{cls:'turn'},h('button',{cls:'w',disabled:!n,onclick:()=>step(-1)},'◀ 앞쪽'),h('span',{cls:'pf',style:'color:#eaeeff;align-self:center'},`${n+1} / ${CS.length*2}쪽`),h('button',{disabled:n===CS.length*2-1,onclick:()=>step(1)},'다음 쪽 ▶'))]};
addEventListener('keydown',e=>{if(view!=='book'||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});

/* ---------- 따라치기 ---------- */
let tyId=null,tyBlank=false;const TY=CS.filter(c=>c.c);
V.typing=()=>{const c=by(tyId)||TY.find(c=>!S.type[c.i])||TY[0];tyId=c.i;const T=c.c[1],best=S.type[c.i];let t0=0,err=0,key=0,prev='',fin=false;
 const hid=new Set();if(tyBlank){let n=0;for(const m of T.matchAll(/[A-Za-z]{3,}/g))if(n++%2)for(let i=0;i<m[0].length;i++)hid.add(m.index+i)}
 const pre=h('pre',{}),ta=h('textarea',{id:'type','aria-label':'코드 입력',spellcheck:false,autocapitalize:'off',autocomplete:'off'}),st=h('div',{cls:'stats'}),msg=h('p',{cls:'sm'},'코드를 누르고 입력을 시작하세요. Enter를 누르면 들여쓰기는 자동으로 됩니다.');
 const draw=()=>{const v=ta.value;let o='';for(let i=0;i<T.length;i++){const ch=T[i],cl=i<v.length?(v[i]===ch?'o':'e'):i===v.length?'c':'t',sh=i>=v.length&&hid.has(i)?'_':ch;o+=`<span class="${cl}">${ch==='\n'?(cl==='c'||cl==='e'?'↵':'')+'\n':esc(sh)}</span>`}pre.innerHTML=o;
  const m=t0?(Date.now()-t0)/60000:0,cpm=m>.02?Math.round(v.length/m):0,acc=key?Math.round((key-err)/key*100):100;st.innerHTML=`<div class="big"><span>분당 타수</span>${cpm}</div><div class="big"><span>정확도</span>${acc}%</div><div class="big"><span>진행</span>${Math.min(100,Math.round(v.length/T.length*100))}%</div>${best?`<div class="big"><span>최고 기록</span>${best.cpm}</div>`:''}`;return{cpm,acc}};
 ta.onpaste=e=>e.preventDefault();
 const ins=s=>{ta.value+=s;ta.oninput()};
 ta.onkeydown=e=>{if(fin)return e.preventDefault();if(e.key==='Enter'){e.preventDefault();if(T[ta.value.length]==='\n'){const m=T.slice(ta.value.length+1).match(/^ */)[0];ins('\n'+m)}}else if(e.key==='Tab'&&!e.shiftKey&&T[ta.value.length]===' '){e.preventDefault();ins(T.slice(ta.value.length).match(/^ */)[0])}else if(/^Arrow|Home|End/.test(e.key))e.preventDefault()};
 ta.oninput=()=>{if(/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(ta.value)){ta.value=prev;msg.textContent='한글이 입력되고 있습니다. 한/영 키를 눌러 주세요.';return}if(ta.value.length>T.length)ta.value=ta.value.slice(0,T.length);const v=ta.value;if(!t0&&v)t0=Date.now();if(v.length>prev.length){for(let i=prev.length;i<v.length;i++){key++;if(v[i]!==T[i])err++}act('tap',200)}prev=v;const r=draw();
  if(v===T){fin=true;today('t');study('type',c.i);if(!best||r.cpm>best.cpm)S.type[c.i]={cpm:r.cpm,acc:r.acc};gain(best?5:15,'done');msg.textContent='완성했습니다! 아래 설명까지 읽으면 이 코드는 내 것입니다.'}else if(v.length===T.length)msg.textContent='빨간 글자를 Backspace로 지우고 고치면 완성입니다.'};
 requestAnimationFrame(draw);
 return[h('section',{cls:'box'},h('h2',{},'코드 따라치기'),h('p',{},'손으로 치면서 흐름을 익히고, 빈칸 모드로 기억에서 꺼내 봅니다.'),h('div',{cls:'row'},h('select',{id:'tysel','aria-label':'코드 고르기',onchange:e=>{tyId=e.target.value;render()}},TY.map(x=>h('option',{value:x.i,selected:x===c},(S.type[x.i]?'✓ ':'')+x.t))),h('button',{cls:'w',onclick:()=>{tyBlank=!tyBlank;render()}},tyBlank?'보고 치기로':'빈칸 모드로'),h('button',{cls:'w',onclick:render},'처음부터')),h('br'),st,h('div',{cls:'ty'},pre,ta),msg,h('h3',{},'이 코드의 의미'),h('p',{},c.c[2]),h('button',{cls:'w',onclick:()=>open(c.i)},'개념 다시 보기'))]};

/* ---------- 노트 ---------- */
V.notes=()=>{const ids=Object.keys(S.notes).filter(i=>i!=='free'&&S.notes[i].t&&by(i)).sort((a,b)=>S.notes[b].u-S.notes[a].u);
 const b=h('button',{onclick:()=>copy('# CS 정리 노트\n\n'+[...ids.map(i=>`# ${by(i).t}\n\n${S.notes[i].t}`),...(S.notes.free&&S.notes.free.t?['# 자유 메모\n\n'+S.notes.free.t]:[])].join('\n\n---\n\n'),b)},'전체 마크다운 복사');
 return[h('section',{cls:'box'},h('h2',{},'개념 정리 노트'),h('p',{},'책에서 쓴 노트가 모두 모입니다. 복사해서 Obsidian이나 노션에 붙여 넣을 수 있습니다.'),b,h('h3',{},'자유 메모'),noteBox('free','자유 메모')),h('br'),
  ids.length?ids.map(i=>h('section',{cls:'box note'},h('h3',{},by(i).t),noteBox(i,by(i).t),h('button',{cls:'w',onclick:()=>open(i)},'책 펼치기'))):h('section',{cls:'box'},h('p',{},'아직 쓴 노트가 없습니다. 책에서 퀴즈 옆 노트에 한 줄만 적어 보세요.'),h('button',{onclick:()=>open(nextC().i,1)},`${nextC().t} 노트 쓰기`))]};

/* ---------- 면접 ---------- */
let ivId=null,ivNew=false,ivT=0,ivCh='';const ivPool=not=>{const a=CS.filter(c=>c!==not&&(!ivCh||(ivCh==='core'?!c.n:chOf(c).i===ivCh)));return pick(a)};
V.interview=()=>{clearInterval(ivT);if(!by(ivId))ivId=(CS.find(c=>isDone(c)&&!S.iv[c.i])||ivPool()).i;const c=by(ivId);let left=90;
 const ta=h('textarea',{id:'iv','aria-label':'면접 답변',placeholder:'면접관에게 말하듯 답을 적어 보세요. 요점 먼저, 이유는 그다음.'}),out=h('div',{}),tb=h('button',{cls:'w'},'90초 시작');
 tb.onclick=()=>{clearInterval(ivT);left=90;ta.focus();ivT=setInterval(()=>{left--;if(!tb.isConnected)return clearInterval(ivT);tb.textContent=left>0?`남은 시간 ${left}초`:'시간 끝. 다시 시작';if(left<=0)clearInterval(ivT)},1000)};
 const check=()=>{if(ta.value.trim().length<10){say('한 문장이라도 먼저 써 봐요!');ta.focus();return}clearInterval(ivT);const n=s=>s.toLowerCase().replace(/\s/g,''),v=n(ta.value),ks=c.k.split(','),hit=ks.filter(k=>v.includes(n(k)));today('i');if(GH){const bad=leaks(ta.value);if(bad.length)say(`${bad.join(', ')}처럼 보이는 내용이 있어 이 답변은 올리지 않았어요`,9000);else study('iv',c.i,{text:ta.value,hit:hit.join(', ')})}gain(hit.length*2,hit.length>=ks.length/2?'ok':'');
  const rate=(t,k,d)=>h('button',{cls:'w',onclick:()=>{S.iv[c.i]=k;setDue('iv:'+c.i,1,d);save();ivId=ivPool(c).i;say(`${d}일 뒤에 다시 물어볼게요`);render();scrollTo(0,0)}},t);
  const sv=h('button',{cls:'w',onclick:()=>{const o=(S.notes[c.i]||{}).t;S.notes[c.i]={t:(o?o+'\n\n':'')+'## 면접 답변\n'+ta.value,u:Date.now()};save();sv.textContent='저장했습니다';sv.disabled=true}},'노트에 저장');
  out.replaceChildren(h('h3',{},`핵심어 ${ks.length}개 중 ${hit.length}개를 말했습니다`),h('div',{},ks.map(k=>h('span',{cls:'kw'+(hit.includes(k)?' on':'')},(hit.includes(k)?'✓ ':'')+k))),h('p',{cls:'sm'},'단어가 들어 있는지만 확인합니다. 논리가 맞는지는 아래 답과 비교해 보세요.'),h('h3',{},'이렇게 답할 수 있습니다'),h('div',{cls:'gist',html:c.g}),h('ul',{},c.b.map(x=>h('li',{html:x}))),h('p',{html:`<b>실무 경험처럼 덧붙이기:</b> ${c.x}`}),h('h3',{},'얼마나 설명했나요?'),h('div',{cls:'row'},rate('모름 (1일 뒤)',0,1),rate('부분 이해 (3일 뒤)',1,3),rate('이해함 (7일 뒤)',2,7),sv))};
 ivNew=false;
 return[h('section',{cls:'box'},h('select',{id:'ivsel','aria-label':'질문 범위',onchange:e=>{ivCh=e.target.value;ivId=ivPool().i;render()}},[['','모든 과목'],['core','면접 필수만'],...CH.map(x=>[x.i,x.t])].map(([v,l])=>h('option',{value:v,selected:v===ivCh},l))),h('br'),h('br'),h('div',{cls:'cm'},`// ${chOf(c).t}`),h('h2',{},c.q),h('br'),ta,h('div',{cls:'row'},tb,h('button',{onclick:check},'답변 채점'),h('button',{cls:'w',onclick:()=>{ivId=ivPool(c).i;render()}},'다른 질문')),out)]};

/* ---------- 복습 ---------- */
const dueList=()=>Object.keys(S.due).filter(k=>S.due[k].d<=day()&&(k.startsWith('iv:')?by(k.slice(3)):by(k.split('.')[0])));
V.review=()=>{const box=h('div',{});
 const next=()=>{const l=dueList(),k=l[0];nav();if(!k){const all=Object.values(S.due).map(x=>x.d).filter(d=>d>day()&&d<'9').sort();box.replaceChildren(h('p',{},all.length?`오늘 복습을 다 했습니다. 다음 복습은 ${all[0]}에 ${all.filter(d=>d===all[0]).length}개 있습니다.`:'복습할 문제가 없습니다. 틀린 문제와 완료한 개념이 여기로 옵니다.'));return}
  const sched=ok=>{const b=ok?(S.due[k].b||0)+1:0;if(b>GAP.length)S.due[k]={b,d:'9999-12-31',u:Date.now()};else setDue(k,b,ok?GAP[b-1]:1);if(ok)gain(5,'ok');else save()};
  const nb=()=>h('button',{onclick:next},'다음 문제');
  if(k.startsWith('iv:')){const c=by(k.slice(3)),o=h('div',{});box.replaceChildren(h('p',{},`남은 복습 ${l.length}개. 소리 내어 답한 뒤 확인하세요.`),h('h3',{},c.q),h('button',{onclick:e=>{e.target.disabled=true;o.replaceChildren(h('div',{cls:'gist',html:c.g}),h('ul',{},c.b.map(x=>h('li',{html:x}))),h('div',{cls:'row'},h('button',{onclick:()=>{sched(true);next()}},'설명했다'),h('button',{cls:'w',onclick:()=>{sched(false);next()}},'못 했다')))}},'답 확인'),o);return}
  const[id,n]=k.split('.'),c=by(id);if(!c.z[n]){delete S.due[k];return next()}
  box.replaceChildren(h('p',{},`남은 복습 ${l.length}개 · ${c.t}`),quiz(c,+n,ok=>{sched(ok);box.append(nb(),h('button',{cls:'w',onclick:()=>open(id)},'개념 다시 보기'))}))};
 next();
 const g=h('div',{cls:'grass','aria-label':'최근 16주 학습 기록'}),wd=new Date().getDay();for(let i=-(15*7+wd);i<=0;i++){const d=S.days[day(i)],n=d?(d.c||0)*3+(d.q||0)+(d.t||0)*2+(d.i||0)*2:0;g.append(h('i',{cls:n>14?'l3':n>5?'l2':n?'l1':'',title:`${day(i)}: ${n}점`}))}
 const miss=Object.entries(S.quiz).filter(([k,v])=>v.miss>1&&by(k.split('.')[0])).sort((a,b)=>b[1].miss-a[1].miss).slice(0,5);
 return[h('section',{cls:'box'},h('h2',{},'오늘의 복습'),h('p',{cls:'sm'},'틀린 문제는 바로, 맞히면 1·3·7·14일 간격으로 다시 나옵니다.'),box),h('br'),h('section',{cls:'box'},h('h2',{},'학습 기록'),h('br'),g,h('p',{},GH?'퀴즈, 노트, 면접 답변은 바로 커밋됩니다. ':'맞힌 퀴즈마다 커밋이 하나씩, 매일 밤 10시 51분쯤 GitHub에 올라가 잔디가 진해집니다. 같은 문제는 하루에 한 번만 셉니다. ',h('a',{href:'https://github.com/na00111',target:'_blank',rel:'noopener'},'내 잔디 보기'),' · ',h('a',{href:'https://github.com/na00111/study-everyday/tree/master/cs-log',target:'_blank',rel:'noopener'},'공부 기록 보기')),h('h3',{},'과목별 완료'),h('div',{cls:'bars'},CH.map(x=>{const a=inCh(x),n=a.filter(isDone).length;return[h('span',{},x.t),h('div',{html:`<b style="width:${n/a.length*100}%;background:${x.co}"></b>`}),h('span',{},`${n}/${a.length}`)]})),miss.length?[h('h3',{},'자주 틀린 문제'),h('ul',{},miss.map(([k,v])=>h('li',{},h('button',{cls:'w',onclick:()=>open(k.split('.')[0])},`${by(k.split('.')[0]).t} (${v.miss}번)`)))) ]:null)]};

/* ---------- GitHub 연결 ---------- */
if(GH)V.github=()=>{const inp=h('input',{id:'ghkey',type:'password',autocomplete:'off',spellcheck:false,placeholder:'github_pat_ 로 시작하는 키','aria-label':'GitHub 키'}),msg=h('p',{role:'status'});inp.style.maxWidth='460px';
 const join=async()=>{const v=inp.value.trim();if(!/^github_pat_\w{20,}$/.test(v)){msg.textContent='github_pat_ 로 시작하는 키만 쓸 수 있습니다. 모든 저장소를 열 수 있는 옛날 방식 키(ghp_)는 위험해서 받지 않습니다.';return}
  const old=token;token=v;msg.textContent='확인하는 중입니다';try{await api('/contents/cs-log?ref=master');const r=await api('');if(!(r.permissions&&r.permissions.push))throw Object.assign(new Error(),{status:403});inp.value='';if(!put(KT,v))msg.textContent='이 브라우저에 키를 저장하지 못해, 창을 닫으면 다시 넣어야 합니다.';ghErr='';say('GitHub와 연결됐어요! 이제 풀면 바로 커밋돼요',6000);act('flag');confetti(30);await loadProgress();flush();render()}
  catch(e){token=old;msg.textContent=e.status===401?'키가 틀렸거나 만료됐습니다.':e.status===403||e.status===404?'이 키로는 study-everyday에 쓸 수 없습니다. 저장소 선택과 Contents 권한을 확인해 주세요.':'GitHub에 접속하지 못했습니다. 인터넷 연결을 확인해 주세요.'}};
 inp.onkeydown=e=>{if(e.key==='Enter')join()};
 return[h('section',{cls:'box'},h('h2',{},token?'GitHub와 연결됐습니다':'GitHub 연결하기'),
  token?h('div',{},h('p',{},'퀴즈를 맞히거나, 노트를 저장하거나, 면접 답변을 채점하면 바로 커밋됩니다.'),h('div',{cls:'row'},h('button',{cls:'w',onclick:()=>{token='';try{localStorage.removeItem(KT)}catch{}render();ghState()}},'이 브라우저에서 키 지우기'),Qe.length?h('button',{onclick:flush},'지금 다시 올리기'):null))
  :h('div',{},h('ol',{},h('li',{},h('a',{href:'https://github.com/settings/personal-access-tokens/new?name=cs-pixel-book&description=CS+study+log&target_name=na00111&expires_in=90&contents=write',target:'_blank',rel:'noopener'},'GitHub에서 키 만들기'),'를 엽니다.'),h('li',{},'Repository access에서 Only select repositories를 고르고 study-everyday 하나만 선택합니다.'),h('li',{},'Permissions의 Contents가 Read and write인지 확인하고 Generate token을 누릅니다.'),h('li',{},'나온 키를 아래에 붙여 넣습니다.')),inp,h('button',{onclick:join},'연결하기'),msg,h('p',{cls:'sm'},'키는 이 브라우저에만 저장되고 GitHub로만 전송됩니다. 다른 사람과 함께 쓰는 컴퓨터에서는 연결하지 마세요.'))),h('br'),
  h('section',{cls:'box'},h('h2',{},'최근 커밋'),ghList(),h('p',{cls:'sm'},'이 저장소는 공개입니다. 노트와 면접 답변에 이름, 회사, 업무 내용을 쓰지 마세요. 이메일, 전화번호, 비밀번호, 서버 주소처럼 보이는 글은 자동으로 막습니다.'))]};

/* ---------- 보스전 ---------- */
let fight=null;
V.boss=()=>{if(!fight)return[h('section',{cls:'box'},h('h2',{},'보스전'),h('p',{},'과목마다 무작위 15문제, 최종 보스는 20문제입니다. 하트 3개를 지키며 모두 맞히면 승리합니다.'),h('div',{cls:'grid2'},[...CH,{i:'all',t:'최종 보스',boss:'면접관 대왕 벌레',co:'#c2569a'}].map(x=>{const art=h('div',{html:spr(BUG,{...PAL,b:x.co})});art.style.cssText='width:96px;margin:8px auto';return h('div',{cls:'qz',style:'text-align:center'},art,h('h3',{},x.boss),h('p',{cls:'sm'},x.t+(S.boss[x.i]?' · 격파함':'')),h('button',{cls:S.boss[x.i]?'w':'r',onclick:()=>{const qs=shuf((x.i==='all'?CS:inCh(x)).flatMap(c=>c.z.map((_,n)=>[c.i,n]))).slice(0,x.i==='all'?20:15);fight={x,qs,n:qs.length,hp:qs.length,me:3};render();scrollTo(0,0)}},'도전'))})))];
 const f=fight,art=h('div',{html:spr(BUG,{...PAL,b:f.x.co})}),hp=h('b',{}),me=h('p',{cls:'pf'}),box=h('div',{});
 const st=()=>{hp.style.width=f.hp/f.n*100+'%';me.textContent=`내 하트 ${'♥'.repeat(f.me)}${'♡'.repeat(3-f.me)}`};
 const ask=()=>{st();if(f.hp<=0){const first=!S.boss[f.x.i];S.boss[f.x.i]=day();gain(first?50:10,'done');say(`${f.x.boss} 격파! 정말 멋져요!`,6000);confetti(60);return box.replaceChildren(h('h2',{},'승리!'),h('p',{},`${f.x.t} 문제를 모두 맞혔습니다.`),h('button',{onclick:()=>{fight=null;render()}},'보스 목록으로'))}
  if(f.me<=0){say('여기까지 온 것도 대단해요. 틀린 문제부터 볼까요?',6000);return box.replaceChildren(h('h2',{},'아쉽게 졌습니다'),h('p',{},'틀린 문제는 복습 탭에 넣어 두었습니다.'),h('button',{onclick:()=>{fight=null;go('review')}},'복습하러 가기'),h('button',{cls:'w',onclick:()=>{fight=null;render()}},'보스 목록으로'))}
  const[id,n]=f.qs[0];box.replaceChildren(quiz(by(id),n,ok=>{f.qs.shift();if(ok){f.hp--;gain(2,'ok');art.className='';void art.offsetWidth;art.className='hit'}else{f.me--;f.qs.push([id,n])}st();box.append(h('button',{onclick:ask},'다음 공격'))}))};
 ask();
 return[h('section',{cls:'box'},h('div',{cls:'arena'},h('div',{},art,h('h3',{},f.x.boss),h('div',{cls:'hp'},hp),me,h('button',{cls:'w',onclick:()=>{fight=null;render()}},'도망가기')),box))]};

/* ---------- 달밤 바다 배경 ---------- */
const drawSky=()=>{const cv=$('#sky'),W=400,H=250,HZ=182,x=cv.getContext('2d');let sd=77;const R=()=>(sd=sd*16807%2147483647)/2147483647,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 const mx=292,my=66,mr=44,hill=i=>HZ-Math.max(0,20-Math.abs(i-92)*.34)-Math.max(0,13-Math.abs(i-128)*.36)-(i<150&&i>40?Math.sin(i*.9)*1.2:0);
 const ramp=['#14154f','#191b62','#202378','#292d92','#3338ad','#3f46c8','#4f58de'],img=(X,Y,c,w=1,hh=1)=>{x.fillStyle=c;x.fillRect(X|0,Y|0,w,hh)};
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const th=(B[(Y%4)*4+X%4]+.5)/16;let v;if(Y<HZ){v=.6+Y/HZ*3.6;const d=Math.hypot(X-mx,Y-my);v+=Math.max(0,1.9*(1-(d-mr)/70))}else v=2.2-(Y-HZ)/(H-HZ)*1.9;img(X,Y,ramp[Math.max(0,Math.min(6,Math.floor(v+th)))])}
 for(let n=0;n<130;n++){const X=R()*W,Y=R()*150;img(X,Y,R()<.4?'#c9d3ff':'#7f8cf5')}
 const star=(X,Y,s)=>{img(X-s,Y,'#dfe6ff',s*2+1,1);img(X,Y-s,'#dfe6ff',1,s*2+1);img(X-1,Y-1,'#8f9dff',3,3);img(X,Y,'#fff')};[[60,36,4],[130,24,3],[196,52,4],[226,20,2],[368,26,3],[348,118,3],[28,96,2],[168,104,2],[96,74,2]].forEach(a=>star(...a));
 const cr=[[-14,-10,9],[12,8,11],[-8,18,6],[18,-18,6],[-26,8,5],[2,-28,4]];
 for(let Y=-mr;Y<=mr;Y++)for(let X=-mr;X<=mr;X++){const d=Math.hypot(X,Y);if(d>mr)continue;const th=(B[((Y+64)%4)*4+(X+64)%4]+.5)/16;let l=3.1-((X*.5+Y*.62)/mr)*1.5-(d/mr)*.5;cr.forEach(([a,b,r])=>{if(Math.hypot(X-a,Y-b)<r)l-=.9});img(mx+X,my+Y,['#5f6cf0','#8f9dff','#bccaff','#e3eaff','#fafcff'][Math.max(0,Math.min(4,Math.floor(l+th)))])}
 const cloud=(cx,cy,w,c1,c2)=>{for(let n=0;n<w/5;n++){const a=(R()-.5)*w,r=3+R()*8*(1-Math.abs(a)/w*1.5);for(let Y=-r;Y<3;Y++){const k=Math.sqrt(Math.max(0,r*r-Y*Y));img(cx+a-k*1.5,cy+Y,Y<-r*.45?c1:c2,k*3)}}img(cx-w*.62,cy+3,c2,w*1.24,2)};
 cloud(40,150,90,'#7f8cf5','#4a53d6');cloud(220,158,120,'#97a4ff','#525ce0');cloud(372,140,90,'#8794fa','#4a53d6');cloud(150,120,60,'#5b66e2','#3b42c0');cloud(330,104,56,'#aebaff','#5f6cf0');
 for(let X=20;X<170;X++){const t=hill(X);if(t<HZ)img(X,t,'#11124a',1,HZ-t)}img(92,HZ-31,'#11124a',5,14);img(93,HZ-28,'#ffe9a8',2,2);img(112,HZ-14,'#ffe9a8');img(120,HZ-11,'#ffe9a8');
 const base=x.getImageData(0,HZ,W,H-HZ);img(0,HZ,'#6f7dff',W,1);
 const sea=()=>{x.putImageData(base,0,HZ);img(0,HZ,'#6f7dff',W,1);for(let n=0;n<150;n++){const q=Math.random(),Y=HZ+2+q*(H-HZ-3),sp=10+q*34,X=mx+(Math.random()+Math.random()-1)*sp,w=2+Math.random()*(4+q*10);img(X-w/2,Y,Math.abs(X-mx)<sp*.4?'#f2f5ff':'#a9b6ff',w)}for(let n=0;n<60;n++){const q=Math.random();img(Math.random()*W,HZ+2+q*(H-HZ-3),'#5560e0',3+q*9)}};
 sea();if(!calm)setInterval(()=>{if(!document.hidden)sea()},900)};
if(location.hash)route();else render();
drawPet();drawSky();if(GH){ghState();loadProgress();flush()}idleT=Date.now();say(S.xp?'다시 왔네요! 오늘도 한 쪽 넘겨 봐요':'안녕하세요! 공부 친구 고양이 달콩이예요. 저를 키워 주세요',6000);
}
