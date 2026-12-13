# ACE Music V1 Flash：商业交付与上线指南

## 商品与定价
- 基础版：$7 / ¥49，包含完整原生安装器和部署说明。
- 实战版：$19 / ¥129，包含原生、Docker 配置及首曲操作指南。
- 完整包：$29 / ¥199，包含以上交付、排错清单和署名/许可证说明。
- `cashCostCny = ¥0`：卖家基础设施成本为零；平台手续费、税费及个人劳动不包含在内。该数值不是买家机器或网络成本，也不代表上游项目收费。

## 上游项目与许可证
项目：ACE-Music/ACE-Music-V1-Flash  
来源：https://github.com/ACE-Music/ACE-Music-V1-Flash  
项目使用 Python，仓库含 `pyproject.toml`、`uv.lock` 和 `Cargo.toml`。安装后保留上游 `LICENSE`、版权信息与可用的 `NOTICE`。售卖的是部署资料和便利性，不得声称拥有或独立编写上游模型/代码；分发修改版时遵守 Apache-2.0，并清楚标记改动。

## 安装到生成第一首歌
在 macOS/Linux 终端或 Windows WSL2 中执行以下流程；Native 模式需要 Python 3.11+ 与 Git。首次安装及模型获取需要网络、磁盘空间和兼容硬件。

```bash
chmod +x install-turnkey.sh
./install-turnkey.sh --dry-run
ACE_MUSIC_MODE=native ACE_MUSIC_PORT=7860 ./install-turnkey.sh
cd "$HOME/ACE-Music-V1-Flash"
```

安装器优先运行 `uv sync --locked`；若系统没有 `uv`，则用 Python venv 与 `pip install -e .` 安装。两种路径均可直接用虚拟环境里的入口启动，不依赖 `uv`：

```bash
.venv/bin/acemusic serve --host 127.0.0.1 --port 7860
```

打开 `http://127.0.0.1:7860`，等待服务按项目要求完成模型准备，在生成界面输入一段原创风格/情绪/乐器描述，按界面提供的生成操作提交；试听并导出生成的首首歌曲。若上游版本的界面、模型准备步骤或命令发生变化，以该仓库当前 README 和随版本提供的界面指引为准。Docker 部署命令为 `ACE_MUSIC_MODE=docker ACE_MUSIC_PORT=7860 ./install-turnkey.sh`。

## 交付与归属规则
交付文件包含 `install-turnkey.sh`、`turnkey-storefront.html` 与本指南。售卖页和商品说明须同时列出三档 USD/CNY 价格、卖家成本定义、完整上游仓库名及链接、Apache-2.0。不得移除或替换上游许可证、作者署名和版权声明；对安装器或说明文档的修改应明确标注为下游内容。不得暗示与上游团队有官方合作或背书。

## 零成本执行清单
- 用 GitHub Pages 或免费商品页发布静态页面，不购置服务器或域名。
- 安装与推理在买家本机完成，不调用付费 API；模型及依赖可能需要下载。
- 不投放付费广告，不运行自动私信；按平台规则配置商品、收款与税务信息。
- 逐项核对下载包、上游许可证、署名、三档双币价格及安装器 `--dry-run`。

## 董事长协助步骤（≤10 分钟）
1. 上传三个交付文件并开启免费商品页或 GitHub Pages。
2. 建立三档商品：$7 / ¥49、$19 / ¥129、$29 / ¥199。
3. 配置平台收款方式，在商品页粘贴上游链接与 Apache-2.0 归属说明。
4. 执行 `./install-turnkey.sh --dry-run`，核对下载链接和价格后发布。