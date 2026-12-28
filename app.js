'use strict';
const formID = '048057227cd97c4de8c8df75d2764044';
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = [
  ['Hey, you!', 'Can I see','the ','pics?', $('copy').textContent, 'me asking nicely','0 0', $('photo').getAttribute('aria-label')],
  ['Hear me out…','Just one','little ','peek?', 'I’ve checked my phone six times since I started writing this. Once was for the time. The other five were for you.', 'still very patient','100% 0','A very patient puppy resting his head on his paws'],
  ['Last try!', 'Pretty','','please?', 'I even got you a flower. He may have chewed the stem a little. I’d love to see your favorite shot, if you feel like sharing.', 'this is for you','0 100%','The puppy offering a red tulip']
];
const dots = [...document.querySelectorAll('.dots button')];
let slide=0, sound=false, ctx, attempts=0, pending=false, sent='';
function pop(pitch=400) {
  if(!sound || !ctx) return;
  const osc=ctx.createOscillator(), vol=ctx.createGain(), t=ctx.currentTime;
  osc.frequency.setValueAtTime(pitch,t);
  osc.frequency.exponentialRampToValueAtTime(pitch*1.85,t+.085);
  vol.gain.setValueAtTime(.08,t);
  vol.gain.exponentialRampToValueAtTime(.0001,t+.13);
  osc.connect(vol).connect(ctx.destination);
  osc.start(); osc.stop(t+.14);
}
$('sound').onclick=()=>{
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    sound=!sound;
    $('sound').setAttribute('aria-pressed',String(sound));
    $('sound').querySelector('span').textContent=sound?'Sound on':'Sound off';
    pop();
  } catch { $('sound').hidden=true; }
};
function home() {
  $('money').style.transform='';
  $('tease').textContent='';
}
function go(index) {
  home();
  slide=(index+slides.length)%slides.length;
  const info=slides[slide];
  ['eyebrow','line1','line2','accent','copy','caption'].forEach((id,i)=>$(id).textContent=info[i]);
  $('photo').style.backgroundPosition=info[6];
  $('photo').setAttribute('aria-label',info[7]);
  $('plead').firstElementChild.textContent=slide===2?'One more?':'Plead harder';
  dots.forEach((b,i)=>i===slide?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  if(!reduced.matches){
    $('print').animate([{transform:'rotate(-5deg) translate(-5%,-4%)',opacity:.5},{transform:'rotate(7deg)'},{transform:'rotate(6deg)'}],{duration:340,easing:'ease-out'});
    document.querySelector('.message').animate([{opacity:.3,translate:'0 6px'},{opacity:1,translate:'0'}],{duration:240});
  }
  pop(275+slide*85);
}
dots.forEach((b,i)=>b.onclick=()=>go(i));
$('prev').onclick=()=>go(slide-1);
$('next').onclick=$('plead').onclick=()=>go(slide+1);
let startX,swiped=false;
$('print').onpointerdown=e=>{startX=e.clientX;swiped=false;};
$('print').onpointerup=e=>{
  if(Math.abs(e.clientX-startX)>35){swiped=true;go(slide+(e.clientX<startX?1:-1));}
};
$('print').onclick=e=>{if(!swiped || !e.detail) go(slide+1);swiped=false;};
document.addEventListener('keydown',e=>{
  if($('modal').open)return;
  if(e.key==='ArrowRight')go(slide+1);
  if(e.key==='ArrowLeft')go(slide-1);
});
function show(title,detail,request=false){
  home();
  $('title').textContent=title;
  $('detail').textContent=detail;
  $('request').hidden=!request;
  $('done').hidden=request;
  if(!$('modal').open) $('modal').showModal();
  (request?$('amount'):$('done')).focus({preventScroll:true});
}
$('done').onclick=$('close').onclick=()=>$('modal').close();
$('yes').onclick=()=>{
  pop(640);
  show('You’re the best!', 'Send your favorites in the chat where I sent you this link. I’ll be over here trying to act normal.');
  if(reduced.matches)return;
  for(let i=0;i<25;i++){
    const h=document.createElement('span');
    h.textContent=i%3?'♥':'✦';
    h.setAttribute('aria-hidden','true');
    h.style.cssText='position:absolute;pointer-events:none;left:48%;top:24%;font-size:24px;color:' + ['#f34838','#ffb629','#ff8295'][i%3];
    $('modal').append(h);
    h.animate([{transform:'scale(0)'},{opacity:1,offset:.35},{transform:'translate('+ (Math.random()-.5)*420 +'px,'+ (Math.random()-.45)*420 +'px) rotate('+Math.random()*180+'deg)',opacity:0}],{duration:950,delay:Math.random()*200,fill:'both'}).onfinish=()=>h.remove();
  }
};
const money=$('money');
money.onclick=e=>{
  pop(210);
  if(sent) return show('Request sent!',sent);
  if(attempts<2 && e.detail && !reduced.matches){
    const a=$('yes').getBoundingClientRect(), b=money.parentElement.getBoundingClientRect();
    const dx=attempts===0?a.left-b.left:Math.min(innerWidth-b.right-12,44);
    const step=b.height+19;
    const dy=b.bottom+step<innerHeight-9?step:-step;
    money.style.transform='translate('+dx+'px,'+dy+'px) rotate('+(attempts?5:-6)+'deg)';
    $('tease').textContent=attempts++?'Fine, you win!':'Nice try!';
    return;
  }
  attempts=2;
  show('Name your price',formID?'I knew this puppy needed a budget. This emails Jon your request. No money changes hands.':'I knew this puppy needed a budget. Copy your request and send it to Jon in your chat.',true);
};
window.addEventListener('resize',home);
const amount=$('amount');
amount.oninput=()=>{amount.setCustomValidity('');$('notice').textContent='';$('copyInstead').hidden=true;};
for(const b of document.querySelectorAll('.prices button')){
  b.onclick=()=>{amount.value=b.textContent.slice(1);amount.oninput();pop(385);};
}
async function copyRequest(message,prefix){
  try{
    await navigator.clipboard.writeText(message);
    $('notice').textContent=prefix+'Copied! Paste it into your chat with Jon.';
  }catch{
    $('notice').textContent=prefix+'Copy this into your chat with Jon — '+message;
  }
}
if(!formID)$('send').textContent='Copy my request';
$('request').onsubmit=async e=>{
  e.preventDefault();
  if(pending||sent)return;
  const value=amount.value.trim().replace(',','.');
  if(!/^(?:\d{1,7}(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) || Number(value)<=0){
    amount.setCustomValidity('Enter a positive dollar amount with up to two decimal places.');
    amount.reportValidity();return;
  }
  const price=Number(value).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const message='Jon, my official photography fee is '+price+'. The puppy tried his best.';
  if(!formID)return copyRequest(message,'');
  pending=true;
  $('copyInstead').hidden=true;
  $('send').textContent='Sending…';
  $('notice').textContent='';
  for(const field of $('request').elements)field.disabled=true;
  const controller=new AbortController();
  function allowCopy(){
    $('copyInstead').hidden=false;
    $('copyInstead').disabled=false;
    $('copyInstead').onclick=()=>copyRequest(message,'');
  }
  const slow=setTimeout(()=>{
    $('notice').textContent='Email is taking a while. You can copy the request for chat while you wait.';
    allowCopy();
  },6500);
  const timer=setTimeout(()=>controller.abort(),128000);
  try{
    const data=new URLSearchParams();
    data.set('_subject','Pretty Please! Photo request for '+price);
    data.set('Amount',price);
    data.set('message',message);
    const response=await fetch('https://formsubmit.co/ajax/'+formID,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
    if(!response.ok)throw new Error('Email service error '+response.status);
    const result=await response.json();
    if(/activat|confirm your email/i.test(result.message||''))throw new Error('Inbox verification required');
    if(String(result.success)!=='true')throw new Error('Request declined');
    sent='Your '+price+' request is on its way to Jon. His very small accountant will review it shortly.';
    if($('modal').open&&!$('request').hidden){pop(690);show('Request sent!',sent);}
  }catch(error){
    const reason=error.name==='AbortError'?'Email timed out':error.name==='TypeError'?'Connection interrupted':error.name==='SyntaxError'?'Unexpected email response':error.message;
    $('notice').textContent=reason+'. Delivery unconfirmed. You can send your request in chat instead.';
    allowCopy();
  }finally{
    clearTimeout(slow);
    clearTimeout(timer);pending=false;
    for(const field of $('request').elements)field.disabled=false;
    $('send').textContent='Email my request';
  }
};
