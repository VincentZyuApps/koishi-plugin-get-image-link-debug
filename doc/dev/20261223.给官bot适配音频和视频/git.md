# Git 速查 · 看 PR 改动、领先与落后

在要检查的仓库根目录执行。下面以 `adapter-qq-crack` 的功能分支为例，`HEAD` 代表当前检出的提交。命令也可以直接在 PowerShell 中运行，分页查看时按 `q` 退出。

## 先用四条命令看全貌

```bash
# 确认当前分支、跟踪分支和未提交的文件
git status -sb

# 对比本地 main，左边是落后数，右边是领先数
git rev-list --left-right --count main...HEAD

# 看双方各自独有的提交
git log --left-right --graph --oneline --decorate main...HEAD

# 看当前分支从共同祖先开始改了哪些文件、增删多少行
git diff --stat main...HEAD
```

> `git status -sb` 里的 ahead / behind 相对于当前分支跟踪的上游。用 `git branch -vv` 查看跟踪关系。功能分支即使没有配置上游，也能用上面的命令和 `main` 比较。

## 📊 从文件列表看到具体代码

```bash
# 只看文件名和状态，A 新增、M 修改、D 删除、R 重命名
git diff --name-status main...HEAD

# 看全部改动，行首的 + 表示新增，- 表示删除
git diff main...HEAD

# 只看附件解码逻辑，-- 后面是文件路径
git diff main...HEAD -- src/message/decode.ts

# 按单词高亮差异，适合看一行里改了哪些条件
git diff --color-words main...HEAD -- src/message/decode.ts
```

## 📈 分开查看领先和落后的提交

```bash
# 当前分支独有的提交（领先）
git log --oneline main..HEAD

# main 独有的提交（落后）
git log --oneline HEAD..main

# 合在一起看，< 属于左侧 main，> 属于右侧 HEAD
git log --left-right --oneline main...HEAD
```

### 实例 · 复现适配器 PR #27 的两次提交

用合并前的主分支提交 `90019b0` 和 PR 最后一次提交 `943bdd0` 固定比较范围。即使之后切换分支或主分支合入了 PR，也能在适配器仓库复查这次改动。

```bash
git rev-list --left-right --count 90019b0...943bdd0
git log --left-right --oneline 90019b0...943bdd0
git diff --stat 90019b0...943bdd0
```

```text
0       2
> 943bdd0 feat(message): 完善 QQ 群聊与单聊的视频及语音附件解析
> 56c100c refactor(message): 统一普通消息和引用消息的附件解码逻辑
 src/message/decode.ts | 64 +++++++++++++++++++++++++++------------------------
 src/types.ts          |  4 ++++
 test/qq.test.cjs      | 64 +++++++++++++++++++++++++++++++++++++++++++++++++++
 3 files changed, 102 insertions(+), 30 deletions(-)
```

`0  2` 表示当时功能分支落后 0 个提交、领先 2 个提交。想看其中一次提交的具体代码，可以执行 `git show 943bdd0`。

## 📝 检查还没提交的内容

```bash
# 列出文件状态，包括未跟踪的文件（??）
git status -sb --untracked-files=all

# 分别看未暂存和已暂存的改动
git diff
git diff --cached

# 合起来看，相对 HEAD 的统计和具体内容
git diff --stat HEAD
git diff HEAD

# 只看 package.json 里还没提交的改动
git diff HEAD -- package.json

# 比较本地 main 和当前工作区，包含功能分支提交及未提交的改动
git diff main
```

> 上面的 `git diff` 命令不会列出尚未跟踪的新文件。遇到 onefetch 显示 Pending，但 `git diff main...HEAD` 里看不到对应文件时，先检查 `git status -sb`。

## 🔎 两个点和三个点怎么选

| 想看什么 | 命令 | 比较范围 |
| --- | --- | --- |
| 两端的文件有何不同 | `git diff main..HEAD` | 直接比较两个提交的快照，等价于 `git diff main HEAD` |
| 当前 PR 引入了什么 | `git diff main...HEAD` | 从共同祖先到右侧 `HEAD`，排除主分支单独推进的改动 |
| 当前分支领先哪些提交 | `git log main..HEAD` | 右侧有、左侧没有 |
| 当前分支落后哪些提交 | `git log HEAD..main` | 交换左右位置，查看主分支独有的提交 |
| 双方各自有哪些提交 | `git log --left-right main...HEAD` | 两边独有的提交，排除共同历史 |

## 🌐 和 GitHub 最新主分支比较

先用 `git remote -v` 确认远程名称。`git fetch` 刷新远程跟踪分支，工作区和本地主分支保持原样。

### adapter-qq-crack · GitHub 上游是 `origin/main`

```bash
git fetch origin
git rev-list --left-right --count origin/main...HEAD
git log --left-right --oneline origin/main...HEAD
git diff --stat origin/main...HEAD
git diff origin/main...HEAD
```

### get-image-link-debug · GitHub 是 `github/master`，Gitee 是 `origin/master`

```bash
git fetch github
git rev-list --left-right --count github/master...HEAD
git log --left-right --oneline github/master...HEAD
git diff --stat github/master...HEAD
```

如果已切回 gl 的 `master`，看到 `0  0` 表示当前提交与 GitHub 主分支一致。即使这时 `git status -sb` 显示领先 `origin/master`，也只说明本地相对 Gitee 的跟踪分支有额外提交。
