# 南昌像素场景库 · 19 景（纯南昌 · 含音效与人群开关）

纯 **Canvas 2D 代码逐像素**绘制的南昌地标像素场景库，逻辑分辨率固定 **640×360**，**不依赖任何外部图片、字体、音频或网络资源**（文字用 `core.js` 的 3×5 / 5×7 位图字体绘制，音效用 WebAudio 实时合成）。

- 只收录南昌地标：**19 景 = 13 个全景（01–13） + 6 个对照真实照片的特写镜头（14–19）**。
- 三处非南昌客串场景（青青草原、伦敦眼、狼堡）已彻底移除。
- 每个场景是一个纯函数 `draw(ctx, t)`：`t` 为秒，内部用 `Math.sin(t*...)` 等驱动动画，每次调用整幅重绘，可直接每帧调用。
- **新增 3 景**（对照多视角实景照片重绘）：`11` 南昌八一起义纪念馆（江西大旅社旧址）、`12` 南昌融创茂（青花瓷建筑群）、`13` 南昌舰主题园（051D 型 163 舰）。原 16 景编号与 id 不变，原特写 11–16 顺延为 14–19。
- **音效开关**：19 景各配一段专属 WebAudio 程序化环境声（不是通用 BGM），可整体开关。
- **人群开关**：默认关闭；打开后 15 个场景叠加可动的像素市民 / 游客层（含行走、驻足、举手机拍照、气球、购物袋、推婴儿车、摇小旗等姿态），关闭即回到纯建筑画面。

## 目录

```
南昌像素场景库-纯南昌19景/
├── README.md                          ← 本文件
├── preview_19.png                     ← 19 景总览图（2074×1804）
├── 南昌像素场景库-纯南昌19景.html        ← 完整可运行成品（单文件，双击即开；含画廊/灯箱/放大镜/音效/人群）
├── index.html                          ← 同内容副本（用于 GitHub Pages）
├── src/
│   ├── core.js                        ← 核心画笔工具 + 场景注册表 SCENE_LIST + scenePaint()
│   ├── scene01.js … scene19.js        ← 19 个场景源码
│   ├── crowd.js                       ← 人群层：NC_CROWD（像素人物 sprite + 各场景人群布置）
│   ├── sound.js                       ← 音效引擎 NCSound（19 段 WebAudio 专属音景）
│   ├── head.html / tail.js            ← 画廊页面外壳（样式 / 卡片 / 灯箱缩放与放大镜 / 音效·人群开关）
│   └── build.py                       ← 重新组装单文件 HTML
├── dist/
│   └── nanchang-scenes.bundle.js      ← core.js + 19 个场景 + crowd.js + sound.js 拼成的单文件脚本
└── demo/
    └── player.html                    ← 单场景动画预览器（自包含：下拉选景、播放/暂停、时间轴、倍速、音效与人群开关）
```

## 最快上手

1. **看效果**：浏览器打开 `南昌像素场景库-纯南昌19景.html`（完整画廊）或 `demo/player.html`（单场景动画循环、可拖时间轴）。
2. **右下角两个开关**（也支持快捷键 `M` 音效 / `C` 人群）：
   - **音效**：画廊里鼠标悬停任意卡片即响起该场景的专属环境声（触屏设备请点开灯箱，灯箱内自动播放当前景），← → 切景会换声；再点一次关闭。
   - **人群**：打开后所有可见卡片与灯箱立刻叠加人群层并持续走动，关闭即消失。
3. **在自己的 Canvas 动画里复用**：

```html
<canvas id="c" width="640" height="360" style="image-rendering:pixelated"></canvas>
<script src="dist/nanchang-scenes.bundle.js"></script>
<script>
  const ctx = document.getElementById('c').getContext('2d');
  ctx.imageSmoothingEnabled = false;
  // SCENE_LIST 共 19 项，每项：{ id, title, desc, draw(ctx, t), group }
  // group === 'closeup' 表示特写镜头（第 14–19 景）
  function frame(now){
    const t = now / 1000;                       // 秒
    const s = SCENE_LIST.find(s => s.id === 'tengterrace');
    // 只要建筑：s.draw(ctx, t)；带人群层：scenePaint(ctx, s, t, {crowd:true})
    scenePaint(ctx, s, t, { crowd:false });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 音效（用户手势后调用）：NCSound.setOn(true); NCSound.play('tengterrace'); 停止：NCSound.stop();
  // 查当前音景：NCSound.current()；判断有没有定义：NCSound.has('ship163')
</script>
```

- 也可只引源码：`src/core.js` + 依赖场景文件 + 目标 `sceneXX.js`（人群层再加 `src/crowd.js`，音效再加 `src/sound.js`）。
- 放大展示请用整数倍 + 最近邻：CSS `image-rendering: pixelated`，或 `ctx.imageSmoothingEnabled = false` 后 `drawImage` 整数倍放大。

## 场景清单（`SCENE_LIST` 下标 0–18，纯南昌）

| # | id | 标题 | draw 函数 | 额外依赖 | 主要动态元素（供动画/剪辑参考） |
|---|----|------|-----------|----------|----------------------------------|
| 01 | `bayi` | 八一广场 | `drawBayi` | —（对外提供 `star5` / `pigeon` / `lampPost`） | 白鸽、路灯、云；**塔顶石雕军旗静止不飘** |
| 02 | `dashiyuan` | 大士院 | `drawDashiyuan` | — | 灯笼串、摊位蒸汽、猫、布幌 |
| 03 | `wanshougong` | 万寿宫 | `drawWanshougong` | — | 灯笼、香烟、云 |
| 04 | `ganjiang` | 赣江 | `drawGanjiang` | —（对外提供 `waterRefl`） | 江面波光倒影、游船、车流、双子塔灯光、摩天轮；**八一大桥 H 形桥塔 + 斜拉索 + 桥墩** |
| 05 | `qiushui` | 秋水广场 | `drawQiushui` | — | 音乐喷泉水柱与彩灯、水雾 |
| 06 | `tengwang` | 滕王阁 | `drawTengwang` | — | 飞鸟、云、江水、檐下灯笼 |
| 07 | `star` | 南昌之星 | `drawStarWheel` | — | 摩天轮转动、24 只彩色轿厢、桁架灯 |
| 08 | `shengjin` | 绳金塔 | `drawShengjin` | — | 塔窗灯火、香炉青烟、居民楼灯 |
| 09 | `nightmarket` | 绳金塔夜市 | `drawNightMarket` | — | 三条大鱼灯、灯串、摊位热气 |
| 10 | `twin` | 绿地双子塔 | `drawTwin` | — | 双塔 LED 灯光秀、竖排字、车流光轨 |
| 11 | `bayihall` | **南昌八一起义纪念馆** | `drawMemorial` | — | 旗杆红旗飘扬、云、飞鸟、广场树影 |
| 12 | `sunac` | **南昌融创茂** | `drawRongchuang` | — | 玻璃幕墙流光与反光带、云、飞鸟、招牌高光 |
| 13 | `ship163` | **南昌舰主题园 · 163 舰** | `drawShip163` | — | 信号旗串轻摆、艉/艏/桅顶红旗、旋转雷达、江水波光与倒影、海鸥、吃水线白浪 |
| 14 | `monument` | 八一广场 · 纪念塔近景（特写） | `drawMonumentClose` | **`scene01.js`（`star5` `pigeon`）** | 白鸽、金粉反光；石旗静止，旗面有花岗岩分面/块缝/凿痕 |
| 15 | `bayibridge` | 八一大桥 · 桥塔与桥墩（特写） | `drawBayiBridge` | — | 桥面车流、江面波光、航标灯 |
| 16 | `starcabin` | 南昌之星 · 太空舱（特写） | `drawStarCabin` | **`scene01.js`（`star5`）** | 舱外夜景灯闪、轮缘/辐条、邻舱红灯、舱内氛围灯 |
| 17 | `tengterrace` | 滕王阁 · 观景台（特写） | `drawTengTerrace` | — | 飞鸟、游船、江波、檐下灯笼、落叶 |
| 18 | `fountain` | 秋水广场 · 喷泉近景（特写） | `drawFountainClose` | — | 高主喷水柱、郁金香阵列、水弧、水雾、水面倒影 |
| 19 | `lanternlane` | 绳金塔夜市 · 灯巷（特写） | `drawLanternLane` | — | 7 条锦鲤灯游动、串灯闪烁、摊位蒸汽、小橘猫、湿石板反光 |

> 依赖说明：`scene14`（原 11）、`scene16`（原 13）用到 `scene01.js` 里定义的 `star5()` 等函数。`dist/nanchang-scenes.bundle.js` 与成品 HTML 已按 01→19 顺序全部加载，无需额外处理。单独抽取某一景时，请把对应依赖文件一并加载（按 `id` 取目标场景即可）。

## 新增三景的画面内容（均对照多视角实景照片逐项核对）

- **11 南昌八一起义纪念馆（江西大旅社旧址，`bayihall`）** 白天正立面：灰色四层“回”字形中西合璧大楼，正立面 7 开间；底层 6 扇红框矩形窗 + 中央半圆拱券门洞（拱顶半圆彩色花窗：蓝粉绿琥珀花瓣、双罗马柱门廊、拱顶盾徽与卷草、壁灯、5 级弧形石阶）；二至四层通长宝瓶栏杆阳台（7 根立柱墩），每层红框拱窗，窗上三角 / 弧形山花交替；屋顶女儿墙栏杆、两端三角山花、中央抬高的阁楼层 3 扇红窗 + 旗杆（**红旗为布旗，可飘动**，非石旗）；门前绿篱、球形灌木、两株苏铁盆景、石灯；两侧大香樟树；前方深灰石板广场。
- **12 南昌融创茂（`sunac`）** 晴天正立面：一组巨型白瓷“大碗 / 鼓”曲面建筑——中央主碗最大，上缘一道深蓝青花带（白花缠枝 + 白色波浪下沿），正面倒梯形青色玻璃幕墙（青色发光边框、分格、反光带流动、双开玻璃门透暖光），碗顶立圆形玫红徽标 + `SUNAC MALL` 招牌；左碗白地青花大树 + 花鸟，右碗蓝带 + 垂枝大花，两侧更小的子碗；广场同心弧带铺装，4 根白色“蘑菇伞柱”（柱身青花环带、伞底同心环纹与青花卷草）；远处楼群、绿化带与小飞鸟。
- **13 南昌舰主题园 · 163（`ship163`）** 赣江边侧视全景：051D 型导弹驱逐舰“南昌舰”，海军灰舰体 + 水线红色防锈漆 + 吃水线白浪，舰艏两舷白色 `163` 舷号与锚穴；艏部双联装 130mm 主炮（长炮管 + 红星炮帽）、锚机与系缆桩；多层舰桥（侧面窗与 `163`、驾驶室、两翼平台栏杆、信号台、探照灯）；大型桁架主桅 + 网状雷达面板 + 旋转对空雷达 + 横桁天线；黑顶双烟囱；舯部两座箱形反舰导弹发射架（斜置筒口）、救生筏；后桅桁架雷达；艉部甲板室、艉主炮（炮口朝艉）、深弹架；自桅顶向艏 / 艉 / 后桅挂满彩色信号旗串，艉旗杆红旗与艏、桅顶小红旗；左侧靠泊趸船（舱室 + 红幅）与带路灯蓝旗的长栈桥；远处赣江对岸楼群、双 H 塔大桥、左岸绿地与白色张拉膜帐篷；江面波光、倒影、海鸥。

## 音效系统（`src/sound.js` · `NCSound`）

- 纯 **WebAudio 程序化合成**，零音频文件；首次开启（点击开关 / 按 `M`，属于用户手势）时创建 `AudioContext`。
- 合成原语：`env.noise`（滤波噪声 + LFO：风 / 江水 / 喷泉 / 人声底噪 / 油锅）、`env.drone`（低频电机 / 舱内嗡鸣）、`env.tone`（单音 / 滑音 / 颤音）、`env.bell`（钟 / 铃泛音）、`env.pluck`（古筝 / 古琴 / 音乐盒拨弦）、`env.shot`（碗筷 / 翻炒 / 旗布 / 振翅噪声脉冲）、`env.every`（周期调度）。
- 每景一段专属音景（`DEF[id]`）：

| 场景 | 音景构成 |
|------|----------|
| 01 八一广场 | 风声 + 旗布猎猎 + 军号动机 + 鸽哨 |
| 02 大士院 | 市井人声 + 油锅滋啦 + 碗筷叮当 + 车铃 |
| 03 万寿宫 | 古筝五声音阶 + 檐铃 + 人声底噪 |
| 04 赣江 | 江水拍岸 + 江风 + 轮船汽笛 + 水鸟 |
| 05 秋水广场 | 喷泉水声 + 音乐喷泉旋律（三角波 + 低音 + 水花） |
| 06 滕王阁 | 古琴低音拨弦 + 檐铃 + 古钟 + 江风 |
| 07 南昌之星 | 摩天轮低频 + 吱呀 + 音乐盒旋律 + 广场人声 |
| 08 绳金塔 | 塔铃串 + 木鱼 + 古钟 |
| 09 绳金塔夜市 | 人声鼎沸 + 翻炒 + 铁勺 + 民谣拨弦 + 碗盘 |
| 10 双子塔 | 夜风 + 电子 pad 和弦 + 低脉冲 + 高频闪烁 |
| 11 八一起义纪念馆 | 庄重弦乐 + 旗风 + 远处军号 + 鸽哨 |
| 12 融创茂 | 喷泉 + 商场氛围 + 轻快电子琶音 + 风铃 |
| 13 南昌舰 | 江水 + 海鸥 + 舰笛 + 信号旗噼啪 + 缆绳吱呀 |
| 14 纪念塔近景 | 风 + 军号 + 鸽群振翅 |
| 15 八一大桥 | 车流 + 江风 + 过车喇叭 + 远处船笛 |
| 16 太空舱 | 舱内低频 + 电机 + 吱呀 + 远景城市 |
| 17 滕王阁观景台 | 檐铃 + 江风 + 古琴 + 古钟 |
| 18 秋水喷泉近景 | 水柱轰鸣 + 音乐节拍（低鼓 + 高帽水花） |
| 19 夜市灯巷 | 近场人声 + 油锅 + 灯笼布响 + 民谣 + 小铃 |

- 对外 API：`NCSound.play(id)` / `NCSound.stop()` / `NCSound.setOn(bool)` / `NCSound.toggle()` / `NCSound.isOn()` / `NCSound.current()` / `NCSound.has(id)`。
- 新增音景：在 `sound.js` 的 `DEF` 里加一个 `id(){ ... }` 函数即可。

## 人群系统（`src/crowd.js` · `NC_CROWD`）

- `ncPerson(g, x, y, t, opt)`：约 7×17 像素的市民 / 游客，参数含 `dir`（1/-1/0 背对）、`walk`、`speed`、`ph`、`shirt/pants/skin/hair/hat`、`longhair`、`prop`（`phone` 举手机拍照、`balloon` 气球、`bag` 购物袋、`flag` 小旗、`stroller` 婴儿车）、`s` 缩放。
- `ncCrowdWalk` / `ncCrowdStand`：按种子确定性生成一批行人和驻足者（含近大远小与地面投影）。
- 已接入人群的场景（`NC_CROWD[id]`）：`bayi`、`dashiyuan`、`wanshougong`、`ganjiang`、`qiushui`、`tengwang`、`star`、`shengjin`、`nightmarket`、`twin`、`bayihall`、`sunac`、`ship163`（栈桥游客 + 甲板小游客）、`fountain`（近景底部观众头顶）；其余特写镜头保持纯建筑。
- 调用方式：`scenePaint(ctx, scene, t, { crowd:true })`；单独画人群：`NC_CROWD[id](ctx, t)`。人群层永远画在场景本体之上、不改变原构图。
- 新增人群：在 `crowd.js` 末尾加 `NC_CROWD['场景id'] = (g,t)=>{ ... }`。

## 开关与交互（画廊 + 播放器）

- 画廊右下角固定两个按钮：`🔊 音效`、`👥 人群`（`aria-pressed` 同步状态）；快捷键 `M` / `C`；灯箱、播放器共用同一开关状态。
- 画廊：音效开时，悬停 / 聚焦卡片播放该景音景，移出停止；灯箱内播放当前景并在 ← → 切景时换声，ESC 关闭即停。
- 播放器：`demo/player.html` 顶部工具条同样带 `音效`、`人群` 两个按钮，切景自动换声；控制台可 `NC.draw(index, ctx, t, {crowd:true})`。
- 灯箱原有功能不变：滚轮 / 双指缩放（1–12×）、拖拽平移、双击复位、放大镜（`L` / 按钮）、← → 切景。

## 核心工具更新（`src/core.js`）

- 新增 `scenePaint(g, s, t, opt)`：统一绘制入口 `s.draw(g,t)` + 可选 `NC_CROWD[s.id](g,t)`。
- 新增全局导出 `window.NC = { list, crowd, sound, draw(i, ctx, t, opt) }`（画廊与播放器均带）。
- 其余工具同 16 景版：`W/H/PI`、`R/P/disc/ring/oval/poly/ln/grad/grain/stars/cloud/tree/shrub`、`rgba/mix/rng`、`text3/text57/flowerText`、`lantern/eave/windowLit/winGrid/bird`、`scene()`。

## 给动画制作 AI 的二次开发建议

1. **抽帧录视频**：用 headless Chromium / Playwright 打开 `demo/player.html`（或成品 HTML），在 `page.evaluate` 里调用 `NC.draw(i, ctx, t, {crowd:false})`，`canvas.toDataURL('image/png')` 导出 PNG 序列，再 `ffmpeg -framerate 24 -i f%04d.png ...` 合成；也可 `canvas.captureStream()` + `MediaRecorder`。要带人群就把 `crowd` 设 `true`。
2. **要/不要人群**：每个场景本体都不含人物，人群是独立可叠加层；需要“空镜”时不要写 `crowd:true`，需要热闹市井就打开。
3. **配乐**：19 段 `NCSound` 音景是浏览器端 WebAudio；离线合成视频时可在 headless 页里 `NCSound.setOn(true); NCSound.play(id)` 用 `MediaRecorder` 录 `AudioContext` 输出（`createMediaStreamDestination`），或参考 `sound.js` 里的频率 / 节奏参数在剪辑软件里配近似音。
4. **镜头切换 / 转场**：两张 640×360 离屏 canvas 分别画两个场景，再按进度做擦除 / 圆形遮罩 / 叠化，保持 `imageSmoothingEnabled=false`。
5. **推近镜头**：优先切现有特写场景（14 纪念塔、15 八一大桥、16 太空舱、17 滕王阁观景台、18 秋水喷泉、19 夜市灯巷），它们是独立重绘的新舞台，不是把全景放大；对全景放大请只用整数倍最近邻。
6. **改场景**：改 `src/sceneXX.js` / `crowd.js` / `sound.js` 后运行 `python3 src/build.py` 重新生成成品 HTML（默认按 01→19 + crowd + sound 全量组装）。
7. **不要改动**：逻辑分辨率 `W/H`、位图字体、场景的关键真实事实——纪念塔石旗是静止石雕（不能飘）、八一大桥是 H 形双柱桥塔 + 斜拉索 + 桥墩、八一起义纪念馆旗杆上的是布旗可飘、南昌舰舷号 163 与主炮 ×2 / 桁架桅杆 / 双烟囱 / 导弹发射架布局、融创茂是青花瓷“大碗”体量 + 蘑菇伞柱。

## 与 16 景版的关系

- 16 景版原文件（`../南昌像素场景库-纯南昌16景/`）完整保留，可随时回退。
- 19 景版在 16 景版基础上升级：新增 scene11/12/13（纪念馆 / 融创茂 / 南昌舰），原特写顺延为 scene14–19（id 与画面不变）；core 增加 `scenePaint`；页面头部文案与编号同步更新；新增 `crowd.js`、`sound.js`、音效 / 人群开关与 `window.NC` 导出。

## 已验证

- Chromium headless：`SCENE_LIST` 注册 19 景（13 全景 + 6 特写），卡片 19 张，零 pageerror。
- 开关实测：`#swCrowd` 切换后状态变 `true`（按钮文案 `👥 人群 · 开`），`#swSound` 切换后 `NCSound.isOn()=true`；悬停卡片后 `NCSound.current()` 等于对应 id；灯箱第 12 / 13 景显示 `12 / 19`
- 19 景逐景渲染（无人群 / 带人群两套）均导出检查，见 `preview_19.png` 与 `_preview/`。
