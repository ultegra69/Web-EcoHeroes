const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const TYPES={carta:'Carta',multipack:'Plastica/Metalli',secco:'Secco',umido:'Umido',vetro:'Vetro',piattaforma:'Piattaforma Ecologica'};
const BIN_IMG={carta:'carta.png',multipack:'multipack.png',secco:'secco.png',umido:'umido.png',vetro:'vetro.png',piattaforma:'piattaforma_ecologica.svg'};
const STORE='ecoheroes_web_pc_v5';
let state={level:0,score:0,lives:3,time:60,solved:0,attempts:0,timer:null,drag:null,current:null,deck:[],profile:{name:'EcoHero',school:'',city:''},progress:{done:0,xp:0,stars:0,best:{},plays:{},card:{casa:'-----',scuola:'-----',giro:'-----'},completedCrafts:[]}};
function load(){try{const s=JSON.parse(localStorage.getItem(STORE)||'{}');Object.assign(state.profile,s.profile||{});Object.assign(state.progress,s.progress||{});}catch(e){}}
function save(){localStorage.setItem(STORE,JSON.stringify({profile:state.profile,progress:state.progress}));}
function screen(id){$$('.screen').forEach(x=>x.classList.remove('active'));$('#'+id).classList.add('active'); if(id==='home')renderHome(); if(id==='map')renderMap(); if(id==='factory')renderFactory(); if(id==='pass')renderPass();}
function clearTransient(){state.drag=null;state.current=null;}
$$('[data-go]').forEach(b=>b.onclick=()=>screen(b.dataset.go));
$('#playBtn').onclick=()=>startLevel(Math.min(state.progress.done,ECO_LEVELS.length-1));
$('#missionsBtn').onclick=()=>screen('map');
$('#factoryBtn').onclick=()=>screen('factory');
$('#passBtn').onclick=()=>screen('pass');
$('#settingsBtn').onclick=()=>screen('settings');
$('#profileBtn')?.addEventListener('click',editProfile);
$('#resetBtn')?.addEventListener('click',()=>{if(confirm('Vuoi azzerare progressi, sticker e lavoretti completati?')){localStorage.removeItem(STORE);location.reload();}});
function renderHome(){const pct=Math.round((state.progress.done/ECO_LEVELS.length)*100);$('#progressText').textContent=`${state.progress.done}/${ECO_LEVELS.length} missioni completate - ${pct}%`;$('#progressBar').style.width=pct+'%';$('#playerSummary').textContent=`${state.profile.name} • ${state.progress.stars} stelle • ${state.progress.xp} XP`;}
function renderMap(){ $('#mapStars').textContent=state.progress.stars; $('#mapXp').textContent=state.progress.xp; const wrap=$('#mapNodes'); wrap.innerHTML=''; ECO_LEVELS.forEach((l,i)=>{const unlocked=i<=state.progress.done; const done=i<state.progress.done; const n=document.createElement('button'); n.className='mapNode '+(done?'done ':unlocked?'open ':'locked '); n.style.left=l.map[0]+'%'; n.style.top=l.map[1]+'%'; n.innerHTML=`<span>${done?'✓':i+1}</span><b>${l.title}</b><small>${done?'Completata':unlocked?'Gioca':'Bloccata'}</small>`; n.onclick=()=>unlocked?startLevel(i):toast('Completa prima la missione precedente'); wrap.appendChild(n);}); }
function startLevel(i){clearInterval(state.timer);state.level=i;state.score=0;state.lives=3;state.solved=0;state.attempts=0;const lvl=ECO_LEVELS[i];state.time=lvl.time;state.deck=shuffle([...lvl.items]);$('#levelTitle').textContent=`Missione ${lvl.id} - ${lvl.title}`;$('#helperText').textContent=lvl.goal;$('#score').textContent=state.score;$('#timer').textContent=state.time;$('#lives').textContent=state.lives;$('#playArea').style.backgroundImage=`url('Asset/Sfondi/${lvl.background}')`;$('#heroImg').src=`Asset/Protagonisti/${lvl.cast[0].hero}`;renderCast(0,'talk');renderBins();renderTray();nextWaste();screen('game');state.timer=setInterval(()=>{state.time--;$('#timer').textContent=state.time;if(state.time<=0)lose('Tempo scaduto!')},1000)}
function renderCast(idx,mood='talk',customLine=''){const lvl=ECO_LEVELS[state.level];let strip=$('#characterStrip');if(!strip){strip=document.createElement('div');strip.id='characterStrip';strip.className='characterStrip';$('#playArea').appendChild(strip)}strip.innerHTML=lvl.cast.map((c,i)=>{if(i===idx)return '';return `<div class="charBubble ${c.key||c.hero.replace('.png','')}" data-char="${i}"><img src="Asset/Protagonisti/${c.hero}"><div><b>${c.name}</b><span>${c.role}</span></div></div>`}).join('');strip.querySelectorAll('[data-char]').forEach(el=>el.onclick=()=>speak(+el.dataset.char));const c=lvl.cast[idx%lvl.cast.length];$('#heroImg').src=`Asset/Protagonisti/${c.hero}`;showSpeech(c.name,customLine||c.line);animateHero(mood);}
function showSpeech(name,line){let p=$('#charPanel');if(!p){p=document.createElement('div');p.id='charPanel';p.className='charPanel';$('#playArea').appendChild(p)}p.classList.remove('speechPop');void p.offsetWidth;p.classList.add('speechPop');p.innerHTML=`<b>${name}:</b> ${line}`;}
function animateHero(mood){const h=$('#heroImg'); if(!h)return; h.className=''; void h.offsetWidth; h.classList.add('hero-'+mood);}
function speak(i){const c=ECO_LEVELS[state.level].cast[i];renderCast(i,'talk',c.line);beep('talk')}
function renderBins(){const bins=$('#bins');bins.innerHTML='';const lvl=ECO_LEVELS[state.level];(lvl.bins||Object.keys(TYPES)).forEach(t=>{let d=document.createElement('button');d.className='bin '+(t==='piattaforma'?'platform':'');d.dataset.type=t;const imgPath=`Asset/Bidoni/${BIN_IMG[t]}`;d.innerHTML=`<img src="${imgPath}"><b>${TYPES[t]}</b>`;d.addEventListener('dragover',e=>{e.preventDefault();d.classList.add('dragover')});d.addEventListener('dragleave',()=>d.classList.remove('dragover'));d.addEventListener('drop',drop);d.onclick=()=>state.current&&checkAnswer(t);bins.appendChild(d)})}
function renderTray(){const tray=$('#wasteTray');tray.innerHTML=state.deck.map((it,idx)=>`<div class="miniWaste"><img src="Asset/Rifiuti/${it.file}" title="${it.name}"></div>`).join(''); updateMissionProgress();}
function nextWaste(){ if(!state.deck.length){winLevel();return;} const it=state.deck.shift(); state.current=it; const box=$('#currentWaste'); box.innerHTML=`<div class="waste" draggable="true"><img src="Asset/Rifiuti/${it.file}" alt="${it.name}"><strong>${it.name}</strong></div>`; const w=box.querySelector('.waste'); w.addEventListener('dragstart',e=>{state.drag=it;e.dataTransfer.setData('text/plain',it.type)}); renderTray(); const lvl=ECO_LEVELS[state.level]; if(Math.random()<.18 && lvl.cast[2])renderCast(2,'talk',`Secondo me ${it.name} va... dove dico io! O forse no?`);}
function drop(e){e.preventDefault();e.currentTarget.classList.remove('dragover'); if(state.current)checkAnswer(e.currentTarget.dataset.type);}
function checkAnswer(type){const it=state.current;if(!it)return; state.attempts++; if(it.type===type){state.score+=100+Math.max(0,state.time);state.solved++;$('#score').textContent=state.score;toast(`✅ Corretto! ${it.name} → ${TYPES[it.type]}`);beep('ok');renderCast(state.solved%2===0?1:0,'good',state.solved%2===0?`Bellissimo! Hai protetto l’ambiente con una scelta precisa.`:`Grande! ${it.name} va in ${TYPES[it.type]}. Missione più pulita!`);animateCurrent(true);setTimeout(nextWaste,450);}else{state.lives--;$('#lives').textContent=state.lives;toast(`❌ Mr Waste ci ha provato! Non va in ${TYPES[type]}. Riprova!`);beep('bad');renderCast(2,'bad',`Ah ah! Ti ho confuso: ${it.name} non va in ${TYPES[type]}. Riprova!`);animateCurrent(false); if(state.lives<=0)setTimeout(()=>lose('Hai finito le vite!'),450);} updateMissionProgress();}
function updateMissionProgress(){const lvl=ECO_LEVELS[state.level]; if($('#missionProgress')) $('#missionProgress').textContent=`${state.solved}/${lvl.items.length} corretti`;}
function animateCurrent(ok){const el=$('#currentWaste .waste'); if(!el)return; el.animate(ok?[{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(0)'}]:[{transform:'translateX(-10px)'},{transform:'translateX(10px)'},{transform:'translateX(0)'}],{duration:350});}
function winLevel(){clearInterval(state.timer);const lvl=ECO_LEVELS[state.level]; const accuracy=Math.round((lvl.items.length/Math.max(state.attempts,1))*100); const stars=accuracy>=95?3:accuracy>=75?2:1; const xp=10+stars*5+(accuracy===100?10:0); state.progress.done=Math.max(state.progress.done,state.level+1); state.progress.stars+=stars; state.progress.xp+=xp; state.progress.best[lvl.id]=Math.max(state.progress.best[lvl.id]||0,state.score); state.progress.plays[lvl.id]=(state.progress.plays[lvl.id]||0)+1; save(); beep('win'); showReward(`Missione completata!`,`Hai ottenuto ${stars} ⭐ e +${xp} XP`,accuracy);}
function unlockedCraftCount(){return Math.min(ECO_CRAFTS.length,state.progress.done*2)}
function unlockedCraftsForLevel(levelIndex){const start=levelIndex*2;return ECO_CRAFTS.slice(start,start+2)}
function showReward(title,msg,accuracy){const unlocked=unlockedCraftsForLevel(state.level);const media=`<div class="rewardCrafts">${unlocked.map(c=>`<div><img src="Asset/scatolone_fabbricone/${c.file}"><b>${c.title}</b></div>`).join('')}</div>`;modal(title,`${msg}<br>Precisione: <b>${accuracy}%</b><br><b>Nuovi lavoretti sbloccati:</b> ${unlocked.map(c=>c.title).join(' + ')}<br><br><em>Ricicloman:</em> Ottimo lavoro! Lo Scatolone Fabbricone ha preparato due nuove idee creative.`,media,state.level+1<ECO_LEVELS.length?'Prossima missione':'Torna alla home',()=> state.level+1<ECO_LEVELS.length?startLevel(state.level+1):screen('home'), true);}
function lose(msg){clearInterval(state.timer);beep('bad');modal('Riprova!',msg,'<img src="Asset/Protagonisti/ecobubble.png">','Rigioca',()=>startLevel(state.level),false)}
function modal(title,msg,media,cta,fn,secondary){let m=document.createElement('div');m.className='winModal';m.innerHTML=`<div class="modalBox"><h2>${title}</h2><p>${msg}</p>${media||''}<div class="modalActions"><button class="bigBtn" id="modalCta">${cta}</button><button class="bigBtn secondary" id="modalPass">Recycle Card</button><button class="bigBtn ghost" id="modalMenu">Home</button></div></div>`;document.body.appendChild(m);$('#modalCta').onclick=()=>{m.remove();fn()};$('#modalMenu').onclick=()=>{m.remove();screen('home')};$('#modalPass').onclick=()=>{m.remove();screen('pass')};}
function editProfile(){const name=prompt('Nome EcoHero',state.profile.name)||state.profile.name; const school=prompt('Scuola / classe',state.profile.school)||state.profile.school; state.profile.name=name;state.profile.school=school;save();renderHome(); if($('#pass').classList.contains('active'))renderPass();}
function renderFactory(){let unlocked=unlockedCraftCount();$('#craftGrid').innerHTML=ECO_CRAFTS.map((c,i)=>`<div class="card ${i<unlocked?'':'locked'}"><img src="Asset/scatolone_fabbricone/${c.file}"><b>${i<unlocked?c.title:'Laboratorio bloccato'}</b><span class="tag">${i<unlocked?(c.difficulty||'Lavoretto'):'Avanza nel gioco'}</span><button class="craftAction" data-craft="${i}">${state.progress.completedCrafts?.includes(c.title)?'Completato ✓':'Scegli lavoretto'}</button></div>`).join('');$$('[data-craft]').forEach(b=>b.onclick=()=>openCraft(+b.dataset.craft));}
function cardScore(){const c=state.progress.card||{casa:'-----',scuola:'-----',giro:'-----'};return [...c.casa+c.scuola+c.giro].reduce((n,x)=>n+(x==='R'?3:x==='E'?2:x==='W'?-1:0),0)}
function cardLevelName(){const sc=cardScore();return sc>=32?'Planet Guardian':sc>=22?'Eco Master':sc>=10?'Green Hero':'Rookie Recycler'}
function diplomaUnlocked(){const c=state.progress.card||{casa:'-----',scuola:'-----',giro:'-----'};const full=!(`${c.casa}${c.scuola}${c.giro}`).includes('-');return cardScore()>=32||(full&&cardScore()>=24)}
function renderPass(){if(!state.progress.card)state.progress.card={casa:'-----',scuola:'-----',giro:'-----'};const c=state.progress.card;$('#passPanel').outerHTML='<div id="passPanel" class="recycleCardApp"></div>';const panel=$('#passPanel');panel.innerHTML=`<div class="rcHeader"><img src="Asset/RecycleCard/recycle_logo.png"><h3>${state.profile.name}</h3><p><b>${state.profile.school||'Classe • Scuola'}</b></p><span class="rcLevel">🌟 ${cardLevelName()} • ${cardScore()} punti</span><p>Tessera missioni reali: raccogli bollini, completa gli slot e sblocca il Diploma EcoHero.</p><button class="smallBtn" id="editProfilePass">Personalizza tessera</button></div><div class="zoneTitle">MISSION ZONES</div>${missionZoneHtml('🏠 CASA','Raccolta differenziata domestica','Raccogli carta • usa borraccia • spegni luci • ricicla plastica • separa vetro',c.casa,'casa','#e8fade')}${missionZoneHtml('🏫 SCUOLA','Uso corretto dei cestini scolastici','Differenzia bene • mantieni pulita la classe • aiuta i compagni • recupera carta • riusa materiali',c.scuola,'scuola','#e1f7ec')}${missionZoneHtml('🌍 IN GIRO','Comportamenti eco fuori casa','Non buttare rifiuti • porta pile esauste • rispetta il parco • usa borraccia • segnala un errore',c.giro,'giro','#e4f5ff')}<div class="zoneTitle">STICKER POWERS</div>${legendHtml('recycle_ricicloman.png','🦸 Ricicloman','Ottimo comportamento','Sticker premium: missione reale svolta benissimo.','#fffcde')}${legendHtml('recycle_ecobubble.png','🤖 EcoBubble','Miglioramento / buon impegno','Premia crescita e costanza.','#e5f8ff')}${legendHtml('recycle_mrwaste.png','☢️ Mr Waste','Puoi migliorare','Non punisce: segnala un’occasione per fare meglio.','#faf1e8')}<div class="diplomaApp"><h3>${diplomaUnlocked()?'🏆 DIPLOMA ECOHERO SBLOCCATO':'🔒 DIPLOMA ECOHERO BLOCCATO'}</h3><p>${diplomaUnlocked()?'Complimenti! Hai completato la Recycle Card e puoi consegnare il Diploma EcoHero.':'Completa gli slot missione e raggiungi almeno il livello Eco Master.'}</p></div>`;$('#editProfilePass').onclick=editProfile;$$('[data-zone]').forEach(b=>b.onclick=()=>openStickerPicker(b.dataset.zone));}
function missionZoneHtml(title,mission,tasks,data,zone,color){return `<div class="missionZone" style="background:${color}"><h4>${title}</h4><p><b>${mission}</b></p><p>${tasks}</p><div class="slotRow">${[...data].map(ch=>`<div class="slot ${ch==='-'?'empty':''}">${ch==='-'?'':`<img src="Asset/RecycleCard/${ch==='R'?'recycle_ricicloman.png':ch==='E'?'recycle_ecobubble.png':'recycle_mrwaste.png'}">`}</div>`).join('')}</div><button class="smallBtn stickerBtn" data-zone="${zone}">+ Assegna sticker</button></div>`}
function legendHtml(img,name,meaning,desc,color){return `<div class="legendRow" style="background:${color}"><img src="Asset/RecycleCard/${img}"><div><b>${name}</b><br><strong>${meaning}</strong><br><span>${desc}</span></div></div>`}
function openStickerPicker(zone){modal('Scegli lo sticker',`<div class="stickerPicker"><div class="stickerChoice" data-sticker="R"><img src="Asset/RecycleCard/recycle_ricicloman.png"><br>Ricicloman<br><small>Ottimo comportamento</small></div><div class="stickerChoice" data-sticker="E"><img src="Asset/RecycleCard/recycle_ecobubble.png"><br>EcoBubble<br><small>Impegno e crescita</small></div><div class="stickerChoice" data-sticker="W"><img src="Asset/RecycleCard/recycle_mrwaste.png"><br>Mr Waste<br><small>Puoi migliorare</small></div></div>`,'','Chiudi',()=>screen('pass'),false);$$('[data-sticker]').forEach(el=>el.onclick=()=>{addSticker(zone,el.dataset.sticker);document.querySelector('.winModal')?.remove();screen('pass')});}
function addSticker(zone,sticker){if(!state.progress.card)state.progress.card={casa:'-----',scuola:'-----',giro:'-----'};let data=state.progress.card[zone]||'-----';const idx=data.indexOf('-');if(idx<0){toast('Questa Mission Zone è già completa');return;}state.progress.card[zone]=data.substring(0,idx)+sticker+data.substring(idx+1);save();beep('stamp');toast('🎉 Sticker conquistato!')}
function openCraft(i){if(i>=unlockedCraftCount()){toast('Completa le missioni per sbloccare questo lavoretto');return;}const c=ECO_CRAFTS[i];modal(c.title,`<b>Difficoltà:</b> ${c.difficulty||'Media'}<br><br><b>Materiale:</b><br>${c.materials.map(x=>'• '+x).join('<br>')}<br><br><b>Istruzioni:</b><br>${c.steps.map((x,n)=>(n+1)+'. '+x).join('<br>')}`,`<img src="Asset/scatolone_fabbricone/${c.file}">`,'Completato!',()=>{state.progress.completedCrafts=state.progress.completedCrafts||[]; if(!state.progress.completedCrafts.includes(c.title))state.progress.completedCrafts.push(c.title); save(); screen('factory'); toast('🏅 Lavoretto completato!'); beep('win')},false)}
function nextXp(){return state.progress.xp<50?50:state.progress.xp<100?100:150}
function levelName(){let x=state.progress.xp;return x>=150?'EcoHero Leggendario':x>=100?'Guardiano del Riciclo':x>=50?'Riciclatore Esperto':'Rookie Recycler'}
function toast(t){let f=$('#feedback'); if(!f){f=document.createElement('div');f.id='feedback';document.body.appendChild(f)}f.textContent=t;f.classList.add('show');setTimeout(()=>f.classList.remove('show'),1500)}
function beep(type='ok'){try{const A=window.AudioContext||window.webkitAudioContext;const a=new A();const o=a.createOscillator();const g=a.createGain();const freq={ok:660,bad:180,win:880,stamp:740,talk:420}[type]||520;o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.055,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.16);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.17);}catch(e){}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
load();renderHome();

/* V5.3 - Privacy, Recycle Card form, diploma PDF/stampa e pubblicazione */
const PRIVACY_VERSION='v1.0-local-2026';
function privacyAccepted(){return localStorage.getItem(STORE+'_privacy_'+PRIVACY_VERSION)==='yes'}
function acceptPrivacy(){localStorage.setItem(STORE+'_privacy_'+PRIVACY_VERSION,'yes');}
function privacyTextHtml(){return `<div class="privacyText"><h3>Privacy Policy EcoHeroes</h3><p><b>Versione:</b> ${PRIVACY_VERSION}</p><p>EcoHeroes Web PC salva i dati della Recycle Card esclusivamente nel browser del dispositivo tramite localStorage. Non è previsto invio a server, database esterni o terze parti.</p><p><b>Dati inseribili:</b> nome o nickname dell’EcoHero, scuola/classe, città e note facoltative per il diploma. Per bambini/minori, l’inserimento deve avvenire con il consenso e la supervisione di un genitore/tutore o docente autorizzato.</p><p><b>Finalità:</b> personalizzare Recycle Card, bollini e Diploma EcoHero stampabile.</p><p><b>Conservazione:</b> i dati restano nel browser finché non vengono cancellati dall’utente tramite “Reset progressi” o cancellazione dati del browser.</p><p><b>Importante:</b> non inserire dati sensibili, indirizzi, numeri di telefono, email personali o altre informazioni non necessarie al gioco.</p><p>Questa informativa è una bozza operativa per la versione web locale; prima della pubblicazione pubblica va validata dal titolare del trattamento/consulente privacy.</p></div>`;}
function showPrivacyPolicy(){modal('Privacy Policy',privacyTextHtml(),'','Ho capito',()=>{},false);}
function ensurePrivacyBeforeProfile(next){
  if(privacyAccepted()){next();return;}
  modal('Prima di inserire dati personali',`<div class="privacyText"><p>Per compilare la Recycle Card è necessario confermare di aver letto l’informativa privacy e il disclaimer.</p><p>I dati saranno salvati solo su questo dispositivo/browser e non inviati online.</p><p>Per minori, serve la supervisione di genitore/tutore o docente autorizzato.</p><label class="checkLine"><input type="checkbox" id="privacyCheck"> Confermo di aver letto e accettato Privacy Policy e disclaimer.</label></div>`,'','Accetta e continua',()=>{const chk=document.getElementById('privacyCheck'); if(!chk||!chk.checked){toast('Devi accettare il disclaimer per compilare la Recycle Card.');return;} acceptPrivacy(); if(document.querySelector('.winModal'))document.querySelector('.winModal').remove(); next();},false);
}
function editProfile(){ensurePrivacyBeforeProfile(openRecycleCardForm);}
function openRecycleCardForm(){
  const p=state.profile||{};
  const body=`<form id="profileForm" class="profileForm">
    <label>Nome o nickname EcoHero<input name="name" maxlength="40" value="${escapeAttr(p.name||'EcoHero')}" required></label>
    <label>Scuola / classe<input name="school" maxlength="60" value="${escapeAttr(p.school||'')}" placeholder="Es. 4A - Scuola primaria"></label>
    <label>Città<input name="city" maxlength="40" value="${escapeAttr(p.city||'')}" placeholder="Es. Milano"></label>
    <label>Nota per il diploma<input name="note" maxlength="90" value="${escapeAttr(p.note||'')}" placeholder="Es. ha completato le missioni reali"></label>
    <p class="formHint">Non inserire dati sensibili, recapiti, indirizzi o informazioni non necessarie.</p>
  </form>`;
  modal('Modulo Recycle Card',body,'','Salva dati',()=>{const f=document.getElementById('profileForm'); if(!f)return; const fd=new FormData(f); state.profile.name=(fd.get('name')||'EcoHero').toString().trim()||'EcoHero'; state.profile.school=(fd.get('school')||'').toString().trim(); state.profile.city=(fd.get('city')||'').toString().trim(); state.profile.note=(fd.get('note')||'').toString().trim(); save(); document.querySelector('.winModal')?.remove(); renderHome(); if(document.getElementById('pass')?.classList.contains('active'))renderPass(); toast('Recycle Card aggiornata.');},false);
}
function escapeAttr(s){return String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function renderPass(){
  if(!state.progress.card)state.progress.card={casa:'-----',scuola:'-----',giro:'-----'};
  const c=state.progress.card;
  $('#passPanel').outerHTML='<div id="passPanel" class="recycleCardApp"></div>';
  const panel=$('#passPanel');
  const formStatus=privacyAccepted()?`<span class="privacyOk">Privacy accettata</span>`:`<span class="privacyKo">Privacy da accettare</span>`;
  panel.innerHTML=`<div class="rcHeader"><img src="Asset/RecycleCard/recycle_logo.png"><h3>${escapeAttr(state.profile.name)}</h3><p><b>${escapeAttr(state.profile.school||'Classe • Scuola')}</b>${state.profile.city?` • ${escapeAttr(state.profile.city)}`:''}</p><span class="rcLevel">🌟 ${cardLevelName()} • ${cardScore()} punti</span><p>Tessera missioni reali: raccogli bollini, completa gli slot e sblocca il Diploma EcoHero.</p><div class="rcActions"><button class="smallBtn" id="editProfilePass">Compila modulo Recycle Card</button><button class="smallBtn secondaryMini" id="privacyOpenBtn">Privacy Policy</button></div>${formStatus}</div><div class="zoneTitle">MISSION ZONES</div>${missionZoneHtml('🏠 CASA','Raccolta differenziata domestica','Raccogli carta • usa borraccia • spegni luci • ricicla plastica • separa vetro',c.casa,'casa','#e8fade')}${missionZoneHtml('🏫 SCUOLA','Uso corretto dei cestini scolastici','Differenzia bene • mantieni pulita la classe • aiuta i compagni • recupera carta • riusa materiali',c.scuola,'scuola','#e1f7ec')}${missionZoneHtml('🌍 IN GIRO','Comportamenti eco fuori casa','Non buttare rifiuti • porta pile esauste • rispetta il parco • usa borraccia • segnala un errore',c.giro,'giro','#e4f5ff')}<div class="zoneTitle">STICKER POWERS</div>${legendHtml('recycle_ricicloman.png','🦸 Ricicloman','Ottimo comportamento','Sticker premium: missione reale svolta benissimo.','#fffcde')}${legendHtml('recycle_ecobubble.png','🤖 EcoBubble','Miglioramento / buon impegno','Premia crescita e costanza.','#e5f8ff')}${legendHtml('recycle_mrwaste.png','☢️ Mr Waste','Puoi migliorare','Non punisce: segnala un’occasione per fare meglio.','#faf1e8')}<div class="diplomaApp"><h3>${diplomaUnlocked()?'🏆 DIPLOMA ECOHERO SBLOCCATO':'🔒 DIPLOMA ECOHERO BLOCCATO'}</h3><p>${diplomaUnlocked()?'Complimenti! Hai completato la Recycle Card e puoi salvare o stampare il Diploma EcoHero.':'Completa gli slot missione e raggiungi almeno il livello Eco Master.'}</p><button class="bigBtn diplomaBtn" id="printDiplomaBtn" ${diplomaUnlocked()?'':'disabled'}>Salva PDF / Stampa Diploma</button></div>`;
  $('#editProfilePass').onclick=editProfile;
  $('#privacyOpenBtn').onclick=showPrivacyPolicy;
  $('#printDiplomaBtn').onclick=printDiploma;
  $$('[data-zone]').forEach(b=>b.onclick=()=>openStickerPicker(b.dataset.zone));
}
function printDiploma(){
  if(!diplomaUnlocked()){toast('Diploma non ancora sbloccato.');return;}
  const p=state.profile||{};
  const html=`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Diploma EcoHero</title><style>
    body{font-family:Arial,sans-serif;margin:0;background:#f4faef;color:#12372a}
    .diploma{width:260mm;min-height:180mm;margin:10mm auto;padding:16mm;border:8px solid #2bb673;border-radius:18px;background:#fff7dc;text-align:center;box-sizing:border-box}
    h1{font-size:46px;color:#15935b;margin:0 0 6px} h2{font-size:34px;margin:10px 0;color:#12372a}.hero{height:96px;margin:10px}
    .line{border-top:2px solid #2bb673;margin:16px auto;width:70%}.score{font-size:22px;font-weight:bold}.note{font-size:18px;margin:12px auto;max-width:680px}
    .small{font-size:12px;margin-top:18px;color:#466948}@media print{body{background:white}.diploma{margin:0;width:100%;min-height:100vh;border-radius:0}}
  </style></head><body><div class="diploma"><img class="hero" src="Asset/RecycleCard/recycle_logo.png"><h1>Diploma EcoHero</h1><p>Si certifica che</p><h2>${escapeAttr(p.name||'EcoHero')}</h2><p>${escapeAttr(p.school||'')} ${p.city?'• '+escapeAttr(p.city):''}</p><div class="line"></div><p class="score">ha completato la Recycle Card con livello ${cardLevelName()} e ${cardScore()} punti.</p><p class="note">${escapeAttr(p.note||'Ha dimostrato impegno nelle missioni reali di riciclo e rispetto dell’ambiente.')}</p><p>🏆 Ricicloman, EcoBubble e Mr Waste confermano: missione compiuta!</p><p class="small">Documento generato localmente dal gioco EcoHeroes Web PC. Usa “Stampa” o “Salva come PDF” dal browser.</p></div><script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`;
  const w=window.open('','_blank','width=1000,height=760');
  if(!w){toast('Consenti i popup per stampare/salvare il diploma.');return;}
  w.document.open();w.document.write(html);w.document.close();
}
function initPublicationLinks(){
  const settings=document.querySelector('#settings .modalActions');
  if(settings && !document.getElementById('privacyBtn')){
    const b=document.createElement('button');b.className='bigBtn secondary';b.id='privacyBtn';b.textContent='Privacy Policy';b.onclick=showPrivacyPolicy;settings.appendChild(b);
  }
}
setTimeout(initPublicationLinks,0);

/* V5.4 - Mappa ridistribuita come riferimento e Missione Segreta */
function normalLevelsCount(){return ECO_LEVELS.filter(l=>!l.secret).length;}
function renderHome(){
  const total=normalLevelsCount();
  const done=Math.min(state.progress.done,total);
  const pct=Math.round((done/total)*100);
  $('#progressText').textContent=`${done}/${total} missioni principali completate - ${pct}%${state.progress.secretDone?' • Missione segreta completata':''}`;
  $('#progressBar').style.width=pct+'%';
  $('#playerSummary').textContent=`${state.profile.name} • ${state.progress.stars} stelle • ${state.progress.xp} XP`;
}
function renderMap(){
  $('#mapStars').textContent=state.progress.stars;
  $('#mapXp').textContent=state.progress.xp;
  const wrap=$('#mapNodes');
  wrap.innerHTML='';
  ECO_LEVELS.forEach((l,i)=>{
    const secret=!!l.secret;
    const unlocked=secret ? state.progress.done>=normalLevelsCount() : i<=state.progress.done;
    const done=secret ? !!state.progress.secretDone : i<state.progress.done;
    const pin=document.createElement('button');
    pin.className='missionPin '+(done?'done ':unlocked?'open ':'locked ')+(secret?'secretPin ':'');
    const pinPos=l.pin||l.map;
    pin.style.left=pinPos[0]+'%'; pin.style.top=pinPos[1]+'%';
    pin.innerHTML=`<span>${done?'✓':(l.icon||'♻️')}</span>`;
    pin.title=secret&&!unlocked?'Completa le 4 missioni principali per sbloccare la missione segreta':l.title;
    pin.onclick=()=>unlocked?startLevel(i):toast(secret?'Completa tutte le missioni principali per sbloccare la missione segreta':'Completa prima la missione precedente');
    wrap.appendChild(pin);
    const n=document.createElement('button');
    n.className='mapNode '+(done?'done ':unlocked?'open ':'locked ')+(secret?'secretNode ':'');
    n.style.left=l.map[0]+'%'; n.style.top=l.map[1]+'%';
    n.innerHTML=`<span>${done?'✓':secret?(unlocked?'★':'?'):l.id}</span><b>${secret&&unlocked?'Missione Segreta':l.title}</b><small>${done?'Completata':unlocked?'Gioca':'Bloccata'}</small>`;
    n.onclick=()=>unlocked?startLevel(i):toast(secret?'Completa tutte le missioni principali per sbloccare la missione segreta':'Completa prima la missione precedente');
    wrap.appendChild(n);
  });
}
const _ecoWinLevelBase = winLevel;
winLevel=function(){
  const lvl=ECO_LEVELS[state.level];
  if(lvl && lvl.secret){
    clearInterval(state.timer);
    const accuracy=Math.round((lvl.items.length/Math.max(state.attempts,1))*100);
    const stars=accuracy>=95?3:accuracy>=75?2:1;
    const xp=25+stars*8+(accuracy===100?15:0);
    state.progress.secretDone=true;
    state.progress.stars+=stars;
    state.progress.xp+=xp;
    state.progress.best[lvl.id]=Math.max(state.progress.best[lvl.id]||0,state.score);
    state.progress.plays[lvl.id]=(state.progress.plays[lvl.id]||0)+1;
    save(); beep('win');
    modal('Missione segreta completata!',`Hai sconfitto Mr Waste nella sfida nascosta!<br>Hai ottenuto ${stars} ⭐ e +${xp} XP.<br>Precisione: <b>${accuracy}%</b><br><br><em>EcoBubble:</em> La città è davvero pulita ora!`,'','Torna alla mappa',()=>screen('map'),true);
    return;
  }
  _ecoWinLevelBase();
};

/* V6 Step 1 - Privacy globale all'avvio, bloccante fino ad accettazione */
function privacyStorageKey(){return STORE+'_privacy_'+PRIVACY_VERSION;}
function privacyAccepted(){return localStorage.getItem(privacyStorageKey())==='yes';}
function acceptPrivacy(){localStorage.setItem(privacyStorageKey(),'yes');}
function removePrivacyGate(){const g=document.getElementById('privacyGate'); if(g)g.remove();}
function createPrivacyGate({mustAccept=false}={}){
  removePrivacyGate();
  const gate=document.createElement('div');
  gate.id='privacyGate';
  gate.className='privacyGate'+(mustAccept?'':' readOnly');
  const acceptButton=mustAccept?`<button class="bigBtn" id="privacyAcceptBtn">Accetto e vai alla Home</button>`:'';
  const closeButton=mustAccept?'':`<button class="bigBtn ghost" id="privacyCloseBtn">Chiudi</button>`;
  gate.innerHTML=`<div class="privacyGateBox">
    <div class="privacyGateHeader"><img src="Asset/Protagonisti/ecobubble.png" alt="EcoBubble"><div><h2>Privacy Policy EcoHeroes</h2><p>${mustAccept?'Prima di iniziare, leggi e accetta l’informativa.':'Informativa consultabile in qualsiasi momento.'}</p></div></div>
    <div class="privacyGateBody">${privacyTextHtml()}</div>
    <div class="privacyGateActions">${acceptButton}${closeButton}</div>
  </div>`;
  document.body.appendChild(gate);
  const accept=document.getElementById('privacyAcceptBtn');
  if(accept){accept.onclick=()=>{acceptPrivacy();removePrivacyGate();screen('home');toast('Privacy accettata. Benvenuto in EcoHeroes!');};}
  const close=document.getElementById('privacyCloseBtn');
  if(close){close.onclick=removePrivacyGate;}
}
function showPrivacyPolicy(){createPrivacyGate({mustAccept:false});}
function initPrivacyStep1(){
  const menu=document.querySelector('#home .menuGrid');
  if(menu && !document.getElementById('homePrivacyBtn')){
    const b=document.createElement('button');
    b.id='homePrivacyBtn';
    b.className='bigBtn ghost privacyHomeBtn';
    b.textContent='Privacy Policy';
    b.onclick=showPrivacyPolicy;
    menu.appendChild(b);
  }
  const settings=document.querySelector('#settings .modalActions');
  if(settings && !document.getElementById('privacyBtn')){
    const b=document.createElement('button');
    b.className='bigBtn secondary';
    b.id='privacyBtn';
    b.textContent='Privacy Policy';
    b.onclick=showPrivacyPolicy;
    settings.appendChild(b);
  }
  if(!privacyAccepted()){
    createPrivacyGate({mustAccept:true});
  }
}
setTimeout(initPrivacyStep1,50);

/* V6 Step 2 - Disclaimer bloccante Recycle Card */
function recycleDisclaimerStorageKey(){return STORE+'_recycle_disclaimer_v1';}
function recycleDisclaimerAccepted(){return localStorage.getItem(recycleDisclaimerStorageKey())==='yes';}
function acceptRecycleDisclaimer(){localStorage.setItem(recycleDisclaimerStorageKey(),'yes');}
function removeRecycleDisclaimerGate(){const g=document.getElementById('recycleDisclaimerGate'); if(g)g.remove();}
function recycleDisclaimerHtml(){return `<div class="privacyText recycleDisclaimerText">
  <h3>Disclaimer Recycle Card</h3>
  <p>La Recycle Card è una sezione educativa facoltativa che può richiedere l’inserimento di dati personali minimi per personalizzare tessera, bollini e diploma.</p>
  <p><b>Prima di continuare:</b> l’inserimento dei dati di bambini/minori deve avvenire con la supervisione e il consenso di un genitore, tutore o docente autorizzato.</p>
  <p>I dati restano salvati solo nel browser/dispositivo in uso e non vengono inviati a server esterni.</p>
  <p>Non inserire dati sensibili, indirizzi, numeri di telefono o informazioni non necessarie al gioco.</p>
  <label class="checkLine"><input type="checkbox" id="recycleDisclaimerCheck"> Ho letto e accetto il disclaimer della Recycle Card.</label>
</div>`;}
function showRecycleDisclaimerGate(){
  removeRecycleDisclaimerGate();
  const gate=document.createElement('div');
  gate.id='recycleDisclaimerGate';
  gate.className='privacyGate recycleDisclaimerGate';
  gate.innerHTML=`<div class="privacyGateBox recycleDisclaimerBox">
    <div class="privacyGateHeader"><img src="Asset/RecycleCard/recycle_logo.png" alt="Recycle Card"><div><h2>Prima di entrare nella Recycle Card</h2><p>Questa sezione gestisce dati per tessera e diploma.</p></div></div>
    <div class="privacyGateBody">${recycleDisclaimerHtml()}</div>
    <div class="privacyGateActions"><button class="bigBtn" id="recycleDisclaimerAcceptBtn">Accetta e continua</button><button class="bigBtn ghost" id="recycleDisclaimerHomeBtn">Torna alla Home</button></div>
  </div>`;
  document.body.appendChild(gate);
  document.getElementById('recycleDisclaimerAcceptBtn').onclick=()=>{
    const chk=document.getElementById('recycleDisclaimerCheck');
    if(!chk || !chk.checked){toast('Per entrare nella Recycle Card devi accettare il disclaimer.');return;}
    acceptRecycleDisclaimer();
    removeRecycleDisclaimerGate();
    _ecoScreenBeforeRecycleDisclaimer('pass');
    toast('Disclaimer Recycle Card accettato.');
  };
  document.getElementById('recycleDisclaimerHomeBtn').onclick=()=>{
    removeRecycleDisclaimerGate();
    _ecoScreenBeforeRecycleDisclaimer('home');
  };
}
const _ecoScreenBeforeRecycleDisclaimer = screen;
screen=function(id){
  if(id==='pass' && !recycleDisclaimerAccepted()){
    showRecycleDisclaimerGate();
    return;
  }
  _ecoScreenBeforeRecycleDisclaimer(id);
};

/* V6 Step 4 - Guest Mode Recycle Card
   - Aggiunge "Continua senza salvare" al disclaimer Recycle Card
   - Recycle Card consultabile in sola lettura/esperienza demo
   - Diploma nominativo disabilitato in modalità guest
*/
function recycleGuestStorageKey(){return STORE+'_recycle_guest_v1';}
function recycleGuestMode(){return localStorage.getItem(recycleGuestStorageKey())==='yes';}
function setRecycleGuestMode(value){value?localStorage.setItem(recycleGuestStorageKey(),'yes'):localStorage.removeItem(recycleGuestStorageKey());}
function resetRecycleGuestMode(){setRecycleGuestMode(false);}

// Sovrascrive il gate dello Step 2 aggiungendo il terzo percorso guest.
showRecycleDisclaimerGate=function(){
  removeRecycleDisclaimerGate();
  const gate=document.createElement('div');
  gate.id='recycleDisclaimerGate';
  gate.className='privacyGate recycleDisclaimerGate';
  gate.innerHTML=`<div class="privacyGateBox recycleDisclaimerBox">
    <div class="privacyGateHeader"><img src="Asset/RecycleCard/recycle_logo.png" alt="Recycle Card"><div><h2>Prima di entrare nella Recycle Card</h2><p>Questa sezione può gestire dati per tessera e diploma.</p></div></div>
    <div class="privacyGateBody">${recycleDisclaimerHtml()}<div class="guestInfo"><b>Modalità senza salvataggio:</b> puoi consultare la Recycle Card senza inserire dati personali. In questa modalità il diploma nominativo e il salvataggio PDF restano disabilitati.</div></div>
    <div class="privacyGateActions"><button class="bigBtn" id="recycleDisclaimerAcceptBtn">Accetta e continua</button><button class="bigBtn secondary" id="recycleGuestBtn">Continua senza salvare</button><button class="bigBtn ghost" id="recycleDisclaimerHomeBtn">Torna alla Home</button></div>
  </div>`;
  document.body.appendChild(gate);
  document.getElementById('recycleDisclaimerAcceptBtn').onclick=()=>{
    const chk=document.getElementById('recycleDisclaimerCheck');
    if(!chk || !chk.checked){toast('Per entrare nella Recycle Card devi accettare il disclaimer.');return;}
    acceptRecycleDisclaimer();
    resetRecycleGuestMode();
    removeRecycleDisclaimerGate();
    _ecoScreenBeforeRecycleDisclaimer('pass');
    toast('Disclaimer Recycle Card accettato.');
  };
  document.getElementById('recycleGuestBtn').onclick=()=>{
    setRecycleGuestMode(true);
    removeRecycleDisclaimerGate();
    _ecoScreenBeforeRecycleDisclaimer('pass');
    toast('Modalità guest attiva: nessun dato personale salvato.');
  };
  document.getElementById('recycleDisclaimerHomeBtn').onclick=()=>{
    removeRecycleDisclaimerGate();
    _ecoScreenBeforeRecycleDisclaimer('home');
  };
};

// La Recycle Card è accessibile se l’utente ha accettato il disclaimer o ha scelto la modalità guest.
screen=function(id){
  if(id==='pass' && !recycleDisclaimerAccepted() && !recycleGuestMode()){
    showRecycleDisclaimerGate();
    return;
  }
  _ecoScreenBeforeRecycleDisclaimer(id);
};

// Il profilo non può essere compilato in guest: serve uscire dalla modalità guest e accettare il disclaimer.
const _ecoEditProfileStep4 = editProfile;
editProfile=function(){
  if(recycleGuestMode()){
    modal('Modalità guest attiva',`<div class="privacyText"><p>Stai usando la Recycle Card senza salvare dati personali.</p><p>Per compilare il modulo Recycle Card e generare un diploma nominativo devi uscire dalla modalità guest, tornare alla Recycle Card e accettare il disclaimer.</p></div>`,'','Torna alla Home',()=>{resetRecycleGuestMode();document.querySelector('.winModal')?.remove();screen('home');},false);
    return;
  }
  _ecoEditProfileStep4();
};

// Render Recycle Card con stato guest ben visibile e diploma nominativo disabilitato.
renderPass=function(){
  if(!state.progress.card)state.progress.card={casa:'-----',scuola:'-----',giro:'-----'};
  const c=state.progress.card;
  const guest=recycleGuestMode();
  $('#passPanel').outerHTML='<div id="passPanel" class="recycleCardApp"></div>';
  const panel=$('#passPanel');
  const displayName=guest?'EcoHero Guest':escapeAttr(state.profile.name||'EcoHero');
  const displaySchool=guest?'Modalità consultazione senza salvataggio':escapeAttr(state.profile.school||'Classe • Scuola');
  const formStatus=guest?`<span class="privacyKo guestBadge">Guest mode: dati e diploma nominativo disabilitati</span>`:(privacyAccepted()?`<span class="privacyOk">Privacy accettata</span>`:`<span class="privacyKo">Privacy da accettare</span>`);
  const diplomaReady=diplomaUnlocked() && !guest;
  const diplomaTitle=guest?'👀 DIPLOMA CONSULTABILE SOLO COME ANTEPRIMA':(diplomaUnlocked()?'🏆 DIPLOMA ECOHERO SBLOCCATO':'🔒 DIPLOMA ECOHERO BLOCCATO');
  const diplomaText=guest?'In modalità guest puoi vedere la Recycle Card, ma il diploma nominativo e il salvataggio PDF sono disabilitati.':(diplomaUnlocked()?'Complimenti! Hai completato la Recycle Card e puoi salvare o stampare il Diploma EcoHero.':'Completa gli slot missione e raggiungi almeno il livello Eco Master.');
  panel.innerHTML=`<div class="rcHeader"><img src="Asset/RecycleCard/recycle_logo.png"><h3>${displayName}</h3><p><b>${displaySchool}</b>${(!guest&&state.profile.city)?` • ${escapeAttr(state.profile.city)}`:''}</p><span class="rcLevel">🌟 ${cardLevelName()} • ${cardScore()} punti</span><p>Tessera missioni reali: raccogli bollini, completa gli slot e sblocca il Diploma EcoHero.</p><div class="rcActions"><button class="smallBtn" id="editProfilePass">${guest?'Esci da guest / abilita dati':'Compila modulo Recycle Card'}</button><button class="smallBtn secondaryMini" id="privacyOpenBtn">Privacy Policy</button></div>${formStatus}</div><div class="zoneTitle">MISSION ZONES</div>${missionZoneHtml('🏠 CASA','Raccolta differenziata domestica','Raccogli carta • usa borraccia • spegni luci • ricicla plastica • separa vetro',c.casa,'casa','#e8fade')}${missionZoneHtml('🏫 SCUOLA','Uso corretto dei cestini scolastici','Differenzia bene • mantieni pulita la classe • aiuta i compagni • recupera carta • riusa materiali',c.scuola,'scuola','#e1f7ec')}${missionZoneHtml('🌍 IN GIRO','Comportamenti eco fuori casa','Non buttare rifiuti • porta pile esauste • rispetta il parco • usa borraccia • segnala un errore',c.giro,'giro','#e4f5ff')}<div class="zoneTitle">STICKER POWERS</div>${legendHtml('recycle_ricicloman.png','🦸 Ricicloman','Ottimo comportamento','Sticker premium: missione reale svolta benissimo.','#fffcde')}${legendHtml('recycle_ecobubble.png','🤖 EcoBubble','Miglioramento / buon impegno','Premia crescita e costanza.','#e5f8ff')}${legendHtml('recycle_mrwaste.png','☢️ Mr Waste','Puoi migliorare','Non punisce: segnala un’occasione per fare meglio.','#faf1e8')}<div class="diplomaApp ${guest?'guestLocked':''}"><h3>${diplomaTitle}</h3><p>${diplomaText}</p><button class="bigBtn diplomaBtn" id="printDiplomaBtn" ${diplomaReady?'':'disabled'}>${guest?'Diploma nominativo disabilitato':'Salva PDF / Stampa Diploma'}</button></div>`;
  $('#editProfilePass').onclick=editProfile;
  $('#privacyOpenBtn').onclick=showPrivacyPolicy;
  $('#printDiplomaBtn').onclick=()=>guest?toast('In modalità guest il diploma nominativo è disabilitato.'):printDiploma();
  $$('[data-zone]').forEach(b=>b.onclick=()=>openStickerPicker(b.dataset.zone));
};

// Protezione ulteriore sul print: anche se chiamato da console, in guest non stampa dati nominativi.
const _ecoPrintDiplomaStep4 = printDiploma;
printDiploma=function(){
  if(recycleGuestMode()){
    toast('In modalità guest il diploma nominativo è disabilitato.');
    return;
  }
  _ecoPrintDiplomaStep4();
};


/* V6 Step 5 - Diploma: preview, stampa e salva come PDF da browser */
function diplomaDocumentHtml({autoPrint=false}={}){
  const p=state.profile||{};
  const nome=escapeAttr(p.name||'EcoHero');
  const scuola=escapeAttr(p.school||'');
  const citta=p.city?' • '+escapeAttr(p.city):'';
  const note=escapeAttr(p.note||'Ha dimostrato impegno nelle missioni reali di riciclo e rispetto dell’ambiente.');
  const auto=autoPrint?`<script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script>`:'';
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Diploma EcoHero</title><style>
    body{font-family:Arial,sans-serif;margin:0;background:#f4faef;color:#12372a}
    .diploma{width:260mm;min-height:180mm;margin:10mm auto;padding:16mm;border:8px solid #2bb673;border-radius:18px;background:#fff7dc;text-align:center;box-sizing:border-box;box-shadow:0 16px 40px rgba(0,0,0,.14)}
    h1{font-size:46px;color:#15935b;margin:0 0 6px} h2{font-size:34px;margin:10px 0;color:#12372a}.hero{height:96px;margin:10px;object-fit:contain}
    .line{border-top:2px solid #2bb673;margin:16px auto;width:70%}.score{font-size:22px;font-weight:bold}.note{font-size:18px;margin:12px auto;max-width:680px}.signature{margin-top:18px;font-weight:bold;color:#15935b}
    .small{font-size:12px;margin-top:18px;color:#466948}@media print{body{background:white}.diploma{margin:0;width:100%;min-height:100vh;border-radius:0;box-shadow:none}}
  </style></head><body><div class="diploma"><img class="hero" src="Asset/RecycleCard/recycle_logo.png" alt="EcoHeroes"><h1>Diploma EcoHero</h1><p>Si certifica che</p><h2>${nome}</h2><p>${scuola}${citta}</p><div class="line"></div><p class="score">ha completato la Recycle Card con livello ${cardLevelName()} e ${cardScore()} punti.</p><p class="note">${note}</p><p>🏆 Ricicloman, EcoBubble e Mr Waste confermano: missione compiuta!</p><p class="small">Documento generato localmente dal gioco EcoHeroes Web PC. Usa “Stampa” o “Salva come PDF” dal browser.</p></div>${auto}</body></html>`;
}
function openDiplomaPreview(){
  if(recycleGuestMode && recycleGuestMode()){toast('In modalità guest il diploma nominativo è disabilitato.');return;}
  if(!diplomaUnlocked()){toast('Diploma non ancora sbloccato.');return;}
  const old=document.getElementById('diplomaPreviewGate'); if(old)old.remove();
  const gate=document.createElement('div'); gate.id='diplomaPreviewGate'; gate.className='privacyGate diplomaPreviewGate';
  gate.innerHTML=`<div class="privacyGateBox diplomaPreviewBox"><div class="privacyGateHeader"><img src="Asset/RecycleCard/recycle_logo.png" alt="Diploma"><div><h2>Anteprima Diploma EcoHero</h2><p>Controlla il diploma prima di stamparlo o salvarlo in PDF.</p></div></div><iframe class="diplomaFrame" title="Anteprima Diploma"></iframe><div class="privacyGateActions"><button class="bigBtn" id="diplomaPrintNowBtn">Stampa / Salva PDF</button><button class="bigBtn ghost" id="diplomaCloseBtn">Chiudi</button></div></div>`;
  document.body.appendChild(gate);
  const frame=gate.querySelector('.diplomaFrame');
  frame.srcdoc=diplomaDocumentHtml({autoPrint:false});
  document.getElementById('diplomaPrintNowBtn').onclick=printDiploma;
  document.getElementById('diplomaCloseBtn').onclick=()=>gate.remove();
}
printDiploma=function(){
  if(recycleGuestMode && recycleGuestMode()){toast('In modalità guest il diploma nominativo è disabilitato.');return;}
  if(!diplomaUnlocked()){toast('Diploma non ancora sbloccato.');return;}
  const w=window.open('','_blank','width=1000,height=760');
  if(!w){toast('Consenti i popup per stampare o salvare il diploma in PDF.');return;}
  w.document.open();w.document.write(diplomaDocumentHtml({autoPrint:true}));w.document.close();
};
const _ecoRenderPassStep5 = renderPass;
renderPass=function(){
  _ecoRenderPassStep5();
  const guest=recycleGuestMode && recycleGuestMode();
  const app=document.querySelector('.diplomaApp');
  if(!app)return;
  const unlocked=diplomaUnlocked();
  const title=guest?'👀 DIPLOMA NOMINATIVO DISABILITATO':(unlocked?'🏆 DIPLOMA ECOHERO SBLOCCATO':'🔒 DIPLOMA ECOHERO BLOCCATO');
  const text=guest?'In modalità guest puoi consultare la Recycle Card, ma anteprima, stampa e salvataggio del diploma nominativo restano disabilitati.':(unlocked?'Complimenti! Puoi vedere l’anteprima, stampare il diploma o salvarlo in PDF dal browser.':'Completa gli slot missione e raggiungi almeno il livello Eco Master.');
  app.innerHTML=`<h3>${title}</h3><p>${text}</p><div class="diplomaActions"><button class="bigBtn secondary" id="previewDiplomaBtn" ${(!unlocked||guest)?'disabled':''}>Anteprima Diploma</button><button class="bigBtn diplomaBtn" id="printDiplomaBtn" ${(!unlocked||guest)?'disabled':''}>Stampa / Salva PDF</button></div><p class="pdfHint">Per salvare in PDF: clicca “Stampa / Salva PDF” e scegli “Salva come PDF” nella finestra del browser.</p>`;
  document.getElementById('previewDiplomaBtn').onclick=openDiplomaPreview;
  document.getElementById('printDiplomaBtn').onclick=printDiploma;
};

/* V6 Step 6 - Credits: descrizione e riconoscimenti */
function creditsHtml(){return `<div class="creditsBox"><h3>EcoHeroes Web PC</h3><p><b>Descrizione:</b> gioco educativo browser per PC dedicato alla raccolta differenziata, alle missioni ambientali reali e alla Recycle Card con diploma finale.</p></div>`;}
function showCredits(){
  const old=document.getElementById('creditsGate'); if(old)old.remove();
  const gate=document.createElement('div'); gate.id='creditsGate'; gate.className='privacyGate creditsGate';
  gate.innerHTML=`<div class="privacyGateBox creditsGateBox"><div class="privacyGateHeader"><img src="Asset/Protagonisti/ricicloman.png" alt="EcoHeroes"><div><h2>Credits</h2><p>Descrizione e riconoscimenti del progetto.</p></div></div><div class="privacyGateBody">${creditsHtml()}</div><div class="privacyGateActions"><button class="bigBtn ghost" id="creditsCloseBtn">Chiudi</button></div></div>`;
  document.body.appendChild(gate);
  document.getElementById('creditsCloseBtn').onclick=()=>gate.remove();
}
function initCreditsLinks(){
  const settings=document.querySelector('#settings .modalActions');
  if(settings && !document.getElementById('creditsBtn')){const b=document.createElement('button');b.className='bigBtn secondary';b.id='creditsBtn';b.textContent='Credits';b.onclick=showCredits;settings.appendChild(b);}
  const menu=document.querySelector('#home .menuGrid');
  if(menu && !document.getElementById('homeCreditsBtn')){const b=document.createElement('button');b.className='bigBtn ghost';b.id='homeCreditsBtn';b.textContent='Credits';b.onclick=showCredits;menu.appendChild(b);}
}
setTimeout(initCreditsLinks,80);

/* V6.1 - Missione segreta fedele all'app + Recycle Card layout fix
   - La missione segreta NON viene renderizzata finché non sono completate le 4 missioni principali.
   - Dopo il livello 4 compare sulla mappa come icona sorpresa sbloccata.
   - Il livello 4 non avvia automaticamente la missione segreta.
*/
function secretMissionUnlocked(){
  return state.progress.done >= normalLevelsCount();
}

// Reward normale: le missioni principali avanzano solo tra loro. Dopo la 4 si torna alla mappa e appare la segreta.
showReward=function(title,msg,accuracy){
  const lvl=ECO_LEVELS[state.level];
  const unlocked=unlockedCraftsForLevel(state.level);
  const media=`<div class="rewardCrafts">${unlocked.map(c=>`<div><img src="Asset/scatolone_fabbricone/${c.file}"><b>${c.title}</b></div>`).join('')}</div>`;
  const nextNormalIndex=state.level+1;
  const hasNextNormal=ECO_LEVELS[nextNormalIndex] && !ECO_LEVELS[nextNormalIndex].secret;
  const finalNormalMessage=(!hasNextNormal && !lvl.secret)
    ? `<br><br><strong>🎁 Sorpresa sbloccata!</strong><br>È comparsa una missione segreta sulla mappa.`
    : '';
  modal(
    title,
    `${msg}<br>Precisione: <b>${accuracy}%</b><br><b>Nuovi lavoretti sbloccati:</b> ${unlocked.map(c=>c.title).join(' + ')}${finalNormalMessage}<br><br><em>Ricicloman:</em> Ottimo lavoro! Lo Scatolone Fabbricone ha preparato due nuove idee creative.`,
    media,
    hasNextNormal ? 'Prossima missione' : 'Torna alla mappa',
    ()=> hasNextNormal ? startLevel(nextNormalIndex) : screen('map'),
    true
  );
};

renderMap=function(){
  $('#mapStars').textContent=state.progress.stars;
  $('#mapXp').textContent=state.progress.xp;
  const wrap=$('#mapNodes');
  wrap.innerHTML='';
  const secretOpen=secretMissionUnlocked();
  ECO_LEVELS.forEach((l,i)=>{
    const secret=!!l.secret;
    // Fedele all'app: la missione segreta è completamente invisibile finché non si completa il livello 4.
    if(secret && !secretOpen) return;

    const unlocked=secret ? secretOpen : i<=state.progress.done;
    const done=secret ? !!state.progress.secretDone : i<state.progress.done;

    const pin=document.createElement('button');
    pin.className='missionPin '+(done?'done ':unlocked?'open ':'locked ')+(secret?'secretPin secretRevealed ':'');
    const pinPos=l.pin||l.map;
    pin.style.left=pinPos[0]+'%';
    pin.style.top=pinPos[1]+'%';
    pin.innerHTML=`<span>${done?'✓':(secret?'❓':(l.icon||'♻️'))}</span>`;
    pin.title=secret?'Missione segreta sbloccata!':l.title;
    pin.onclick=()=>unlocked?startLevel(i):toast('Completa prima la missione precedente');
    wrap.appendChild(pin);

    const n=document.createElement('button');
    n.className='mapNode '+(done?'done ':unlocked?'open ':'locked ')+(secret?'secretNode secretRevealed ':'');
    n.style.left=l.map[0]+'%';
    n.style.top=l.map[1]+'%';
    n.innerHTML=`<span>${done?'✓':secret?'?':l.id}</span><b>${secret?'Missione Segreta':l.title}</b><small>${done?'Completata':unlocked?'Gioca':'Bloccata'}</small>`;
    n.onclick=()=>unlocked?startLevel(i):toast('Completa prima la missione precedente');
    wrap.appendChild(n);
  });
};

// Il pulsante Gioca non deve saltare direttamente alla missione segreta: dopo il livello 4 manda alla mappa.
const _ecoPlayBtnSecretFix=document.getElementById('playBtn');
if(_ecoPlayBtnSecretFix){
  _ecoPlayBtnSecretFix.onclick=()=>{
    const next=Math.min(state.progress.done, normalLevelsCount()-1);
    if(state.progress.done>=normalLevelsCount()) screen('map');
    else startLevel(next);
  };
}


/* V6.2 - Scatolone Fabbricone progressivo e coerente
   Baseline: v6_1_secret_recycle_fix
   Obiettivo: catalogo lavoretti coerente, 3 iniziali, unlock progressivo fino a fine Missione 4.
*/
function craftUnlockCountForDone(done){
  const d=Math.max(0, Math.min(Number(done)||0, normalLevelsCount ? normalLevelsCount() : 4));
  const table=[3,5,7,10,12]; // START, dopo M1, dopo M2, dopo M3, dopo M4: tutta la collezione
  return Math.min(ECO_CRAFTS.length, table[d] ?? ECO_CRAFTS.length);
}
function unlockedCraftCount(){
  return craftUnlockCountForDone(state.progress.done || 0);
}
function craftUnlockRangeForLevel(levelIndex){
  const before=craftUnlockCountForDone(levelIndex);
  const after=craftUnlockCountForDone(levelIndex+1);
  return [before, after];
}
function unlockedCraftsForLevel(levelIndex){
  const lvl=ECO_LEVELS[levelIndex];
  if(lvl && lvl.secret) return [];
  const [from,to]=craftUnlockRangeForLevel(levelIndex);
  return ECO_CRAFTS.slice(from,to);
}
function craftStatus(c,i,unlocked){
  if(!unlocked) return {label:'🔒 Bloccato', cls:'lockedBadge'};
  if((state.progress.completedCrafts||[]).includes(c.title)) return {label:'Creato ✓', cls:'createdBadge'};
  if((c.unlockAfter||0)===0) return {label:'Disponibile', cls:'availableBadge'};
  if((state.progress.done||0)===(c.unlockAfter||0)) return {label:'Nuovo!', cls:'newBadge'};
  return {label:'Sbloccato', cls:'availableBadge'};
}
function renderFactory(){
  const unlocked=unlockedCraftCount();
  const nextDone=Math.min((state.progress.done||0)+1, normalLevelsCount ? normalLevelsCount() : 4);
  const nextCount=craftUnlockCountForDone(nextDone);
  const remaining=Math.max(0,ECO_CRAFTS.length-unlocked);
  const intro=document.querySelector('#factory > p');
  if(intro){
    intro.innerHTML=`Trasforma il riciclo in idee creative. <b>${unlocked}/${ECO_CRAFTS.length}</b> lavoretti sbloccati${remaining?`, prossimo sblocco: +${nextCount-unlocked} lavoretti`:'. Collezione completa!'}`;
  }
  $('#craftGrid').innerHTML=ECO_CRAFTS.map((c,i)=>{
    const isUnlocked=i<unlocked;
    const st=craftStatus(c,i,isUnlocked);
    const title=isUnlocked?c.title:'Lavoretto da sbloccare';
    const btn=isUnlocked
      ? `<button class="craftAction" data-craft="${i}">${(state.progress.completedCrafts||[]).includes(c.title)?'Rivedi istruzioni':'Scegli lavoretto'}</button>`
      : `<button class="craftAction lockedAction" disabled>Completa le missioni</button>`;
    return `<div class="card craftCard ${isUnlocked?'unlocked':'locked'} ${st.cls}">
      <span class="craftBadge">${st.label}</span>
      <div class="craftImageWrap"><img src="Asset/scatolone_fabbricone/${c.file}" alt="${escapeAttr(title)}"></div>
      <b>${escapeAttr(title)}</b>
      <span class="tag">${isUnlocked?(c.special?'Lavoretto speciale':(c.difficulty||'Lavoretto')):'Si sblocca avanzando'}</span>
      ${btn}
    </div>`;
  }).join('');
  $$('[data-craft]').forEach(b=>b.onclick=()=>openCraft(+b.dataset.craft));
}
function showReward(title,msg,accuracy){
  const lvl=ECO_LEVELS[state.level];
  const unlocked=unlockedCraftsForLevel(state.level);
  const hasCrafts=unlocked.length>0;
  const media=hasCrafts
    ? `<div class="rewardCrafts">${unlocked.map(c=>`<div class="${c.special?'specialReward':''}"><img src="Asset/scatolone_fabbricone/${c.file}"><b>${c.title}</b><small>${c.special?'Lavoretto speciale finale':c.difficulty}</small></div>`).join('')}</div>`
    : `<div class="rewardCrafts"><div><img src="Asset/Protagonisti/ricicloman.png"><b>Missione completata!</b></div></div>`;
  const nextNormalIndex=state.level+1;
  const hasNextNormal=ECO_LEVELS[nextNormalIndex] && !ECO_LEVELS[nextNormalIndex].secret;
  const craftLine=hasCrafts
    ? `<b>Nuovi lavoretti sbloccati:</b> ${unlocked.map(c=>c.title).join(' + ')}`
    : `<b>Scatolone Fabbricone:</b> collezione già completa.`;
  const finalNormalMessage=(!hasNextNormal && !lvl.secret)
    ? `<br><br><strong>🎁 Collezione completa!</strong><br>Hai sbloccato tutti i lavoretti dello Scatolone Fabbricone.`
    : '';
  modal(
    title,
    `${msg}<br>Precisione: <b>${accuracy}%</b><br>${craftLine}${finalNormalMessage}<br><br><em>Ricicloman:</em> Ottimo lavoro! Lo Scatolone Fabbricone ha preparato nuove idee creative.`,
    media,
    hasNextNormal ? 'Prossima missione' : 'Torna alla mappa',
    ()=> hasNextNormal ? startLevel(nextNormalIndex) : screen('map'),
    true
  );
}
function openCraft(i){
  if(i>=unlockedCraftCount()){
    toast('Completa le missioni per sbloccare questo lavoretto');
    return;
  }
  const c=ECO_CRAFTS[i];
  const special=c.special?'<div class="guestInfo"><b>Lavoretto speciale finale:</b> si sblocca con il completamento della quarta missione.</div>':'';
  modal(
    c.title,
    `${special}<b>Difficoltà:</b> ${c.difficulty||'Media'}<br><br><b>Materiale:</b><br>${c.materials.map(x=>'• '+x).join('<br>')}<br><br><b>Istruzioni:</b><br>${c.steps.map((x,n)=>(n+1)+'. '+x).join('<br>')}`,
    `<img src="Asset/scatolone_fabbricone/${c.file}" alt="${escapeAttr(c.title)}">`,
    'Completato!',
    ()=>{
      state.progress.completedCrafts=state.progress.completedCrafts||[];
      if(!state.progress.completedCrafts.includes(c.title)) state.progress.completedCrafts.push(c.title);
      save();
      screen('factory');
      toast('🏅 Lavoretto completato!');
      beep('win');
    },
    false
  );
}

/* V6.4 - Missione segreta rimossa + Quiz tra missioni + Coerenza raccolta differenziata
   Baseline: v6_3_fabbricone_rework_FIX2
   Fonte allineamento smaltimento: Piano raccolta differenziata CEM Ambiente / Carugate allegato.
*/
(function(){
  // 1) Rimozione completa missione segreta: eventuali residui dati vengono filtrati a runtime.
  if (Array.isArray(window.ECO_LEVELS)) {
    window.ECO_LEVELS = window.ECO_LEVELS.filter(l => !l.secret && Number(l.id) <= 4);
  }
  if (state && state.progress) {
    delete state.progress.secretDone;
    if ((state.progress.done || 0) > window.ECO_LEVELS.length) state.progress.done = window.ECO_LEVELS.length;
  }
  window.normalLevelsCount = function(){ return window.ECO_LEVELS.length; };

  const QUIZ_BANK = [
    {
      q:'Dove va lo scontrino?',
      a:'secco',
      why:'Gli scontrini non vanno nella carta: nel piano sono indicati tra i rifiuti da conferire nell’Ecuo Sacco/secco.',
      options:[['carta','Carta'],['secco','Secco'],['multipack','Multipak']]
    },
    {
      q:'Il cartone della pizza senza avanzi dove va?',
      a:'carta',
      why:'Il piano ammette cartoni della pizza senza avanzi nella raccolta carta e cartone.',
      options:[['carta','Carta'],['umido','Umido'],['secco','Secco']]
    },
    {
      q:'Il Tetra Pak del succo dove va?',
      a:'multipack',
      why:'Il piano include il Tetra Pak per latte e succhi nella raccolta Multipak.',
      options:[['multipack','Multipak'],['carta','Carta'],['vetro','Vetro']]
    },
    {
      q:'Una bottiglia di vetro vuota dove va?',
      a:'vetro',
      why:'Il vetro raccoglie bottiglie e vasetti completamente svuotati.',
      options:[['vetro','Vetro'],['secco','Secco'],['piattaforma','Piattaforma ecologica']]
    },
    {
      q:'Una lastra di vetro o un oggetto ingombrante dove va?',
      a:'piattaforma',
      why:'Il piano indica le lastre in vetro e i materiali non raccolti a domicilio nella piattaforma ecologica.',
      options:[['vetro','Vetro'],['piattaforma','Piattaforma ecologica'],['multipack','Multipak']]
    },
    {
      q:'La carta forno dove va?',
      a:'secco',
      why:'Il piano specifica di non inserirla nella carta; rientra nel secco/Ecuo Sacco.',
      options:[['carta','Carta'],['umido','Umido'],['secco','Secco']]
    },
    {
      q:'Un tappo in sughero dove va?',
      a:'umido',
      why:'Nel piano i tappi in sughero sono indicati tra i conferimenti dell’umido.',
      options:[['umido','Umido'],['secco','Secco'],['vetro','Vetro']]
    },
    {
      q:'Il barattolo di vernice o solvente dove va?',
      a:'piattaforma',
      why:'Contenitori per vernici/solventi e vernici sono esclusi dal Multipak e destinati alla piattaforma ecologica.',
      options:[['multipack','Multipak'],['secco','Secco'],['piattaforma','Piattaforma ecologica']]
    }
  ];

  function pickQuiz(levelIndex){
    const sets = [
      [QUIZ_BANK[0], QUIZ_BANK[1]],
      [QUIZ_BANK[2], QUIZ_BANK[6]],
      [QUIZ_BANK[3], QUIZ_BANK[5]],
      [QUIZ_BANK[4], QUIZ_BANK[7]]
    ];
    return sets[levelIndex] || QUIZ_BANK.slice(0,2);
  }

  window.showQuizGate = function(levelIndex, onPassed){
    const questions = pickQuiz(levelIndex);
    let idx = 0;
    let correct = 0;
    let feedback = '';
    const overlay = document.createElement('div');
    overlay.className = 'quizOverlay';
    document.body.appendChild(overlay);

    function render(){
      const q = questions[idx];
      overlay.innerHTML = `<div class="quizBox">
        <div class="quizTop"><span>Quiz EcoHeroes</span><b>${idx+1}/${questions.length}</b></div>
        <h2>${q.q}</h2>
        <p>Rispondi per continuare alla prossima missione.</p>
        <div class="quizOptions">${q.options.map(o=>`<button class="quizChoice" data-answer="${o[0]}">${o[1]}</button>`).join('')}</div>
        ${feedback?`<div class="quizFeedback">${feedback}</div>`:''}
      </div>`;
      overlay.querySelectorAll('.quizChoice').forEach(btn=>{
        btn.onclick = () => {
          const ok = btn.dataset.answer === q.a;
          if(ok){ correct++; feedback = `✅ Corretto! ${q.why}`; beep && beep('ok'); }
          else { feedback = `❌ Quasi! ${q.why}`; beep && beep('bad'); }
          overlay.querySelectorAll('.quizChoice').forEach(b=>b.disabled=true);
          btn.classList.add(ok?'right':'wrong');
          setTimeout(()=>{
            idx++;
            if(idx < questions.length){ feedback=''; render(); }
            else finish();
          }, 950);
        };
      });
    }
    function finish(){
      const passed = correct >= Math.ceil(questions.length/2);
      overlay.innerHTML = `<div class="quizBox quizResult">
        <h2>${passed?'Quiz superato!':'Riproviamo insieme'}</h2>
        <p>Risposte corrette: <b>${correct}/${questions.length}</b></p>
        <p>${passed?'Hai dimostrato di conoscere meglio la raccolta differenziata.':'Mr Waste ti ha confuso: ripeti il mini quiz per proseguire.'}</p>
        <button class="bigBtn" id="quizContinue">${passed?'Continua':'Riprova quiz'}</button>
        <button class="bigBtn ghost" id="quizHome">Home</button>
      </div>`;
      document.getElementById('quizContinue').onclick = () => {
        overlay.remove();
        if(passed) onPassed(); else showQuizGate(levelIndex, onPassed);
      };
      document.getElementById('quizHome').onclick = () => { overlay.remove(); screen('home'); };
    }
    render();
  };

  // 2) Mappa solo 4 missioni, senza segreta e senza testi di sorpresa.
  window.renderMap = renderMap = function(){
    $('#mapStars').textContent=state.progress.stars;
    $('#mapXp').textContent=state.progress.xp;
    const wrap=$('#mapNodes');
    wrap.innerHTML='';
    ECO_LEVELS.forEach((l,i)=>{
      const unlocked=i<=state.progress.done;
      const done=i<state.progress.done;
      const pin=document.createElement('button');
      pin.className='missionPin '+(done?'done ':unlocked?'open ':'locked ');
      const pinPos=l.pin||l.map;
      pin.style.left=pinPos[0]+'%';
      pin.style.top=pinPos[1]+'%';
      pin.innerHTML=`<span>${done?'✓':(l.icon||'♻️')}</span>`;
      pin.title=l.title;
      pin.onclick=()=>unlocked?startLevel(i):toast('Completa prima la missione precedente');
      wrap.appendChild(pin);

      const n=document.createElement('button');
      n.className='mapNode '+(done?'done ':unlocked?'open ':'locked ');
      n.style.left=l.map[0]+'%';
      n.style.top=l.map[1]+'%';
      n.innerHTML=`<span>${done?'✓':l.id}</span><b>${l.title}</b><small>${done?'Completata':unlocked?'Gioca':'Bloccata'}</small>`;
      n.onclick=()=>unlocked?startLevel(i):toast('Completa prima la missione precedente');
      wrap.appendChild(n);
    });
  };

  // 3) Home e bottone Gioca calibrati su 4 missioni.
  window.renderHome = renderHome = function(){
    const total=ECO_LEVELS.length;
    const done=Math.min(state.progress.done,total);
    const pct=Math.round((done/total)*100);
    $('#progressText').textContent=`${done}/${total} missioni completate - ${pct}%`;
    $('#progressBar').style.width=pct+'%';
    $('#playerSummary').textContent=`${state.profile.name} • ${state.progress.stars} stelle • ${state.progress.xp} XP`;
  };
  const playBtn=document.getElementById('playBtn');
  if(playBtn){
    playBtn.onclick=()=>{
      const total=ECO_LEVELS.length;
      if((state.progress.done||0)>=total) screen('map');
      else startLevel(Math.min(state.progress.done,total-1));
    };
  }

  // 4) Reward con quiz bloccante tra le missioni principali.
  window.showReward = showReward = function(title,msg,accuracy){
    const unlocked=unlockedCraftsForLevel(state.level);
    const hasCrafts=unlocked.length>0;
    const media=hasCrafts
      ? `<div class="rewardCrafts">${unlocked.map(c=>`<div class="${c.special?'specialReward':''}"><img src="Asset/scatolone_fabbricone/${c.file}"><b>${c.title}</b><small>${c.special?'Lavoretto speciale finale':c.difficulty}</small></div>`).join('')}</div>`
      : `<div class="rewardCrafts"><div><img src="Asset/Protagonisti/ricicloman.png"><b>Missione completata!</b></div></div>`;
    const nextIndex=state.level+1;
    const hasNext=nextIndex<ECO_LEVELS.length;
    const craftLine=hasCrafts
      ? `<b>Nuovi lavoretti sbloccati:</b> ${unlocked.map(c=>c.title).join(' + ')}`
      : `<b>Scatolone Fabbricone:</b> collezione già completa.`;
    modal(
      title,
      `${msg}<br>Precisione: <b>${accuracy}%</b><br>${craftLine}<br><br><em>Ricicloman:</em> Prima della prossima missione facciamo un mini quiz anti-Mr Waste!`,
      media,
      hasNext ? 'Vai al quiz' : 'Torna alla mappa',
      ()=> hasNext ? showQuizGate(state.level, ()=>startLevel(nextIndex)) : screen('map'),
      true
    );
  };

  // 5) Elenco coerenza, usato come riferimento interno/documentale.
  window.ECO_SORTING_RULES = {
    carta:['foglio_pulito','cartoncino_snack_pulito','giornale','biglietto_bus','cartone_pizza_senza_avanzi'],
    multipack:['bottiglietta_plastica','bottiglia_di_plastica','tetra_pak_succo','tetra_pak_latte','lattina','lattina_bibita','bicchiere_di_plastica','carta_regalo','blister_medicinali_vuoto'],
    umido:['buccia_banana','torsolo_mela','buccia_mela','fondo_di_caffe','filtro_di_te','guscio_duovo','fiore_reciso_piccolo','tappo_in_sughero','tovagliolo_bianco_sporco'],
    vetro:['bottiglia_vetro_vuota'],
    secco:['scontrino','scontrino_bar','spazzolino','capsula_caffe','carta_forno','carta_per_alimenti_sporca','posata_di_plastica','pennarello'],
    piattaforma:['olio_esausto','barattolo_vernice_solvente','pentola_rotta','asse_di_legno','plastica_dura','polistirolo_grande','lastra_di_vetro','lampadina']
  };
})();

/* V6.5 - Rigiocabilità, quiz random estesi e verifica pubblicazione
   Baseline: v6_4_no_secret_quiz_raccolta
   Obiettivo: aumentare varietà rifiuti/quiz e consolidare coerenza con Piano raccolta differenziata CEM Ambiente/Carugate allegato.
*/
(function(){
  const sortingRulesV65 = {
    carta: [
      'foglio_pulito','cartoncino_snack_pulito','giornale','biglietto_bus','cartone_pizza_senza_avanzi'
    ],
    multipack: [
      'bottiglietta_plastica','bottiglia_di_plastica','tetra_pak_succo','tetra_pak_latte','lattina','lattina_bibita','bicchiere_di_plastica','carta_regalo','blister_medicinali_vuoto'
    ],
    umido: [
      'buccia_banana','torsolo_mela','buccia_mela','fondo_di_caffe','filtro_di_te','guscio_duovo','fiore_reciso_piccolo','tappo_in_sughero','tovagliolo_bianco_sporco'
    ],
    vetro: [
      'bottiglia_vetro_vuota'
    ],
    secco: [
      'scontrino','scontrino_bar','spazzolino','capsula_caffe','carta_forno','carta_per_alimenti_sporca','posata_di_plastica','pennarello'
    ],
    piattaforma: [
      'olio_esausto','barattolo_vernice_solvente','pentola_rotta','asse_di_legno','plastica_dura','polistirolo_grande','lastra_di_vetro','lampadina','tazza_ceramica_rotta'
    ]
  };

  const prettyNames = {
    foglio_pulito:'Foglio pulito', cartoncino_snack_pulito:'Cartoncino snack pulito', giornale:'Giornale', biglietto_bus:'Biglietto bus', cartone_pizza_senza_avanzi:'Cartone pizza senza avanzi',
    bottiglietta_plastica:'Bottiglietta di plastica', bottiglia_di_plastica:'Bottiglia di plastica', tetra_pak_succo:'Tetra Pak succo', tetra_pak_latte:'Tetra Pak latte', lattina:'Lattina', lattina_bibita:'Lattina bibita', bicchiere_di_plastica:'Bicchiere di plastica', carta_regalo:'Carta regalo', blister_medicinali_vuoto:'Blister medicinali vuoto',
    buccia_banana:'Buccia di banana', torsolo_mela:'Torsolo di mela', buccia_mela:'Buccia di mela', fondo_di_caffe:'Fondo di caffè', filtro_di_te:'Filtro di tè', guscio_duovo:'Guscio d’uovo', fiore_reciso_piccolo:'Fiore reciso piccolo', tappo_in_sughero:'Tappo in sughero', tovagliolo_bianco_sporco:'Tovagliolo bianco sporco',
    bottiglia_vetro_vuota:'Bottiglia di vetro vuota',
    scontrino:'Scontrino', scontrino_bar:'Scontrino del bar', spazzolino:'Spazzolino', capsula_caffe:'Capsula caffè', carta_forno:'Carta forno', carta_per_alimenti_sporca:'Carta per alimenti sporca', posata_di_plastica:'Posata di plastica', pennarello:'Pennarello scarico',
    olio_esausto:'Olio esausto', barattolo_vernice_solvente:'Barattolo vernice/solvente', pentola_rotta:'Pentola rotta', asse_di_legno:'Asse di legno', plastica_dura:'Plastica dura', polistirolo_grande:'Polistirolo grande', lastra_di_vetro:'Lastra di vetro', lampadina:'Lampadina', tazza_ceramica_rotta:'Tazza ceramica rotta'
  };

  function wasteItem(key,type){ return {file:key+'.png', type, name:prettyNames[key] || key.replace(/_/g,' ')}; }
  function flattenPool(bins){
    const out=[];
    bins.forEach(type => (sortingRulesV65[type]||[]).forEach(key => out.push(wasteItem(key,type))));
    return out;
  }
  function uniqueByFile(items){
    const seen=new Set();
    return items.filter(it=>{ if(seen.has(it.file)) return false; seen.add(it.file); return true; });
  }
  function balancedDeck(lvl, levelIndex){
    const bins=lvl.bins || [];
    const target=[7,9,11,13][levelIndex] || Math.max(8,(lvl.items||[]).length);
    const base=uniqueByFile([...(lvl.items||[])]);
    const full=flattenPool(bins).filter(it => bins.includes(it.type));
    const byType={};
    full.forEach(it => { (byType[it.type] ||= []).push(it); });
    Object.keys(byType).forEach(t=>shuffle(byType[t]));

    // Primo criterio: almeno un rifiuto per tipologia presente nella missione.
    const picked=[];
    bins.forEach(t=>{
      const already=base.find(it=>it.type===t);
      picked.push(already || (byType[t]||[])[0]);
    });

    // Secondo criterio: conserva alcuni item core della missione, poi aggiungi casualità dal pool completo.
    shuffle(base).slice(0, Math.min(base.length, Math.ceil(target/2))).forEach(it=>picked.push(it));
    shuffle(full).forEach(it=>picked.push(it));

    const deck=uniqueByFile(picked).slice(0,target);
    return shuffle(deck);
  }

  window.ECO_SORTING_RULES = sortingRulesV65;
  window.ECO_PUBLICATION_CHECK = {
    secretMissionRemoved:true,
    randomizedWasteDeck:true,
    randomizedQuizBank:true,
    source:'Piano raccolta differenziata CEM Ambiente / Carugate allegato',
    checkedBins:['Carta','Multipak','Umido','Vetro','Secco/Ecuo Sacco','Piattaforma ecologica']
  };

  window.ECO_QUIZ_BANK_EXTENDED = [
    {q:'Dove va lo scontrino?',a:'secco',why:'Gli scontrini sono indicati tra i rifiuti da conferire nell’Ecuo Sacco/secco.',options:[['carta','Carta'],['secco','Secco'],['multipack','Multipak']]},
    {q:'Il cartone della pizza senza avanzi dove va?',a:'carta',why:'Carta e cartone includono i cartoni della pizza senza avanzi.',options:[['carta','Carta'],['umido','Umido'],['secco','Secco']]},
    {q:'Il Tetra Pak del succo dove va?',a:'multipack',why:'Il Tetra Pak per latte e succhi è previsto nel Multipak.',options:[['multipack','Multipak'],['carta','Carta'],['vetro','Vetro']]},
    {q:'Una bottiglia di vetro vuota dove va?',a:'vetro',why:'Nel vetro vanno bottiglie e vasetti completamente svuotati.',options:[['vetro','Vetro'],['secco','Secco'],['piattaforma','Piattaforma ecologica']]},
    {q:'Una lastra di vetro dove va?',a:'piattaforma',why:'Le lastre in vetro sono tra i materiali da portare in piattaforma ecologica.',options:[['vetro','Vetro'],['piattaforma','Piattaforma ecologica'],['multipack','Multipak']]},
    {q:'La carta forno dove va?',a:'secco',why:'La carta forno non va nella carta: va nel secco/Ecuo Sacco.',options:[['carta','Carta'],['umido','Umido'],['secco','Secco']]},
    {q:'Un tappo in sughero dove va?',a:'umido',why:'I tappi in sughero sono indicati tra i conferimenti dell’umido.',options:[['umido','Umido'],['secco','Secco'],['vetro','Vetro']]},
    {q:'Un barattolo di vernice o solvente dove va?',a:'piattaforma',why:'Vernici e solventi non vanno nel Multipak: devono andare in piattaforma ecologica.',options:[['multipack','Multipak'],['secco','Secco'],['piattaforma','Piattaforma ecologica']]},
    {q:'Una buccia di banana dove va?',a:'umido',why:'Gli scarti di cibo vanno nell’umido.',options:[['umido','Umido'],['secco','Secco'],['carta','Carta']]},
    {q:'Il fondo di caffè dove va?',a:'umido',why:'Fondi di caffè e filtri di tè sono previsti nell’umido.',options:[['umido','Umido'],['secco','Secco'],['multipack','Multipak']]},
    {q:'Una posata di plastica usa e getta dove va?',a:'secco',why:'Le posate di plastica sono indicate tra i rifiuti dell’Ecuo Sacco/secco.',options:[['multipack','Multipak'],['secco','Secco'],['carta','Carta']]},
    {q:'Una lattina vuota dove va?',a:'multipack',why:'Il Multipak raccoglie imballaggi in alluminio e acciaio.',options:[['multipack','Multipak'],['vetro','Vetro'],['secco','Secco']]},
    {q:'Un blister vuoto dei medicinali dove va?',a:'multipack',why:'I blister vuoti per medicinali sono indicati nel Multipak.',options:[['secco','Secco'],['multipack','Multipak'],['carta','Carta']]},
    {q:'Una lampadina dove va?',a:'piattaforma',why:'Lampadine e lampade non vanno nel vetro: sono da conferire correttamente fuori dai bidoni domestici.',options:[['vetro','Vetro'],['piattaforma','Piattaforma ecologica'],['umido','Umido']]},
    {q:'Un giornale dove va?',a:'carta',why:'Giornali e riviste sono previsti nella carta.',options:[['carta','Carta'],['secco','Secco'],['multipack','Multipak']]},
    {q:'Un vasetto di vetro svuotato dove va?',a:'vetro',why:'Nel vetro vanno vasetti e bottiglie svuotati.',options:[['vetro','Vetro'],['multipack','Multipak'],['secco','Secco']]},
    {q:'Un fiore reciso piccolo dove va?',a:'umido',why:'Fiori e piante recise di piccole dimensioni sono indicati nell’umido.',options:[['umido','Umido'],['carta','Carta'],['piattaforma','Piattaforma ecologica']]},
    {q:'La plastica dura dove va?',a:'piattaforma',why:'La plastica dura è indicata tra i materiali da portare in piattaforma ecologica.',options:[['multipack','Multipak'],['piattaforma','Piattaforma ecologica'],['secco','Secco']]},
    {q:'Una tazza di ceramica rotta va nel vetro?',a:'piattaforma',why:'Ceramica, porcellana e terracotta non vanno nel vetro; nel gioco sono gestite come materiale speciale da conferire fuori dai bidoni domestici.',options:[['vetro','Vetro'],['piattaforma','Piattaforma ecologica'],['carta','Carta']]},
    {q:'Un tovagliolo bianco sporco di cibo dove va?',a:'umido',why:'Tovaglioli e carta assorbente bianca sono indicati nell’umido.',options:[['umido','Umido'],['carta','Carta'],['secco','Secco']]},
    {q:'Il polistirolo grande in grandi quantità dove va?',a:'piattaforma',why:'Il piano esclude polistirolo e cellophane di grandi dimensioni dal Multipak.',options:[['multipack','Multipak'],['piattaforma','Piattaforma ecologica'],['umido','Umido']]},
    {q:'Uno spazzolino dove va?',a:'secco',why:'Gli spazzolini sono indicati tra i rifiuti dell’Ecuo Sacco/secco.',options:[['secco','Secco'],['multipack','Multipak'],['carta','Carta']]}
  ];

  function randomQuizSet(levelIndex){
    const bank=shuffle([...window.ECO_QUIZ_BANK_EXTENDED]);
    const count=[3,4,5,5][levelIndex] || 3;
    return bank.slice(0,count).map(q => ({...q, options: shuffle([...q.options])}));
  }

  window.showQuizGate = function(levelIndex, onPassed){
    const questions = randomQuizSet(levelIndex);
    let idx = 0, correct = 0, feedback = '';
    const overlay = document.createElement('div');
    overlay.className = 'quizOverlay';
    document.body.appendChild(overlay);
    function render(){
      const q = questions[idx];
      overlay.innerHTML = `<div class="quizBox">
        <div class="quizTop"><span>Quiz EcoHeroes random</span><b>${idx+1}/${questions.length}</b></div>
        <h2>${q.q}</h2>
        <p>Ogni partita propone domande diverse: scegli bene per battere Mr Waste.</p>
        <div class="quizOptions">${q.options.map(o=>`<button class="quizChoice" data-answer="${o[0]}">${o[1]}</button>`).join('')}</div>
        ${feedback?`<div class="quizFeedback">${feedback}</div>`:''}
      </div>`;
      overlay.querySelectorAll('.quizChoice').forEach(btn=>{
        btn.onclick = () => {
          const ok = btn.dataset.answer === q.a;
          if(ok){ correct++; feedback = `✅ Corretto! ${q.why}`; beep && beep('ok'); }
          else { feedback = `❌ Quasi! ${q.why}`; beep && beep('bad'); }
          overlay.querySelectorAll('.quizChoice').forEach(b=>b.disabled=true);
          btn.classList.add(ok?'right':'wrong');
          setTimeout(()=>{ idx++; if(idx<questions.length){ feedback=''; render(); } else finish(); }, 950);
        };
      });
    }
    function finish(){
      const passed = correct >= Math.ceil(questions.length * 0.6);
      overlay.innerHTML = `<div class="quizBox quizResult">
        <h2>${passed?'Quiz superato!':'Mr Waste ti ha confuso'}</h2>
        <p>Risposte corrette: <b>${correct}/${questions.length}</b></p>
        <p>${passed?'Hai superato il set random e puoi proseguire.':'Riprova: il prossimo set sarà rimescolato.'}</p>
        <button class="bigBtn" id="quizContinue">${passed?'Continua':'Riprova quiz'}</button>
        <button class="bigBtn ghost" id="quizHome">Home</button>
      </div>`;
      document.getElementById('quizContinue').onclick = () => { overlay.remove(); passed ? onPassed() : window.showQuizGate(levelIndex,onPassed); };
      document.getElementById('quizHome').onclick = () => { overlay.remove(); screen('home'); };
    }
    render();
  };

  window.startLevel = startLevel = function(i){
    clearInterval(state.timer);
    state.level=i; state.score=0; state.lives=3; state.solved=0; state.attempts=0;
    const lvl=ECO_LEVELS[i];
    state.time=lvl.time;
    state.deck=balancedDeck(lvl,i);
    $('#levelTitle').textContent=`Missione ${lvl.id} - ${lvl.title}`;
    $('#helperText').textContent=lvl.goal + ' • Set rifiuti randomizzato a ogni partita.';
    $('#score').textContent=state.score; $('#timer').textContent=state.time; $('#lives').textContent=state.lives;
    $('#playArea').style.backgroundImage=`url('Asset/Sfondi/${lvl.background}')`;
    $('#heroImg').src=`Asset/Protagonisti/${lvl.cast[0].hero}`;
    renderCast(0,'talk'); renderBins(); renderTray(); nextWaste(); screen('game');
    state.timer=setInterval(()=>{ state.time--; $('#timer').textContent=state.time; if(state.time<=0) lose('Tempo scaduto!'); },1000);
  };

  // Aggiorna il pulsante Gioca dopo l'override di startLevel.
  const playBtn=document.getElementById('playBtn');
  if(playBtn){
    playBtn.onclick=()=>{
      const total=ECO_LEVELS.length;
      if((state.progress.done||0)>=total) screen('map');
      else startLevel(Math.min(state.progress.done,total-1));
    };
  }
})();
