(() => {
  const panel=document.querySelector('.picker-v6');
  if(!panel)return;
  const choices=JSON.parse(panel.dataset.choices);
  const category=panel.querySelector('.category-select'), service=panel.querySelector('.service-select');
  function showPrice(){
    const item=choices[category.value][Number(service.value)];
    panel.querySelector('.result-price').textContent=item.price;
    panel.querySelector('.result-detail').textContent=item.detail;
  }
  function changeCategory(){
    const items=choices[category.value];
    service.replaceChildren(...items.map((item,i)=>new Option(item.label+' — '+item.price,String(i))));
    showPrice();
  }
  category.addEventListener('change',changeCategory);
  service.addEventListener('change',showPrice);
  changeCategory();
  const dialog=document.querySelector('.prices-dialog'), button=panel.querySelector('.all-prices');
  button.addEventListener('click',()=>dialog.showModal());
  dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>button.focus());
})();
