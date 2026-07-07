# AI Input Translator Extension

这里是 Chrome 扩展本体。加载未打包版本时，在 Chrome 的 `chrome://extensions/` 里选择这个 `extension/` 文件夹。

## 文件说明

- `manifest.json`：扩展声明
- `content.js`：检测输入框、渲染悬浮翻译按钮、回填翻译结果
- `content.css`：网页内翻译按钮和提示样式
- `background.js`：调用 OpenAI 兼容 `/chat/completions` 接口
- `options.html`：设置页
- `options.js`：保存接口配置
- `options.css`：设置页样式

## 配置方式

在扩展详情中打开“扩展程序选项”，填写：

- `Base URL`，例如 `https://api.openai.com/v1`
- `API Key`
- `Model`，例如 `gpt-4o-mini`
- `目标语言`，默认 `English`

## 当前限制

- 点击按钮后会替换整个输入框内容。
- 还没有站点白名单或黑名单。
- 还没有流式输出。
