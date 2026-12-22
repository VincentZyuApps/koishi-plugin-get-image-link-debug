# 🖼️ koishi-plugin-get-image-link-debug

[![npm](https://img.shields.io/npm/v/koishi-plugin-get-image-link-debug?style=flat-square)](https://www.npmjs.com/package/koishi-plugin-get-image-link-debug)
[![npm-download](https://img.shields.io/npm/dm/koishi-plugin-get-image-link-debug?style=flat-square)](https://npm-stat.com/charts.html?package=koishi-plugin-get-image-link-debug)

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug)
[![Gitee](https://img.shields.io/badge/Gitee-C71D23?style=for-the-badge&logo=gitee&logoColor=white)](https://gitee.com/vincent-zyu/koishi-plugin-get-image-link-debug)

[![Koishi Forum](https://img.shields.io/badge/Koishi%20Forum-13309-5546A3?style=for-the-badge&logo=https%3A%2F%2Fupload.wikimedia.org%2Fwikipedia%2Fcommons%2Ff%2Ff3%2FKoishi.js_Logo.png&logoColor=white)](https://forum.koishi.xyz/t/topic/13309)

[![QQ群](https://img.shields.io/badge/QQ群-1085190201-12B7F5?style=flat-square&logo=qq&logoColor=white)](https://qm.qq.com/q/ZN7fxZ3qCq)

<h2>💬 交流反馈</h2>
<p>🐛 Bug 反馈 / 💡 建议 / 👨‍💻 插件开发交流，欢迎加群：</p>
<p><del>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>259248174</b>（这个群G了）</del></p>
<p>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>1085190201</b> 🎉</p>
<p>💡 在群里直接艾特我，回复得更快哦~ ✨</p>

一个简洁的 Koishi 调试插件，用于提取消息中的图片、视频、语音（音频）或 `mface` 原始链接，并生成 wget、curl 下载命令。

> [!NOTE]
> 作者只针对 OneBot 和 Discord 平台测试了 PNG 图片、MP3 语音、MP4 视频的下载，其他格式及其他平台不保证有效。如果遇到问题，欢迎提 [PR](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug/pulls) 或 [Issue](https://github.com/VincentZyuApps/koishi-plugin-get-image-link-debug/issues)。

## 🚀 使用方法

默认命令为 `get-link`，别名为 `gl`。可以回复带图片、视频或语音的消息、将媒体附在命令后，或只发送命令后在 30 秒内按提示发送。

```text
gl                         # 输出媒体链接
gl -w image.png            # 生成 wget 下载命令
gl --wget image.png        # wget 的长选项写法
gl -c image.png            # 生成 curl 下载命令
gl --curl image.png        # curl 的长选项写法
gl --wav-url -w audio.wav  # 只取语音的 WAV 地址（QQ 官方 Bot 平台）
gl --silk-url -c audio.silk  # 只取语音的原始地址（通常为 SILK）
```

> [!TIP]
> 在 QQ 官方机器人上，`gl` 和 `gl -w audio.wav` 按 `qqVoiceUrlType` 选择语音地址，默认选 WAV。文件名只决定保存名称，不能转换格式。
> 显式使用 `--wav-url` 或 `--silk-url` 时只提取语音，两者互斥。QQ 未提供 WAV 地址时会提示改用 `--silk-url`。
> 其他平台忽略这两个参数及语音配置，即使同时传入也保留原有行为，仅在 debug 日志中提示。

生成的下载命令示例：

```shell
wget -O "image.png" "https://example.com/image.png"
curl -o "image.png" "https://example.com/image.png"
```

> [!TIP]
> 从 0.2.x 开始支持了视频和音频的链接获取，使用方法同理：
>
> ```shell
> wget -O "video.mp4" "https://example.com/video.mp4"
> curl -o "audio.mp3" "https://example.com/audio.mp3"
> ```

## 📸 效果预览

在聊天会话中回复图片并执行命令，机器人会返回可直接使用的下载命令：

OneBot：

![在聊天会话中获取下载命令（OneBot）](https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-get-image-link-debug@master/doc/image/preview/preview.onebot.bot-command.png)

Discord：

![在聊天会话中获取下载命令（Discord）](https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-get-image-link-debug@master/doc/image/preview/preview.discord.bot-command.png)

将命令粘贴到终端，即可把图片下载到当前文件夹：

OneBot：

![在终端中下载图片（OneBot）](https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-get-image-link-debug@master/doc/image/preview/preview.onebot.shell-execute.png)

Discord：

![在终端中下载图片（Discord）](https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-get-image-link-debug@master/doc/image/preview/preview.discord.shell-execute.png)

## ⚙️ 配置项

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `enableRegisterCommand` | `true` | 是否注册命令 |
| `commandName` | `get-link` | 命令名称 |
| `commandAlias` | `gl` | 命令别名 |
| `enableQuote` | `true` | 回复结果时是否引用原消息 |
| `enableQqMarkdownBashCodeBlock` | `true` | QQ 平台是否使用 markdown bash 代码块发送指令 |
| `qqVoiceUrlType` | `wav` | QQ 平台语音链接类型：`wav`（腾讯转换地址）或 `silk`（原始语音） |

## ⚠️ 注意事项

- wget 和 curl 选项只生成命令行指令，不会由机器人执行下载。
- 消息中存在多个媒体时，普通模式会输出全部链接，下载命令使用第一个媒体（提取优先级：图片 → `mface` 表情 → 视频 → 语音）。
- 平台提供的临时媒体链接可能会过期（如 QQ 官方的 rkey 链接、Milky 的 temp_url），请及时使用。
- QQ 官方 Bot 平台的原始语音通常为 SILK 编码（即使扩展名是 `.mp3`）。需要 WAV 格式时优先使用 `--wav-url` 或默认配置；腾讯的 WAV 地址可能缺失。已下载 SILK 文件可用仓库内离线脚本转换，见 [scripts/README.md](scripts/README.md)。

<a id="wget-curl-installation"></a>

## 🧰 wget 与 curl 命令行工具

本插件只生成下载命令，不会替用户安装工具或执行下载。请根据自己的终端环境准备 wget 或 curl。

### 🪟 Windows

Windows 10/11 通常自带 `curl.exe`；wget 与可选的新版 curl 均可通过 [Scoop](https://scoop.sh/) 安装。PowerShell 建议显式使用 `.exe`，避免命令别名干扰。

Windows PowerShell 5.1 默认将 `wget` 和 `curl` 设为 `Invoke-WebRequest` 的别名；PowerShell 7 通常会直接解析真实程序。原生下载写法为 `Invoke-WebRequest -Uri "URL" -OutFile "image.png"`。

```powershell
scoop update; if ($?) { scoop install wget }
scoop install curl # 可选，系统自带 curl.exe 时通常无需安装
Get-Command wget,curl -All
wget.exe --version
curl.exe --version
```

> 以上指令请在 PowerShell 中执行。

在 CMD 中使用 `where` 查看可执行文件路径；PowerShell 应使用上面的 `Get-Command`，或显式调用 `where.exe`。

```cmd
where wget
where curl
wget --version
curl --version
```

> 以上指令请在 CMD 中执行。

### 🐧 Linux / WSL

| 发行版 | 安装命令 |
| --- | --- |
| Debian / Ubuntu 系 | `sudo apt update && sudo apt install -y wget curl` |
| Fedora / RHEL 系 | `sudo dnf makecache && sudo dnf install -y wget curl` |
| Arch Linux 系 | `sudo pacman -Syu --needed wget curl` |
| Arch Linux 系（paru） | `paru -Syu --needed wget curl` |
| Alpine Linux | `sudo apk update && sudo apk add wget curl` |

WSL 直接使用所安装发行版对应的命令；`&&` 会在前置刷新成功后继续安装。`paru` 适合已经安装 AUR helper 的环境，官方仓库包优先使用 `pacman`；Arch 系的 `-Syu` 会同步索引并完整升级系统，避免使用可能导致部分升级的 `-Sy`。

### 🍎 macOS

macOS 自带 curl，通常只需执行 `brew update && brew install wget`。`brew install curl` 可安装较新版本，但该包通常为 keg-only，不会自动替换系统 curl。

### 📱 Android / Termux

Termux 使用 `pkg update && pkg install wget curl`。

#### ✅ 验证安装

> 以下命令适用于 Linux、macOS 和 Android / Termux；若精简系统未提供 `which`，请使用 `command -v`。

```bash
command -v wget
command -v curl
which wget
which curl
wget --version
curl --version
```

## 🧪 运行回归测试

在 Koishi 工作区根目录执行 `yarn build get-image-link-debug`，再执行 `yarn workspace koishi-plugin-get-image-link-debug test`。测试使用刚构建的 `lib` 和合成语音，无需登录机器人。
