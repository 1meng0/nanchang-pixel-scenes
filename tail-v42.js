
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
   时间轴：全局时钟（画廊与灯箱共用，拖动期间时间连续、松手无缝续播）
   ===================================================================== */
const TL_SPAN = 60;                    // 时间轴一圈 60 秒，循环显示；画面时间单调连续，不随循环回绕
let animT = 0;                         // 主时钟（秒）：所有场景都由它驱动
let tlPlaying = true;                  // 是否在播放
let tlScrubbing = false;               // 是否正在拖动 / 键盘调节时间轴
let tlCycle = 0;                       // 当前所在循环的起点（TL_SPAN 的整数倍）
let tlSliderVal = 0;                   // 拖动时滑块的当前值（0–TL_SPAN）
const tlEl = document.getElementById('timeline');
const tlRange = document.getElementById('tlRange');
const tlRead = document.getElementById('tlRead');
const tlPlay = document.getElementById('tlPlay');

function tlFmt(t, withCs){
  t = Math.max(0, t);
  const m = Math.floor(t / 60), s = t - m * 60;
  const ss = withCs === false ? String(Math.floor(s)).padStart(2, '0') : s.toFixed(2).padStart(5, '0');
  return String(m).padStart(2, '0') + ':' + ss;
}
function tlPhase(){ const p = animT % TL_SPAN; return p < 0 ? p + TL_SPAN : p; }
function tlSyncUI(){
  const p = tlScrubbing ? tlSliderVal : tlPhase();
  tlRead.textContent = tlFmt(p) + ' / ' + tlFmt(TL_SPAN, false);
  if(!tlScrubbing) tlRange.value = p.toFixed(2);
  tlRange.style.setProperty('--p', Math.max(0, Math.min(100, p / TL_SPAN * 100)).toFixed(3) + '%');
  tlEl.classList.toggle('paused', !tlPlaying);
  tlEl.classList.toggle('scrubbing', tlScrubbing);
  tlPlay.textContent = tlPlaying ? '⏸' : '▶';
  tlPlay.setAttribute('aria-pressed', tlPlaying ? 'true' : 'false');
  tlPlay.title = tlPlaying ? '暂停（空格）' : '播放（空格）';
}
function tlBeginScrub(){
  if(tlScrubbing) return;
  tlScrubbing = true;
  const p = tlPhase();
  tlCycle = animT - p;                 // 从当前画面时刻接着走，抓起滑块的一瞬间不跳帧
  tlSliderVal = p;
}
function tlApplySlider(v){
  v = Math.max(0, Math.min(TL_SPAN, +v));
  if(!tlScrubbing) tlBeginScrub();
  const prev = tlSliderVal;
  if(prev >= TL_SPAN - 0.001 && v <= 0.001) tlCycle += TL_SPAN;       // 从 60 秒端绕回 0 秒端：画面时间继续向前，不倒退
  else if(prev <= 0.001 && v >= TL_SPAN - 0.001) tlCycle -= TL_SPAN;  // 从 0 秒端绕到 60 秒端：画面时间继续向前
  tlSliderVal = v;
  animT = tlCycle + v;
  tlSyncUI();
  drawAll(animT);                      // 输入事件里立刻重绘，拖动跟手
}
function tlEndScrub(){
  if(!tlScrubbing) return;
  tlScrubbing = false;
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
  if(tlPlaying && !tlScrubbing) animT += dt;
  if(now - lastDraw < 33) return;      // 常规播放 ~30fps；拖动时由 input 事件立即重绘，跟到指针频率
  lastDraw = now;
  tlSyncUI();
  drawAll(animT);
}
requestAnimationFrame(frame);
/* 对外暴露：便于其他动画工程 / 工具直接调用 */
window.NC = { list: SCENE_LIST, crowd: NC_CROWD, sound: NCSound,
  clock: {
    now: function(){ return animT; },
    seek: function(t){ animT = Math.max(0, +t || 0); tlCycle = Math.floor(animT / TL_SPAN) * TL_SPAN; tlSliderVal = animT - tlCycle; tlEndScrub(); tlSyncUI(); drawAll(animT); },
    play: function(){ if(!tlPlaying) tlTogglePlay(); },
    pause: function(){ if(tlPlaying) tlTogglePlay(); },
    toggle: function(){ tlTogglePlay(); },
    isPlaying: function(){ return tlPlaying; },
    span: TL_SPAN
  },
  draw: function(i, c, time, opt){ scenePaint(c, SCENE_LIST[(i%SCENE_LIST.length+SCENE_LIST.length)%SCENE_LIST.length], time||0, opt||{}); } };
