/* MelodyHouse shared logic: theme, accounts (salted SHA-256 hash only), data, helpers */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('mh_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('mh_'+k,JSON.stringify(v))}};
const taka=n=>'৳'+Number(n).toLocaleString('en-IN');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3400)}
function applyTheme(){document.documentElement.dataset.theme=store.get('theme','light')}
applyTheme();
function toggleTheme(){store.set('theme',store.get('theme','light')==='dark'?'light':'dark');applyTheme();toast(store.get('theme')==='dark'?'Dark theme on':'Light theme on')}
async function hashPw(pw,salt){const data=new TextEncoder().encode(salt+'::'+pw);const buf=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
const users=()=>store.get('users',[]), session=()=>store.get('session',null);
function currentUser(){const s=session();return s?users().find(u=>u.email===s)||null:null}
function requireLogin(){if(!currentUser()){toast('Please log in first');setTimeout(()=>location.href='login.html',700);return false}return true}
function logout(){store.set('session',null);toast('Logged out. Keep practising!');setTimeout(()=>location.href='index.html',600)}
function openModal(html){closeModal();const bg=document.createElement('div');bg.className='modal-bg';bg.id='modal-bg';bg.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;bg.addEventListener('click',e=>{if(e.target===bg)closeModal()});document.body.appendChild(bg)}
function closeModal(){const m=$('#modal-bg');if(m)m.remove()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const NAV=[['index.html','Home'],['lessons.html','Lessons'],['teachers.html','Teachers'],['pricing.html','Tuition'],['practice.html','Practice Room'],['events.html','Events']];
function chrome(){
  const page=location.pathname.split('/').pop()||'index.html';const u=currentUser();
  const h=document.createElement('header');h.className='site';
  h.innerHTML=`<div class="wrap nav"><a class="logo" href="index.html">Melody<span>House</span><small>Music School · Dhaka</small></a>
  <nav class="main">${NAV.map(([f,l])=>`<a href="${f}" class="${f===page?'active':''}">${l}</a>`).join('')}</nav>
  <button class="icon-btn" onclick="toggleTheme()" title="Toggle theme" aria-label="Toggle theme">◐</button>
  ${u?`<a class="btn small" href="dashboard.html">My Dashboard</a><button class="btn small ghost" onclick="logout()">Log out</button>`
     :`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small" href="trial.html">Book a free trial</a>`}</div>`;
  document.body.prepend(h);
  const f=document.createElement('footer');f.className='site';
  f.innerHTML=`<div class="wrap"><div class="foot-grid">
  <div><a class="logo" href="index.html">Melody<span>House</span></a>
  <p>Dhaka's warmest music school — piano to tabla, Rabindra Sangeet to rock guitar, for children from age 4 and adults of every age. Small classes, patient teachers, a recital stage every term.</p>
  <p>House 14, Road 5, Dhanmondi, Dhaka 1205<br>+880 1712-345678 · hello@melodyhouse.example</p></div>
  <div><h4>Learn</h4><ul><li><a href="lessons.html">All lessons</a></li><li><a href="teachers.html">Our teachers</a></li><li><a href="pricing.html">Tuition plans</a></li><li><a href="trial.html">Free trial lesson</a></li></ul></div>
  <div><h4>School</h4><ul><li><a href="about.html">About us</a></li><li><a href="events.html">Recitals & events</a></li><li><a href="practice.html">Practice Room</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact</a></li></ul></div>
  <div><h4>Account</h4><ul><li><a href="signup.html">Create account</a></li><li><a href="login.html">Log in</a></li><li><a href="forgot.html">Forgot password</a></li><li><a href="dashboard.html">Dashboard</a></li></ul></div>
  </div><hr style="border-color:#4a2a55"><p>© 2026 MelodyHouse Music School. Open Saturday–Thursday, 9 AM – 9 PM. Every teacher is background-checked and trial lessons are always free.</p></div>`;
  document.body.appendChild(f);
}
document.addEventListener('DOMContentLoaded',chrome);
/* ---------- data ---------- */
const PROGRAMS=[
{id:'piano',name:'Piano',cat:'Keyboard',ages:'Age 5+',ageMin:5,mode:'Studio + Online',mins:45,fee:4500,rating:4.9,reviews:412,img:'images/piano.jpg',desc:'From first five-finger songs to Chopin — reading, technique and musicality built step by step on our grand and upright pianos.',curr:['Posture, hand shape and keyboard geography','Note reading in treble and bass clef','Scales, chords and simple accompaniment','ABRSM / Trinity grade preparation','Recital performance every term']},
{id:'guitar',name:'Guitar',cat:'Strings',ages:'Age 7+',ageMin:7,mode:'Studio + Online',mins:45,fee:3800,rating:4.9,reviews:356,img:'images/guitar.jpg',desc:'Acoustic, classical and electric guitar — chords, fingerstyle, strumming patterns and the songs you actually want to play.',curr:['Open chords and smooth chord changes','Strumming and fingerpicking patterns','Barre chords and the fretboard map','Bangla and English song repertoire','Band and ensemble playing']},
{id:'violin',name:'Violin',cat:'Strings',ages:'Age 6+',ageMin:6,mode:'Studio',mins:45,fee:4600,rating:4.8,reviews:198,img:'images/violin.jpg',desc:'Suzuki-inspired violin teaching with careful bow hold, intonation games and joyful first pieces from week one.',curr:['Bow hold, posture and pizzicato','First position and intonation training','Suzuki Book 1–4 repertoire','Vibrato and shifting technique','Orchestra and duet playing']},
{id:'vocals',name:'Vocals & Rabindra Sangeet',cat:'Voice',ages:'Age 6+',ageMin:6,mode:'Studio + Online',mins:45,fee:3600,rating:5.0,reviews:441,img:'images/recital.jpg',desc:'Classical voice training with Rabindra Sangeet, Nazrul Geeti and modern Bangla song — breath, sur and expression together.',curr:['Breath support and voice placement','Sargam, alankar and raga basics','Rabindra Sangeet notation and phrasing','Nazrul Geeti and folk repertoire','Stage confidence and microphone technique']},
{id:'harmonium',name:'Harmonium',cat:'Keyboard',ages:'Age 6+',ageMin:6,mode:'Studio + Online',mins:45,fee:3200,rating:4.8,reviews:264,img:'images/score.jpg',desc:'The heart of Bangla song — harmonium accompaniment, notation reading and singing while you play.',curr:['Bellows control and finger technique','Sargam and notation (swaralipi) reading','Chord accompaniment for songs','Rabindra and Nazrul repertoire','Playing for family and stage programmes']},
{id:'tabla',name:'Tabla',cat:'Percussion',ages:'Age 7+',ageMin:7,mode:'Studio',mins:45,fee:3400,rating:4.9,reviews:176,img:'images/drums.jpg',desc:'Teentaal to keherwa — bols, theka and layakari taught by a performing tabla artist, with accompaniment practice.',curr:['Hand position and basic bols (na, tin, ghe)','Teentaal, keherwa and dadra theka','Kayda, rela and tihai building','Accompanying vocal and harmonium','Solo performance preparation']},
{id:'drums',name:'Drums',cat:'Percussion',ages:'Age 8+',ageMin:8,mode:'Studio',mins:45,fee:4200,rating:4.8,reviews:154,img:'images/drums.jpg',desc:'Full drum-kit lessons in our sound-treated room — grooves, fills, reading charts and playing along to real tracks.',curr:['Grip, posture and rudiments','Rock, pop and funk grooves','Fills and dynamic control','Reading drum notation','Playing with a live band']},
{id:'keyboard',name:'Keyboard & Synthesizer',cat:'Keyboard',ages:'Age 6+',ageMin:6,mode:'Studio + Online',mins:45,fee:3900,rating:4.8,reviews:229,img:'images/studio.jpg',desc:'Modern keyboard skills — chords, styles, sequencing and arranging, from first melody to your own recorded track.',curr:['Melody playing with both hands','Chords and auto-accompaniment styles','Sight-reading and ear training','Recording and arranging basics','Stage keyboard performance']},
{id:'ukulele',name:'Ukulele',cat:'Strings',ages:'Age 5+',ageMin:5,mode:'Studio + Online',mins:30,fee:2600,rating:4.9,reviews:187,img:'images/guitar.jpg',desc:'The happiest first instrument — four strings, favourite songs in the first month, perfect for young beginners.',curr:['Holding, tuning and first chords','Strumming patterns for pop songs','Fingerpicking melodies','Singing while playing','Group ukulele circle']},
{id:'flute',name:'Flute & Bansuri',cat:'Wind',ages:'Age 8+',ageMin:8,mode:'Studio + Online',mins:45,fee:3500,rating:4.8,reviews:121,img:'images/flute.jpg',desc:'Bamboo bansuri and Western flute — embouchure, breath and the flowing phrases of Bangla folk and classical lines.',curr:['Embouchure and breath control','Sargam and gamaka ornamentation','Folk and Rabindra melodies','Raga-based improvisation','Duet and ensemble playing']},
{id:'theory',name:'Music Theory & Ear Training',cat:'Theory',ages:'Age 9+',ageMin:9,mode:'Online + Studio',mins:60,fee:3000,rating:4.9,reviews:143,img:'images/theory.jpg',desc:'The grammar behind the music — notation, scales, harmony and a trained ear, aligned with ABRSM theory grades.',curr:['Notation, rhythm and time signatures','Scales, intervals and key signatures','Chords and harmony basics','Aural training and dictation','ABRSM Grade 1–5 theory exams']},
{id:'kids',name:'Kids Music (Ages 4–7)',cat:'Kids',ages:'Age 4–7',ageMin:4,mode:'Studio',mins:30,fee:2800,rating:5.0,reviews:318,img:'images/kids.jpg',desc:'Singing games, rhythm play, movement and first instruments — a joyful foundation before choosing a main instrument.',curr:['Singing games and pitch matching','Rhythm, clapping and percussion play','Movement and musical storytelling','First keyboard and ukulele exploration','Parent showcase every term']}];
const TEACHERS=[
{id:'ananya',name:'Ananya Chowdhury',inst:'Piano',exp:12,rating:5.0,reviews:286,fee:4500,edu:'MMus Piano, Royal Academy of Music (London)',bio:'Concert pianist who has performed in Dhaka, Kolkata and London. Ananya turns shy beginners into confident recital performers and has guided 60+ students through ABRSM grades with distinction.',slots:['Sat 10:00 AM','Sat 12:00 PM','Sun 4:00 PM','Tue 5:00 PM','Thu 6:00 PM']},
{id:'rahim',name:'Rahim Uddin',inst:'Guitar',exp:10,rating:4.9,reviews:243,fee:3800,edu:'Diploma in Guitar, Dhaka University Music Dept.',bio:'Session guitarist for Bangla bands and film scores. Rahim teaches the songs students love while quietly building real technique — chords, fingerstyle and fretboard fluency.',slots:['Sat 3:00 PM','Sun 11:00 AM','Mon 6:00 PM','Wed 7:00 PM','Fri 4:00 PM']},
{id:'sharmila',name:'Sharmila Das',inst:'Vocals & Rabindra Sangeet',exp:15,rating:5.0,reviews:372,fee:3600,edu:'MA Music, Rabindra Bharati University',bio:'Rabindra Sangeet artist trained in Shantiniketan tradition. Sharmila teaches sur, notation and the emotion behind every line — her students regularly win national competitions.',slots:['Sat 9:00 AM','Sun 10:00 AM','Mon 4:00 PM','Wed 5:00 PM','Thu 4:00 PM']},
{id:'tanvir',name:'Tanvir Ahmed',inst:'Tabla',exp:14,rating:4.9,reviews:158,fee:3400,edu:'Trained under Ustad Zakir Hussain lineage gurus',bio:'Performing tabla artist accompanying classical vocalists across Bangladesh. Tanvir builds rock-solid laya with bols, kaydas and joyful accompaniment practice.',slots:['Sat 5:00 PM','Sun 6:00 PM','Tue 6:00 PM','Thu 7:00 PM']},
{id:'priya',name:'Priya Sarker',inst:'Violin',exp:9,rating:4.8,reviews:141,fee:4600,edu:'BMus Violin, University of Dhaka',bio:'Orchestral violinist and Suzuki-trained teacher. Priya makes intonation fun with listening games and duets from the very first month.',slots:['Sat 11:00 AM','Sun 3:00 PM','Mon 5:00 PM','Wed 4:00 PM']},
{id:'imran',name:'Imran Hossain',inst:'Drums',exp:8,rating:4.8,reviews:119,fee:4200,edu:'Drumscape Academy, Kolkata',bio:'Live drummer for rock and fusion bands. Imran teaches grooves you can use on stage — timing, fills, dynamics and reading charts like a pro.',slots:['Sat 4:00 PM','Sun 5:00 PM','Tue 7:00 PM','Fri 6:00 PM']},
{id:'farhana',name:'Farhana Islam',inst:'Harmonium',exp:11,rating:4.9,reviews:205,fee:3200,edu:'MA Music, Jahangirnagar University',bio:'Harmonium and vocal teacher beloved by parents. Farhana pairs notation reading with singing from day one, so students accompany themselves within months.',slots:['Sat 10:30 AM','Sun 12:00 PM','Mon 3:00 PM','Thu 5:00 PM']},
{id:'arjun',name:'Arjun Barua',inst:'Keyboard & Theory',exp:9,rating:4.9,reviews:167,fee:3900,edu:'ABRSM Grade 8 Theory & Piano',bio:'Keyboard arranger and theory specialist. Arjun connects chords, harmony and recording so students understand music, not just copy it.',slots:['Sat 1:00 PM','Sun 2:00 PM','Tue 4:00 PM','Wed 6:00 PM','Fri 3:00 PM']}];
const PLANS=[
{id:'starter',name:'Starter',monthly:2800,term:7560,pop:false,feats:['4 group lessons a month','30-minute lessons','Practice Room access','Term recital invitation','Monthly parent update']},
{id:'classic',name:'Classic',monthly:4500,term:12150,pop:true,feats:['4 one-to-one lessons a month','45-minute lessons','Free rescheduling up to 12h before','Practice Room + metronome tools','Recital performance slot','Progress report every term']},
{id:'virtuoso',name:'Virtuoso',monthly:7800,term:21060,pop:false,feats:['8 one-to-one lessons a month','60-minute lessons','Two instruments or theory add-on','Exam (ABRSM/Trinity) coaching','Priority recital & masterclass seats','Direct teacher messaging']}];
const EVENTS=[
{id:'winter-recital',title:'Winter Recital 2026',type:'Recital',date:'2026-12-27',time:'5:00 PM',venue:'MelodyHouse Concert Hall, Dhanmondi',price:0,img:'images/recital.jpg',desc:'Our term showcase — 42 students from Kids Music to Virtuoso piano perform for family and friends. Reserved seating for performers\u2019 families.'},
{id:'rabindra-evening',title:'Rabindra Sangeet Evening',type:'Concert',date:'2027-01-09',time:'6:30 PM',venue:'MelodyHouse Concert Hall, Dhanmondi',price:300,img:'images/score.jpg',desc:'Sharmila Das and senior vocal students present an evening of Tagore songs with harmonium and tabla accompaniment.'},
{id:'piano-masterclass',title:'Piano Masterclass with Ananya Chowdhury',type:'Masterclass',date:'2027-01-16',time:'11:00 AM',venue:'Studio A, MelodyHouse',price:800,img:'images/piano.jpg',desc:'Open masterclass on Chopin and Beethoven interpretation. Performer places for Grade 5+ students; observers welcome.'},
{id:'kids-showcase',title:'Kids Music Showcase',type:'Recital',date:'2027-01-23',time:'10:00 AM',venue:'MelodyHouse Concert Hall, Dhanmondi',price:0,img:'images/kids.jpg',desc:'Our youngest musicians (ages 4–7) sing, clap and play their first pieces. Grandparents especially welcome.'},
{id:'guitar-circle',title:'Acoustic Guitar Circle',type:'Workshop',date:'2027-01-30',time:'4:00 PM',venue:'Studio B, MelodyHouse',price:500,img:'images/guitar.jpg',desc:'Bring your guitar — chord-melody arrangements of Bangla classics, led by Rahim Uddin. All levels, capo provided.'},
{id:'tabla-lecture',title:'Tabla & Laya: Lecture & Performance',type:'Masterclass',date:'2027-02-06',time:'5:00 PM',venue:'MelodyHouse Concert Hall, Dhanmondi',price:400,img:'images/drums.jpg',desc:'Tanvir Ahmed performs teentaal kaydas and accompaniment art with live vocal and harmonium.'}];
function programCard(p){
  const favs=store.get('favPrograms',[]);
  return `<article class="card"><div class="photo"><img src="${p.img}" alt="${p.name} lessons at MelodyHouse">
  <button class="fav ${favs.includes(p.id)?'on':''}" onclick="toggleFavProgram('${p.id}',this)" title="Save program" aria-label="Save program">♥</button></div>
  <div class="body"><div class="row"><span class="badge">${p.cat}</span><span class="badge plum">${p.ages}</span><span class="badge plum">${p.mins} min</span></div>
  <h3>${p.name}</h3><p class="muted">${p.desc}</p>
  <div class="meta"><span>★ ${p.rating} (${p.reviews} reviews)</span><span>${p.mode}</span></div>
  <div class="row" style="margin-top:auto"><span class="price">${taka(p.fee)}<small>/month</small></span><span class="spacer"></span>
  <button class="btn small ghost" onclick="showCurriculum('${p.id}')">Curriculum</button>
  <a class="btn small" href="trial.html?program=${p.id}">Free trial</a></div></div></article>`;
}
function toggleFavProgram(id,btn){let f=store.get('favPrograms',[]);if(f.includes(id)){f=f.filter(x=>x!==id);btn&&btn.classList.remove('on');toast('Removed from favourites')}else{f.push(id);btn&&btn.classList.add('on');toast('Saved to favourites ♥')}store.set('favPrograms',f);if(window.refreshFavs)refreshFavs()}
function showCurriculum(id){const p=PROGRAMS.find(x=>x.id===id);if(!p)return;
  openModal(`<img class="head" src="${p.img}" alt="${p.name}"><h2>${p.name}</h2>
  <div class="row"><span class="badge">${p.cat}</span><span class="badge plum">${p.ages}</span><span class="badge plum">${p.mins}-minute lessons</span><span class="badge plum">${p.mode}</span></div>
  <p>${p.desc}</p><h3>What you will learn</h3><ul>${p.curr.map(c=>`<li>${c}</li>`).join('')}</ul>
  <p><strong>Tuition:</strong> ${taka(p.fee)}/month · ★ ${p.rating} from ${p.reviews} student reviews</p>
  <div class="row"><a class="btn" href="trial.html?program=${p.id}">Book a free trial</a><button class="btn ghost" onclick="closeModal()">Close</button></div>`)}
function initials(name){return name.split(' ').map(w=>w[0]).slice(0,2).join('')}
