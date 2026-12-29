# 风弦引灯 ｜ WINDLACE

给一盏灯设定松绳时刻、风向和开伞延时。看它沿摆线切线飞出，穿过灯环、击响弹鼓，再追上河里的渡船。五道渡口组成一道完整的专家物理解谜开发题。

### 试玩

解压后用 Google Chrome 打开 reference/index.html。第一渡点七次松绳栏的加号，调到 77，保持静风和不开伞。按空格开始。第 144 步应看到三星。右下角标注 Three.js / 3D 时为立体模型，浏览器禁用 WebGL 2 时使用 Canvas 2D 简图。

- 左右方向键逐步调节松绳，A、S、D 依次选择左风、静风、右风。上下方向键以五步为单位调节开伞延时。也可直接拖动滑块或点按按钮。
- 空格试飞、暂停、继续。暂停时按句点单步。R 回到该渡出发状态，保留参数。试飞中不能改参数。结算后可重播原参数或调整后试飞。虚线表示上一条保留轨迹，亮点表示本次轨迹。
- 点击顶部按钮自由选渡，半速便于观察碰撞。静音也能完成全部关卡。最好成绩存于本机。若浏览器不允许在本地文件中写入存储，当前页面内仍可玩完五渡，刷新后记录可能丢失。

### 发题

只需发 BRIEF.md 和 starter 目录。独立打开 starter/index.html，可查看摆架、灯笼、灯环、渡船、风带和弹鼓的相对位置。模型与地图均在包内，不含移动判定或通关答案。reference 是可玩答案，PLAYTEST.md 为操作与评分说明。qa 中的脚本直接验证参考工程，其他答案可按评分表逐项人工或由 Agent 核验。

### 运行及复验

实测 macOS 26.5.1，Google Chrome 159.0.8154.113，Three.js 0.160.1，Node.js 24.24.0，Python 3.12.14，Playwright 1.66.1。两个网页均可用 file 协议离线打开，不需服务器、密钥或构建。Node 和 Python 仅用于测试。首次安装测试工具可能需联网。浏览器脚本使用本机已安装的 Chrome。

在解压根目录执行以下命令。已具备测试环境时可省略创建虚拟环境与安装步骤。

```sh
shasum -a 256 -c SHA256SUMS
node qa/check.cjs
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install playwright==1.66.1
python3 qa/browser.py
```

应看到 33 项 OK、PASS total 18 和 PASS all。页面复测结果会写入 ui-results，可用首个位置参数指定其他输出目录。evidence/check.txt 和 evidence/browser.json 为制作时基线。图 01 至 04 依次为桌面开局、穿环、开伞与通关。图 05 和 06 为触摸模拟，图 07 为简图，图 08 为失败，图 09 为独立起始工程。图像受字体和显卡影响，复测以行为和读数为准。

DESIGN.md 记录制作轨迹与自动试玩。RIGHTS.md 和两个入口的 lib 目录提供素材来源与授权。
