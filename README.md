# 像素南昌 · 19 景（纯南昌 · 含音效与人群开关）

纯 **Canvas 2D 代码逐像素**绘制的南昌地标像素场景库：逻辑分辨率 **640×360**，**零外部图片 / 字体 / 音频 / 网络资源**（文字为 `core.js` 位图字体，音效为 WebAudio 实时合成）。页面大标题 **像素南昌**，页底水印 **1梦0制作**。

在线预览（GitHub Pages，镜像仓库 `1meng0/1meng0.github.io` 的 `nanchang-pixel-scenes/`）：
`https://1meng0.github.io/nanchang-pixel-scenes/`

## 内容

- **19 景 = 13 个南昌全景（01–13）+ 6 个对照实景照片重绘的特写镜头（14–19）**，全部为南昌地标（青青草原 / 伦敦眼 / 狼堡已移除）。
  - 01 八一广场 · 02 大士院 · 03 万寿宫 · 04 赣江 · 05 秋水广场 · 06 滕王阁 · 07 南昌之星 · 08 绳金塔 · 09 绳金塔夜市 · 10 绿地双子塔 · 11 南昌八一起义纪念馆（江西大旅社）· 12 融创茂（青花瓷建筑群）· 13 南昌舰主题园（051D 型 163 舰）
  - 特写：14 纪念塔近景（石雕军旗 / 汉阳造）· 15 八一大桥（H 形塔 / 桥墩）· 16 南昌之星太空舱 · 17 滕王阁观景台 · 18 秋水广场喷泉近景 · 19 绳金塔夜市灯巷
- **音效开关**：19 景各配一段专属 WebAudio 程序化环境声（军号、古筝、塔铃、江水、舰笛、油锅、人声底噪……），可整体开关（快捷键 `M`）。
- **人群开关**（默认关闭，快捷键 `C`）：打开后 14 个场景叠加可动的像素市民 / 游客（行走、驻足、举手机拍照、气球、购物袋、小旗等），站位避开建筑、花坛、水池、车道、树干；关闭即回到纯建筑画面。
- **放大镜与缩放**：点开任意场景可滚轮 / 双指缩放（1–12×）、拖拽平移、双击复位、放大镜贴指针看像素细节，`←` `→` 切景、`ESC` 关闭。

## 本版更新（v3）

1. 页面大标题与 `<title>` 改为「**像素南昌**」；页底居中水印「**1梦0制作**」（移动端为固定开关条留出底部空白）。
2. 人群层重写（`src/crowd.js`）：
   - **浮点缩放**：`s` 全程按浮点参与定位与宽高（旧版 `Math.round(s)` 把所有 0.4–0.9 的缩放取整成 1，导致所有人一样高）。
   - **逐景透视标尺**：`ncS(y远, s远, y近, s近)`，同一 y 高度的人大小一致，越靠前越大；混入约 12–14% 的 0.78 倍小孩；远处约 9px、近处 20px+（13 南昌舰甲板人物 0.42 倍≈7px，与栏杆 / 舰体比例吻合）。
   - **逐景站位避让**：01 避开小草坪；03 避开左花墙 / 中央盆景 / 右花坛；04 全员站栏杆前步道背对看江；05 避开池水与池边灌木；06 避开中央台阶；07 只站轮前圆形广场；08 避开圆树 / 树干 / 香炉；10 只放裙楼前人街道（9px 远景行人，不下机动车道）；13 栈桥脚底落在桥面白带。
3. 重新生成：`dist/part7..15.js`（增量分片由 8 片变为 9 片）、`index.html`、`demo/player.html`、`dist/nanchang-scenes.bundle.js`、`preview_19.png`、源码包 zip。

## 仓库结构

- `index.html` —— 画廊页面（从镜像仓库 `dist/part1..15.js` 解码场景数据后渲染：`part1..6` 旧 16 景，`part7..15` 本版增量：scenePaint 补丁 + scene11/12/13 + crowd.js + sound.js + tail.js）。
- `README.md` —— 本文件。
- `tools/unpack.py` —— 源码还原：`python3 tools/unpack.py` 会从镜像仓库 raw 拉取 `dist/part7..15.js`，在 `dist/` 下写出 `delta19.js`、`tail.js`、`nanchang-scenes.bundle.js`。
- 镜像仓库 `1meng0/1meng0.github.io` → `nanchang-pixel-scenes/`：`index.html`、`README.md`、`tools/unpack.py`、`dist/part1..15.js`、`dist/chunks/*`（旧 16 景块）。

## 给动画 AI 的用法

- 单文件成品（离线可开，含画廊 / 灯箱 / 放大镜 / 音效 / 人群）：源码包里的 `南昌像素场景库-纯南昌19景.html`；单场景预览器：`demo/player.html`（下拉选景、时间轴、倍速、音效 / 人群开关）。
- 引擎入口：`s.draw(ctx, t)` 只画建筑；`scenePaint(ctx, s, t, {crowd:true})` 带人群；单独人群 `NC_CROWD[id](ctx, t)`；音效 `NCSound.play(id)` / `NCSound.stop()` / `NCSound.setOn(true)`。
- 抽帧：headless Chromium 打开 `demo/player.html`，`page.evaluate(() => { ... NC.draw(i, ctx, t, {crowd:false/true}); return canvas.toDataURL(); })` 导出 PNG 序列，再 `ffmpeg -framerate 24 -i f%04d.png out.mp4`；`imageSmoothingEnabled=false` 保持像素硬边。
- 不要改动：逻辑分辨率 640×360；纪念塔石旗为静止石雕（不飘）；八一大桥 H 形双柱桥塔 + 斜拉索 + 桥墩；纪念馆旗杆为布旗可飘；南昌舰舷号 163、主炮 ×2、桁架桅杆、双烟囱、导弹发射架；融创茂青花瓷“大碗”体量 + 蘑菇伞柱。

## 已验证

- Chromium headless：`SCENE_LIST` 19 景（13 全景 + 6 特写），画廊 19 卡片，零 pageerror。
- 开关：`#swCrowd` / `#swSound` 切换状态与按钮文案同步；灯箱 `12/13` 切换音景 id 正确（`sunac` / `ship163`）。
- 人群：14 景逐景渲染核对（见源码包 `_preview/人群层_14景总览.png`、`人群比例_11纪念馆_2.4x.png`），无踩花坛 / 池水 / 车道 / 树干。

## 想法投稿箱（v4 新增）

- 投稿页：`https://1meng0.github.io/nanchang-pixel-scenes/tougao.html`（主站顶部「✍️ 想加新场景？点这里投稿 →」进入；免登录、免注册）。
- 作者后台：`https://1meng0.github.io/nanchang-pixel-scenes/tougao-admin.html`（输入管理口令查看全部投稿，可筛选 新投稿 / 处理中 / 已采纳、标记、删除、导出 CSV；口令只存在浏览器 localStorage，不在仓库内）。
- 后端：Tiana Cloud Go Function `fn-64vxXJGQ9Ncr5TDHfAKkbeTS`（Endpoint `https://ep-0jna7pn36b9bvy1rkfhs4gq3ep.ep.tianacloud.com`，源码 `server/main.go`）+ Tiana SQLite `sqlite-odT4RaOAZjryKDyjniPRgFnc` 表 `submissions`。
  - `POST /api/submit` 公开提交（标题≤60、描述≤1500、参考≤1200、昵称≤24、联系方式≤60，蜜罐 + 同 IP 10 分钟≤5 条 / 全站 1 小时≤150 条限流）；`GET /api/list?key=…`、`POST /api/status`、`POST /api/delete` 需管理口令；`GET /health` 健康检查。
  - 前端页面内嵌的是 Gateway 单实例 Function Token（公开入口凭证），数据库口令与管理口令保存在 Tiana 密钥库并作为 Function 参数 `SQLITE_ENDPOINT` / `SQLITE_TOKEN` / `ADMIN_KEY`。
- 页面文件：`tougao.html`、`tougao-admin.html`（与主站同风格、同「1梦0制作」页底水印）；`index.html` 顶部新增投稿 CTA。
