# AI Input Translator

自用 Chrome 输入框翻译插件。它会在网页输入框、文本域和可编辑区域旁边显示一个小的“译”按钮，点击后调用你配置的 OpenAI 兼容接口，把当前输入内容翻译成目标语言并回填。

## 自己换设备怎么装

推荐用 GitHub Release 保存打包好的 zip：

1. 在 GitHub 打开这个仓库的 Releases。
2. 下载最新版 `ai-input-translator-v*.zip`。
3. 解压 zip。
4. 打开 Chrome 的 `chrome://extensions/`。
5. 打开右上角“开发者模式”。
6. 点击“加载已解压的扩展程序”。
7. 选择刚解压出来的文件夹。
8. 打开扩展的“扩展程序选项”，填入接口配置。

如果是直接 clone 这个仓库，本地开发时选择 `extension/` 文件夹加载。

## 配置

在扩展选项页填写：

- `Base URL`：例如 `https://api.openai.com/v1`
- `API Key`：你的接口密钥
- `Model`：例如 `gpt-4o-mini`
- `目标语言`：例如 `English`、`繁体中文`、`日文`

API Key 保存在 Chrome 扩展存储里，不会写进这个 Git 仓库。

## 打包 Release zip

```bash
./scripts/package-extension.sh
```

生成的 zip 会放在 `dist/`：

```text
dist/ai-input-translator-v1.0.0.zip
```

把这个 zip 上传到 GitHub Release。下一台设备下载它、解压、加载即可。

## 目录

```text
extension/                 Chrome 扩展本体
scripts/package-extension.sh  打包 release zip
docs/USAGE.md              使用和维护说明
dist/                      本地生成的 zip，不进 Git
```

## 小提醒

Chrome 自用扩展通常不能直接靠 Git 链接一键安装。自用最稳的是“GitHub 保存源码 + Release zip + 开发者模式加载”。如果以后想让别人点链接安装，再考虑 Chrome Web Store。
