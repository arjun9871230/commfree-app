(()=>{
const C=window.COMMFREE||{},sb=supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const one=x=>Array.isArray(x)?x[0]:x,mail=m=>m+'@'+C.LOGIN_DOMAIN,okMobile=m=>/^[0-9]{10}$/.test(m);
const pad=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const fmt=d=>d?new Date(String(d).length===10?d+'T00:00:00':d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'-';
const rupee=n=>n==null?'Not set':'₹'+Number(n).toLocaleString('en-IN');
let me=null,dd=null,S={},chan=null,poll=null;
function toast(t,bad){const e=$('#toast');e.textContent=t;e.style.background=bad?'#991B1B':'#0C2A43';e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3800)}
const nice=e=>{const m=(e&&e.message)||String(e);return /Daily trip limit/.test(m)?"You have reached today's trip limit. Please try again tomorrow.":/Daily chat limit/.test(m)?"You have reached today's limit for starting new chats.":/Not allowed/.test(m)?'This is not allowed right now.':/fetch|network/i.test(m)?'No internet connection. Please try again.':m};
const fail=e=>toast(nice(e),1);
const go=h=>{location.hash='#/'+h};
function stopLive(){if(chan){sb.removeChannel(chan);chan=null}clearInterval(poll);poll=null}

// ---------- sign up / log in ----------
function authView(mode,note){stopLive();me=null;mode=mode||'login';let role='customer';
 $('#app').innerHTML=`<div class="hd" style="padding-top:60px"><h1 style="font-size:32px">Commfree</h1><div class="mu">Connect directly with trusted drivers for your journeys.</div></div>
 <div class="card"><div class="row2"><button class="bt ${mode==='login'?'':'gh'}" id="tl">Log in</button><button class="bt ${mode==='signup'?'':'gh'}" id="ts">Sign up</button></div>${note?`<p class="mu" style="margin:10px 0 0">${esc(note)}</p>`:''}</div>
 <div class="card">${mode==='signup'?`<label>Create your account as</label><div class="row2" style="margin:6px 0 12px"><button class="bt" id="rc">Customer</button><button class="bt gh" id="rd">Driver</button></div><label for="n">Full name</label><input id="n" autocomplete="name">`:''}
 <label for="m">Mobile number</label><input id="m" inputmode="numeric" maxlength="10" autocomplete="username" placeholder="10-digit number">
 <label for="p">Password</label><input id="p" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" placeholder="${mode==='signup'?'At least 8 characters':''}">
 ${mode==='signup'?`<label for="p2">Confirm password</label><input id="p2" type="password" autocomplete="new-password"><label style="font-weight:400;color:#4B6478"><input type="checkbox" id="tc">I agree to the Terms of Service and Privacy Policy</label>`:''}
 <button class="bt" id="go" style="width:100%;margin-top:10px">${mode==='login'?'Log in':'Create account'}</button>${mode==='login'?'<p class="mu" style="margin-bottom:0">Forgot your password? Message the Commfree team on WhatsApp and we will send you a reset link.</p>':''}</div>`;
 $('#tl').onclick=()=>authView('login');$('#ts').onclick=()=>authView('signup');
 if(mode==='signup'){const sel=r=>{role=r;$('#rc').className='bt'+(r==='customer'?'':' gh');$('#rd').className='bt'+(r==='driver'?'':' gh')};$('#rc').onclick=()=>sel('customer');$('#rd').onclick=()=>sel('driver')}
 const submit=async()=>{const m=$('#m').value.trim(),p=$('#p').value;if(!okMobile(m))return toast('Enter a valid 10-digit mobile number',1);
  $('#go').disabled=true;try{
  if(mode==='signup'){const n=$('#n').value.trim();if(!n)return toast('Enter your full name',1);if(p.length<8)return toast('Password must be at least 8 characters',1);
   if(p!==$('#p2').value)return toast('The two passwords do not match',1);if(!$('#tc').checked)return toast('Please accept the terms to continue',1);
   const{data,error}=await sb.auth.signUp({email:mail(m),password:p,options:{data:{full_name:n,role}}});
   if(error)return toast(/already|registered/i.test(error.message)?'This mobile number already has an account. Please log in.':nice(error),1);
   if(!data.session){const r=await sb.auth.signInWithPassword({email:mail(m),password:p});if(r.error)return toast('Your account was created but you could not be logged in. Please contact the Commfree team.',1)}}
  else{const{error}=await sb.auth.signInWithPassword({email:mail(m),password:p});if(error)return toast('Wrong mobile number or password',1)}
  load()}finally{const g=$('#go');if(g)g.disabled=false}};
 $('#go').onclick=submit;$('#p').onkeydown=e=>{if(e.key==='Enter'&&mode==='login')submit()}}
function plain(t,m){stopLive();$('#app').innerHTML=`<div class="hd" style="padding-top:60px"><h1>${esc(t)}</h1></div><div class="card"><p>${esc(m)}</p><button class="bt" id="lo" style="width:100%">Log out</button></div>`;$('#lo').onclick=async()=>{await sb.auth.signOut();authView()}}
async function load(){const{data:{user}}=await sb.auth.getUser();if(!user)return authView();
 const{data:p,error}=await sb.from('profiles').select('id,role,full_name,city,blocked').eq('id',user.id).maybeSingle();
 if(error||!p)return authView('login','Could not load your account. Please try again.');
 me=p;dd=null;if(p.blocked)return plain('Account blocked','Your account has been blocked. Please contact the Commfree team on WhatsApp.');
 if(['admin','subadmin'].includes(p.role))return plain('Staff account','Please use the admin panel on the website to manage Commfree.');
 const[{data:st},dr]=await Promise.all([sb.from('app_settings').select('key,value'),p.role==='driver'?sb.from('driver_details').select('*').eq('user_id',p.id).maybeSingle():Promise.resolve({})]);
 S=Object.fromEntries((st||[]).map(r=>[r.key,r.value]));dd=dr.data||null;
 if(!location.hash||location.hash==='#/')go('home');else route()}
const NAV={customer:[['home','Find drivers'],['trips','My trips'],['chats','Chats'],['profile','Profile']],driver:[['home','Home'],['trips','Trips'],['avail','Availability'],['chats','Chats'],['profile','Profile']]};
function page(title,sub,active,html){$('#app').innerHTML=`<div class="hd"><h1>${esc(title)}</h1>${sub?`<div class="mu">${esc(sub)}</div>`:''}</div><div id="c" style="flex:1">${html}</div><nav class="nv">${NAV[me.role].map(n=>`<a href="#/${n[0]}" class="${n[0]===active?'on':''}">${n[1]}</a>`).join('')}</nav>`}
const R={};
function route(){if(!me)return;stopLive();const[,r,a]=(location.hash||'#/home').split('/');(R[r]||R.home)(a)}
window.addEventListener('hashchange',route);

// ---------- helpers for chat and call ----------
async function conv(uid){const{data,error}=await sb.rpc('start_conversation',{p_other:uid});if(error)throw error;return data}
async function callConv(id){const{data,error}=await sb.rpc('get_contact_mobile',{p_conversation:id});if(error)throw error;window.__lastTel=data;location.href='tel:'+data}
function contacts(){$('#c').addEventListener('click',async e=>{const b=e.target.closest('[data-chat],[data-call]');if(!b)return;b.disabled=true;
 try{if(b.dataset.chat)go('chat/'+await conv(b.dataset.chat));else await callConv(await conv(b.dataset.call))}catch(x){fail(x)}b.disabled=false})}
const btns=u=>`<div class="row2" style="margin-top:10px"><button class="bt" data-chat="${u}">Chat</button><button class="bt gh" data-call="${u}">Call</button></div>`;
const dstate=d=>!d?'pending':d.verification==='pending'?'pending':d.verification==='rejected'?'rejected':!d.active_until?'awaiting':new Date(d.active_until)>new Date()?(d.is_trial?'trial':'active'):'expired';
const isActive=()=>['trial','active'].includes(dstate(dd));
const locked=t=>`<div class="card"><span class="tg">Not active yet</span><p>${t}</p><a class="bt" href="#/home" style="width:100%">Go to home</a></div>`;
const waLink=t=>C.ADMIN_WHATSAPP?`https://wa.me/91${C.ADMIN_WHATSAPP}?text=${encodeURIComponent(t)}`:null;

// ---------- home ----------
R.home=()=>me.role==='driver'?driverHome():findDrivers();
function driverHome(){const s=dstate(dd),code=dd?dd.driver_code:'',docs=(S.required_documents||[]).join(', ');
 const send=waLink(`Hello Commfree, my Driver ID is ${code}. I am sending my documents for verification.`);
 const sendBtn=send?`<a class="bt" href="${send}" target="_blank" rel="noopener" style="width:100%;margin-top:6px">Send documents on WhatsApp</a>`:'';
 const days=dd&&dd.active_until?Math.max(0,Math.ceil((new Date(dd.active_until)-new Date())/864e5)):0;
 const idCard=`<div class="card"><div class="mu">Your Driver ID</div><div class="big">${esc(code)}</div></div>`;
 const admin=`<button class="bt gh" id="ca" style="width:100%">Chat with the admin team</button>`;
 const body={pending:`${idCard}<div class="card"><span class="tg">Documents pending</span><p>To get verified, send these documents to our team on WhatsApp: <b>${esc(docs)}</b>. Write your Driver ID in the message.</p>${sendBtn}</div>`,
  rejected:`${idCard}<div class="card"><span class="tg no">Documents rejected</span><p>${esc(dd&&dd.reject_reason)}</p><p class="mu">Please fix this and send your documents again.</p>${sendBtn}</div>`,
  awaiting:`${idCard}<div class="card"><span class="tg">Awaiting activation</span><p><b>Your documents are verified.</b> Your account will be activated by the Commfree team shortly.</p></div>`,
  expired:`${idCard}<div class="card"><span class="tg no">Plan ended</span><p>Your plan ended on ${fmt(dd&&dd.active_until)}. Contact the Commfree team to renew.</p></div>`,
  trial:`${idCard}<div class="card"><span class="tg ok">Free trial active</span><p>Valid until <b>${fmt(dd&&dd.active_until)}</b> (${days} days left).</p><a class="bt" href="#/trips" style="width:100%">See customer trips</a></div>`,
  active:`${idCard}<div class="card"><span class="tg ok">Active</span><p>Valid until <b>${fmt(dd&&dd.active_until)}</b> (${days} days left).</p><a class="bt" href="#/trips" style="width:100%">See customer trips</a></div>`}[s];
 page('Home','Welcome, '+me.full_name,'home',body+`<div class="card">${admin}</div>`);$('#ca').onclick=openAdminChat}
async function openAdminChat(){try{const{data,error}=await sb.rpc('start_admin_chat');if(error)throw error;go('chat/'+data)}catch(e){fail(e)}}
async function findDrivers(){page('Find a driver','Welcome, '+me.full_name,'home',`<div class="card"><label for="d">Where do you want to go?</label><input id="d" placeholder="e.g. Agra"><label for="dt">Travel date (optional)</label><input id="dt" type="date" min="${today()}"><button class="bt" id="go" style="width:100%">Search</button></div><div id="res"></div>`);contacts();
 let off=0,dest='',date='';
 const run=async more=>{if(!more){off=0;$('#res').innerHTML='<p class="mu pad">Searching...</p>'}
  const{data,error}=await sb.rpc('search_drivers',{p_destination:dest||null,p_date:date||null,p_limit:20,p_offset:off});if(error)return fail(error);
  const h=data.map(x=>`<div class="card"><div class="item" style="padding:0;border:0"><b>${esc(x.driver_name)}</b><span class="tg ok">Verified</span></div><div class="mu" style="margin-top:4px">Based in ${esc(x.home_city)}<br>Goes to: ${esc((x.destinations||[]).join(', ')||'-')}<br>Available ${fmt(x.available_from)} to ${fmt(x.available_until)}</div>${btns(x.driver_id)}</div>`).join('');
  const old=$('#more');if(old)old.remove();
  if(!more)$('#res').innerHTML=h||'<p class="mu pad">No drivers found. Try another place or date.</p>';else $('#res').insertAdjacentHTML('beforeend',h);
  off+=data.length;if(data.length===20)$('#res').insertAdjacentHTML('beforeend','<div class="card" id="more"><button class="bt gh" style="width:100%">Show more</button></div>'),$('#more button').onclick=()=>run(true)};
 $('#go').onclick=()=>{dest=$('#d').value.trim();date=$('#dt').value;run(false)};run(false)}

// ---------- trips ----------
R.trips=()=>me.role==='driver'?customerTrips():myTrips();
async function myTrips(){const{data,error}=await sb.from('customer_trips').select('*').eq('customer_id',me.id).order('travel_date',{ascending:false}).limit(50);if(error)return fail(error);
 page('My trips','Drivers can see your trips and contact you','trips',`<div class="card"><a class="bt" href="#/post" style="width:100%">Post a new trip</a></div><div class="card">${data.map(t=>`<div class="item"><div><b>${esc(t.from_city)} to ${esc(t.to_city)}</b><div class="mu">${fmt(t.travel_date)} · ${t.passengers} passenger${t.passengers>1?'s':''} · ${rupee(t.budget_inr)}${t.notes?'<br>'+esc(t.notes):''}</div></div><button class="bt gh" data-del="${t.id}">Delete</button></div>`).join('')||'<p class="mu">You have not posted any trips yet.</p>'}</div>`);
 $('#c').onclick=async e=>{const b=e.target.closest('[data-del]');if(!b||!confirm('Delete this trip?'))return;const{error}=await sb.from('customer_trips').delete().eq('id',b.dataset.del);error?fail(error):R.trips()}}
R.post=()=>{if(me.role!=='customer')return go('home');
 page('Post a new trip','Active drivers can see it and contact you','trips',`<div class="card"><label for="f">From</label><input id="f"><label for="t">To</label><input id="t"><label for="d">Travel date</label><input id="d" type="date" min="${today()}"><label for="p">Passengers</label><input id="p" type="number" min="1" value="1"><label for="b">Budget (₹)</label><input id="b" type="number" min="0" inputmode="numeric"><label for="nt">Notes (optional)</label><textarea id="nt"></textarea><div class="row2"><button class="bt" id="sv">Post trip</button><a class="bt gh" href="#/trips">Cancel</a></div></div>`);
 $('#sv').onclick=async()=>{const f=$('#f').value.trim(),t=$('#t').value.trim(),d=$('#d').value,p=+$('#p').value,b=$('#b').value;if(!f||!t||!d||!(p>=1))return toast('Fill in from, to, date and passengers',1);
  $('#sv').disabled=true;const{error}=await sb.from('customer_trips').insert({customer_id:me.id,from_city:f,to_city:t,travel_date:d,passengers:p,budget_inr:b===''?null:+b,notes:$('#nt').value.trim()||null});$('#sv').disabled=false;
  if(error)return fail(error);toast('Trip posted');go('trips')}};
async function customerTrips(){if(!isActive())return page('Customer trips','','trips',locked('Customer trips become visible once your account is verified and active.'));
 page('Customer trips','Contact customers who need a driver','trips',`<div class="card"><label for="q">Filter by destination</label><input id="q" placeholder="e.g. Jaipur"></div><div id="res"></div>`);contacts();
 const run=async()=>{const q=$('#q').value.trim();let r=sb.from('customer_trips').select('id,from_city,to_city,travel_date,passengers,budget_inr,notes,customer_id,profiles(full_name)').gte('travel_date',today()).order('travel_date').limit(30);if(q)r=r.ilike('to_city','%'+q+'%');
  const{data,error}=await r;if(error)return fail(error);
  $('#res').innerHTML=data.map(t=>`<div class="card"><b>${esc(t.from_city)} to ${esc(t.to_city)}</b><div class="mu">${fmt(t.travel_date)} · ${t.passengers} passenger${t.passengers>1?'s':''} · ${rupee(t.budget_inr)}<br>${esc((one(t.profiles)||{}).full_name)}${t.notes?'<br>'+esc(t.notes):''}</div>${btns(t.customer_id)}</div>`).join('')||'<p class="mu pad">No trips found.</p>'};
 $('#q').oninput=()=>{clearTimeout(run.t);run.t=setTimeout(run,350)};run()}

// ---------- driver availability ----------
R.avail=async()=>{if(me.role!=='driver')return go('home');if(!isActive())return page('Availability','','avail',locked('You can list where you are available once your account is verified and active.'));
 const{data,error}=await sb.from('driver_availability').select('*').eq('driver_id',me.id).order('available_from',{ascending:false}).limit(30);if(error)return fail(error);
 page('Availability','Customers see where and when you can travel','avail',`<div class="card"><label for="h">Home city</label><input id="h" value="${esc(me.city||'')}"><label for="ds">Places you can go to (separate with commas)</label><input id="ds" placeholder="Agra, Jaipur, Haridwar"><label for="fr">Available from</label><input id="fr" type="date" min="${today()}"><label for="un">Available until</label><input id="un" type="date" min="${today()}"><button class="bt" id="sv" style="width:100%">Save availability</button></div><div class="card"><b>Your availability</b>${data.map(a=>`<div class="item"><div>${esc(a.home_city)}: ${esc(a.destinations.join(', '))}<div class="mu">${fmt(a.available_from)} to ${fmt(a.available_until)}</div></div><button class="bt gh" data-del="${a.id}">Remove</button></div>`).join('')||'<p class="mu">Nothing listed yet.</p>'}</div>`);
 $('#sv').onclick=async()=>{const h=$('#h').value.trim(),ds=$('#ds').value.split(',').map(x=>x.trim()).filter(Boolean),fr=$('#fr').value,un=$('#un').value;if(!h||!ds.length||!fr||!un)return toast('Fill in all the fields',1);if(un<fr)return toast('"Until" cannot be before "from"',1);
  const{error}=await sb.from('driver_availability').insert({driver_id:me.id,home_city:h,destinations:ds,available_from:fr,available_until:un});error?fail(error):(toast('Saved'),R.avail())};
 $('#c').onclick=async e=>{const b=e.target.closest('[data-del]');if(!b)return;const{error}=await sb.from('driver_availability').delete().eq('id',b.dataset.del);error?fail(error):R.avail()}};

// ---------- chats ----------
R.chats=async()=>{const{data,error}=await sb.from('conversations').select('id,kind,created_at,driver:profiles!driver_id(full_name),customer:profiles!customer_id(full_name)').order('created_at',{ascending:false}).limit(50);if(error)return fail(error);
 const nm=c=>c.kind==='admin'?'Commfree team':me.role==='driver'?((one(c.customer)||{}).full_name||'Customer'):((one(c.driver)||{}).full_name||'Driver');
 page('Chats',`Messages are deleted after ${S.chat_delete_days||7} days`,'chats',`${me.role==='driver'?'<div class="card"><button class="bt gh" id="ca" style="width:100%">Chat with the admin team</button></div>':''}<div class="card">${data.map(c=>`<a class="item" href="#/chat/${c.id}" style="text-decoration:none;color:inherit"><b>${esc(nm(c))}</b><span class="mu">${fmt(c.created_at)}</span></a>`).join('')||'<p class="mu">No chats yet. Start one from a driver or trip.</p>'}</div>`);
 const ca=$('#ca');if(ca)ca.onclick=openAdminChat};
R.chat=async id=>{const{data:cv,error}=await sb.from('conversations').select('id,kind,driver_id,customer_id,driver:profiles!driver_id(full_name),customer:profiles!customer_id(full_name)').eq('id',id).maybeSingle();if(error||!cv)return go('chats');
 const other=me.role==='driver'?cv.customer_id:cv.driver_id,name=cv.kind==='admin'?'Commfree team':me.role==='driver'?((one(cv.customer)||{}).full_name||'Customer'):((one(cv.driver)||{}).full_name||'Driver');
 $('#app').innerHTML=`<div class="hd chat"><a class="back" href="#/chats">‹</a><div style="flex:1"><h1>${esc(name)}</h1><div class="mu">Messages are deleted after ${S.chat_delete_days||7} days</div></div>${cv.kind==='driver_customer'?'<button class="bt w" id="call">Call</button><button class="bt w" id="rep">Report</button>':''}</div><div class="ml" id="ml"></div><div id="rbox"></div><div class="send"><input id="mi" placeholder="Type a message" autocomplete="off"><button class="bt" id="sd">Send</button></div>`;
 const seen=new Set();let last=0,rt=false;
 const add=m=>{if(seen.has(m.id))return;seen.add(m.id);last=Math.max(last,m.id);const d=document.createElement('div');d.className='msg'+(m.sender_id===me.id?' me':'');d.textContent=m.body;const l=$('#ml');if(l){l.appendChild(d);l.scrollTop=l.scrollHeight}};
 const{data:ms}=await sb.from('messages').select('id,sender_id,body').eq('conversation_id',id).order('id').limit(300);(ms||[]).forEach(add);
 chan=sb.channel('m'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'conversation_id=eq.'+id},p=>add(p.new)).subscribe(s=>{rt=s==='SUBSCRIBED'});
 poll=setInterval(async()=>{if(rt)return;const{data}=await sb.from('messages').select('id,sender_id,body').eq('conversation_id',id).gt('id',last).order('id');(data||[]).forEach(add)},C.POLL_MS||8000);
 const send=async()=>{const b=$('#mi').value.trim();if(!b)return;$('#mi').value='';const{data,error}=await sb.from('messages').insert({conversation_id:id,sender_id:me.id,body:b}).select('id,sender_id,body').single();if(error){$('#mi').value=b;return fail(error)}add(data)};
 $('#sd').onclick=send;$('#mi').onkeydown=e=>{if(e.key==='Enter')send()};
 if($('#call'))$('#call').onclick=async()=>{try{await callConv(id)}catch(e){fail(e)}};
 if($('#rep'))$('#rep').onclick=()=>{$('#rbox').innerHTML='<div class="card"><label for="rr">Why are you reporting this person?</label><textarea id="rr"></textarea><div class="row2"><button class="bt" id="rs">Send report</button><button class="bt gh" id="rc">Cancel</button></div></div>';$('#rc').onclick=()=>$('#rbox').innerHTML='';
  $('#rs').onclick=async()=>{const r=$('#rr').value.trim();if(!r)return toast('Please write a reason',1);const{error}=await sb.from('reports').insert({reporter_id:me.id,reported_id:other,reason:r});if(error)return fail(error);$('#rbox').innerHTML='';toast('Report sent to the Commfree team')}}};

// ---------- profile ----------
R.profile=()=>{page('Profile',me.role==='driver'?'Driver':'Customer','profile',`<div class="card"><label for="n">Full name</label><input id="n" value="${esc(me.full_name)}"><label for="c2">City</label><input id="c2" value="${esc(me.city||'')}"><button class="bt" id="sv" style="width:100%">Save details</button></div><div class="card"><b>Change password</b><label for="p1">New password</label><input id="p1" type="password" autocomplete="new-password"><label for="p2">Type it again</label><input id="p2" type="password" autocomplete="new-password"><button class="bt gh" id="cp" style="width:100%">Change password</button></div><div class="card"><button class="bt gh" id="lo" style="width:100%">Log out</button></div>`);
 $('#sv').onclick=async()=>{const n=$('#n').value.trim();if(!n)return toast('Enter your name',1);const{error}=await sb.rpc('update_my_profile',{p_full_name:n,p_city:$('#c2').value});if(error)return fail(error);me.full_name=n;me.city=$('#c2').value.trim()||null;toast('Saved')};
 $('#cp').onclick=async()=>{const a=$('#p1').value;if(a.length<8)return toast('Password must be at least 8 characters',1);if(a!==$('#p2').value)return toast('The two passwords do not match',1);const{error}=await sb.auth.updateUser({password:a});if(error)return fail(error);$('#p1').value=$('#p2').value='';toast('Password changed')};
 $('#lo').onclick=async()=>{await sb.auth.signOut();location.hash='';authView()}};

(async()=>{const{data}=await sb.auth.getSession();data.session?load():authView()})();
})();
