# Ad Astra · 孤星主题

为 Windows 版 Codex 桌面应用制作的非官方主题。三套浅色配色共用一张随对话窗格居中的星轨图，消息和输入区透出背景，代码与变更明细保留衬底。

**[下载 Windows x64 完整包](https://github.com/Zypdyz77/Ad-Astra-Codex/releases/latest)** · [首次安装](#首次安装) · [日常使用](#日常使用) · [常见问题](#常见问题) · [卸载](#卸载)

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
| 星轨、透明对话、侧栏和主题控制台 | 按下方步骤安装插件开关，以后通过 **Ad-Astra-Launcher-v1.1.exe** 启动 Codex。 |
| 只更换原生配色 | 双击 **原生配色.html**，按[导入步骤](#只导入原生配色)操作，无需启动器。 |

## 首次安装

适用于 **Windows x64** 和通过 Windows 应用包安装的 **Codex 桌面版**。安装命令需要支持 `codex plugin` 的 Codex CLI。完整主题无需 Codex++。当前版本在 Codex Windows 应用包 `26.1218.6710.0` 上验证过，客户端更新可能改变界面结构。

### 1. 下载并完整解压

1. 进入 [Releases](https://github.com/Zypdyz77/Ad-Astra-Codex/releases/latest)，在 **Assets** 中下载文件名以 **windows-x64.zip** 结尾的完整包。可用同页的 `SHA256SUMS.txt` 核对压缩包。
2. 将整个文件夹解压到准备长期保留的位置，例如 `D:\Tools\Ad-Astra-Codex`。请保留 `.agents` 和 `plugins` 两个目录。解压后可以双击 **使用指南.html** 离线查看步骤。
3. 在 Codex 的「设置 → 外观」选择 **浅色**，让右上角的最小化、最大化和关闭按钮显示为深色。保存工作，完全退出 Codex，包括系统托盘里的应用。

### 2. 安装本地插件开关

在能看到 `Ad-Astra-Launcher-v1.1.exe` 的文件夹中，点击资源管理器地址栏，输入 `powershell` 后按回车。依次运行以下两行，第一行成功后再执行第二行。

```powershell
codex plugin marketplace add .
codex plugin add ad-astra@astra-local
```

第一行最后的点表示当前文件夹。第二行安装 **Ad Astra · 孤星主题**。首次安装完成后可关闭 PowerShell。以后每次启动都无需重复这两条命令。

<details>
<summary>提示找不到 codex 命令时，使用桌面应用自带的 CLI</summary>

在同一目录打开 Windows PowerShell，运行下面的命令。它会在本机查找已安装的 Codex 应用包。

```powershell
$app = Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1
if (!$app) { throw '请先安装 Windows 版 Codex 桌面应用。' }
$cli = Join-Path $app.InstallLocation 'app\resources\codex.exe'
if (!(Test-Path -LiteralPath $cli)) { throw '当前客户端未包含此路径的 CLI，请检查 Codex CLI 安装。' }
& $cli plugin marketplace add .
if ($LASTEXITCODE -eq 0) { & $cli plugin add ad-astra@astra-local }
```

若出现 `unrecognized subcommand 'plugin'`，请使用支持插件命令的 Codex CLI。可用 `codex plugin --help` 检查。

</details>

### 3. 启动并确认效果

1. 双击 **Ad-Astra-Launcher-v1.1.exe**。文件名沿用 v1.1，当前启动器版本为 **1.1.4**，内置的插件开关版本为 **1.2.1**。
2. 打开「设置 → 插件」，确认 **Ad Astra · 孤星主题** 已开启。回到工作区后，侧栏顶部应显示 **AD ASTRA**，对话区可见星轨。
3. 按 **Ctrl + Alt + J**，任选一张色卡。若顶部按钮与对话背景同步变色，说明已安装成功。

> 启动器为本地编译、未经代码签名的第三方程序。它通过匿名调试管道把主题脚本加载到自己启动的 Codex 页面，具有访问页面内容的能力。请只运行你信任的版本。可先阅读[启动器源码](launcher/Launcher.cs)和[页面脚本入口](launcher/bridge.js)，也可以自行构建。

## 日常使用

**每次完全退出 Codex 后，请从孤星启动器重新进入。** 可以为启动器创建桌面快捷方式。直接打开官方入口时，插件仍可提供说明和配色码，完整界面主题需要启动器。

| 操作 | 方法 |
| --- | --- |
| 打开主题控制台 | 按 **Ctrl + Alt + J**，点击顶部的 **RL-01 / RL-03 / RL-05** 按钮，或双击系统托盘的孤星图标。 |
| 调整背景 | 拖动不透明度滑块，默认 55%。可分别开关测绘网格、星轨与刻度、首页两侧的定位标记、指示灯呼吸效果。 |
| 更换配色 | 点击色卡手动切换，偏好保存在本机。点击「恢复默认」回到特里蒙和默认背景设置。 |
| 切换 Codex / ChatGPT | 点击左上角 **AD ASTRA** 字标。点击旁边的小箭头打开原生菜单。可用模式由客户端与账号决定。 |
| 查看额度 | 左下角跟随客户端用量控件刷新。原生控件没有提供数据时会隐藏数值。 |
| 暂时停用 | 在系统托盘右键点击孤星图标，勾选「临时暂停本次主题」。取消勾选即可恢复。 |
| 长期停用 | 在「设置 → 插件」中关闭孤星开关，同一次运行中可随时重新打开。 |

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
| 找不到 `marketplace.json` | 确认已完整解压，执行 `Test-Path .\.agents\plugins\marketplace.json` 应返回 `True`。 |
| 提示 Codex 仍在运行 | 保存工作，右键系统托盘中的 Codex 图标退出，再点击启动器的「重试」。 |
| 插件列表有孤星，界面没有星轨 | 从启动器进入工作区，确认插件已启用、托盘临时暂停已取消、背景不透明度大于 0，并已勾选「星轨与刻度」。 |
| 右上角图标偏白 | 将 Codex「设置 → 外观」改为浅色。该偏好在关闭插件后仍会保留。 |
| 启动器提示版本不兼容 | 检查是否安装了 Windows 应用包版 Codex。可先使用原生配色，并在 [Issues](https://github.com/Zypdyz77/Ad-Astra-Codex/issues) 附上应用版本和错误提示，注意遮挡私人信息。 |
| 以前用过 Codex++ 版本 | 请先停用其中的同名主题，避免在一个窗口中重复加载。 |

## 更新与迁移

先完全退出 Codex。原目录升级时，备份旧文件夹，再将新版完整解压到原路径。若要改换路径，先按下方步骤移除旧插件和本地市场，再从新目录执行首次安装。

## 卸载

在 Codex「设置 → 插件」中关闭孤星，完全退出客户端。在 PowerShell 依次执行以下命令，移除开关和本地市场。

```powershell
codex plugin remove ad-astra@astra-local
codex plugin marketplace remove astra-local
```

确认完成后可删除解压文件夹和自己创建的快捷方式，再从官方入口启动 Codex。若你使用的是桌面应用自带的 CLI，请在上面的备用安装步骤中取得 `$cli`，用 `& $cli` 代替命令开头的 `codex`。

## 源码与验证

- 启动器使用本地匿名管道，不开放远程调试端口，不改写 Codex 安装文件。启动器读取插件的启用状态，主题脚本使用本地存储保存偏好，不单独请求账户用量。
- 运行 **预览.html** 可以离线试用。在地址末尾添加 `#test` 并刷新，左下角会显示自动检查结果。
- 自行构建时，在项目根目录使用 PowerShell 运行 `.\launcher\build.ps1`。构建脚本使用 Windows 的 .NET Framework 64 位 C# 编译器，并将脚本和图标嵌入启动器。该命令会重新生成根目录下的同名 exe。
- `.agents/plugins/marketplace.json` 注册本地市场，`plugins/ad-astra` 提供插件开关、使用说明与原生配色码。渲染代码位于 `main.js`、`sidebar.js`、`styles` 和 `themes`。

## 致谢与许可

配色来自 [Apollyonin / Ad Astra](https://github.com/Apollyonin/astra-theme-antigravity/blob/main/packages/design-tokens/src/palettes.ts)。本项目保留原作者的 [MIT 许可与版权声明](LICENSE)。本项目为社区适配，与 OpenAI 无隶属关系。
