# SMEDC 安装配置演示

## Style Prompt

延续官网的纸白、深墨色与砖红，用类似 Codex Desktop 的桌面智能体聊天布局演示自然语言安装。侧栏、会话标题和消息流保持稳定，观众只需跟随请求、安装步骤、配置完成三个节奏。它是安装方式的示意，不是在线安装器。

## Colors

- `#242321`：工作区侧栏与主要文字。
- `#f6f5f2`：聊天画布。
- `#ffffff`：消息与输入区。
- `#a62924`：行动与当前会话点缀。
- `#356453`：完成状态文字。

## Typography

使用官网既有系统中文黑体；正文按网页实际尺寸保持可读，界面数字采用等宽数字。说明标题延续官网宋体，不新增远程字体。

## What NOT to Do

- 不使用代码瀑布、终端刷屏、霓虹或粒子特效。
- 不展示密码、令牌、真实账号或未经确认的版本号。
- 不让安装示意触发真实安装、登录或服务请求。
- 不无限循环；进入视口后播放一次，提供暂停和重播，减少动态效果时展示完整静态对话。

## 维护入口

官网的 [SetupDemo.astro](../src/components/SetupDemo.astro) 从 [index.html](index.html) 中的 `setup-demo:start` 和 `setup-demo:end` 标记间读取对话，并加载 [setup.css](setup.css)。首页播放器的时间线、进度条、复制按钮及减少动态效果逻辑在 [src/scripts/setup-demo.ts](../src/scripts/setup-demo.ts)。

独立动画使用 [setup.js](setup.js) 的时间线。修改对话时保留两个标记，调整节奏时同步核对两个播放器。`npm run build` 生成官网静态目录 `dist/marketing/` 和独立动画目录 `dist/marketing-animation/`。官网发布包只取前者。
