---
slug: roboleague
order: 3
kind: project
date: 2026.01 – 2026.05
role_zh: 参赛队员
role_en: Team Member
title_zh: RoBoLeague 机器人足球联赛（Booster T1）
title_en: RoBoLeague Robot Soccer League (Booster T1)
summary_zh: 基于 Booster T1 人形机器人参加三轮 3v3 足球联赛，负责 ROS 2 现场节点保障与 Groot2 行为树配置梳理。
summary_en: Three rounds of 3v3 humanoid robot soccer on Booster T1, handling ROS 2 field operations, node recovery, and Groot2 Behavior Tree configuration.
photo_folder: projects/roboleague
has_video: true
---
<!-- lang:zh -->
![足球机器人行为决策核心闭环：找球 → 带球逼近球门 → 射门](../../images/roboleague/soccer-decision-flowchart.svg)

## 1. 机器人的大脑与小脑

在这项 3v3 人形机器人足球联赛里，我们使用的 Booster T1 内部其实是两台电脑协同工作：

![Booster T1 的 Brain PC 与 Locomotion PC 分工架构](../../images/roboleague/booster-dual-pc-brain.svg)

- **Locomotion PC（小脑）**：运行官方预训练好的强化学习步态控制策略，负责全身关节平衡与迈步执行。
- **Brain PC（大脑）**：这是我们在备赛过程中主要阅读、配置和调试的部分——相机与视觉检测节点识别出球和球门位置后，通过 **ROS 2（DDS Topics）** 传给 `Brain node`（由 Groot2 行为树组织“找球 → 逼近球门 → 射门”的决策逻辑，配合 `launch` 与 `config` 文件配置机器人编号、场上角色、裁判机 IP 以及相机标定参数），再向底层发出运动控制指令。

## 2. 从赛前培训到正式比赛

比赛开始前，我们去参加了加速进化（Booster Robotics）组织的赛前培训。对我来说，那是一个很特别的起点——**这是我第一次不是在自己电脑的虚拟机里跑 Linux 和 ROS 2 节点，也是第一次真正接触到双足人形机器人、看到一台能自己感知并自主决策行动的机器**（大屏幕上正在演示 `chase.xml` 追球行为树参数，旁边摆着相机标定用的棋盘格）：

![赛前在加速进化的现场培训](../../images/roboleague/booster-pre-match-training.jpg)

经历了整整六个月的备赛、参数梳理与三轮联赛的反复磨合，看着机器人在绿茵场上真的能自己找球、带球往球门推进，比当初在电脑屏幕上看终端日志要激动得多：

![六个月后的正式比赛画面](../../images/roboleague/roboleague-match-play.mp4)

真实的 3v3 对抗现场也常常有意想不到的状况——激烈的身体碰撞有时会导致节点掉线或机器下线，需要我们在场边随时通过 SSH 和 ROS 2 监控状态、及时恢复节点并复检系统。下面这段视频就是赛场上很戏剧性的一幕：当时场上两队拼抢的这两台机器人刚好同时下线了，结果蓝队 2 号和红队 4 号就这样面对面“定”在球前对峙：

![两队两台机器人刚好同时下线，面对面停在球前](../../images/roboleague/roboleague-1v1-duel.mp4)

比赛结束之后坐在草坪上，我还忍不住摸了摸机器人的头——半年下来，真的十分喜爱这位和我们一起并肩作战的“战友”：

![赛后与并肩作战半年的机器人合影](../../images/roboleague/booster-post-match-teammate.jpg)

回头看这段经历，也很感谢加速进化这家公司给了我们这样一个宝贵的机会去接触真实的双足人形机器人。半年高强度的调试和赛场碰撞里，我们其实弄坏了不少机器人部件，但现场一直有工程师驻守，技术人员也随时耐心地解答我们的问题、帮我们一起排查修复，让我真正迈出了从课堂仿真走向真实机器人系统的第一步。

<!-- lang:en -->
![Core Soccer Robot Decision Loop: Find the Ball → Bring the Ball Near the Goal → Kick!](../../images/roboleague/soccer-decision-flowchart.svg)

## 1. Brain PC & Locomotion PC

In the RoBoLeague 3v3 humanoid soccer league, our Booster T1 robot runs on two onboard computers working together:

![Brain PC and Locomotion PC architecture on Booster T1](../../images/roboleague/booster-dual-pc-brain.svg)

- **Locomotion PC**: Runs pre-trained reinforcement learning gait policies for whole-body balance and stepping.
- **Brain PC**: Where our team focused during preparation—vision nodes detect the ball and goalposts and publish over **ROS 2 (DDS Topics)** to the `Brain node` (using Groot2 Behavior Trees to coordinate the *Find Ball → Approach Goal → Kick* loop alongside `launch` and `config` files for robot IDs, player roles, referee IPs, and camera calibration), sending high-level motion commands to the locomotion controller.

## 2. From Pre-Match Training to the Match

Before the league kicked off, we attended a pre-competition training workshop hosted by Booster Robotics. It was a milestone for me—**the very first time I ran Linux and ROS 2 nodes outside a virtual machine on my laptop, and my first hands-on encounter with an autonomous humanoid robot** (the screen shows the `chase.xml` behavior tree demo next to a calibration checkerboard):

![Pre-match training workshop at Booster Robotics](../../images/roboleague/booster-pre-match-training.jpg)

Six months and three league rounds later, watching the robot autonomously locate the ball and push toward the goal on the match pitch felt worlds apart from reading terminal logs on a laptop:

![Match footage six months later](../../images/roboleague/roboleague-match-play.mp4)

Real 3v3 physical matches also bring plenty of surprises—collisions can knock vision nodes or robots offline, requiring rapid SSH/ROS 2 monitoring and recovery from the sidelines. Here is a memorable moment when both teams' contesting robots happened to go offline at the exact same instant, freezing Blue #2 and Red #4 in a face-to-face standoff over the ball:

![Both contesting robots went offline at the same moment, stopping face-to-face over the ball](../../images/roboleague/roboleague-1v1-duel.mp4)

Sitting on the turf after the match, I could not help patting our robot's head—after half a year of fighting side by side, it truly felt like a trusted teammate:

![Sitting on the turf with our robot after the match](../../images/roboleague/booster-post-match-teammate.jpg)

I am also deeply grateful to Booster Robotics for giving students the opportunity to work on real humanoid hardware. Over months of intense testing and match collisions we broke quite a few robot parts, yet their on-site engineers and technical staff were always stationed by the pitch, patiently answering our questions and helping us repair and debug—turning textbook Linux and ROS concepts into real physical robotics experience.
