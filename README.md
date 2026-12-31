# Isolated Star · 孤星主题

为 Windows 版 Codex 桌面应用制作的非官方主题。三套浅色配色共用一张随对话窗格居中的星轨图，消息和输入区透出背景，代码与变更明细保留衬底。

**[下载 Windows x64 安装程序](https://github.com/Zypdyz77/Isolated-Star-Codex/releases/download/v1.2.1/Isolated-Star-Setup.exe)** · [完整 ZIP（含离线预览）](https://github.com/Zypdyz77/Isolated-Star-Codex/releases/download/v1.2.1/Isolated-Star-Codex-v1.2.1-windows-x64.zip) · [SHA-256 校验](https://github.com/Zypdyz77/Isolated-Star-Codex/releases/download/v1.2.1/SHA256SUMS.txt) · [发布页面](https://github.com/Zypdyz77/Isolated-Star-Codex/releases) · [首次安装](#首次安装) · [日常使用](#日常使用) · [常见问题](#常见问题) · [卸载](#更新与卸载)

![特里蒙主题的首页与侧栏，离线预览](assets/light.png)

| 特里蒙 · RL-01 | 先驱计划 · RL-03 | 保存者 · RL-05 |
| :---: | :---: | :---: |
| [![暖白底配红色星轨](assets/thread.png)](assets/thread.png) | [![暖米色底配橙色星轨](assets/thread-rhine.png)](assets/thread-rhine.png) | [![灰白底配黑色星轨](assets/thread-monochrome.png)](assets/thread-monochrome.png) |
| [原生配色码](plugins/ad-astra/skills/astra-help/colors/lunar.txt) | [原生配色码](plugins/ad-astra/skills/astra-help/colors/rhine.txt) | [原生配色码](plugins/ad-astra/skills/astra-help/colors/monochrome.txt) |

以上截图使用离线示例对话。点击小图查看大图。

## 从哪里开始

| 想要的效果 | 打开方式 |
| --- | --- |
| 先看看效果 | 完整解压后双击 **预览.html**，点击「预览对话」和右上角的配色按钮。预览页不会发送消息。 |
| 星轨、透明对话、侧栏和主题控制台 | 双击 **Isolated-Star-Setup.exe** 安装一次，以后使用原 Codex 快捷方式。 |
| 只更换原生配色 | 双击 **原生配色.html**，按[导入步骤](#只导入原生配色)操作，无需启动器。 |

## 首次安装

适用于 Windows x64 应用包版 Codex。已在 `26.1218.6710.0` 上测试。需要已有一个名为 **Codex** 的 Windows 快捷方式（`Codex.lnk`），目标为官方应用或其 AppsFolder 入口。安装器不会新建桌面或开始菜单快捷方式。

1. 下载 [Isolated-Star-Setup.exe](https://github.com/Zypdyz77/Isolated-Star-Codex/releases/download/v1.2.1/Isolated-Star-Setup.exe) 并双击。安装程序已包含主题和插件，首次安装无需手动输入命令。
2. 确认显示的快捷方式路径。如果系统桌面没有 `Codex.lnk`，请在弹出的窗口选择你平时使用的快捷方式。安装程序备份原文件，保留名称、位置和原有自定义图标，更新启动目标。
3. 如果 Codex 已打开，保存工作并从系统托盘完全退出。以后直接双击原来的 **Codex**。打开「设置 → 插件」，启用「Isolated Star · 孤星主题」。按 **Ctrl + Alt + J** 打开控制台。

全新安装会在 `%LOCALAPPDATA%\Ad-Astra-Codex` 部署辅助程序和本地市场，用桌面版自带的 CLI 安装插件。已有手动安装的用户会继续使用原市场路径，请保留该目录。更新时会保留关闭状态。建议在「设置 → 外观」选择浅色，让窗口控制按钮显示为深色。

> 本项目是未经代码签名的第三方软件。辅助程序通过本地匿名调试管道在自己启动的 Codex 页面中运行主题脚本，具有访问页面内容的能力。它随客户端退出，不开网络调试端口，不修改官方程序，也不注册开机启动项。请只运行信任的版本。参见[安装逻辑](launcher/Setup.cs)、[辅助程序](launcher/Launcher.cs)和[页面脚本](launcher/bridge.js)。

## 日常使用

使用安装时选定的快捷方式启动。辅助程序没有单独的托盘图标。再次点击会尝试唤回已有窗口。若已从其他入口启动，请先完全退出（含托盘），再从所选快捷方式进入。未经修改的任务栏固定项和官方开始菜单入口不会自动加载完整主题。

| 操作 | 方法 |
| --- | --- |
| 打开主题控制台 | 按 **Ctrl + Alt + J** 或点击顶部的 **RL-01 / RL-03 / RL-05** 按钮。 |
| 调整背景 | 拖动不透明度滑块，默认 55%。可分别开关测绘网格、星轨与刻度、首页两侧的定位标记、指示灯呼吸效果。 |
| 更换配色 | 点击色卡手动切换，偏好保存在本机。点击「恢复默认」回到特里蒙和默认背景设置。 |
| 切换 Codex / ChatGPT | 点击左上角的星形图标、**Isolated Star** 字标或箭头打开原生菜单。选择模式后才会切换，按 Esc 取消。可用模式由客户端与账号决定。[查看菜单预览](assets/mode-menu.png) |
| 查看额度 | 左下角跟随客户端用量控件刷新。原生控件没有提供数据时会隐藏数值。 |
| 随时启停 | 在「设置 → 插件」中关闭孤星开关，同一次运行中可随时重新打开。 |

<details>
<summary>查看主题控制台实测截图</summary>

<img src="assets/control.png" width="440" alt="孤星主题控制台，三套配色、背景滑轨和四个开关">

</details>

## 只导入原生配色

1. 打开 Codex「设置 → 外观」，先复制并保存当前浅色主题码，便于恢复。
2. 双击解压目录中的 **原生配色.html**。选择一款并点击「复制浅色主题码」。若浏览器阻止复制，点击「查看原文」后复制完整一行。
3. 在 Codex 的浅色主题下点击「导入」，粘贴并确认，再切换到浅色模式。

原生配色独立于插件开关。要还原配色，请重新导入第一步保存的主题码。要恢复原先的明暗设置，可在「外观」中重新选择「跟随系统」。

## 常见问题

| 现象 | 处理方法 |
| --- | --- |
| 开关已开启，界面没有星轨 | 确认第一次启动使用的是安装时选定的快捷方式，并检查不透明度大于 0、已勾选「星轨与刻度」。 |
| 无法选择快捷方式 | 仅支持现有的 Codex.lnk。指向其他应用或带有自定义参数的入口会保留原样。 |
| 原有插件仍显示旧说明 | 安装器会保留手动配置的市场和已关闭的插件。更新原市场源并启用后再次运行安装器，选择更新。 |
| 右上角图标偏白 | 在「设置 → 外观」选择浅色。该偏好在关闭插件后仍会保留。 |
| 以前用过 Codex++ 版本 | 请先停用其中的同名主题，避免重复加载。 |

## 更新与卸载

**从 v1.1.4 升级**　保存工作，完全退出 Codex 和旧启动器。运行新版 **Isolated-Star-Setup.exe**，选择原来指向官方 Codex 的快捷方式。此后从该快捷方式启动。若旧插件市场指向手动解压的目录，请保留该目录。沿用旧市场时，开关可能仍显示旧名称，功能不受影响。

**已使用新版安装程序**　保存工作并完全退出 Codex，重新双击 **Isolated-Star-Setup.exe**。选择「是」更新或修复，选择「否」卸载，「取消」保持现状。

卸载会还原仍指向孤星的快捷方式，只移除本次安装新增的插件和市场，保留原有手动安装及原生外观设置。若快捷方式已被删除或改作其他用途，卸载不会重建或覆盖它。原始备份在 `%LOCALAPPDATA%\Ad-Astra-Codex\Codex.lnk.bak`，需要手动恢复时请在卸载前另存备份。

## 源码与验证

- 在项目根目录运行 `.\launcher\build.ps1`，使用 .NET Framework 64 位 C# 编译器生成 `Isolated-Star-Setup.exe`。安装器内置插件、许可和辅助程序。插件版本 1.3.1，主题版本 1.2.1。
- 运行 `.\launcher\setup-test.ps1`，在临时目录使用独立的 CODEX_HOME 验证安装、关闭状态保留、重复安装、拒绝无关快捷方式和卸载恢复。需要支持插件管理的 codex.exe。
- 运行 **预览.html** 可以离线试用。在地址末尾添加 `#test` 并刷新，左下角会显示自动检查结果。
- 渲染代码位于 `main.js`、`sidebar.js`、`styles` 和 `themes`。主题偏好保存在本机，不单独请求账户用量。

## 致谢与许可

配色来自 [Apollyonin / Ad Astra](https://github.com/Apollyonin/astra-theme-antigravity/blob/main/packages/design-tokens/src/palettes.ts)。本项目保留原作者的 [MIT 许可与版权声明](LICENSE)。本项目为社区适配，与 OpenAI 无隶属关系。
