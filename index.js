(function(){
  'use strict';
  const KEY='st_clipboard_float_text';

  function svgBook(){
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 4.5C5 3.67 5.67 3 6.5 3H18a1 1 0 0 1 1 1v14.5a.5.5 0 0 1-.8.4C16.87 17.92 15.42 17.5 14 17.5c-1.43 0-2.88.42-4.2 1.4a.5.5 0 0 1-.8-.4V6a2 2 0 0 0-2-2H5v.5Z" stroke="#FFF1E0" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M7 4h7.5" stroke="#FFF1E0" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M10 8h6M10 11h6M10 14h4" stroke="#FFF1E0" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  function toast(msg){
    let t=document.getElementById('st-clipboard-toast');
    if(!t){ t=document.createElement('div'); t.id='st-clipboard-toast'; document.body.appendChild(t); }
    t.textContent=msg; t.style.display='block'; clearTimeout(t._tm); t._tm=setTimeout(()=>t.style.display='none',1400);
  }

  function findInput(){
    return document.querySelector('#send_textarea')
      || document.querySelector('textarea#send_textarea')
      || document.querySelector('textarea[name="text"]')
      || document.querySelector('.mes_textarea');
  }

  function boot(){
    if(document.getElementById('st-clipboard-float-btn')) return;

    const btn=document.createElement('button');
    btn.type='button';
    btn.id='st-clipboard-float-btn';
    btn.setAttribute('aria-label','浮動剪貼簿');
    btn.innerHTML=svgBook();
    document.body.appendChild(btn);

    const panel=document.createElement('div');
    panel.id='st-clipboard-panel';
    panel.className='hidden';
    panel.innerHTML=`
      <h3>浮動剪貼簿</h3>
      <textarea placeholder="喺度貼你想暫存嘅內容…"></textarea>
      <div class="row">
        <button type="button" data-act="save">保存</button>
        <button type="button" data-act="copy">複製</button>
        <button type="button" data-act="paste">貼到輸入框</button>
        <button type="button" data-act="clear">清空</button>
      </div>`;
    document.body.appendChild(panel);

    const ta=panel.querySelector('textarea');
    ta.value=localStorage.getItem(KEY)||'';

    btn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      panel.classList.toggle('hidden');
    });

    panel.addEventListener('click', async function(e){
      const act=e.target && e.target.dataset && e.target.dataset.act;
      if(!act) return;
      if(act==='save'){
        localStorage.setItem(KEY,ta.value);
        toast('已保存');
      } else if(act==='copy'){
        try{ await navigator.clipboard.writeText(ta.value); toast('已複製'); }
        catch{ toast('複製失敗'); }
      } else if(act==='clear'){
        ta.value=''; localStorage.removeItem(KEY); toast('已清空');
      } else if(act==='paste'){
        const input=findInput();
        if(!input){ toast('搵唔到輸入框'); return; }
        const base=input.value||'';
        input.value=base+(base?'\n':'')+ta.value;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        input.focus();
        toast('已貼到輸入框');
      }
    });

    toast('剪貼簿已載入');
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',boot,{once:true});
  }else{
    boot();
  }
})();
