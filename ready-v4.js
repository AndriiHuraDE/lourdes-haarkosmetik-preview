(() => {
  const top=document.querySelector('.back-top');
  if(top){
    const update=()=>{top.hidden=scrollY<120;};
    addEventListener('scroll',update,{passive:true});update();
    top.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  }
  function reveal(hash){
    if(!/^#price-\d+-\d+$/.test(hash))return;
    const target=document.getElementById(hash.slice(1));
    const audience=target?.closest('details');
    if(audience)audience.open=true;
  }
  document.querySelectorAll('a[href^="#price-"]').forEach(a=>a.addEventListener('click',()=>reveal(a.hash)));
  addEventListener('hashchange',()=>reveal(location.hash));
  reveal(location.hash);
})();
