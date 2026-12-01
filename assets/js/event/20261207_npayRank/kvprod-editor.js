/* KV 상품·구슬(마일리지)·선물더미 위치·크기·블러 편집 위젯 (작업용, PC 화면용)
   - 켜기: 주소 뒤에 ?edit 를 붙이거나, 페이지에서 Shift+E
   - 대상 선택: 패널 버튼 또는 화면에서 클릭 (선택된 것에 초록 점선)
   - 드래그로 위치 이동, 마우스 휠로 크기, 슬라이더로 미세 조정 (선물더미는 블러·밝기도)
   - 상품을 옮기면 구슬·선물더미도 함께 따라감 (상품 기준 %)
   - [CSS 복사]로 전체 확정값을 복사해서 전달 */
(function(){
  if(/[?&]edit\b/.test(location.search))start();
  else addEventListener('keydown',function on(e){if(e.shiftKey&&(e.key==='E'||e.key==='e')&&!/input|textarea/i.test(e.target.tagName)){removeEventListener('keydown',on);start()}});
})();
function start(){
  const hero=document.querySelector('.kvhero');if(!hero||getComputedStyle(hero).display==='none'){alert('KV 편집은 PC 화면(폭 769px 이상)에서만 됩니다.');return}
  const KEY='kvheroEditor4';
  const vw=()=>innerWidth/100;
  const TIX=['t500','t200','t50','n']; // n = 초록 N 영상 (구슬과 같은 방식: 상품 기준 %)
  const T={hero:hero,t500:hero.querySelector('.t500'),t200:hero.querySelector('.t200'),t50:hero.querySelector('.t50'),n:hero.querySelector('.kvn'),gifts:hero.querySelector('.kvgifts'),tree:document.querySelector('.kvbg .kvtree')};
  const NAME={hero:'상품(전체)',gifts:'선물더미',t500:'500,000 구슬',t200:'200,000 구슬',t50:'50,000 구슬',n:'N 영상',tree:'배경 트리'};
  function readFilter(el){const f=getComputedStyle(el).filter;const b=/blur\(([\d.]+)px\)/.exec(f),br=/brightness\(([\d.]+)\)/.exec(f);return{blur:b?parseFloat(b[1]):0,br:br?parseFloat(br[1])*100:100}}
  function read(){
    const hs=getComputedStyle(hero),hw=hero.offsetWidth,hh=hero.offsetHeight;
    const st={hero:{w:hw/vw(),r:parseFloat(hs.right)/vw(),b:parseFloat(hs.bottom)}};
    TIX.forEach(k=>{const e=T[k];st[k]={l:e.offsetLeft/hw*100,t:e.offsetTop/hh*100,w:e.offsetWidth/hw*100}});
    if(T.gifts){const g=T.gifts,f=readFilter(g);st.gifts={l:g.offsetLeft/hw*100,b:(hh-g.offsetTop-g.offsetHeight)/hh*100,w:g.offsetWidth/hw*100,blur:f.blur,br:f.br}}
    if(T.tree){const tr=T.tree,cs=getComputedStyle(tr),fl=readFilter(tr);st.tree={l:parseFloat(cs.left)/vw(),b:parseFloat(cs.bottom),w:tr.offsetWidth/vw(),blur:fl.blur,br:fl.br}}
    return st;
  }
  let st=read();
  try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.hero&&s.gifts&&(s.tree||!T.tree))st=s}catch(e){}
  let sel='hero';

  const panel=document.createElement('div');panel.className='kvedit-panel';
  panel.innerHTML=`
    <div style="font-weight:700;margin-bottom:8px">KV 편집 <span style="font-weight:400;color:#9aa3b2">(클릭 선택 · 드래그 이동 · 휠 크기)</span></div>
    <div class="kvedit-tabs">${Object.keys(NAME).filter(k=>T[k]).map(k=>`<button data-s="${k}">${NAME[k]}</button>`).join('')}</div>
    <div class="kvedit-sliders"></div>
    <textarea readonly rows="4"></textarea>
    <div style="display:flex;gap:6px;margin-top:6px">
      <button data-a="copy">CSS 복사</button><button data-a="reset">초기화</button><button data-a="hide">닫기</button>
    </div>`;
  Object.assign(panel.style,{position:'fixed',left:'16px',bottom:'16px',zIndex:99999,width:'330px',padding:'14px',borderRadius:'12px',
    background:'rgba(15,18,24,.94)',color:'#fff',font:'13px/1.5 sans-serif',boxShadow:'0 10px 30px rgba(0,0,0,.4)'});
  const css=document.createElement('style');
  css.textContent=`.kvhero.kvedit,.kvhero.kvedit *{pointer-events:auto}.kvhero.kvedit .kvhero-prod,.kvhero.kvedit .kvtix,.kvhero.kvedit .kvgifts,.kvhero.kvedit .kvn{cursor:move}
    .kvedit-on{outline:2px dashed rgba(3,199,90,.95);outline-offset:3px}
    .kvedit-panel label{display:block;margin:6px 0}.kvedit-panel input{width:100%}
    .kvedit-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:6px}
    .kvedit-tabs button{padding:5px 0;border:1px solid #333;border-radius:6px;background:#1b1f27;color:#c8ced8;font-size:12px;cursor:pointer}
    .kvedit-tabs button.on{background:#03c75a;border-color:#03c75a;color:#fff;font-weight:700}
    .kvedit-panel textarea{width:100%;margin-top:6px;background:#0b0d10;color:#7CFFB2;border:1px solid #333;border-radius:6px;font:11px monospace;padding:6px;resize:none}
    .kvedit-panel button[data-a]{flex:1;padding:6px 0;border:0;border-radius:6px;background:#03c75a;color:#fff;font-weight:700;cursor:pointer}
    .kvedit-panel button[data-a=reset],.kvedit-panel button[data-a=hide]{background:#333}`;
  document.head.appendChild(css);document.body.appendChild(panel);hero.classList.add('kvedit');
  const out=panel.querySelector('textarea'),sl=panel.querySelector('.kvedit-sliders');

  const SL={hero:[['w','크기(폭)',15,70,.1,'vw'],['r','오른쪽 여백',-20,60,.1,'vw'],['b','아래 여백',-300,400,1,'px']],
            tix:[['w','크기(폭)',5,80,.1,'%'],['l','좌우 위치',-80,140,.1,'%'],['t','위아래 위치',-60,140,.1,'%']],
            tree:[['w','크기(폭)',5,70,.1,'vw'],['l','좌우 위치',-30,90,.1,'vw'],['b','아래 위치',-400,500,1,'px'],['blur','블러',0,20,.1,'px'],['br','밝기',10,130,1,'%']],
            gifts:[['w','크기(폭)',40,320,.5,'%'],['l','좌우 위치',-200,100,.5,'%'],['b','아래 위치',-60,120,.5,'%'],['blur','블러',0,20,.1,'px'],['br','밝기',10,130,1,'%']]};
  const defsOf=k=>k==='hero'?SL.hero:k==='gifts'?SL.gifts:k==='tree'?SL.tree:SL.tix;
  const f=(v,u)=>u==='px'&&Number.isInteger(v)?v+u:(u==='px'?v.toFixed(1)+u:v.toFixed(1)+u);
  const gFilter=g=>`brightness(${(g.br/100).toFixed(2)}) saturate(.9)${g.blur>0?` blur(${g.blur.toFixed(1)}px)`:''}`;
  function cssText(){
    const h=st.hero;let s=`@media (min-width:769px){.kvhero{width:${h.w.toFixed(1)}vw;right:${h.r.toFixed(1)}vw;bottom:${Math.round(h.b)}px}`;
    TIX.forEach(k=>{const t=st[k];s+=`${k==='n'?'.kvn':'.kvtix.'+k}{left:${t.l.toFixed(1)}%;top:${t.t.toFixed(1)}%;width:${t.w.toFixed(1)}%}`});
    if(st.gifts){const g=st.gifts;s+=`.kvgifts{left:${g.l.toFixed(1)}%;bottom:${g.b.toFixed(1)}%;width:${g.w.toFixed(1)}%;filter:${gFilter(g)}}`}
    if(st.tree){const t=st.tree;s+=`.kvbg img.kvtree{left:${t.l.toFixed(1)}vw;bottom:${Math.round(t.b)}px;width:${t.w.toFixed(1)}vw;filter:blur(${t.blur.toFixed(1)}px) brightness(${(t.br/100).toFixed(2)})}`}
    return s+'}';
  }
  function buildSliders(){
    sl.innerHTML=defsOf(sel).map(([k,n,mi,ma,stp])=>`<label>${n} <b data-v="${k}"></b><input type="range" data-k="${k}" min="${mi}" max="${ma}" step="${stp}"></label>`).join('');
    panel.querySelectorAll('.kvedit-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.s===sel));
    Object.values(T).forEach(e=>e&&e.classList.remove('kvedit-on'));
    (sel==='hero'?hero.querySelector('.kvhero-prod'):T[sel]).classList.add('kvedit-on');
  }
  function apply(){
    const h=st.hero;hero.style.width=h.w+'vw';hero.style.right=h.r+'vw';hero.style.bottom=h.b+'px';
    TIX.forEach(k=>{const e=T[k],t=st[k];e.style.left=t.l+'%';e.style.top=t.t+'%';e.style.width=t.w+'%'});
    if(T.gifts&&st.gifts){const g=st.gifts,e=T.gifts;e.style.left=g.l+'%';e.style.bottom=g.b+'%';e.style.width=g.w+'%';e.style.filter=gFilter(g)}
    if(T.tree&&st.tree){const t=st.tree,e=T.tree;e.style.left=t.l+'vw';e.style.bottom=t.b+'px';e.style.width=t.w+'vw';e.style.filter=`blur(${t.blur}px) brightness(${t.br/100})`}
    defsOf(sel).forEach(([k,,,,,u])=>{const v=st[sel][k];const i=sl.querySelector(`[data-k=${k}]`);if(i)i.value=v;const b=sl.querySelector(`[data-v=${k}]`);if(b)b.textContent=f(v,u)});
    out.value=cssText();
    try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}
  }
  function select(k){sel=k;buildSliders();apply()}
  panel.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){st[sel][k]=parseFloat(e.target.value);apply()}});
  panel.addEventListener('click',e=>{
    if(e.target.dataset.s){select(e.target.dataset.s);return}
    const a=e.target.dataset.a;if(!a)return;
    if(a==='copy'){out.select();navigator.clipboard?navigator.clipboard.writeText(out.value):document.execCommand('copy');e.target.textContent='복사됨!';setTimeout(()=>e.target.textContent='CSS 복사',1200)}
    if(a==='reset'){try{localStorage.removeItem(KEY)}catch(_){}Object.values(T).forEach(x=>x&&x.removeAttribute('style'));st=read();apply()}
    if(a==='hide'){panel.remove();hero.classList.remove('kvedit');Object.values(T).forEach(x=>x&&x.classList.remove('kvedit-on'))}
  });
  const pick=t=>{if(t.closest('.kvn'))return 'n';const tix=t.closest('.kvtix');if(tix)return TIX.find(n=>tix.classList.contains(n));if(t.closest('.kvgifts'))return 'gifts';return 'hero'};
  // 클릭으로 선택 + 드래그 이동
  let drag=null;
  hero.addEventListener('pointerdown',e=>{
    const k=pick(e.target);if(k!==sel)select(k);
    drag={x:e.clientX,y:e.clientY,s:JSON.parse(JSON.stringify(st[sel])),hw:hero.offsetWidth,hh:hero.offsetHeight};
    hero.setPointerCapture(e.pointerId);e.preventDefault();
  });
  hero.addEventListener('pointermove',e=>{
    if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(sel==='hero'){st.hero.r=drag.s.r-dx/vw();st.hero.b=drag.s.b-dy}
    else if(sel==='gifts'){st.gifts.l=drag.s.l+dx/drag.hw*100;st.gifts.b=drag.s.b-dy/drag.hh*100}
    else{st[sel].l=drag.s.l+dx/drag.hw*100;st[sel].t=drag.s.t+dy/drag.hh*100}
    apply();
  });
  hero.addEventListener('pointerup',()=>{drag=null});
  // 휠로 크기
  hero.addEventListener('wheel',e=>{
    e.preventDefault();const k=pick(e.target);if(k!==sel)select(k);
    const d=-e.deltaY*.01;
    if(sel==='hero')st.hero.w=Math.max(15,Math.min(70,st.hero.w+d));
    else if(sel==='gifts')st.gifts.w=Math.max(40,Math.min(320,st.gifts.w+d*4));
    else st[sel].w=Math.max(5,Math.min(80,st[sel].w+d*2));
    apply();
  },{passive:false});
  // 배경 트리: 딤 아래에 있어 직접 클릭이 안 되므로, [배경 트리] 선택 후 KV 빈 곳을 드래그/휠로 조정
  const kv=document.querySelector('.kv');let tdrag=null;
  kv.addEventListener('pointerdown',e=>{
    if(sel!=='tree'||e.target.closest('.kvhero,.kvedit-panel,a,button'))return;
    tdrag={x:e.clientX,y:e.clientY,s:JSON.parse(JSON.stringify(st.tree))};e.preventDefault();
  });
  addEventListener('pointermove',e=>{if(!tdrag)return;st.tree.l=tdrag.s.l+(e.clientX-tdrag.x)/vw();st.tree.b=tdrag.s.b-(e.clientY-tdrag.y);apply()});
  addEventListener('pointerup',()=>{tdrag=null});
  kv.addEventListener('wheel',e=>{if(sel!=='tree'||e.target.closest('.kvhero,.kvedit-panel'))return;e.preventDefault();st.tree.w=Math.max(5,Math.min(70,st.tree.w-e.deltaY*.01));apply()},{passive:false});
  select('hero');
}
