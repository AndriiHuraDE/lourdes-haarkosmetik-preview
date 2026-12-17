(() => {
  const grid=document.querySelector('.photo-home [data-photo-grid]');
  if(!grid)return;
  const zoom='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6m-3-3h6"/></svg>';
  const dialog=document.createElement('dialog');
  dialog.className='photo-lightbox';dialog.setAttribute('aria-label','Fotoansicht');
  dialog.innerHTML='<img alt=""><div class="lightbox-bar"><div class="lightbox-dots"></div><span class="lightbox-caption" aria-live="polite"></span><button type="button" class="lightbox-close" aria-label="Schließen">×</button></div>';
  document.body.append(dialog);
  let active=null, returnFocus=null;
  function show(state,index){
    state.index=(index+state.photos.length)%state.photos.length;
    const photo=state.photos[state.index];
    state.image.src=photo.src;state.image.alt=photo.caption+' – Foto '+(state.index+1);
    state.count.textContent=(state.index+1)+' / '+state.photos.length;
    state.dots?.forEach((b,i)=>b.setAttribute('aria-current',String(i===state.index)));
    if(active===state&&dialog.open){
      dialog.querySelector('img').src=photo.src;dialog.querySelector('img').alt=state.image.alt;
      dialog.querySelector('.lightbox-caption').textContent=photo.caption;
      dialog.querySelectorAll('.lightbox-dot').forEach((b,i)=>b.setAttribute('aria-current',String(i===state.index)));
    }
  }
  grid.querySelectorAll('.photo-card').forEach(card=>{
    const open=card.querySelector('.photo-open'), image=card.querySelector('img'), count=card.querySelector('.photo-count');
    const state={photos:JSON.parse(card.dataset.photos),index:Number(card.dataset.index),image,count};
    card.querySelector('.photo-controls').remove();card.querySelector('.photo-hint')?.remove();
    open.insertAdjacentHTML('beforeend','<span class="photo-zoom" aria-hidden="true">'+zoom+'</span>');
    open.removeAttribute('aria-expanded');
    open.setAttribute('aria-label','Foto vergrößern: '+card.querySelector('.photo-caption strong').textContent);
    const nav=document.createElement('div');nav.className='thumb-nav';
    const dots=document.createElement('div');dots.className='thumb-dots';nav.append(dots);
    state.dots=state.photos.map((_,i)=>{
      const b=document.createElement('button');b.type='button';b.className='thumb-dot';b.setAttribute('aria-label','Foto '+(i+1));
      b.addEventListener('click',()=>show(state,i));dots.append(b);return b;
    });
    card.append(nav);
    open.addEventListener('click',()=>{
      active=state;returnFocus=open;
      const dots=dialog.querySelector('.lightbox-dots');dots.replaceChildren();
      state.photos.forEach((_,i)=>{
        const b=document.createElement('button');b.type='button';b.className='lightbox-dot';b.setAttribute('aria-label','Foto '+(i+1));
        b.addEventListener('click',()=>show(state,i));dots.append(b);
      });
      show(state,state.index);dialog.showModal();
      show(state,state.index);dialog.querySelector('.lightbox-close').focus();
    });
    show(state,state.index);
  });
  dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{active=null;returnFocus?.focus();});
  dialog.addEventListener('keydown',e=>{
    if(active&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();show(active,active.index+(e.key==='ArrowRight'?1:-1));}
  });
  const pages=document.createElement('div');pages.className='row-dots';pages.setAttribute('aria-label','Galerieseiten');
  grid.after(pages);
  const cards=[...grid.querySelectorAll('.photo-card')];
  let page=0,perPage=4,buttons=[];
  function render(){
    const total=Math.ceil(cards.length/perPage);
    page=Math.max(0,Math.min(page,total-1));
    cards.forEach((card,i)=>card.hidden=Math.floor(i/perPage)!==page);
    buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===page)));
    pages.hidden=total<2;
  }
  function measure(){
    const next=matchMedia('(max-width: 600px)').matches?2:matchMedia('(max-width: 850px)').matches?3:4;
    if(next===perPage&&buttons.length)return;
    const first=page*perPage;perPage=next;page=Math.floor(first/perPage);
    pages.replaceChildren();
    buttons=Array.from({length:Math.ceil(cards.length/perPage)},(_,i)=>{
      const b=document.createElement('button');b.type='button';b.className='row-dot';b.setAttribute('aria-label','Galerieseite '+(i+1));
      b.addEventListener('click',()=>{page=i;render();});
      pages.append(b);return b;
    });
    render();
  }
  let touchX=0,touchY=0;
  grid.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY;},{passive:true});
  grid.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)){page+=dx<0?1:-1;render();}
  },{passive:true});
  addEventListener('resize',measure);measure();
})();
