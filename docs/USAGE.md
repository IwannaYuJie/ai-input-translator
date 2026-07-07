# Usage

## 日常使用

1. 在任意网页的输入框里输入内容。
2. 输入框右侧出现“译”按钮。
3. 点击按钮。
4. 插件会调用已配置的 OpenAI 兼容接口。
5. 翻译结果会替换当前输入框内容。

支持：

- 普通文本输入框
- `textarea`
- `contenteditable` 编辑区域

暂不支持：

- 局部选中文本替换
- 站点白名单/黑名单
- 流式输出

## 新设备安装

1. 从 GitHub Release 下载最新版 `ai-input-translator-v*.zip`。
2. 解压 zip。
3. 打开 Chrome，进入 `chrome://extensions/`。
4. 打开“开发者模式”。
5. 点击“加载已解压的扩展程序”。
6. 选择解压出来的扩展文件夹。
7. 在扩展详情里打开“扩展程序选项”。
8. 填写 `Base URL`、`API Key`、`Model` 和目标语言。

## 本机开发加载

如果是 clone 这个仓库：

1. 打开 `chrome://extensions/`。
2. 打开“开发者模式”。
3. 点击“加载已解压的扩展程序”。
4. 选择仓库里的 `extension/` 文件夹。

修改代码后，在扩展管理页面点“重新加载”。

## 发布新版本

1. 修改 `extension/manifest.json` 里的 `version`。
2. 运行：

```bash
./scripts/package-extension.sh
```

3. 检查 `dist/ai-input-translator-v*.zip`。
4. 在 GitHub 创建 Release 并上传 zip。

## 安全习惯

- 不要把 API Key 写进源码。
- 不要提交 `dist/` 里的 zip。
- 换设备后在扩展选项页重新确认配置。
