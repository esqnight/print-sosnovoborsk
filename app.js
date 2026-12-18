'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const frames=['fan','cards','books'],titles=['Палитра печати','Визитки','Каталоги'];
let active=0,uploaded=false;
const front=$('#front'),hero=$('.mast'),shine=$('#shine'),light=shine.getContext('2d');
const gradient=light.createRadialGradient(910,240,0,910,240,375);
gradient.addColorStop(0,'#fff5dc14');gradient.addColorStop(1,'#ffffff00');
light.fillStyle=gradient;light.fillRect(0,0,1200,650);
function rotate(step){
 active=(active+step+frames.length)%frames.length;
 front.src='media/'+frames[active]+'.webp';front.alt=titles[active];
 $('#number').textContent='0'+(active+1)+' / 03';$('#legend').textContent=titles[active];
 if(motion)front.animate([{opacity:.34},{opacity:1}],{duration:320});
}
$('#prev').onclick=()=>rotate(-1);$('#next').onclick=()=>rotate(1);
if(motion){
 let x=0,y=0,tx=0,ty=0,frame=0;
 function move(){
 x+=(tx-x)*.1;y+=(ty-y)*.1;
 front.style.transform='translate3d('+x+'px,'+y+'px,0) scale(1.025)';
 shine.style.transform='translate('+(-x*3)+'px,'+(-y*3)+'px)';
 frame=Math.abs(tx-x)+Math.abs(ty-y)>.025?requestAnimationFrame(move):0;
 }
 function point(a,b){tx=a;ty=b;if(!frame)move()}
 hero.onpointermove=e=>{if(e.pointerType==='mouse'){const r=hero.getBoundingClientRect();point(((e.clientX-r.left)/r.width-.5)*15,((e.clientY-r.top)/r.height-.5)*10)}};
 hero.onpointerleave=()=>point(0,0);
}
const canvas=$('#photo'),ctx=canvas.getContext('2d'),format=$('#format'),zoom=$('#zoom'),file=$('#file');
let src=null,landscape=false,cover=false,x=0,y=0,drag=null,rev=0;
function dimensions(){
 const pair=format.value.split(' × ').map(Number);
 return landscape?pair.reverse():pair;
}
function geometry(w,h,a,b,fill,z){
 const scale=(fill?Math.max:Math.min)(a/w,b/h)*z;
 return {dx:w*scale,dy:h*scale,ppi:Math.round(2.54/scale)};
}
function paint(){
 if(!src)return;
 const [a,b]=dimensions(),k=1200/Math.max(a,b);
 canvas.width=Math.round(a*k);canvas.height=Math.round(b*k);
 const {dx,dy,ppi}=geometry(src.naturalWidth,src.naturalHeight,a,b,cover,Number(zoom.value)/100);
 const clamp=(v,bound)=>Math.min(bound,Math.max(-bound,v));
 x=clamp(x,Math.max(0,(dx/a-1)/2));y=clamp(y,Math.max(0,(dy/b-1)/2));
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(src,((a-dx)/2+x*a)*k,((b-dy)/2+y*b)*k,dx*k,dy*k);
 $('#dims').textContent=a+' × '+b+' см · '+(uploaded?src.naturalWidth+' × '+src.naturalHeight+' px':'образец');
 $('#quality').textContent=uploaded?ppi+' PPI · '+(ppi>=300?'Хорошая детализация по числу пикселей.':ppi>=180?'Проверьте мелкие детали перед печатью.':'Для большей чёткости попробуйте меньший формат.'):'Загрузите свой снимок для оценки разрешения.';
}
function reset(){x=y=0;zoom.value=100;paint()}
function load(url,real){
 const img=new Image(),id=++rev;
 img.onload=()=>{
 if(real)URL.revokeObjectURL(url);
 if(id!==rev)return;
 src=img;uploaded=real;landscape=img.naturalWidth>img.naturalHeight;
 $('#privacy').textContent=real?'Фото открыто на этом устройстве. На сервер оно не отправляется.':'JPG, PNG или WebP. Изображение остаётся на устройстве.';
 mode(false);
 };
 img.onerror=()=>{if(real)URL.revokeObjectURL(url);if(id===rev)$('#privacy').textContent='Не удалось открыть изображение. Выберите другой файл.'};
 img.src=url;
}
function sample(){file.value='';load('media/sample.webp',false)}
mode(false);sample();$('#sample').onclick=sample;
file.onchange=()=>{
 const f=file.files[0];if(!f)return;
 if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>40*1024*1024){$('#privacy').textContent='Выберите JPG, PNG или WebP до 40 МБ.';return}
 load(URL.createObjectURL(f),true);
};
function mode(fill){
 cover=fill;$('#fill').setAttribute('aria-pressed',String(fill));$('#fit').setAttribute('aria-pressed',String(!fill));zoom.disabled=!fill;zoom.parentElement.hidden=!fill;reset();
}
$('#fill').onclick=()=>mode(true);$('#fit').onclick=()=>mode(false);
$('#turn').onclick=()=>{landscape=!landscape;reset()};format.onchange=reset;zoom.oninput=paint;
canvas.onpointerdown=e=>{if(!cover||drag)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}};
canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const r=canvas.getBoundingClientRect();x+=(e.clientX-drag.x)/r.width;y+=(e.clientY-drag.y)/r.height;drag.x=e.clientX;drag.y=e.clientY;paint()};
canvas.onlostpointercapture=()=>drag=null;
canvas.onkeydown=e=>{if(!cover||!e.key.startsWith('Arrow'))return;e.preventDefault();x+=e.key==='ArrowRight'?.02:e.key==='ArrowLeft'?-.02:0;y+=e.key==='ArrowDown'?.02:e.key==='ArrowUp'?-.02:0;paint()};
const categories=[['Фотопечать','Фотохолст','Постер'],['Визитки','Листовки','Буклеты'],['Кружки','Печать на одежде','Сувениры'],['Вывеска','Баннер','Табличка','Наклейки']];
function add(index=-1,size=''){
 const first=$('.item');
 if(first&&!first.querySelector('select').value&&index>=0){
 first.querySelector('select').value=categories[index][0];first.querySelector('.size').value=size;return;
 }
 const el=document.createElement('div');el.className='item';
 el.innerHTML='<label>Продукция<select required><option value="">Выберите</option></select></label><label>Шт.<input type="number" required min="1" value="1"></label><button aria-label="Удалить позицию">×</button><label>Размер или формат<input class="size" maxlength="100" placeholder="Например, 90 × 50 мм"></label>';
 const sel=el.querySelector('select');
 for(const opt of categories.flat())sel.add(new Option(opt,opt));
 if(index>=0)sel.value=categories[index][0];
 el.querySelector('.size').value=size;
 el.querySelector('button').onclick=()=>{el.remove();if(!$('.item'))add()};
 $('#list').append(el);
}
add();$('#add').onclick=()=>{add();$('#list').lastElementChild.querySelector('select').focus()};
function order(i,size){
 add(i,size);$('#order').scrollIntoView();
}
all('[data-index]').forEach(el=>el.onclick=()=>order(Number(el.dataset.index),''));
$('#use').onclick=()=>order(0,dimensions().join(' × ')+' см, '+(cover?'заполнение кадра':'с полями'));
const date=$('#date'),dialog=$('dialog'),result=$('#result');
function today(){date.min=new Date(Date.now()+7*3600000).toISOString().slice(0,10)}
today();date.onfocus=today;
function line(n,type,qty,size){return n+'. '+type+' — '+qty+' шт.'+(size?', '+size:'')}
$('#prepare').onclick=()=>{
 today();
 for(const input of all('.paper input,.paper select'))if(!input.reportValidity())return;
 const rows=all('.item').map((el,i)=>line(i+1,el.querySelector('select').value,el.querySelector('input').value,el.querySelector('.size').value.trim()));
 result.value=['Здравствуйте! Прошу рассчитать заказ.',...rows,date.value?'Нужно к '+date.value.split('-').reverse().join('.')+'.':'',$('#details').value.trim(),'Подскажите, пожалуйста, стоимость и срок изготовления.'].filter(Boolean).join('\n');
 $('#status').textContent='';dialog.showModal();
};
$('#close').onclick=()=>dialog.close();
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(result.value);$('#status').textContent='Скопировано. Вставьте сообщение в диалог.'}catch{result.focus();result.select();$('#status').textContent='Скопируйте выделенный текст вручную.'}};
$('#download').onclick=()=>{
 const guide=all('article').map(el=>el.innerText).join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFFПеред печатью\n\n'+guide],{type:'text/plain;charset=utf-8'}));a.download='Перед печатью.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
function menu(open){$('nav').classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',String(open));$('#burger').textContent=open?'×':'☰'}
$('#burger').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
