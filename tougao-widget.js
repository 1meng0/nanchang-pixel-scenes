/* 像素南昌 · 页内投稿弹窗（1梦0）
 * 挂在主站首页：点击顶部「想加新场景？点这里投稿 →」直接在场景页弹出表单，
 * 不跳页、免登录；接口与 tougao.html 完全相同（Tiana Go Function + SQLite）。
 */
(function(){
  if (window.NC_TOUGAO_MODAL_READY) return;
  window.NC_TOUGAO_MODAL_READY = true;

  var FN_URL = 'https://ep-0jna7pn36b9bvy1rkfhs4gq3ep.ep.tianacloud.com';
  var FN_TOKEN = 'tia_1KIfzCV8P2cwiAZiOGg8CCGl8lKQxcR3ki-6SfLY4jnE';
  var HOME = (document.querySelector('a.cta') && document.querySelector('a.cta').getAttribute('href')) || 'tougao.html';

  var css = ''
    + '.tw-modal{position:fixed;inset:0;z-index:220;display:flex;align-items:flex-start;justify-content:center;padding:20px 12px 28px;background:rgba(4,7,15,.92);backdrop-filter:blur(5px);overflow:auto}'
    + '.tw-modal[hidden]{display:none}'
    + '.tw-box{width:min(100%,600px);margin:0 auto;border:2px solid #3a558e;background:#0f172c;box-shadow:8px 8px 0 #050913;padding:20px 20px 14px;position:relative;color:#e9eefc;font-family:"PingFang SC","Microsoft YaHei","Noto Sans SC",system-ui,-apple-system,sans-serif}'
    + '.tw-box::before{content:"";position:absolute;left:0;top:0;right:0;height:4px;background:linear-gradient(90deg,#ffd166,#63d6ff)}'
    + '.tw-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:14px}'
    + '.tw-kicker{margin:0 0 5px;font:600 10px/1.4 ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.18em;color:#63d6ff}'
    + '.tw-h{margin:0;font-size:23px;line-height:1.2;font-weight:900;letter-spacing:.03em}'
    + '.tw-h em{font-style:normal;color:#ffd166}'
    + '.tw-sub{margin:6px 0 0;color:#8fa2c8;font-size:12.5px;line-height:1.65}'
    + '.tw-x{margin-left:auto;flex:none;appearance:none;border:2px solid #3a558e;background:#101a34;color:#e9eefc;width:34px;height:34px;font:700 16px/1 system-ui,sans-serif;cursor:pointer}'
    + '.tw-x:hover{background:#1a2b52;border-color:#6085cf}'
    + '.tw-field{margin-bottom:13px}'
    + '.tw-lb{display:block;font-size:14px;font-weight:800;letter-spacing:.02em;margin-bottom:6px}'
    + '.tw-tag{display:inline-block;font:700 9.5px/1 ui-monospace,Consolas,monospace;padding:3px 5px;margin-left:5px;vertical-align:1.5px}'
    + '.tw-req{color:#ffb3cf;background:#3a1426;border:1px solid #7c3352}'
    + '.tw-opt{color:#8ea4cf;background:#131f3c;border:1px solid #2c4474;font-weight:600}'
    + '.tw-in,.tw-ta{width:100%;background:#0a1226;border:2px solid #263a66;color:#e9eefc;font:500 14px/1.55 inherit;font-family:inherit;padding:9px 10px;outline:none;border-radius:0;box-sizing:border-box}'
    + '.tw-in:focus,.tw-ta:focus{border-color:#5f86d6;background:#0c1630}'
    + '.tw-ta{resize:vertical;min-height:88px}'
    + '.tw-in::placeholder,.tw-ta::placeholder{color:#566a92}'
    + '.tw-hint{margin-top:5px;color:#6d80aa;font-size:11.5px;line-height:1.55}'
    + '.tw-hint.row{display:flex;justify-content:space-between;gap:8px}'
    + '.tw-kinds{display:flex;flex-wrap:wrap;gap:6px}'
    + '.tw-kind{appearance:none;border:2px solid #2c4374;background:#0d1630;color:#b7c8ea;font:700 12px/1 inherit;font-family:inherit;padding:8px 9px;cursor:pointer}'
    + '.tw-kind:hover{border-color:#5f86d6}'
    + '.tw-kind.on{background:#2a2412;border-color:#c79a3a;color:#ffd166;box-shadow:0 0 0 2px rgba(255,209,102,.14)}'
    + '.tw-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '.tw-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0}'
    + '.tw-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:2px}'
    + '.tw-send{appearance:none;border:2px solid #c79a3a;background:#ffd166;color:#16223c;font:900 15px/1 inherit;font-family:inherit;letter-spacing:.05em;padding:11px 20px;cursor:pointer;box-shadow:4px 4px 0 #050913}'
    + '.tw-send:hover{transform:translate(-1px,-1px);box-shadow:5px 5px 0 #050913}'
    + '.tw-send:active{transform:translate(1px,1px);box-shadow:2px 2px 0 #050913}'
    + '.tw-send[disabled]{opacity:.55;cursor:wait;transform:none;box-shadow:2px 2px 0 #050913}'
    + '.tw-status{font-size:12.5px;line-height:1.5;color:#ffb3cf}'
    + '.tw-fine{margin:9px 0 0;color:#63769f;font-size:11.5px;line-height:1.65}'
    + '.tw-fine a{color:#63d6ff;text-decoration:none;border-bottom:1px dashed #3f6898}'
    + '.tw-done{text-align:center;padding:20px 6px 8px}'
    + '.tw-done .big{font-size:44px;line-height:1}'
    + '.tw-done h3{margin:10px 0 4px;font-size:21px;letter-spacing:.03em}'
    + '.tw-done p{margin:5px auto;max-width:440px;color:#8fa2c8;font-size:13px;line-height:1.75}'
    + '.tw-no{display:inline-block;margin-top:6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:#ffd166;background:#201a0d;border:1px solid #8a6a2a;padding:7px 10px}'
    + '.tw-done .tw-row{justify-content:center;margin-top:16px}'
    + '.tw-btn{appearance:none;border:2px solid #3a558e;background:#101a34;color:#e9eefc;padding:9px 14px;font:700 12.5px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none;display:inline-block}'
    + '.tw-btn:hover{background:#1a2b52;border-color:#6085cf}'
    + '.tw-btn.pri{background:#ffd166;border-color:#c79a3a;color:#16223c}'
    + '@media (max-width:640px){.tw-modal{padding:10px 8px 20px}.tw-box{padding:16px 14px 12px}.tw-h{font-size:19px}.tw-two{grid-template-columns:1fr}}';

  var style = document.createElement('style');
  style.id = 'tw-style';
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement('div');
  wrap.id = 'tw-modal';
  wrap.className = 'tw-modal';
  wrap.hidden = true;
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', '向像素南昌投稿想法');
  wrap.innerHTML = ''
    + '<div class="tw-box" id="tw-box">'
    + '  <div class="tw-head">'
    + '    <div>'
    + '      <p class="tw-kicker">NANCHANG · PIXEL SCENE PACK · IDEA BOX</p>'
    + '      <h2 class="tw-h">想让<em>像素南昌</em>加点什么？</h2>'
    + '      <p class="tw-sub">不用登录、不用注册，填完直接提交；作者 1梦0 在投稿箱里就能看到。</p>'
    + '    </div>'
    + '    <button type="button" class="tw-x" id="tw-close" title="关闭" aria-label="关闭投稿弹窗">✕</button>'
    + '  </div>'
    + '  <form id="tw-form" novalidate>'
    + '    <div class="tw-field">'
    + '      <label class="tw-lb" for="tw-title">想让哪个建筑 / 场景出场？<span class="tw-tag tw-req">必填</span></label>'
    + '      <input type="text" class="tw-in" id="tw-title" maxlength="60" autocomplete="off" placeholder="例：南昌西站 / 瑶湖 / 佑民寺 / 江西省博物馆 / 师大南路夜市…">'
    + '      <div class="tw-hint">写地名或建筑名就行，最多 60 字。</div>'
    + '    </div>'
    + '    <div class="tw-field">'
    + '      <label class="tw-lb">投稿类型</label>'
    + '      <div class="tw-kinds" id="tw-kinds" role="radiogroup" aria-label="投稿类型">'
    + '        <button type="button" class="tw-kind on" data-v="建筑场景">🏛 新建筑 / 新场景</button>'
    + '        <button type="button" class="tw-kind" data-v="特写镜头">🔍 特写镜头</button>'
    + '        <button type="button" class="tw-kind" data-v="细节改进">🛠 现有场景改进</button>'
    + '        <button type="button" class="tw-kind" data-v="其他">✨ 其他想法</button>'
    + '      </div>'
    + '    </div>'
    + '    <div class="tw-field">'
    + '      <label class="tw-lb" for="tw-detail">具体想加什么？<span class="tw-tag tw-req">必填</span></label>'
    + '      <textarea class="tw-ta" id="tw-detail" maxlength="1500" rows="4" placeholder="它长什么样、有什么特征、希望出现在什么位置 / 什么时段（白天还是夜景）、有没有必须还原的细节……"></textarea>'
    + '      <div class="tw-hint row"><span>描述越具体，越容易被画进场景里。</span><span id="tw-cnt">0 / 1500</span></div>'
    + '    </div>'
    + '    <div class="tw-field">'
    + '      <label class="tw-lb" for="tw-refs">参考图 / 资料链接 <span class="tw-tag tw-opt">选填</span></label>'
    + '      <textarea class="tw-ta" id="tw-refs" maxlength="1200" rows="2" style="min-height:56px" placeholder="一行一个网址（小红书 / 百度百科 / 地图街景都行）；也可以直接写「去搜 XX 的夜景照片」。"></textarea>'
    + '    </div>'
    + '    <div class="tw-two">'
    + '      <div class="tw-field">'
    + '        <label class="tw-lb" for="tw-nick">你的昵称 <span class="tw-tag tw-opt">选填</span></label>'
    + '        <input type="text" class="tw-in" id="tw-nick" maxlength="24" autocomplete="off" placeholder="不填就署名「热心网友」">'
    + '      </div>'
    + '      <div class="tw-field">'
    + '        <label class="tw-lb" for="tw-contact">联系方式 <span class="tw-tag tw-opt">选填 · 仅作者可见</span></label>'
    + '        <input type="text" class="tw-in" id="tw-contact" maxlength="60" autocomplete="off" placeholder="QQ / 微信 / 邮箱">'
    + '      </div>'
    + '    </div>'
    + '    <input type="text" id="tw-website" class="tw-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'
    + '    <div class="tw-row">'
    + '      <button type="submit" class="tw-send" id="tw-send">✍️ 提交投稿</button>'
    + '      <span class="tw-status" id="tw-status" role="status" aria-live="polite"></span>'
    + '    </div>'
    + '    <p class="tw-fine">请只投与南昌建筑 / 场景相关的想法；同一内容别重复刷。也可以 <a id="tw-page" href="tougao.html">单独打开投稿页</a>。</p>'
    + '  </form>'
    + '  <div id="tw-done" class="tw-done" hidden>'
    + '    <div class="big">🎉</div>'
    + '    <h3>投稿成功！</h3>'
    + '    <p>你的想法已经放进投稿箱，作者 1梦0 打开「投稿箱」就能看到。</p>'
    + '    <div class="tw-no" id="tw-doneNo">投稿编号 #—</div>'
    + '    <div class="tw-row">'
    + '      <button type="button" class="tw-btn pri" id="tw-again">✍️ 再投一条</button>'
    + '      <button type="button" class="tw-btn" id="tw-close2">关闭，继续逛场景</button>'
    + '    </div>'
    + '  </div>'
    + '</div>';
  document.body.appendChild(wrap);

  var form = document.getElementById('tw-form');
  var done = document.getElementById('tw-done');
  var statusEl = document.getElementById('tw-status');
  var sendBtn = document.getElementById('tw-send');
  var detail = document.getElementById('tw-detail');
  var cnt = document.getElementById('tw-cnt');
  var modal = wrap;
  var kind = '建筑场景';
  var lastFocus = null;

  var link = document.getElementById('tw-page');
  if (link && HOME && HOME !== 'tougao.html') link.href = HOME;

  function setStatus(msg){ statusEl.textContent = msg || ''; }

  function openModal(ev){
    if (ev) ev.preventDefault();
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    var t = document.getElementById('tw-title');
    if (!form.hidden) { try { t.focus({preventScroll:true}); } catch(e){ t.focus(); } }
  }
  function closeModal(){
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({preventScroll:true}); } catch(e){} }
  }
  function resetForm(){
    form.reset();
    cnt.textContent = '0 / 1500';
    kind = '建筑场景';
    [].forEach.call(document.querySelectorAll('.tw-kind'), function(x){ x.classList.toggle('on', x.getAttribute('data-v') === kind); });
    setStatus('');
    done.hidden = true; form.hidden = false;
  }

  // 拦截首页顶部的投稿入口 → 打开弹窗
  [].forEach.call(document.querySelectorAll('a.cta, a[href="tougao.html"]'), function(a){
    if (a.id === 'tw-page') return;
    a.addEventListener('click', openModal);
  });
  // 顶部按钮文案：让用户知道不用跳页
  [].forEach.call(document.querySelectorAll('a.cta'), function(a){
    a.textContent = '✍️ 想加新场景？直接在页面上投稿 →';
    var note = a.parentNode && a.parentNode.querySelector('.cta-note');
    if (note) note.textContent = '不用登录、不用注册，弹窗里填完就进作者的投稿箱';
  });

  document.getElementById('tw-close').addEventListener('click', closeModal);
  document.getElementById('tw-close2').addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){ if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !modal.hidden) { e.stopPropagation(); closeModal(); }
  }, true);

  document.getElementById('tw-kinds').addEventListener('click', function(e){
    var b = e.target.closest('.tw-kind'); if (!b) return;
    [].forEach.call(document.querySelectorAll('.tw-kind'), function(x){ x.classList.toggle('on', x === b); });
    kind = b.getAttribute('data-v');
  });
  detail.addEventListener('input', function(){ cnt.textContent = detail.value.length + ' / 1500'; });

  document.getElementById('tw-again').addEventListener('click', function(){
    resetForm();
    try { document.getElementById('tw-title').focus(); } catch(e){}
  });

  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    var title = document.getElementById('tw-title').value.trim();
    var dt = detail.value.trim();
    if (!title) { setStatus('先填一下想加的建筑 / 场景名称吧'); document.getElementById('tw-title').focus(); return; }
    if (dt.length < 4) { setStatus('再多写一点：想加什么、长什么样、放在哪里'); detail.focus(); return; }
    var body = {
      kind: kind,
      title: title,
      detail: dt,
      refs: document.getElementById('tw-refs').value.trim(),
      nickname: document.getElementById('tw-nick').value.trim(),
      contact: document.getElementById('tw-contact').value.trim(),
      website: document.getElementById('tw-website').value
    };
    sendBtn.disabled = true; sendBtn.textContent = '正在提交…'; setStatus('');
    fetch(FN_URL + '/api/submit', {
      method: 'POST', credentials: 'omit',
      headers: { 'Authorization': 'Bearer ' + FN_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function(res){
      return res.json().catch(function(){ return {}; }).then(function(d){ return { ok: res.ok, status: res.status, d: d }; });
    }).then(function(r){
      if (r.ok && r.d && r.d.ok){
        document.getElementById('tw-doneNo').textContent = '投稿编号 #' + r.d.id + ' · ' + new Date().toLocaleString('zh-CN', {hour12:false});
        form.hidden = true; done.hidden = false;
        var box = document.getElementById('tw-box');
        if (box && box.scrollIntoView) { try { box.scrollIntoView({block:'start'}); } catch(e){} }
      } else {
        setStatus((r.d && r.d.error) || ('提交失败（' + r.status + '），请稍后再试'));
      }
    }).catch(function(){
      setStatus('网络开小差了，检查网络后再点一次提交');
    }).then(function(){
      sendBtn.disabled = false; sendBtn.textContent = '✍️ 提交投稿';
    });
  });

  window.openTougaoModal = openModal;
})();