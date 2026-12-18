# 木上春秋 · 定陶王陵黄肠木题记互动展

[在线观展](https://estrella1205.github.io/wood-spring-autumn/) · [直接进入文字海](https://estrella1205.github.io/wood-spring-autumn/#sea) · [下载完整工程 ZIP](https://github.com/Estrella1205/wood-spring-autumn/archive/refs/heads/main.zip)

开场字球与文字隧道由题记单字图组成。进入文字海后，四向拖动旋转，长按察看笔画，轻点木片对照原图、木片照和墨迹。选取有单字图的题记可以临摹与对照。另有四季切换、听曲和祈福对联。

## 运行

- 网页可直接在线浏览，推荐 16∶9 横屏使用 Chrome 或 Edge。首屏需加载字图与墨迹，请稍候。点击「隔空手势」后才请求摄像头权限并加载本地识别模型，画面在浏览器内处理。也可使用触摸或鼠标。
- 离线使用请完整解压 ZIP，保留所有文件的相对位置。双击 index.html 即可进入浏览器版，无需 npm。部分设备的手势识别需使用 HTTPS 或 localhost。
- TouchDesigner 展机请打开根目录的 Ink.toe。该工程按工程目录查找 index.html，通过 Web Render TOP 输出 1280 × 720 画面。单独下载 .toe 无法加载展览。Windows 已关联 .toe 文件时也可双击「启动展屏.cmd」。按 F1 进入表演模式，Esc 返回编辑器。
- 详见[展陈说明](展陈说明.txt)。推荐安装隶书、华文行楷及楷体等中文字体。

## 数据与素材

105 件木片中，默认精选 19 件兼有墨迹和释文的记录。点击「全部木片」可切换浏览范围。方位全览是分组示意。祝福对联为展览创作。

- data.js 记录题记及图片关联。新表/media 含网页使用的 814 张图像，包括 519 张单字图。masks.js 和 glyphs.js 为本地画布处理提供内嵌图像。
- 文物影像、释文与单字图来自项目资料，未附开放许可。转载或再利用请先确认授权。[花鸟画来源](画作来源.txt)所列 CC0 仅适用于相应馆藏作品。
- 音乐《潮生》由程序合成。手势模块使用 MediaPipe Hands 0.4.1675469240，模型与运行文件内嵌于 hands/local.js，见 [Apache 2.0 许可](hands/Apache-2.0.txt)。
