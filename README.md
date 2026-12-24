# 南昌像素场景库 · 16 景（纯南昌）

纯 **Canvas 2D 代码逐像素**绘制的南昌地标像素场景库：逻辑分辨率固定 **640×360**，**无人物**，**零外部图片 / 字体 / 网络依赖**（文字全部是 `core.js` 里的 3×5 / 5×7 位图字体）。

- **16 景 = 10 个南昌全景（01–10） + 6 个对照真实照片的特写镜头（11–16）**。
- 只收录南昌地标，已移除青青草原、伦敦眼、狼堡三处非南昌客串场景。
- 每个场景是一个纯函数 `draw(ctx, t)`（`t` 为秒），每帧整幅重绘，可直接逐帧调用。

## 直接看效果

- 打开 `index.html` 即可（无需服务器、无需联网）：16 张卡片实时动画，点开可 **滚轮 / 双指缩放（1–12×）、拖拽平移、双击复位、← → 切换、ESC 关闭**。
- 页面里的 16 个场景源码以 gzip + base64 存在 `dist/part1.js … part6.js` 中，由浏览器用 `DecompressionStream('gzip')` 现场解码。要改源码请先执行：

```bash
python3 tools/unpack.py
# -> dist/nanchang-scenes.bundle.js  （core.js + 16 个场景，约 220 KB，带注释可读源码）
```

`unpack.py` 只依赖 Python 3 标准库。

## 目录

```
.
├── index.html              ← 16 景色块画廊 + 灯箱缩放（GitHub Pages 入口）
├── README.md
├── dist/
│   ├── part1.js … part6.js ← gzip+base64 的场景源码分片
│   └── nanchang-scenes.bundle.js  ← 运行 unpack.py 后生成
└── tools/
    └── unpack.py           ← 还原 bundle 源码
```

## 在动画里复用

```html
<canvas id="c" width="640" height="360" style="image-rendering:pixelated"></canvas>
<script src="dist/nanchang-scenes.bundle.js"></script>
<script>
  const ctx = document.getElementById('c').getContext('2d');
  ctx.imageSmoothingEnabled = false;
  // SCENE_LIST 共 16 项：{ id, title, desc, draw(ctx, t), group }
  // group === 'closeup' 为特写镜头（11–16）
  function frame(now){
    SCENE_LIST.find(s => s.id === 'tengterrace').draw(ctx, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
```

- 或者直接 `new Function(code + ';return {SCENE_LIST};')()` 取列表（`index.html` 里就是这么做的）。
- 放大用整数倍 + 最近邻：`image-rendering: pixelated`、`ctx.imageSmoothingEnabled = false`。

## 场景清单（`SCENE_LIST` 下标 0–15）

| # | id | 标题 | draw 函数 | 依赖 | 动态元素 |
|---|----|------|-----------|------|----------|
| 01 | `bayi` | 八一广场 | `drawBayi` | —（提供 `star5` / `pigeon` / `lampPost`） | 白鸽、路灯、云；**塔顶石雕军旗静止不飘** |
| 02 | `dashiyuan` | 大士院 | `drawDashiyuan` | — | 灯笼串、蒸汽、猫、布幌 |
| 03 | `wanshougong` | 万寿宫 | `drawWanshougong` | — | 灯笼、香烟、云 |
| 04 | `ganjiang` | 赣江 | `drawGanjiang` | —（提供 `waterRefl`） | 江波倒影、游船、车流、双子塔灯、摩天轮；**八一大桥 H 形塔 + 拉索 + 桥墩** |
| 05 | `qiushui` | 秋水广场 | `drawQiushui` | — | 音乐喷泉、彩灯、水雾 |
| 06 | `tengwang` | 滕王阁 | `drawTengwang` | — | 飞鸟、云、江水、灯笼 |
| 07 | `star` | 南昌之星 | `drawStarWheel` | — | 摩天轮转动、24 只彩色轿厢 |
| 08 | `shengjin` | 绳金塔 | `drawShengjin` | — | 塔窗灯火、香炉青烟 |
| 09 | `nightmarket` | 绳金塔夜市 | `drawNightMarket` | — | 三条大鱼灯、灯串、摊位热气 |
| 10 | `twin` | 绿地双子塔 | `drawTwin` | — | 双塔 LED 灯光秀、车流光轨 |
| 11 | `monument` | 八一广场 · 纪念塔近景（特写） | `drawMonumentClose` | `bayi`（`star5` `pigeon`） | 白鸽、石旗金粉反光；**石旗静止**，有花岗岩分面/块缝/凿痕 |
| 12 | `bayibridge` | 八一大桥 · 桥塔与桥墩（特写） | `drawBayiBridge` | — | 桥面车流、江面波光、航标灯 |
| 13 | `starcabin` | 南昌之星 · 太空舱（特写） | `drawStarCabin` | `bayi`（`star5`） | 舱外夜景灯闪、轮缘/辐条、邻舱红灯、舱内氛围灯 |
| 14 | `tengterrace` | 滕王阁 · 观景台（特写） | `drawTengTerrace` | — | 飞鸟、游船、江波、檐下灯笼、落叶 |
| 15 | `fountain` | 秋水广场 · 喷泉近景（特写） | `drawFountainClose` | — | 高主喷水柱、郁金香水锥阵列、水弧、水珠水雾、水面反光 |
| 16 | `lanternlane` | 绳金塔夜市 · 灯巷（特写） | `drawLanternLane` | — | 7 条锦鲤灯、串灯闪烁、蒸汽、小橘猫、湿石板反光 |

> 依赖说明：`monument`、`starcabin` 用到 `bayi` 场景文件里定义的 `star5()` 等函数。`index.html` 与 `bundle.js` 已按 01→16 顺序全部加载，无需额外处理；单独抽取某一景时按 `id` 查找并把 `bayi` 一并加载。

## 每个场景画了什么

- **01 八一广场** 白天全景：纪念塔（白花岗岩碑身、塔顶**静止的红色花岗岩石雕军旗** + 直立“汉阳造”石雕步枪、金色星与“八一”）、花坛、路灯、白鸽、楼群。
- **02 大士院** 老街牌楼、红灯笼天幕、拌粉与瓦罐汤摊、蒸汽、街坊楼。
- **03 万寿宫** 黄瓦宫门与灰瓦老街、红柱门神、`NANCHANG` 花墙。
- **04 赣江** 蓝调一江两岸：**八一大桥 H 形双柱桥塔 + 斜拉索 + 桥墩**、双子塔、南昌之星、游船、滨江路灯。
- **05 秋水广场** 夜：圆形喷泉池、主喷峰、环形彩灯水柱、对岸双子塔。
- **06 滕王阁** 落霞孤鹜、四重绿瓦飞檐、朱红阁体与高台石阶。
- **07 南昌之星** 160M 摩天轮、24 只彩色轿厢、白色桁架支架、地标牌。
- **08 绳金塔** 七层楼阁式古塔、暖光门窗、塔刹宝顶、香炉青烟、居民楼灯火。
- **09 绳金塔夜市** 橙红黄三条巨型鱼灯、灯串、牌楼、夜宵摊。
- **10 绿地双子塔** 303M 双塔 LED 灯光秀、`NANCHANG` 竖排字、`I♥NC`、金色裙楼、车流光轨。
- **11 纪念塔近景** 仰视：白花岗岩碑身、云纹额枋、红星徽章与 `1927`、基座浮雕；碑顶厚重红色花岗岩石旗（块缝、分面、凿痕、金星与“八一”，**静止不飘**）+ 石雕步枪；白鸽、绿树。**浮雕无人物**。
- **12 八一大桥桥塔与桥墩** 黄昏：白色 H 形双柱桥塔（红色航标灯）、远塔、扇形斜拉索、透视桥面车流、盖梁 + 双柱 + 承台桥墩伸入赣江、对岸天际线、芦苇。
- **13 南昌之星太空舱** 舱内：白色舱体、三扇红框观景窗、LED 点阵花形灯板、两只圆形吸顶灯、软包靠背、白色桌台；窗外 160m 夜景——灯海、赣江、金顶滕王阁、远桥塔、轮毂/辐条/轮缘、另一只红色吊箱。
- **14 滕王阁观景台** 五层回廊：朱红立柱、绿琉璃瓦飞檐、斗拱彩画、朱漆回纹栏杆；近处层叠绿瓦屋顶与树林，远处赣江、江心洲、小船、远桥、红谷滩天际线（双子塔、小摩天轮）、落霞孤鹜。
- **15 秋水广场喷泉近景** 低机位夜：244 像素高主喷水柱（亮芯 + 上升水丝）、青绿“郁金香”水锥阵列、粉紫/冰蓝水弧、水雾水珠、池面彩色倒影、对岸窗格大楼（顶牌 `NANCHANG`）与金顶楼阁、探照灯、星点。
- **16 绳金塔夜市灯巷** 一点透视窄巷：14 道悬空灯串 + 远景灯幕、7 条巨型锦鲤灯（白橙 / 红 / 金）、两侧橙色灯笼墙、竖招牌（`NADOU` `YESHI` `WAGUAN` `SHENGJIN`）、红白/绿白条纹遮阳篷、红绸、彩绘牌楼、湿石板反光、摊位（碗/蒸笼/汤罐/蒸汽）与小橘猫、砖墙招贴。

## 源码结构（`bundle.js` 内）

- `core.js`：`W=640, H=360, PI`；`R` `P` `disc` `ring` `oval` `poly` `ln` `grad` `grain` `stars` `cloud` `tree` `shrub`；`rgba` `mix` `rng`；位图字体 `FONT` / `text3` / `text57` / `flowerText`；零件 `lantern` `eave` `windowLit` `winGrid` `bird`；场景注册 `scene(id,title,desc,draw,group?)` 与 `SCENE_LIST`。
- 各场景局部 helper：`mcClip` `mcRifle` `mcFlag`、`bbTower`、`scWinPath` `scOutside` `scLedPanel`、`terRoof`、`fjJet` `fjTulip` `fjArc`、`llKoi` `llCat` 等。

## 给动画制作 AI 的建议

1. **抽帧录视频**：`demo` 可直接用 `index.html` 或自己建 640×360 canvas，按固定步长（如 24fps）调用 `SCENE_LIST[i].draw(ctx, t)`，用 `canvas.toDataURL('image/png')` 导出 PNG 序列，再 `ffmpeg -framerate 24 -i f%04d.png ...` 合成；也可 `canvas.captureStream()` + `MediaRecorder`。
2. **转场**：两张 640×360 离屏 canvas 分别画两个场景，再按进度用横向擦除 / 圆形遮罩 / 叠化合成，保持 `imageSmoothingEnabled=false`。
3. **推近镜头**：优先切到特写场景（11–16），它们是**独立重绘**的新舞台，不是全景放大；必须放大全景时只用整数倍最近邻（2×/3×）。
4. **加角色**：场景全部无人物，角色另起一层画在场景之上，沿用同一 640×360 网格与 1 像素精度。
5. **改源码**：解包后编辑 `dist/nanchang-scenes.bundle.js`（或按 `core.js` + 场景函数拆分），重新打包可用任意 gzip+base64 工具；页面不要求保持分片数量。
6. **不要改动**：逻辑分辨率 `W/H`、位图字体替换成 `ctx.fillText`、无人物约束；地标事实也不能“艺术加工”——纪念塔石旗是静止石雕、八一大桥是 H 形双柱桥塔 + 斜拉索 + 桥墩、特写视角与真实照片一致。

## 已验证

- Chromium headless 打开 `index.html`（file://）：成功解码 16 个场景、零 pageerror，卡片实时渲染、灯箱显示 `15 / 16`、滚轮缩放到 `245%` 正常。
- `tools/unpack.py` 还原出的 `nanchang-scenes.bundle.js` 与制作时的 `bundle.js` SHA-256 完全一致。
