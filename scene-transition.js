/* Move the entire interactive room, including monitor and hitboxes, together.
   Never transform or fade the background independently. */
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let navigating=false;
let activeAnimation=null;
function reset(scene,expected=null){
  if(expected&&expected!==activeAnimation)return;
  activeAnimation?.cancel();
  activeAnimation=null;
  scene.classList.remove('scene-transitioning','scene-leaving');
}
function animateScene(scene,frames,origin,duration){
  scene.classList.add('scene-transitioning');
  // A non-persistent Web Animation leaves the actual scene geometry untouched.
  activeAnimation=scene.animate(frames.map(frame=>({...frame,transformOrigin:origin})),{duration,easing:'cubic-bezier(.22,1,.36,1)'});
  return activeAnimation;
}
export function attachDoorTransition(link,scene,arrival){
  if(!link||!scene)return;
  window.addEventListener('pageshow',event=>{if(event.persisted){navigating=false;reset(scene)}});
  link.addEventListener('click',async(event)=>{
    if(reduce.matches||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||link.target==='_blank')return;
    if(navigating){event.preventDefault();return}
    event.preventDefault();navigating=true;
    reset(scene);scene.classList.add('scene-leaving');
    const destination=link.href;
    const r=scene.getBoundingClientRect(),door=link.getBoundingClientRect();
    const x=(door.left+door.width/2-r.left)/Math.max(1,r.width)*100;
    const y=(door.top+door.height/2-r.top)/Math.max(1,r.height)*100;
    try{sessionStorage.setItem('sonia-room-arrival',arrival)}catch{}
    try{await Promise.race([animateScene(scene,[{transform:'scale(1)'},{transform:'scale(1.045)'}],x+'% '+y+'%',280).finished.catch(()=>{}),new Promise(resolve=>setTimeout(resolve,450))])}catch{}
    reset(scene);
    location.assign(destination);
  });
}
export function enterRoom(scene,name,origin){
  if(!scene)return;
  let arrival;try{arrival=sessionStorage.getItem('sonia-room-arrival');if(arrival===name)sessionStorage.removeItem('sonia-room-arrival')}catch{}
  if(arrival!==name||reduce.matches)return;
  // Wait for the first layout pass before moving the rendered scene.
  requestAnimationFrame(()=>{
    try{if(navigating)return;const animation=animateScene(scene,[{transform:'scale(1.035)'},{transform:'scale(1)'}],origin,300);animation.finished.catch(()=>{}).finally(()=>{reset(scene,animation);window.dispatchEvent(new Event('resize'))})}catch{reset(scene)}
  });
}
