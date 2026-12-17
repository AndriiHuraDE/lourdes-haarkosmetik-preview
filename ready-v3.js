(() => {
  const sections=[...document.querySelectorAll('main section[id]')];
  const links=[...document.querySelectorAll('[data-section]')];
  const galleryPage=location.pathname.endsWith('/galerie.html');
  function updateNav(){
    const header=document.querySelector('.ready-header');
    let active=galleryPage?'galerie':'hero';
    if(!galleryPage)for(const section of sections)if(section.getBoundingClientRect().top<=header.offsetHeight+55)active=section.id;
    for(const a of links)if(a.dataset.section===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  }
  let pending=false;
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{updateNav();pending=false;});}},{passive:true});
  addEventListener('resize',updateNav);updateNav();
  document.querySelectorAll('.ready-mobile nav a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-photo-grid]').forEach(grid=>{
    if(grid.closest('.photo-home'))return;
    const cards=[...grid.querySelectorAll('.photo-card')];
    function animate(change){
      const before=cards.map(c=>c.getBoundingClientRect());
      cards.forEach(c=>c.getAnimations().forEach(a=>a.cancel()));
      change();
      if(reduced.matches)return;
      cards.forEach((c,i)=>{
        const after=c.getBoundingClientRect(), old=before[i];
        if(!after.width||!after.height)return;
        const dx=old.left-after.left,dy=old.top-after.top,sx=old.width/after.width,sy=old.height/after.height;
        c.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},{transform:'none'}],
          {duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
      });
    }
    cards.forEach(card=>{
      const photos=JSON.parse(card.dataset.photos);
      let index=Number(card.dataset.index);
      const open=card.querySelector('.photo-open'), controls=card.querySelector('.photo-controls');
      const hint=card.querySelector('.photo-hint');
      if(hint){
        hint.remove();
        open.insertAdjacentHTML('beforeend','<span class="photo-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6m-3-3h6"/></svg></span>');
        open.setAttribute('aria-label','Foto vergrößern: '+card.querySelector('.photo-caption strong').textContent);
      }
      const image=card.querySelector('img'), count=card.querySelector('.photo-count'), dots=card.querySelector('.photo-dots');
      const buttons=photos.map((_,i)=>{
        const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Foto '+(i+1));dots.append(b);
        b.addEventListener('click',()=>show(i));return b;
      });
      function show(i){
        index=(i+photos.length)%photos.length;
        image.src=photos[index].src;image.alt=photos[index].caption+' – Foto '+(index+1);
        count.textContent=(index+1)+' / '+photos.length;
        buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));
      }
      function setOpen(c,value){
        c.classList.toggle('is-open',value);
        c.querySelector('.photo-open').setAttribute('aria-expanded',String(value));
        c.querySelector('.photo-controls').hidden=!value;
      }
      open.addEventListener('click',()=>animate(()=>{
        const value=!card.classList.contains('is-open');
        cards.forEach(c=>setOpen(c,c===card&&value));
      }));
      card.querySelector('.photo-prev').addEventListener('click',()=>show(index-1));
      card.querySelector('.photo-next').addEventListener('click',()=>show(index+1));
      card.querySelector('.photo-close').addEventListener('click',()=>{animate(()=>setOpen(card,false));open.focus({preventScroll:true});});
      card.addEventListener('keydown',e=>{
        if(!card.classList.contains('is-open'))return;
        if(e.key==='Escape'){e.preventDefault();animate(()=>setOpen(card,false));open.focus({preventScroll:true});}
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}
      });
      show(index);
    });
  });
})();
