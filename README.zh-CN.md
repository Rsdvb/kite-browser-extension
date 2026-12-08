# 纸鸢浏览器连接器（Kite Browser Connector）

[English](./README.md) · **简体中文**

纸鸢（Kite）的 Manifest V3 浏览器扩展，支持 Chrome、Microsoft Edge、Brave、Arc、Vivaldi 与 Chromium，通过本机 Native Messaging（`io.github.rsdvb.kite`）把桌面浏览器连到本机运行的纸鸢桌面端。它由 Kettu 的浏览器扩展（[KettuAI/browser-extension](https://github.com/KettuAI/browser-extension)）改成纸鸢自己的版本，扩展 ID 和宿主名都是纸鸢自己的，可以和 Kettu 的扩展同时安装、互不覆盖。

- 扩展 ID：`mbbblhjfgcijakchiflmbiehekacgogl`（每个构建都带同一把公钥，ID 固定）
- Native Messaging 宿主：`io.github.rsdvb.kite`

## 安装

1. 从[最新发布](https://github.com/Rsdvb/kite-browser-extension/releases/latest)下载 `kite-browser-connector-<版本>-chrome.zip`（Edge 用 `-edge.zip`），解压到一个长期保留的文件夹。
2. 打开 `chrome://extensions`（或 `edge://extensions`），开启**开发者模式**，点**加载已解压的扩展程序**，选这个文件夹。
3. 在纸鸢里打开 设置 › 浏览器，选**桌面扩展**，点**注册宿主**。它只写纸鸢自己的宿主 `io.github.rsdvb.kite`，不碰 Kettu 的。

更新：把新版本解压覆盖到同一个文件夹，再在扩展页点这个扩展的重新加载。发布里还附有同一 ID 签名的 `.crx`，供能安装 crx 的浏览器或策略使用；Windows 和 macOS 上的 Chrome、Edge 只允许以“加载已解压”的方式安装商店以外的扩展。

## 功能

- **不申请站点权限（没有 `<all_urls>`）**：只声明 `debugger`、`tabs`、`tabGroups`、`nativeMessaging`、`storage`、`alarms`。
- **橙色 `Kite` 标签组**：Agent 新开的标签页自动归入橙色 `Kite` 标签组。
- **默认隔离标签页**：你的其他标签页对 Agent 不可见，除非在扩展弹窗或纸鸢侧栏里主动共享。
- **点击即接管**：在受控标签页里点击或按键，立即暂停 Agent，把控制权交还给你。
- **768 KiB 分片**：自动分片，越过 Chrome Native Messaging 单条 1 MiB 的上限。
- **数据不出本机**：没有遥测，没有更新服务器，见 [PRIVACY.md](./PRIVACY.md)。

## 开发

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm build:dev      # dist/，带纸鸢的公钥
pnpm build:release  # dist-release/*.zip
```

纸鸢版和 Kettu 版的差别、如何合并上游：见 [KITE.md](./KITE.md)。

## 许可证

AGPL-3.0-only（[LICENSE](./LICENSE)）。基于 Kettu 的浏览器扩展，版权归其作者；纸鸢的修改版权 (C) 2026 Rsdvb，同样以 AGPL-3.0 发布。
