/* Shared-element transition only for the existing physical monitor.
   The route, focus and final layout do not depend on the decorative motion. */
export function createMonitorMotion({room,roomArt,screenPreview}) {
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current=null, pending=null, serial=0;
  function clear(){delete root.dataset.monitorTransition;root.style.removeProperty('--monitor-origin-x');root.style.removeProperty('--monitor-origin-y');}
  function cancel(){
    if(!current&&!pending)return;
    const update=pending;pending=null;serial++;
    current?.skipTransition();current=null;clear();
    // If the browser has not called its snapshot callback yet, finish the user action now.
    update?.();
  }
  function run(open,update){
    if(current||pending){
      // A newer intent supersedes the older one; no delayed callback can reopen the monitor.
      pending=null;serial++;current?.skipTransition();current=null;clear();update();return;
    }
    const already=roomArt.classList.contains('expanded');
    if(already===open||room.hidden||reduced.matches||typeof document.startViewTransition!=='function'){update();return;}
    // On closing, use the actual previous monitor coordinates; the source element is hidden until commit.
    let rect=screenPreview.getBoundingClientRect();
    if(open && (!rect.width||!rect.height||rect.bottom<=0||rect.top>=innerHeight||rect.right<=0||rect.left>=innerWidth)){update();return;}
    if(open){const scene=roomArt.closest('#room-viewport').getBoundingClientRect();root.style.setProperty('--monitor-origin-x',`${rect.left+rect.width/2-scene.left}px`);root.style.setProperty('--monitor-origin-y',`${rect.top+rect.height/2-scene.top}px`);}
    root.dataset.monitorTransition=open?'enter':'exit';
    const token=++serial;
    pending=update;
    try{
      const transition=document.startViewTransition(()=>{
        if(token!==serial)return;
        const apply=pending;pending=null;apply?.();
        // The catalogue is a same-origin iframe. Avoid capturing a blank panel while it initializes.
        const iframe=open?document.querySelector('.monitor-catalog'):null;
        if(iframe){
          return new Promise(resolve=>{let settled=false;const done=()=>{if(settled)return;settled=true;iframe.removeEventListener('load',done);clearTimeout(timer);resolve()};const timer=setTimeout(done,150);iframe.addEventListener('load',done,{once:true});try{if(iframe.contentDocument?.readyState==='complete'&&iframe.contentDocument.URL!=='about:blank')done()}catch{}});
        }
      });
      current=transition;
      transition.ready.catch(()=>{});
      transition.finished.catch(()=>{}).finally(()=>{if(token===serial){current=null;pending=null;clear();}});
    }catch{pending=null;current=null;clear();update();}
  }
  reduced.addEventListener('change',()=>{if(reduced.matches)cancel()});
  window.addEventListener('pagehide',cancel);
  return {run,cancel,get active(){return !!current||!!pending}};
}
