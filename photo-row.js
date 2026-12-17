(() => {
  const grid=document.querySelector('.photo-home [data-photo-grid]');
  if(!grid)return;
  const zoom='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6m-3-3h6"/></svg>';
  const left='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
  const right='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';
  const dialog=document.createElement('dialog');
  dialog.className='photo-lightbox';dialog.setAttribute('aria-label','Fotoansicht');
  dialog.innerHTML='<img alt=""><div class="lightbox-bar"><button type="button" class="lightbox-prev" aria-label="Vorheriges Foto">‹</button><button type="button" class="lightbox-next" aria-label="Nächstes Foto">›</button><span class="lightbox-caption" aria-live="polite"></span><button type="button" class="lightbox-close" aria-label="Schließen">×</button></div>';
  document.body.append(dialog);
  let active=null, returnFocus=null;
  function show(state,index){
    state.index=(index+state.photos.length)%state.photos.length;
    const photo=state.photos[state.index];
    state.image.src=photo.src;state.image.alt=photo.caption+' – Foto '+(state.index+1);
    state.count.textContent=(state.index+1)+' / '+state.photos.length;
    if(active===state&&dialog.open){
      dialog.querySelector('img').src=photo.src;dialog.querySelector('img').alt=state.image.alt;
      dialog.querySelector('.lightbox-caption').textContent=photo.caption+' · '+state.count.textContent;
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
    for(const [delta,label,svg] of [[-1,'Vorheriges Foto',left],[1,'Nächstes Foto',right]]){
      const b=document.createElement('button');b.type='button';b.className='thumb-arrow';b.setAttribute('aria-label',label);b.innerHTML=svg;
      b.addEventListener('click',()=>show(state,state.index+delta));nav.append(b);
    }
    card.append(nav);
    open.addEventListener('click',()=>{
      active=state;returnFocus=open;show(state,state.index);dialog.showModal();
      show(state,state.index);dialog.querySelector('.lightbox-close').focus();
    });
    show(state,state.index);
  });
  dialog.querySelector('.lightbox-prev').addEventListener('click',()=>active&&show(active,active.index-1));
  dialog.querySelector('.lightbox-next').addEventListener('click',()=>active&&show(active,active.index+1));
  dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{active=null;returnFocus?.focus();});
  dialog.addEventListener('keydown',e=>{
    if(active&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();show(active,active.index+(e.key==='ArrowRight'?1:-1));}
  });
})();
