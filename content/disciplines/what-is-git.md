---
slug: what-is-git
order: 5
status: published
thumb: git
category_zh: 开发工具本质
category_en: Developer Fundamentals
title_zh: Git 是什么？
title_en: "What Is Git, Really?"
summary_zh: 从文件比对（diff）与增减差异的直觉出发，看早期版本控制（RCS / SVN）的思路，以及进一步学习 Git 底层模型的入口。
summary_en: "Starting from file diffs and version rollback intuition—how early VCS (RCS / SVN) thought about versions, and where to dive deeper into Git."
date: 2026.12
read_time: 2 min
---

<!-- lang:zh -->
在作者第一次听闻 Git 和 Linux 时，差点流下了泪水。简短而言，Git 是一种版本管理系统，方便不同人在同时对同一个项目甚至同一个文件进行修改。但他们修改的是自己本地的文件（那有什么神奇的），其实重点在于**合并**。这世界不存在魔法，我们只需回答几个问题，就可以了解版本控制大部分的真貌。

## diff
```bash
diff file1 file2
```
刚才说到两个文件进行合并，那只存在两个情况：一是两个文件相同，二是文件不相同。这可以用 bash 命令的 `diff`（也可以用动态规划去写一个自己的 `diff` 函数）去进行两文件的比对。如果文件相同，结果显然；如果不同，最直观的想法就是存下其中一份文件，再保留两份文件相差的内容（可以增加内容，也可以减少内容）。

![版本演进与增量差异（diff）示意：从 FileA_version1 叠加 diff 得到 version2 直至 version N](../../images/disciplines/git-version-diffs.svg)

那能不能回到之前的版本呢？只要完整保留最新的 `FileA_version N`，再反向扣去对应版本的差异，就能退回到之前的任意版本 `FileA_version M`：

![回退到之前的版本示意：完整保留最新 FileA_version N，反向扣去红色阴影部分的差异回到 FileA_version M](../../images/disciplines/git-rollback-version.svg)

---

## 延伸阅读

其实，上面这种通过记录文件之间的 `diff` 差异来推进或回退版本的做法，正好就是早期版本控制系统（如 **RCS / SVN**）的核心思路（而在 Git 的底层打包压缩与三方合并 `merge` 中也依然能看到 `diff` 的身影；为了加快分支切换，Git 在上层则进一步采用了「快照 Snapshot + 哈希指针」的数据结构）。

如果你想真正看懂 Git 底层的快照与指针模型，非常推荐直接观看 MIT **Missing Semester** 的这一讲公开课，并阅读其课程讲义（Lecture Notes）末尾列出的推荐阅读材料（如 *Pro Git*）：

- 公开课视频与讲义：[MIT Missing Semester — Version Control (Git)](https://missing.csail.mit.edu/2020/version-control/)

<!-- lang:en -->
When I first heard about Git and Linux, I was genuinely moved. Put simply, Git is a version control system that lets different people modify the same project—or even the exact same file—at the same time. Since everyone is editing their own local copy, the real question lies in **merging**. There is no magic in computing; answering a few basic questions already reveals most of how version control works.

## diff
```bash
diff file1 file2
```
When comparing or merging two files, there are only two possibilities: either they are identical, or they differ. We can compare two files with the `diff` command (or write our own `diff` using dynamic programming). If they differ, the most intuitive idea is to store one base file alongside the differences between versions (additions and deletions):

![Version progression via incremental diffs from FileA_version1 up to FileA_version N](../../images/disciplines/git-version-diffs.svg)

Can we roll back to an earlier version? By keeping the latest `FileA_version N` intact and subtracting the reverse diffs, we can step back to an earlier `FileA_version M`:

![Rolling back to an earlier version by subtracting diffs from FileA_version N](../../images/disciplines/git-rollback-version.svg)

---

## Further Reading

Tracking versions through chains of file `diff`s is in fact the exact core design behind early version control systems such as **RCS** and **SVN** (while Git goes a step further by modeling commits as content-addressed snapshots and hash pointers on top, reserving deltas for packfile compression and computing diffs during merges).

To dive deeper into Git's data model, I highly recommend watching the **MIT Missing Semester** lecture on Git and checking out the recommended readings at the end of its lecture notes (such as *Pro Git*):

- Lecture & Notes: [MIT Missing Semester — Version Control (Git)](https://missing.csail.mit.edu/2020/version-control/)
