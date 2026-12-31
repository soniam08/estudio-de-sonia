'use strict';
const q=s=>document.querySelector(s),params=new URLSearchParams(location.search),edition=params.get('edicion'),spring=edition==='primavera',journal=['diario-es','diario-en'].includes(edition),spanish=edition==='diario-es';
const autumnFiles=['01-tarta.jpg','02-chimenea.jpg','03-dormitorio.jpg','04-bano.jpg','05-desayuno.jpg','otoño-11.png','otoño-13.png','otoño-15.png','otoño-17.png','otoño-19.png','otoño-21.png'];
const springNumbers=[1,4,5,7,11,15,18,20,25,36,40];
const journalNumbers=spanish?[1,2,3,4,5,6,7,22,40]:[1,3,4,5,6,7,22,40];
const config=journal?{
 title:spanish?'Diario de sueños':'Dream Journal',
 subtitle:(spanish?'Recuerda lo que soñaste':'Remember what you dreamed')+' · Tapa dura · 180 páginas',
 cover:'./'+edition+'/portada.png',
 pages:journalNumbers.map(n=>'./'+edition+'/muestra-'+n+'.png'),
}:{... (spring?{
 title:'Cozy Spring',subtitle:'A Woodland Village in Bloom · 40 ilustraciones',cover:'./primavera/portada.webp',pages:springNumbers.map(n=>'./primavera/muestra-'+String(n).padStart(2,'0')+'.webp')
}:{title:'Cozy Autumn',subtitle:'21 ilustraciones de escenas otoñales',cover:'../assets/cozy-little-town-portada.jpg',pages:autumnFiles.map(n=>'../cozy-little-town/muestras/'+n)})};
if(spring)document.body.classList.add('spring');if(journal)document.body.classList.add(spanish?'journal-es':'journal-en','journal');
q('#season').textContent=journal?(spanish?'Colección de diarios · Español':'Colección de diarios · Inglés'):(spring?'Primavera · Colección Cozy':'Otoño · Colección Cozy');
if(journal){q('#reader-title').textContent='Páginas de muestra';q('#help').textContent='Pasa las páginas con los botones, el teclado o arrastra una esquina. Una pequeña selección del diario.';}
q('#title').textContent=config.title;q('#subtitle').textContent=config.subtitle;document.title=config.title+' · Book Showcase';
q('#pending').hidden=true;q('#buy').hidden=false;q('#buy').href=journal?(spanish?'https://www.amazon.es/dp/B0HY432J51':'https://www.amazon.com/dp/B0HXQYK883'):(spring?'https://www.amazon.es/dp/B0HXZQPBGG':'https://www.amazon.es/dp/B0HTP6CXCB');if(journal&&!spanish)q('#buy').textContent='Ver en Amazon';
const origin=params.get('from'),parentOrigin=params.get('parentFrom'),validOrigins=['ordenador','ordenador-personal','sala','estudio','proyectos','ordenador-jardin','ordenador-personal-jardin'];
const backUrl=new URL(origin==='pocketshelf'?'../pocketshelf/#published':'./',location.href);
if(origin==='pocketshelf'){if(validOrigins.includes(parentOrigin))backUrl.searchParams.set('from',parentOrigin);q('#back').textContent='Volver al muestrario'}
else if(validOrigins.includes(origin))backUrl.searchParams.set('from',origin);
if(['es','en'].includes(params.get('lang')))backUrl.searchParams.set('lang',params.get('lang'));
q('#back').href=backUrl.href;
const previewMode=params.get('preview')==='1';if(previewMode)document.documentElement.classList.add('thumbnail-preview');
const book=q('#book'),pages=[],sampleCount=config.pages.length,endpaperIndex=sampleCount+1,backIndex=sampleCount+2;
const backCover=journal?'./'+edition+'/contraportada.png':spring?'./primavera/contraportada.png':'./otono/contraportada.png';
for(const [i,src] of [config.cover,...config.pages,null,backCover].entries()){
 const page=document.createElement('div');page.className='page';if(i===0||i===backIndex)page.dataset.density='hard';
 if(i===endpaperIndex){page.classList.add('endpaper');page.setAttribute('aria-hidden','true');book.append(page);pages.push(page);continue}
 const image=new Image();image.src=src;image.alt=i===0?'Portada de '+config.title:i===backIndex?'Contraportada de '+config.title:(journal?'Página de muestra ':'Lámina de muestra ')+i+' de '+config.title;image.draggable=false;page.append(image);book.append(page);pages.push(page)
}
let current=0,flip=null,busy=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function status(index){
 const target=Math.max(0,Math.min(backIndex,Number(index)||0));
 const orientation=flip?.getOrientation?.();
 if(target===endpaperIndex&&orientation==='portrait'){
   if(!busy)flip.turnToPage(current===backIndex?sampleCount:backIndex);
   return;
 }
 current=target;
 const count=pList(current,orientation);
 q('#count').textContent=current===0?'Portada · '+sampleCount+' muestras':current===backIndex?'Contraportada · '+sampleCount+' muestras':count;
 q('#prev').disabled=current===0||busy;
 q('#next').disabled=current===backIndex||busy;
 const pageWidth=flip?.getBoundsRect?.()?.pageWidth||0;
 book.style.setProperty('--cover-shift',orientation==='landscape'&&current===backIndex?pageWidth/2+'px':orientation==='landscape'&&current===0?-pageWidth/2+'px':'0px');
}
function pList(index,orientation){
 let end=(orientation==='landscape'&&index<sampleCount)?index+1:index;
 return end===index?'Muestra '+index+' de '+sampleCount:'Muestras '+index+'–'+end+' de '+sampleCount
}
function manual(index){book.classList.add('manual-reader');pages.forEach((p,i)=>{p.hidden=i!==index});status(index)}
if(window.St?.PageFlip&&!reduced.matches){
 try{
   flip=new St.PageFlip(book,{width:265,height:journal?398:342,size:'stretch',minWidth:140,maxWidth:360,minHeight:journal?210:181,maxHeight:journal?540:465,showCover:true,usePortrait:true,maxShadowOpacity:.35,flippingTime:650,mobileScrollSupport:false,autoSize:true});
   flip.on('flip',event=>status(Number(event.data)));flip.on('changeOrientation',()=>status(flip.getCurrentPageIndex()));flip.on('changeState',event=>{busy=event.data!=='read';status(flip.getCurrentPageIndex())});
   flip.loadFromHTML(pages);status(0);if(previewMode){flip.turnToPage(1);status(flip.getCurrentPageIndex())}
 }catch(e){try{flip?.destroy()}catch{}flip=null;book.replaceChildren(...pages);manual(previewMode?1:0)}
}else manual(previewMode?1:0);
if(!flip)q('#help').textContent=journal?'Usa los botones o las flechas del teclado para hojear la selección.':'Usa los botones o las flechas del teclado. Una pequeña selección para ver aquí y colorear en papel.';
function turn(step){
 if(busy)return;
 if(flip){if(step>0)flip.flipNext('bottom');else flip.flipPrev('bottom')}
 else {let target=current+step;if(target===endpaperIndex)target+=step;manual(Math.max(0,Math.min(backIndex,target)))}
}
q('#prev').addEventListener('click',()=>turn(-1));q('#next').addEventListener('click',()=>turn(1));
book.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();if(!q('#next').disabled)turn(1)}if(e.key==='ArrowLeft'){e.preventDefault();if(!q('#prev').disabled)turn(-1)}});

window.addEventListener('resize',()=>{requestAnimationFrame(()=>status(flip?.getCurrentPageIndex?.()??current))});
