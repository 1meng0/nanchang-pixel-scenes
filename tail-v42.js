
/* =====================================================================
   画廊
   ===================================================================== */
const grid = document.getElementById('grid');
const entries = [];
let crowdOn = false;
let hoverId = null;
let lastGroup = '';
SCENE_LIST.forEach((s,i)=>{
  if(s.group && s.group!==lastGroup){
    lastGroup = s.group;
    const gh = document.createElement('div');
    gh.className = 'group-head';
    gh.innerHTML = '<div class="gh-k">CLOSE-UP SHOTS · 特写镜头库</div>'+
      '<div class="gh-t">把镜头拉近，看真实细节</div>'+
      '<div class="gh-d">纪念塔 / 八一大桥 / 太空舱 / 观景台 / 喷泉 / 灯巷 —— 6 个特写视角，同样 640×360 纯代码逐像素，点开可继续放大与开镜（右上角音效 / 人群开关同样生效）。</div>';
    grid.appendChild(gh);
  }
  const btn = document.createElement('button');
  btn.className = 'card'; btn.type = 'button'; btn.dataset.idx = i;
  btn.setAttribute('aria-label', (i+1)+'. '+s.title+'，点击放大');
  btn.innerHTML = '<span class="tag">'+s.id.toUpperCase()+'</span><span class="snd">♪ SOUND</span><canvas width="'+W+'" height="'+H+'"></canvas>'+
    '<div class="meta"><span class="num">'+String(i+1).padStart(2,'0')+'</span><span class="name">'+s.title+'</span><span class="zoomhint">点击放大 · 可开镜</span></div>'+
    '<div class="desc">'+s.desc+'</div>';
  const cv = btn.querySelector('canvas');
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  entries.push({ btn, ctx, visible:false, data:s });
  btn.addEventListener('click', ()=>openLB(i));
  btn.addEventListener('pointerenter', ()=>{ hoverId=s.id; if(NCSound.isOn() && lb.hidden) NCSound.play(s.id); });
  btn.addEventListener('pointerleave', ()=>{ if(hoverId===s.id) hoverId=null; if(NCSound.isOn() && lb.hidden) NCSound.stop(); });
  btn.addEventListener('focus', ()=>{ if(NCSound.isOn() && lb.hidden) NCSound.play(s.id); });
  btn.addEventListener('blur', ()=>{ if(NCSound.isOn() && lb.hidden) NCSound.stop(); });
  grid.appendChild(btn);
});

const io = new IntersectionObserver(list=>{
  list.forEach(en=>{ if(en.target.dataset.idx!==undefined) entries[+en.target.dataset.idx].visible = en.isIntersecting; });
}, {rootMargin:'180px'});
entries.forEach(en=>io.observe(en.btn));

/* =====================================================================
   灯箱：缩放 · 平移 · 放大镜
   ===================================================================== */
const lb = document.getElementById('lightbox');
const stage = document.getElementById('lbStage');
const lbCv = document.getElementById('lbCanvas');
const lbCtx = lbCv.getContext('2d');
const lensCv = document.getElementById('lensCanvas');
const lensCtx = lensCv.getContext('2d');
const zoomTag = document.getElementById('zoomTag');
const zoomLabel = document.getElementById('zoomLabel');
const lbNum = document.getElementById('lbNum');
const lbTitle = document.getElementById('lbTitle');
const lbDesc = document.getElementById('lbDesc');
const lensBtn = document.getElementById('lensBtn');

const sceneCv = document.createElement('canvas');
sceneCv.width = W; sceneCv.height = H;
const sceneCtx = sceneCv.getContext('2d');
sceneCtx.imageSmoothingEnabled = false;
lensCtx.imageSmoothingEnabled = false;

let lbIndex = -1;
let zoom = 1, panX = W/2, panY = H/2;
let VW = 640, VH = 360;
let lensOn = !!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches);
let lensPos = null;
const pointers = new Map();
let drag = null, pinch = null;

function updateLensBtn(){ lensBtn.classList.toggle('on', lensOn); }
updateLensBtn();

function clampPan(){
  const hx = W/(2*zoom), hy = H/(2*zoom);
  panX = Math.min(W-hx, Math.max(hx, panX));
  panY = Math.min(H-hy, Math.max(hy, panY));
}
function updateZoomUI(){
  const p = Math.round(zoom*100)+'%';
  zoomTag.textContent = p;
  zoomLabel.textContent = p;
  lbCv.classList.toggle('zoomed', zoom > 1.01);
}
function fitScale(){ return VW / W; }
function setZoom(nz, ax, ay){
  nz = Math.min(12, Math.max(1, nz));
  if(ax===undefined){ ax = VW/2; ay = VH/2; }
  const f = fitScale()*zoom;
  const sx = panX + (ax - VW/2)/(f), sy = panY + (ay - VH/2)/(f);
  zoom = nz;
  if(zoom <= 1.001){ zoom = 1; panX = W/2; panY = H/2; }
  else {
    const f2 = fitScale()*zoom;
    panX = sx - (ax - VW/2)/f2;
    panY = sy - (ay - VH/2)/f2;
    clampPan();
  }
  updateZoomUI();
  drawView();
}

function resizeCanvas(){
  const rect = lbCv.getBoundingClientRect();
  if(rect.width < 20) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  VW = Math.max(320, Math.round(rect.width * dpr));
  VH = Math.round(VW * H / W);
  lbCv.width = VW; lbCv.height = VH;
  lbCtx.imageSmoothingEnabled = false;
  clampPan();
  drawView();
}

function drawSceneToSceneCanvas(t){
  if(lbIndex < 0) return;
  sceneCtx.save();
  sceneCtx.imageSmoothingEnabled = false;
  sceneCtx.clearRect(0,0,W,H);
  scenePaint(sceneCtx, SCENE_LIST[lbIndex], t, {crowd:crowdOn});
  applyDaylight(sceneCtx, SCENE_LIST[lbIndex], dayT, t);
  sceneCtx.restore();
}

function drawLens(){
  if(!lensOn || !lensPos || lbIndex < 0){ lensCv.style.display = 'none'; return; }
  const rect = lbCv.getBoundingClientRect();
  const stRect = stage.getBoundingClientRect();
  if(rect.width < 20){ lensCv.style.display='none'; return; }
  lensCv.style.display = 'block';
  const size = lensCv.clientWidth || 140;
  const cx = rect.left - stRect.left + lensPos.u * rect.width;
  const cy = rect.top - stRect.top + lensPos.v * rect.height;
  let left = cx - size*0.5 + size*0.62;
  let top  = cy - size*0.5 - size*0.62;
  if(left + size > stRect.width - 4) left = cx - size*0.5 - size*0.62 - size*0.24;
  if(left < 4) left = 4;
  if(top < 4) top = cy + size*0.35;
  if(top + size > stRect.height - 4) top = stRect.height - size - 4;
  lensCv.style.left = Math.round(left) + 'px';
  lensCv.style.top = Math.round(top) + 'px';

  const sx = panX + (lensPos.u*VW - VW/2)/(fitScale()*zoom);
  const sy = panY + (lensPos.v*VH - VH/2)/(fitScale()*zoom);
  const LW = lensCv.width, LH = lensCv.height;
  const span = 46;                      // 放大镜内显示的场景像素范围
  const z = LW / span;
  lensCtx.clearRect(0,0,LW,LH);
  lensCtx.imageSmoothingEnabled = false;
  lensCtx.save();
  lensCtx.beginPath(); lensCtx.arc(LW/2, LH/2, LW/2 - 2, 0, 6.2832); lensCtx.clip();
  lensCtx.fillStyle = '#05080f'; lensCtx.fillRect(0,0,LW,LH);
  lensCtx.drawImage(sceneCv, sx - span/2, sy - span/2, span, span, 0, 0, LW, LH);
  // 像素网格
  lensCtx.strokeStyle = 'rgba(255,255,255,.11)'; lensCtx.lineWidth = 1;
  for(let i=1;i<span;i++){
    const p = Math.round(i*z)+0.5;
    lensCtx.beginPath(); lensCtx.moveTo(p,0); lensCtx.lineTo(p,LH); lensCtx.stroke();
    lensCtx.beginPath(); lensCtx.moveTo(0,p); lensCtx.lineTo(LW,p); lensCtx.stroke();
  }
  // 十字准星
  lensCtx.strokeStyle = 'rgba(255,209,102,.55)'; lensCtx.lineWidth = 2;
  lensCtx.beginPath(); lensCtx.moveTo(LW/2,0); lensCtx.lineTo(LW/2,LH); lensCtx.moveTo(0,LH/2); lensCtx.lineTo(LW,LH/2); lensCtx.stroke();
  lensCtx.restore();
}

function drawView(){
  if(lbIndex < 0 || VW < 20) return;
  const f = fitScale()*zoom;
  lbCtx.imageSmoothingEnabled = false;
  lbCtx.fillStyle = '#05080f';
  lbCtx.fillRect(0,0,VW,VH);
  const ox = Math.round(VW/2 - panX*f), oy = Math.round(VH/2 - panY*f);
  lbCtx.drawImage(sceneCv, 0,0,W,H, ox, oy, Math.round(W*f), Math.round(H*f));
  drawLens();
}

function openLB(i){
  lbIndex = (i + SCENE_LIST.length) % SCENE_LIST.length;
  const s = SCENE_LIST[lbIndex];
  lbNum.textContent = String(lbIndex+1).padStart(2,'0') + ' / ' + String(SCENE_LIST.length).padStart(2,'0');
  lbTitle.textContent = s.title;
  lbDesc.textContent = s.desc;
  zoom = 1; panX = W/2; panY = H/2;
  pointers.clear(); drag = null; pinch = null; lensPos = null;
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  updateZoomUI();
  drawSceneToSceneCanvas(animT);
  if(NCSound.isOn()) NCSound.play(s.id);
  requestAnimationFrame(()=>{ resizeCanvas(); });
}
function closeLB(){
  lb.hidden = true; lbIndex = -1; pointers.clear(); drag = null; pinch = null; lensPos = null;
  lensCv.style.display = 'none';
  document.body.style.overflow = '';
  if(NCSound.isOn()) NCSound.stop();
}
function stepLB(d){ if(lbIndex >= 0) openLB(lbIndex + d); }

document.getElementById('lbPrev').addEventListener('click', e=>{ e.stopPropagation(); stepLB(-1); });
document.getElementById('lbNext').addEventListener('click', e=>{ e.stopPropagation(); stepLB(1); });
document.getElementById('lbClose').addEventListener('click', e=>{ e.stopPropagation(); closeLB(); });
document.getElementById('zoomIn').addEventListener('click', e=>{ e.stopPropagation(); setZoom(zoom*1.6); });
document.getElementById('zoomOut').addEventListener('click', e=>{ e.stopPropagation(); setZoom(zoom/1.6); });
document.getElementById('zoomFit').addEventListener('click', e=>{ e.stopPropagation(); setZoom(1); });
lensBtn.addEventListener('click', e=>{
  e.stopPropagation();
  lensOn = !lensOn;
  if(!lensOn) lensPos = null;
  updateLensBtn();
  drawView();
});
lb.addEventListener('click', e=>{ if(e.target === lb) closeLB(); });

/* ---- 指针交互：拖拽 / 双指缩放 / 放大镜 ---- */
function canvasPoint(e){
  const r = lbCv.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
  return { x:u*VW, y:v*VH, u, v };
}
lbCv.addEventListener('pointerdown', e=>{
  if(lbIndex < 0) return;
  e.preventDefault();
  try{ lbCv.setPointerCapture(e.pointerId); }catch(_){}
  const cp = canvasPoint(e);
  pointers.set(e.pointerId, { cx:e.clientX, cy:e.clientY, x:cp.x, y:cp.y });
  if(pointers.size === 1){
    if(e.pointerType === 'mouse' || !lensOn){
      drag = { id:e.pointerId, x:cp.x, y:cp.y, panX, panY };
      lbCv.classList.add('dragging');
    }
    if(lensOn){ lensPos = { u:Math.max(0,Math.min(1,cp.u)), v:Math.max(0,Math.min(1,cp.v)) }; }
  } else if(pointers.size === 2){
    drag = null; lbCv.classList.remove('dragging');
    const arr = [...pointers.values()];
    pinch = { d:Math.hypot(arr[0].cx-arr[1].cx, arr[0].cy-arr[1].cy), zoom };
  }
});
lbCv.addEventListener('pointermove', e=>{
  if(lbIndex < 0) return;
  const r = lbCv.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
  if(lensOn && u >= -0.01 && u <= 1.01 && v >= -0.01 && v <= 1.01){
    lensPos = { u:Math.max(0,Math.min(1,u)), v:Math.max(0,Math.min(1,v)) };
  }
  if(pointers.has(e.pointerId)) pointers.set(e.pointerId, { cx:e.clientX, cy:e.clientY, x:u*VW, y:v*VH });
  if(pointers.size === 2 && pinch){
    const arr = [...pointers.values()];
    const d = Math.hypot(arr[0].cx-arr[1].cx, arr[0].cy-arr[1].cy);
    if(pinch.d > 4){
      const mx = (arr[0].cx+arr[1].cx)/2, my = (arr[0].cy+arr[1].cy)/2;
      const ax = (mx - r.left)/r.width * VW, ay = (my - r.top)/r.height * VH;
      const f = fitScale()*zoom;
      const sx = panX + (ax - VW/2)/f, sy = panY + (ay - VH/2)/f;
      zoom = Math.min(12, Math.max(1, pinch.zoom * d / pinch.d));
      const f2 = fitScale()*zoom;
      if(zoom <= 1.001){ zoom = 1; panX = W/2; panY = H/2; }
      else { panX = sx - (ax - VW/2)/f2; panY = sy - (ay - VH/2)/f2; clampPan(); }
      updateZoomUI();
    }
    return;
  }
  if(drag && drag.id === e.pointerId){
    const cp = canvasPoint(e), f = fitScale()*zoom;
    panX = drag.panX - (cp.x - drag.x)/f;
    panY = drag.panY - (cp.y - drag.y)/f;
    clampPan();
  }
});
function releasePointer(e){
  pointers.delete(e.pointerId);
  if(drag && drag.id === e.pointerId){ drag = null; lbCv.classList.remove('dragging'); }
  if(pointers.size < 2) pinch = null;
  if(e.pointerType !== 'mouse' && pointers.size === 0) lensPos = null;
}
lbCv.addEventListener('pointerup', releasePointer);
lbCv.addEventListener('pointercancel', releasePointer);
lbCv.addEventListener('pointerleave', e=>{ if(e.pointerType === 'mouse') lensPos = null; });

lbCv.addEventListener('wheel', e=>{
  if(lbIndex < 0) return;
  e.preventDefault();
  const r = lbCv.getBoundingClientRect();
  const ax = (e.clientX - r.left)/r.width * VW, ay = (e.clientY - r.top)/r.height * VH;
  const dy = e.deltaMode === 1 ? e.deltaY*32 : e.deltaY;
  setZoom(zoom * Math.exp(-dy*0.0014), ax, ay);
}, {passive:false});

lbCv.addEventListener('dblclick', e=>{
  if(lbIndex < 0) return;
  const r = lbCv.getBoundingClientRect();
  const ax = (e.clientX - r.left)/r.width * VW, ay = (e.clientY - r.top)/r.height * VH;
  if(zoom > 1.05) setZoom(1); else setZoom(3, ax, ay);
});

window.addEventListener('keydown', e=>{
  if((e.key === ' ' || e.code === 'Space') && e.target && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)){
    e.preventDefault(); tlTogglePlay(); return;
  }
  if(e.key === 'm' || e.key === 'M'){ toggleSound(); return; }
  if(e.key === 'c' || e.key === 'C'){ toggleCrowd(); return; }
  if(lb.hidden) return;
  if(e.key === 'Escape') closeLB();
  else if(e.key === 'ArrowLeft') stepLB(-1);
  else if(e.key === 'ArrowRight') stepLB(1);
  else if(e.key === '+' || e.key === '=') setZoom(zoom*1.5);
  else if(e.key === '-' || e.key === '_') setZoom(zoom/1.5);
  else if(e.key === '0') setZoom(1);
  else if(e.key === 'l' || e.key === 'L'){
    lensOn = !lensOn; if(!lensOn) lensPos = null; updateLensBtn(); drawView();
  }
});
window.addEventListener('resize', ()=>{ if(lbIndex >= 0) resizeCanvas(); });
if(window.ResizeObserver){ new ResizeObserver(()=>{ if(lbIndex >= 0) resizeCanvas(); }).observe(stage); }

/* =====================================================================
   音效 / 人群 开关
   ===================================================================== */
const swSound = document.getElementById('swSound');
const swCrowd = document.getElementById('swCrowd');
function updateSwitches(){
  const so = NCSound.isOn();
  swSound.setAttribute('aria-pressed', so ? 'true' : 'false');
  swSound.textContent = so ? '🔊 音效 · 开' : '🔇 音效 · 关';
  swCrowd.setAttribute('aria-pressed', crowdOn ? 'true' : 'false');
  swCrowd.textContent = crowdOn ? '👥 人群 · 开' : '👥 人群 · 关';
}
function toggleSound(){
  const so = NCSound.toggle();
  updateSwitches();
  if(so){
    if(!lb.hidden && lbIndex >= 0) NCSound.play(SCENE_LIST[lbIndex].id);
    else if(hoverId) NCSound.play(hoverId);
  }
}
function toggleCrowd(){
  crowdOn = !crowdOn;
  updateSwitches();
  if(!lb.hidden && lbIndex >= 0){ drawSceneToSceneCanvas(animT); drawView(); }
}
swSound.addEventListener('click', e=>{ e.stopPropagation(); toggleSound(); });
swCrowd.addEventListener('click', e=>{ e.stopPropagation(); toggleCrowd(); });
updateSwitches();

/* =====================================================================
   全天时间轴 + 24 小时光照（画廊与灯箱共用；拖动实时预览，松手继续走时间）
   ===================================================================== */
const DAY_HOURS = 24;
const DAY_PLAY_SECONDS = 120;          // 自动播放：120 秒走完一整天（1 秒 = 12 分钟）
let animT = 0;                         // 场景动画时钟（秒）：所有场景内部的动效由它驱动，单调连续
let dayT = 10;                         // 一天中的时刻（小时，0–24 连续值）：初始 10:00 上午
let tlPlaying = true;                  // 是否在播放（动画 + 时刻一起走）
let tlScrubbing = false;               // 是否正在拖动 / 键盘调节时间轴
let tlSliderMin = 600;                 // 拖动时滑块当前值（分钟，0–1440）
/* 兼容旧版页面 DOM（如果线上首页还是 v4.2 的 0–60 秒时间轴，这里会自动升级成全天时间轴；新版 head 自带这些节点则不重复处理） */
(function(){
  const tl = document.getElementById('timeline');
  if(!tl) return;
  const rg = document.getElementById('tlRange');
  if(!document.getElementById('tlPhase')){
    const read = document.getElementById('tlRead');
    if(read && read.parentNode){
      const ph = document.createElement('span');
      ph.className = 'tl-phase'; ph.id = 'tlPhase'; ph.textContent = '上午';
      const wrap = document.createElement('span'); wrap.className = 'tl-right';
      read.parentNode.insertBefore(wrap, read);
      wrap.appendChild(ph); wrap.appendChild(read);
      const k = tl.querySelector('.tl-k');
      if(k) k.innerHTML = 'TIMELINE · 全天时间轴<i>拖动查看 24 小时光照 · 松手继续走完全天</i>';
      const st = document.createElement('style');
      st.textContent = '.tl-right{display:flex;align-items:baseline;gap:7px;white-space:nowrap}'+
        '.tl-phase{font:700 10px/1 ui-monospace,Consolas,monospace;letter-spacing:.08em;color:#9fb4e0;background:#101c38;border:1px solid #24345a;padding:3px 6px}'+
        '.tl-range::-webkit-slider-runnable-track{box-sizing:border-box;height:10px;border:2px solid #2c4270;background:linear-gradient(90deg,rgba(255,209,102,.92) 0%,rgba(255,209,102,.92) var(--p,0%),rgba(255,209,102,0) var(--p,0%)),linear-gradient(90deg,#0d1734 0%,#1c315e 14%,#ffb46a 24%,#7fc2ff 34%,#8fd0ff 50%,#7fc2ff 66%,#ff9a5c 76%,#1c315e 86%,#0d1734 100%)}'+
        '.tl-range::-moz-range-track{height:10px;border:2px solid #2c4270;background:linear-gradient(90deg,#0d1734 0%,#1c315e 14%,#ffb46a 24%,#7fc2ff 34%,#8fd0ff 50%,#7fc2ff 66%,#ff9a5c 76%,#1c315e 86%,#0d1734 100%)}'+
        '.tl-range::-moz-range-progress{height:6px;background:rgba(255,209,102,.9)}';
      document.head.appendChild(st);
      const foot = document.querySelector('.foot');
      if(foot) foot.innerHTML = foot.innerHTML.replace('底部 <b>时间轴</b> 可拖动查看任意时刻（松手无缝续播）', '底部 <b>全天时间轴</b> 可在 00:00–24:00 间拖动，查看清晨 / 正午 / 黄昏 / 夜晚的光照变化（松手继续自动走完全天，约 2 分钟一昼夜）');
      const sub = document.querySelector('.hero .sub');
      if(sub) sub.insertAdjacentHTML('beforeend', '<b>本版新增全天 24 小时光照</b>：底部时间轴可在 00:00–24:00 之间任意拖动，清晨泛粉、正午通透、黄昏铺金、入夜转深蓝并亮起暖光，19 景的天空、明暗与灯光氛围随时刻连续变化；松手后约 2 分钟自动走完一整天。');
    }
  }
  if(rg){ rg.min = '0'; rg.max = '1440'; rg.step = '1'; rg.setAttribute('aria-label', '一天中的时间（0 到 24 小时）'); }
  tl.setAttribute('aria-label', '全天时间轴（0 到 24 小时）');
})();
const tlEl = document.getElementById('timeline');
const tlRange = document.getElementById('tlRange');
const tlRead = document.getElementById('tlRead');
const tlPhaseEl = document.getElementById('tlPhase');
const tlPlay = document.getElementById('tlPlay');

/* 底图本身画的是夜景 / 黄昏的场景（白天需要被天光提亮；日景底图入夜则乘夜色） */
const NIGHT_BASE = {ganjiang:1, qiushui:1, shengjin:1, nightmarket:1, twin:1, starcabin:1, fountain:1, lanternlane:1};
const TWILIGHT_BASE = {tengwang:1, bayibridge:1, tengterrace:1};

function clamp01(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
function smoothstep(a, b, x){ const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); }
function dayMod(h){ h %= 24; return h < 0 ? h + 24 : h; }

/* 光照系数：dayF 白昼强度 / nightF 夜晚强度 / dawnF 清晨暖光 / duskF 黄昏暖光 */
function dayLightInfo(h){
  h = dayMod(h);
  const dayF = smoothstep(5.2, 7.6, h) * (1 - smoothstep(17.0, 19.4, h));
  const nightF = clamp01(1 - smoothstep(4.6, 6.4, h) + smoothstep(17.8, 20.4, h));
  const dawnF = Math.exp(-Math.pow((h - 6.05) / 0.95, 2));
  const duskF = Math.exp(-Math.pow((h - 18.0) / 1.05, 2));
  return {dayF: dayF, nightF: nightF, dawnF: dawnF, duskF: duskF};
}

/* 画面上缘的稀疏星点（只放在天空最上方，避免压在建筑上） */
const SKY_STARS = (function(){
  const arr = []; let sd = 20261225;
  function rnd(){ sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }
  for(let i = 0; i < 22; i++){
    arr.push({ x: Math.floor(rnd() * W), y: Math.floor(rnd() * H * 0.16), ph: rnd() * 6.283, big: rnd() < 0.28 });
  }
  return arr;
})();

/* 给画完的场景叠加当前时刻的光照：只做全屏色调与光感，不改动原场景的逐像素内容 */
function applyDaylight(ctx, scene, h, at){
  h = dayMod(h);
  const d = dayLightInfo(h);
  const dayF = d.dayF, nightF = d.nightF, goldF = Math.max(d.dawnF, d.duskF);
  const id = scene && scene.id;
  const base = NIGHT_BASE[id] ? 'night' : TWILIGHT_BASE[id] ? 'twilight' : 'day';

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1) 夜景 / 黄昏底图在白天被天光提亮：左上角来光的柔和方向光（正午最亮，傍晚自动消退）
  if(base !== 'day' && dayF > 0.01){
    const lift = (base === 'night' ? 0.50 : 0.42) * dayF * (id === 'starcabin' ? 0.42 : 1);
    const lg = ctx.createRadialGradient(W * 0.24, H * 0.08, 10, W * 0.24, H * 0.08, W * 1.02);
    lg.addColorStop(0, 'rgba(255,246,222,' + lift.toFixed(3) + ')');
    lg.addColorStop(0.45, 'rgba(240,244,255,' + (lift * 0.84).toFixed(3) + ')');
    lg.addColorStop(1, 'rgba(190,214,255,' + (lift * 0.58).toFixed(3) + ')');
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 1;
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = 0.20 * dayF;
    ctx.fillStyle = '#fff0d0';
    ctx.fillRect(0, 0, W, H);
  }

  // 2) 日景底图入夜：乘一层夜色（顶部深蓝，贴近地面略暖），原图越亮的地方变暗得越明显
  if(base !== 'night' && nightF > 0.01){
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgb(38,52,102)');
    g.addColorStop(0.55, 'rgb(72,84,140)');
    g.addColorStop(1, 'rgb(118,106,136)');
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.98 * nightF;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // 3) 清晨 / 黄昏：暖色柔光 + 天顶色偏 + 来自日出 / 日落方向的天光晕
  if(goldF > 0.02){
    const warm = goldF * (1 - 0.55 * nightF);
    const isDawn = d.dawnF >= d.duskF;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if(isDawn){
      g.addColorStop(0, 'rgba(255,146,176,' + (0.72 * warm).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(255,196,150,' + (0.52 * warm).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,230,184,' + (0.32 * warm).toFixed(3) + ')');
    } else {
      g.addColorStop(0, 'rgba(255,126,84,' + (0.62 * warm).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(255,176,104,' + (0.46 * warm).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,214,140,' + (0.28 * warm).toFixed(3) + ')');
    }
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 天顶薄薄一层暖色（screen）+ 清晨的粉紫薄雾（multiply），让清晨偏粉、黄昏偏橙更明显
    ctx.globalCompositeOperation = 'screen';
    const tg = ctx.createLinearGradient(0, 0, 0, H * 0.78);
    if(isDawn){
      tg.addColorStop(0, 'rgba(255,140,178,' + (0.38 * warm).toFixed(3) + ')');
      tg.addColorStop(0.5, 'rgba(255,172,158,' + (0.16 * warm).toFixed(3) + ')');
      tg.addColorStop(1, 'rgba(255,190,160,0)');
    } else {
      tg.addColorStop(0, 'rgba(255,128,70,' + (0.20 * warm).toFixed(3) + ')');
      tg.addColorStop(1, 'rgba(255,160,90,0)');
    }
    ctx.fillStyle = tg;
    ctx.fillRect(0, 0, W, H * 0.78);

    if(isDawn){
      const pg = ctx.createLinearGradient(0, 0, 0, H);
      pg.addColorStop(0, 'rgb(255,198,222)');
      pg.addColorStop(0.6, 'rgb(255,218,214)');
      pg.addColorStop(1, 'rgb(255,232,212)');
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.26 * warm;
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'screen';
    }

    const rx = isDawn ? W * 0.26 : W * 0.74;
    const rg = ctx.createRadialGradient(rx, H * 0.30, 6, rx, H * 0.30, W * 0.62);
    rg.addColorStop(0, 'rgba(255,214,150,' + ((isDawn ? 0.40 : 0.32) * warm).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  }

  // 4) 夜晚：近地面的城市暖光 + 画面上缘的星点
  if(nightF > 0.04){
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 1;
    const lg = ctx.createLinearGradient(0, H * 0.55, 0, H);
    lg.addColorStop(0, 'rgba(255,150,80,0)');
    lg.addColorStop(1, 'rgba(255,150,80,' + (0.17 * nightF).toFixed(3) + ')');
    ctx.fillStyle = lg;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#eef3ff';
    for(let i = 0; i < SKY_STARS.length; i++){
      const st = SKY_STARS[i];
      const tw = 0.55 + 0.45 * Math.sin((at || 0) * 1.4 + st.ph);
      ctx.globalAlpha = nightF * tw * (st.big ? 0.85 : 0.55);
      ctx.fillRect(st.x, st.y, st.big ? 2 : 1, st.big ? 2 : 1);
    }
  }
  ctx.restore();
}

function dayHM(h){
  const total = Math.round(dayMod(h) * 60);
  if(total >= 1440) return '24:00';
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}
function dayPhaseName(h){
  h = dayMod(h);
  if(h < 5) return '夜晚';
  if(h < 7) return '清晨';
  if(h < 11) return '上午';
  if(h < 14) return '正午';
  if(h < 17) return '下午';
  if(h < 20) return '黄昏';
  return '夜晚';
}
function tlSyncUI(){
  let mins, text;
  if(tlScrubbing){
    mins = tlSliderMin;
    text = tlSliderMin >= 1440 ? '24:00' : dayHM(tlSliderMin / 60);
  } else {
    mins = dayMod(dayT) * 60;
    text = dayHM(dayT);
  }
  tlRead.textContent = text + ' / 24:00';
  tlPhaseEl.textContent = dayPhaseName(tlScrubbing ? tlSliderMin / 60 : dayT);
  if(!tlScrubbing) tlRange.value = String(Math.min(1439, Math.round(mins) % 1440));
  tlRange.style.setProperty('--p', Math.max(0, Math.min(100, mins / 14.4)).toFixed(3) + '%');
  tlEl.classList.toggle('paused', !tlPlaying);
  tlEl.classList.toggle('scrubbing', tlScrubbing);
  tlPlay.textContent = tlPlaying ? '⏸' : '▶';
  tlPlay.setAttribute('aria-pressed', tlPlaying ? 'true' : 'false');
  tlPlay.title = tlPlaying ? '暂停（空格）' : '播放（空格）';
}
function tlBeginScrub(){
  if(tlScrubbing) return;
  tlScrubbing = true;
  tlSliderMin = Math.min(1440, Math.round(dayMod(dayT) * 60));   // 抓起滑块的一瞬间不跳时刻
}
function tlApplySlider(v){
  v = Math.max(0, Math.min(1440, +v || 0));
  if(!tlScrubbing) tlBeginScrub();
  tlSliderMin = v;
  dayT = (v / 60) % 24;              // 光照对 24 小时是周期函数，24:00 与 00:00 完全一致，跨午夜无缝
  tlSyncUI();
  drawAll(animT);                    // 输入事件里立刻重绘，拖动跟手、光照实时变化
}
function tlEndScrub(){
  if(!tlScrubbing) return;
  tlScrubbing = false;
  dayT = tlSliderMin >= 1440 ? 0 : tlSliderMin / 60;
  tlSyncUI();
}
function tlTogglePlay(){
  tlPlaying = !tlPlaying;
  tlSyncUI();
}

tlRange.addEventListener('pointerdown', ()=>{ tlBeginScrub(); });
tlRange.addEventListener('input', ()=>{ tlApplySlider(tlRange.value); });
tlRange.addEventListener('change', ()=>{ tlEndScrub(); });
tlRange.addEventListener('pointerup', ()=>{ tlEndScrub(); });
tlRange.addEventListener('pointercancel', ()=>{ tlEndScrub(); });
tlRange.addEventListener('blur', ()=>{ tlEndScrub(); });
tlPlay.addEventListener('click', e=>{ e.stopPropagation(); tlTogglePlay(); });
tlSyncUI();

/* =====================================================================
   渲染循环
   ===================================================================== */
let lastDraw = 0, tlLastNow = 0;
function drawAll(t){
  for(let i=0;i<entries.length;i++){
    const en = entries[i];
    if(en.visible){
      en.ctx.save();
      en.ctx.imageSmoothingEnabled = false;
      en.ctx.clearRect(0,0,W,H);
      scenePaint(en.ctx, en.data, t, {crowd:crowdOn});
      en.ctx.restore();
      applyDaylight(en.ctx, en.data, dayT, t);
    }
  }
  if(lbIndex >= 0){
    drawSceneToSceneCanvas(t);
    drawView();
  }
}
function frame(now){
  requestAnimationFrame(frame);
  if(!tlLastNow) tlLastNow = now;
  const dt = Math.min(0.1, Math.max(0, (now - tlLastNow) / 1000));   // 单步封顶，切后台回来不跳时间
  tlLastNow = now;
  if(tlPlaying && !tlScrubbing){
    animT += dt;
    dayT = (dayT + dt * (DAY_HOURS / DAY_PLAY_SECONDS)) % 24;
  }
  if(now - lastDraw < 33) return;      // 常规播放 ~30fps；拖动时由 input 事件立即重绘，跟到指针频率
  lastDraw = now;
  tlSyncUI();
  drawAll(animT);
}
requestAnimationFrame(frame);
/* 对外暴露：便于其他动画工程 / 工具直接调用 */
window.NC = { list: SCENE_LIST, crowd: NC_CROWD, sound: NCSound,
  clock: {
    now: function(){ return animT; },                 // 场景动画时钟（秒）
    day: function(){ return dayT; },                  // 一天中的时刻（小时，0–24）
    setDay: function(h){ tlScrubbing = false; dayT = dayMod(+h || 0); tlSyncUI(); drawAll(animT); },
    dayText: function(){ return dayHM(dayT); },
    seek: function(t){ tlScrubbing = false; animT = Math.max(0, +t || 0); tlSyncUI(); drawAll(animT); },
    play: function(){ if(!tlPlaying) tlTogglePlay(); },
    pause: function(){ if(tlPlaying) tlTogglePlay(); },
    toggle: function(){ tlTogglePlay(); },
    isPlaying: function(){ return tlPlaying; },
    span: DAY_HOURS,                                  // 时间轴跨度：24 小时
    playSeconds: DAY_PLAY_SECONDS                     // 自动播放走完全天所需秒数
  },
  draw: function(i, c, time, opt){ scenePaint(c, SCENE_LIST[(i%SCENE_LIST.length+SCENE_LIST.length)%SCENE_LIST.length], time||0, opt||{}); } };
