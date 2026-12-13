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

    const POS='st_clipboard_float_pos_v13';

    const btn=document.createElement('button');
    btn.type='button';
    btn.id='st-clipboard-float-btn';
    btn.setAttribute('aria-label','浮動剪貼簿');
    btn.innerHTML=svgBook();
    document.body.appendChild(btn);

    const panel=document.createElement('div');
    panel.id='st-clipboard-panel';
    panel.className='hidden';
    panel.innerHTML='<h3>我的剪貼簿</h3><div class="cb-items"></div><button type="button" data-act="add">＋ 新增剪貼格</button>';
    document.body.appendChild(panel);
    const STORE=KEY+'_v2';
    let items;try{items=JSON.parse(localStorage.getItem(STORE)||'null');}catch{}
    if(!Array.isArray(items))items=[{title:'原有剪貼內容',body:localStorage.getItem(KEY)||''}];
    function save(){try{localStorage.setItem(STORE,JSON.stringify(items));}catch{toast('儲存失敗');}}
    function render(){
      const list=panel.querySelector('.cb-items');list.replaceChildren();
      items.forEach((item,i)=>{
        const card=document.createElement('div');card.className='cb-card';card.dataset.index=i;
        card.innerHTML='<div class="cb-head"><input placeholder="標題"><button type="button" data-act="up">↑</button><button type="button" data-act="down">↓</button><button type="button" data-act="delete">×</button></div><textarea placeholder="剪貼內容"></textarea><div class="row"><button type="button" data-act="copy">複製</button><button type="button" data-act="paste">插入對話框</button></div>';
        const title=card.querySelector('input'),body=card.querySelector('textarea');title.value=item.title;body.value=item.body;
        title.oninput=()=>{item.title=title.value;save();};body.oninput=()=>{item.body=body.value;save();};
        card.querySelector('[data-act=up]').disabled=i===0;card.querySelector('[data-act=down]').disabled=i===items.length-1;
        list.appendChild(card);
      });
    }
    save();render();

    function clamp(v,min,max){ return Math.max(min,Math.min(max,v)); }

    function placeButton(x,y){
      const w=60,h=60,m=8;
      x=clamp(x,m,window.innerWidth-w-m);
      y=clamp(y,m,window.innerHeight-h-m);
      btn.style.left=x+'px';
      btn.style.top=y+'px';
      btn.style.right='auto';
      btn.style.bottom='auto';
      localStorage.setItem(POS,JSON.stringify({x,y}));
      placePanel();
    }

    function placePanel(){
      if(panel.classList.contains('hidden')) return;
      const r=btn.getBoundingClientRect();
      const margin=8,gap=10;
      const panelW=Math.min(window.innerWidth-16,330);
      panel.style.width=panelW+'px';

      let left=r.left;
      if(left+panelW>window.innerWidth-margin){
        left=window.innerWidth-panelW-margin;
      }
      left=Math.max(margin,left);

      const below=window.innerHeight-r.bottom-gap-margin;
      const above=r.top-gap-margin;
      const useBelow=below>=220 || below>=above;

      let top;
      if(useBelow){
        top=r.bottom+gap;
        panel.style.maxHeight=Math.max(160,Math.min(420,below))+'px';
      }else{
        const maxH=Math.max(160,Math.min(420,above));
        panel.style.maxHeight=maxH+'px';
        top=Math.max(margin,r.top-gap-maxH);
      }

      panel.style.left=left+'px';
      panel.style.top=top+'px';
      panel.style.right='auto';
      panel.style.bottom='auto';
    }

    const saved=(()=>{try{return JSON.parse(localStorage.getItem(POS)||'null')}catch{return null}})();
    if(saved){
      placeButton(saved.x,saved.y);
    }else{
      placeButton(window.innerWidth-78,Math.round(window.innerHeight*0.42));
    }

    panel.addEventListener('click',async function(e){
      const b=e.target.closest('button[data-act]');if(!b)return;const act=b.dataset.act;
      if(act==='add'){items.push({title:'新剪貼格',body:''});save();render();panel.scrollTop=panel.scrollHeight;return;}
      const i=Number(b.closest('.cb-card')?.dataset.index),item=items[i];if(!item)return;
      if(act==='delete'){if(confirm('刪除呢個剪貼格？')){items.splice(i,1);save();render();}}
      else if(act==='up'||act==='down'){const j=i+(act==='up'?-1:1);if(j>=0&&j<items.length){[items[i],items[j]]=[items[j],items[i]];save();render();}}
      else if(act==='copy'){try{await navigator.clipboard.writeText(item.body);toast('已複製');}catch{const t=b.closest('.cb-card').querySelector('textarea');t.focus();t.select();try{toast(document.execCommand('copy')?'已複製':'請手動複製');}catch{toast('請手動複製');}}}
      else if(act==='paste'){const input=findInput();if(!input){toast('搵唔到輸入框');return;}const base=input.value||'';input.value=base+(base?'\n':'')+item.body;input.dispatchEvent(new Event('input',{bubbles:true}));panel.classList.add('hidden');input.focus();toast('已貼到輸入框');}
    });

    // iPhone-safe tap vs drag handling.
    let touching=false,moved=false,sx=0,sy=0,bx=0,by=0;
    const threshold=8;

    btn.addEventListener('touchstart',e=>{
      if(e.touches.length!==1)return;
      const t=e.touches[0],r=btn.getBoundingClientRect();
      touching=true;moved=false;
      sx=t.clientX;sy=t.clientY;bx=r.left;by=r.top;
    },{passive:true});

    btn.addEventListener('touchmove',e=>{
      if(!touching||e.touches.length!==1)return;
      const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;
      if(Math.hypot(dx,dy)>=threshold)moved=true;
      if(moved){
        e.preventDefault();
        placeButton(bx+dx,by+dy);
      }
    },{passive:false});

    btn.addEventListener('touchend',e=>{
      if(!touching)return;
      const wasMoved=moved;
      touching=false;moved=false;
      e.preventDefault();
      e.stopPropagation();
      if(!wasMoved){
        panel.classList.toggle('hidden');
        if(!panel.classList.contains('hidden')) requestAnimationFrame(placePanel);
      }
    },{passive:false});

    btn.addEventListener('touchcancel',()=>{touching=false;moved=false});

    // Desktop fallback.
    let mouseDown=false,mouseMoved=false,msx=0,msy=0,mbx=0,mby=0;
    btn.addEventListener('mousedown',e=>{
      if(e.button!==0)return;
      const r=btn.getBoundingClientRect();
      mouseDown=true;mouseMoved=false;
      msx=e.clientX;msy=e.clientY;mbx=r.left;mby=r.top;
      e.preventDefault();
    });
    document.addEventListener('mousemove',e=>{
      if(!mouseDown)return;
      const dx=e.clientX-msx,dy=e.clientY-msy;
      if(Math.hypot(dx,dy)>=threshold)mouseMoved=true;
      if(mouseMoved)placeButton(mbx+dx,mby+dy);
    });
    document.addEventListener('mouseup',()=>{
      if(!mouseDown)return;
      const wasMoved=mouseMoved;
      mouseDown=false;mouseMoved=false;
      if(!wasMoved){
        panel.classList.toggle('hidden');
        if(!panel.classList.contains('hidden')) requestAnimationFrame(placePanel);
      }
    });

    window.addEventListener('resize',()=>{
      const r=btn.getBoundingClientRect();
      placeButton(r.left,r.top);
    });

    toast('剪貼簿已載入');
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',boot,{once:true});
  }else{
    boot();
  }
})();
