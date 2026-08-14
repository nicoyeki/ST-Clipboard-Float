(function(){
  const KEY='st_clipboard_float_text';
  const POS='st_clipboard_float_pos';
  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  function svgBook(){
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 4.5C5 3.67 5.67 3 6.5 3H18a1 1 0 0 1 1 1v14.5a.5.5 0 0 1-.8.4C16.87 17.92 15.42 17.5 14 17.5c-1.43 0-2.88.42-4.2 1.4a.5.5 0 0 1-.8-.4V6a2 2 0 0 0-2-2H5v.5Z" stroke="#FFF1E0" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M7 4h7.5" stroke="#FFF1E0" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M10 8h6" stroke="#FFF1E0" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M10 11h6" stroke="#FFF1E0" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M10 14h4" stroke="#FFF1E0" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  function toast(msg){
    let t=document.getElementById('st-clipboard-toast');
    if(!t){t=document.createElement('div');t.id='st-clipboard-toast';document.body.appendChild(t);} 
    t.textContent=msg;t.style.display='block';clearTimeout(t._timer);t._timer=setTimeout(()=>t.style.display='none',1400);
  }
  ready(()=>{
    if(document.getElementById('st-clipboard-float-btn')) return;
    const btn=document.createElement('div');
    btn.id='st-clipboard-float-btn';
    btn.innerHTML=svgBook(); btn.title='浮動剪貼簿';
    document.body.appendChild(btn);
    const panel=document.createElement('div');
    panel.id='st-clipboard-panel'; panel.className='hidden';
    panel.innerHTML=`<h3>浮動剪貼簿</h3>
      <textarea placeholder="喺度貼你想暫存嘅內容…"></textarea>
      <div class="row">
        <button data-act="save">保存</button>
        <button data-act="copy">複製</button>
        <button data-act="paste">貼到輸入框</button>
        <button data-act="clear">清空</button>
      </div>`;
    document.body.appendChild(panel);
    const ta=panel.querySelector('textarea');
    ta.value=localStorage.getItem(KEY)||'';

    panel.addEventListener('click', async (e)=>{
      const act=e.target?.dataset?.act; if(!act) return;
      if(act==='save'){ localStorage.setItem(KEY, ta.value); toast('已保存'); }
      if(act==='copy'){
        try{ await navigator.clipboard.writeText(ta.value); toast('已複製'); }
        catch{ toast('複製失敗'); }
      }
      if(act==='clear'){ ta.value=''; localStorage.removeItem(KEY); toast('已清空'); }
      if(act==='paste'){
        const input=document.querySelector('#send_textarea, textarea[name="send_textarea"], #chat-input, .mes_textarea');
        if(input){ input.value=(input.value?input.value+'\n':'')+ta.value; input.dispatchEvent(new Event('input',{bubbles:true})); toast('已貼到輸入框'); }
        else toast('搵唔到輸入框');
      }
    });

    btn.addEventListener('click', ()=> panel.classList.toggle('hidden'));

    // drag support
    let drag=false,sx=0,sy=0,startL=18,startB=150;
    const saved=JSON.parse(localStorage.getItem(POS)||'null');
    if(saved){ btn.style.left=saved.left+'px'; btn.style.bottom=saved.bottom+'px'; panel.style.left=saved.left+'px'; panel.style.bottom=(saved.bottom+68)+'px'; }
    function syncPanel(){ const left=parseInt(btn.style.left||18,10); const bottom=parseInt(btn.style.bottom||150,10); panel.style.left=left+'px'; panel.style.bottom=(bottom+68)+'px'; }
    syncPanel();
    const start=(x,y)=>{ drag=true; sx=x; sy=y; startL=parseInt(btn.style.left||18,10); startB=parseInt(btn.style.bottom||150,10); };
    const move=(x,y)=>{ if(!drag) return; const dx=x-sx, dy=sy-y; let nl=Math.max(8, Math.min(window.innerWidth-66,startL+dx)); let nb=Math.max(80, Math.min(window.innerHeight-120,startB+dy)); btn.style.left=nl+'px'; btn.style.bottom=nb+'px'; syncPanel(); };
    const end=()=>{ if(!drag) return; drag=false; localStorage.setItem(POS, JSON.stringify({left:parseInt(btn.style.left||18,10), bottom:parseInt(btn.style.bottom||150,10)})); };
    btn.addEventListener('touchstart',e=>{const t=e.touches[0];start(t.clientX,t.clientY);},{passive:true});
    window.addEventListener('touchmove',e=>{if(!drag)return; const t=e.touches[0]; move(t.clientX,t.clientY);},{passive:true});
    window.addEventListener('touchend',end);
    btn.addEventListener('mousedown',e=>start(e.clientX,e.clientY));
    window.addEventListener('mousemove',e=>move(e.clientX,e.clientY));
    window.addEventListener('mouseup',end);
  });
})();
