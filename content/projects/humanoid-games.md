---
slug: humanoid-games
order: 2
kind: project
date: 2026.08
role_zh: 北科大双创鼎 AI 队队员
role_en: Team Member, USTB Team
title_zh: 2026 世界人形机器人运动会 —— 园林场景园区管理岗
title_en: 2026 World Humanoid Robot Games — Park Management Scenario
summary_zh: 基于 ADORA2 MINI 轮式双臂机器人与 NVIDIA Jetson 平台的园区巡检、VLM/Dora 编排与双相机眼在手抓取开发。
summary_en: Park patrol system on the ADORA2 MINI dual-arm robot (Jetson), handling VLM/Dora orchestration and dual-camera Eye-in-Hand grasping.
photo_folder: projects/humanoid-games
has_video: true
---
<!-- lang:zh -->
![机器人硬件拓扑与核心功能总览：NVIDIA Jetson、交换机、双机械臂与 RS485 夹爪、三路 Gemini 335 深度相机、3D LiDAR 导航以及 VLM / YOLO 感知闭环](../../images/humanoid/adora2-system-overview.svg)

这张图画的就是我们比赛用的轮式双臂机器人（ADORA2 MINI）和它在园区里要做的事。可以先从中间的主机往外看它身上的设备是怎么连起来的：

- **NVIDIA Jetson**（机器人的主控电脑，`IP: 192.168.1.1`，所有感知和决策代码都跑在上面）
- **Switch**（车载交换机，用网线把主机和身上的各个网口设备连在同一个 `192.168.1.x` 局域网里）
- **两条 7DoF-arm 与夹爪**（左右两条七自由度机械臂，IP 分别是 `192.168.1.18` 和 `192.168.1.19`；机械臂末端再通过 `RS485` 控制夹爪开合抓取）
- **三颗 Gemini 335 深度相机**（头顶一颗负责大范围观察，左右手腕各装一颗，也就是图左上角的 **Eye-on-hand**“眼在手上”）
- **3D LiDAR 与 Speaker**（底盘前方的三维激光雷达 `IP: 192.168.1.50` 和胸前的扬声器）

而图四周的几个小框，正好对应它在园区巡逻时要完成的三类配合：
- **SLAM & Navigation**（右下：靠 `3D LiDAR` 建出点云地图，自己规划路线在园区里巡逻避障）
- **VLM 语音劝导**（左下：相机拍到有人踩草坪 `lawn` 等不文明行为时，把画面传给 `VLM` 识别并生成提示语，再由 `Speaker` 播报 `"Please do not step on the grass!"`）
- **YOLO 检测与抓取**（左上与右上：看到地上的垃圾后，用 `YOLO` 定位目标，配合手腕相机与 `RS485` 夹爪完成 `detect & grab`）

<!-- ## VLM（待补充） -->

## 1. 导航：SLAM 建图与路径规划

机器人要在园区里自己巡逻，首先要搞清楚两件事：周围的场地长什么样？我自己现在站在哪？

机器人身上的 3D LiDAR（三维激光雷达）会往四周发射很多束激光。激光打到围挡、长椅或树干再反射回来，由往返时间差 $\Delta t$ 就能算出每个点的距离（因为激光打出去再弹回来走了一个来回，所以实际距离还要除以 $2$，即 $d = \frac{c\Delta t}{2}$；另外距离和物体材质不同，收回的能量强度也会不同）。

在每一个 time slot（$t = 1, 2, 3, \dots, n$），雷达都会扫出一圈相对于它自己的距离数据。如果小车一边走，一边直接把每一刻扫到的点叠在一起，画面肯定会重影。所以 **SLAM**（同步定位与建图）会结合小车自身的运动（`car movement`），把各个时刻扫到的局部点云对齐拼起来，在推算当前位置的同时，拼出整块场地的点云地图（**Point Cloud Map**）：

![SLAM 建图示意：3D LiDAR 在每个 time slot 测出周围点的距离，结合小车运动拼出整张 Point Cloud Map](../../images/humanoid/lidar-slam-flow.png)

有了地图，再给定起点（`Start`）和目标点（`Goal`），机器人该怎么走过去呢？比赛里撞到围挡、长椅这些固定设施是要扣分的，而且场地上还有模拟不文明行为的人员和临时出现的障碍。

所以导航（**Navigation**）其实分成了“远的”和“近的”两层配合：
- **Global Planning**（全局规划：看整张地图，提前规划出一条绕开围挡、长椅等固定障碍物 `Static Obstacle` 的路线）
- **Local Planning**（局部规划：一边走一边看眼前几米的实时传感器画面，遇到地图上原本没有的动态障碍物 `Dynamic Obstacle` 时及时绕开）

![Navigation 对比：没有 Local Planning 时只会绕开地图上已知的 Static Obstacle，容易撞上中途出现的 Dynamic Obstacle；加上 Local Planning 后能实时绕开动态障碍到达 Goal](../../images/humanoid/navigation-local-planning.png)

就像上图画的一样：如果只有全局规划（`without Local Planning`），小车虽然能绕开地图里原本就有的 `Static Obstacle`，却会撞上临时出现的 `Dynamic Obstacle`；加上局部规划（`with Local Planning`）之后，看到眼前的动态障碍也能实时再绕一道弯，稳稳走到 `Goal`。

<!-- ## 标定与眼在手上抓取（待补充） -->
## 2. 坐标系与眼在手上（Eye-in-Hand）标定

机器人走到垃圾旁边了，YOLO 也在画面里框出了地上的塑料瓶——那机械臂可以直接伸过去抓了吗？

还不行！这里藏着一个**坐标系**的问题：

![眼在手上坐标系转换：画面中的目标点 p(fx, fy, fz) 属于手腕上的 Camera coordinate，需要通过标定得到的变换矩阵换算到机械臂的 Robot coordinate](../../images/humanoid/eye-in-hand-coordinate-transform.jpg)

你看图里的三个部分，就能明白为什么相机“看见了”不等于机械臂“抓得到”：

- **Picture coordinate → Camera coordinate**（YOLO 在图片里框出瓶子后，配合 Gemini 335 深度相机测出的深度——双目测距的原理可以看[深度相机怎么知道其深度？](../../disciplines/how-depth-cameras-know-depth/index.html)——就能算出瓶子的三维位置 `p(fx, fy, fz)`。但这个坐标是以手腕相机自己的镜头为原点量出来的，也就是图里橙色的 **`Camera coordinate`**）
- **Robot coordinate**（当我们给 7 自由度机械臂发指令让它移动到某个位置时，机械臂只认它自己基座的坐标系，也就是图里绿色的 **`Robot coordinate`**）

更麻烦的是，手腕上的相机是跟着机械臂和夹爪一起动的（**Eye-in-Hand**，眼在手上）：机械臂每换一个姿势，橙色的 `Camera coordinate` 相对于绿色的 `Robot coordinate` 都在变。那怎么找到图里蓝色虚线画的那个变换矩阵（**Transformation matrix**）呢？

拆开看其实就两段：
1. **机械臂末端相对于 `Robot coordinate` 的位置**：机械臂随时能读出自己各个关节的角度，由正运动学直接算出来。
2. **相机镜头相对于机械臂末端的位置**：相机是用支架固定锁在手腕法兰上的，这段旋转和平移是不变的，只是用尺子没法直接量准。

这就是**眼在手上标定**要做的事：赛前我们把一块棋盘格标定板固定在机器人前方，人工拖动机械臂换十几个不同的位置和角度去拍同一块标定板，程序就能反推出“手腕到相机”这段固定的相对变换，再结合机械臂当前姿态拼出完整的 $4 \times 4$ 坐标变换矩阵。

有了这个矩阵，抓取就变成了一个很稳的两步配合：先由头顶相机初定位，让机械臂伸到垃圾上方；再由手腕上的相机近距离看清瓶子的 `p(fx, fy, fz)`，乘上变换矩阵换算到 `Robot coordinate` 做二次精定位，对准后通过 `RS485` 合上夹爪把瓶子抓起来，再移动到分类垃圾桶前投入可回收物箱：

![拾取地面水瓶并投入可回收物垃圾桶](../../images/humanoid/adora2-bottle-recycle.mp4)

## 3. 室外阳光下的相机过曝问题

在真机调试里，还有一个让我印象很深的小插曲。我们的 YOLO 检测节点每次推理后都会把拍到的图片存下来方便排查；在室内测试时识别一直很稳，可一推到室外场地，机器人突然完全识别不到物体了。

我们在室外把深度相机实时画面和存下来的图片调出来测试，结果一下子就看到了原因——在室外阳光照射下，相机拍出来的画面几乎全变成了白色（严重过曝）：

![室外阳光下深度相机画面过曝发白](../../images/humanoid/outdoor-sunlight-overexposure.mp4)

画面全白，YOLO 自然什么都框不出来。定位到这个真正的原因之后，问题反而特别容易解决（针对室外光照调整相机曝光设置即可）。这件事也让我真切体会到：做真实机器人时，算法跑不通不一定是模型的问题，先看传感器在真实物理环境里到底“看到了什么”，往往能最快抓到病根。

<!-- lang:en -->
![System Hardware Topology & Functional Overview: NVIDIA Jetson, Network Switch, Dual Arms with RS485 Grippers, 3x Gemini 335 Depth Cameras, 3D LiDAR SLAM & Navigation, and VLM / YOLO Loops](../../images/humanoid/adora2-system-overview.svg)

This diagram shows our wheeled dual-arm robot (ADORA2 MINI) and its tasks in the park. Starting from the computer in the center, here is how the onboard hardware connects together:

- **NVIDIA Jetson** (the onboard main computer at `IP: 192.168.1.1`, running our perception and decision code)
- **Switch** (the onboard Ethernet switch connecting the host and networked devices on the `192.168.1.x` LAN)
- **Two 7DoF-arms & Grippers** (left and right 7-DoF robotic arms at `192.168.1.18` and `192.168.1.19`, with end-effector grippers controlled via `RS485`)
- **Three Gemini 335 Depth Cameras** (one on the head for wide-field observation, and one on each wrist—shown at top-left as **Eye-on-hand**)
- **3D LiDAR & Speaker** (the front 3D LiDAR at `IP: 192.168.1.50` and the chest-mounted speaker)

The callout boxes around the robot correspond to the three core loops during patrol:
- **SLAM & Navigation** (bottom-right: builds a point cloud map with the `3D LiDAR` and plans obstacle-free patrol routes)
- **VLM Voice Reminder** (bottom-left: when a camera spots uncivilized behavior such as stepping on the `lawn`, `VLM` recognizes the scene and outputs text for the `Speaker` to announce `"Please do not step on the grass!"`)
- **YOLO Detection & Grasping** (top-left & top-right: locates litter with `YOLO` and coordinates the wrist camera and `RS485` gripper for `detect & grab`)

## 1. Navigation: SLAM Mapping & Path Planning

For the robot to patrol the park on its own, it first needs to answer two questions: what does the venue look like, and where am I standing right now?

The onboard 3D LiDAR fires laser beams in all directions. From the round-trip travel time $\Delta t$ of each reflected beam, it measures the distance to surrounding walls, benches, and trees (dividing by $2$ for the round trip, $d = \frac{c\Delta t}{2}$, while the received return energy also varies with distance and surface reflectivity).

At each time slot ($t = 1, 2, 3, \dots, n$), the LiDAR records distances relative to itself. Simply stacking scans while the robot moves would blur everything together, so **SLAM** (Simultaneous Localization and Mapping) combines these per-slot scans with the robot's motion (`car movement`) to estimate current pose and stitch a unified **Point Cloud Map**:

![SLAM mapping flow: 3D LiDAR time-slot distance measurements combined with robot movement to build a Point Cloud Map](../../images/humanoid/lidar-slam-flow.png)

Once we have the map, a `Start`, and a `Goal`, navigation splits into two layers—far and near:
- **Global Planning** (plans a long-range path across the map around known `Static Obstacles` such as fences and benches)
- **Local Planning** (watches close-range live sensor data to steer around unexpected `Dynamic Obstacles` in real time)

![Navigation comparison: without Local Planning the robot avoids Static Obstacles but hits unexpected Dynamic Obstacles; with Local Planning it steers around both to reach the Goal](../../images/humanoid/navigation-local-planning.png)

## 2. Coordinate Frames & Eye-in-Hand Calibration

Once the robot walks up to a piece of litter and YOLO boxes the plastic bottle in the image, can the robotic arm reach out and grab it right away?

Not yet—because the camera and the arm speak in **different coordinate frames**:

![Eye-in-Hand coordinate transformation: converting p(fx, fy, fz) from the wrist Camera coordinate frame into the arm's Robot coordinate frame via the calibrated transformation matrix](../../images/humanoid/eye-in-hand-coordinate-transform.jpg)

- **Picture coordinate → Camera coordinate** (after YOLO detects the bottle in the image, the Gemini 335 depth camera gives its 3D position `p(fx, fy, fz)`—see [How Does a Depth Camera Actually Know Depth?](../../disciplines/how-depth-cameras-know-depth/index.html) for how stereo disparity measures depth. However, those coordinates are measured relative to the wrist camera lens itself, shown as the orange **`Camera coordinate`** frame)
- **Robot coordinate** (when we command the 7-DoF arm to move, the arm expects target coordinates in its own base frame, shown as the green **`Robot coordinate`** frame)

Because this camera is mounted directly on the moving wrist (**Eye-in-Hand**), every time the arm moves, the orange `Camera coordinate` frame moves and tilts with it. To get the blue dashed **Transformation matrix** connecting `Camera coordinate` to `Robot coordinate`, we split the chain into two parts:
1. **Wrist flange to `Robot coordinate`**: computed live at any instant from the arm's joint angles via forward kinematics.
2. **Camera lens to wrist flange**: fixed once the bracket is bolted onto the wrist, but impossible to measure accurately with a ruler.

**Eye-in-Hand calibration** solves for that fixed wrist-to-camera transform: before the match, we place a fixed checkerboard in front of the robot and move the arm through a dozen different poses observing the same board, solving for the $4 \times 4$ homogeneous transformation matrix. During actual grasping, the head camera first guides a coarse approach toward the bottle; the wrist camera then takes a close-up reading `p(fx, fy, fz)`, multiplies by the calibrated transformation matrix into `Robot coordinate` for secondary fine alignment, closes the `RS485` gripper to pick up the bottle, and drops it into the recycling bin:

![Picking up a plastic bottle from the ground and dropping it into the recycling bin](../../images/humanoid/adora2-bottle-recycle.mp4)

## 3. Camera Overexposure in Outdoor Sunlight

One memorable debugging lesson came when we moved the robot from indoor testing to an outdoor venue. Our YOLO detection node saves captured frames for inspection; indoors it worked reliably, yet outdoors it suddenly failed to detect anything at all.

Running an outdoor test under direct sunlight immediately revealed why—the camera images were turning almost completely white due to severe overexposure:

![Depth camera frames turning white under direct outdoor sunlight](../../images/humanoid/outdoor-sunlight-overexposure.mp4)

With washed-out white frames, YOLO naturally had nothing to detect. Once we pinpointed the root cause by inspecting the saved images, fixing the camera exposure settings for outdoor lighting was straightforward—a good reminder on real robots to always check what the sensors are actually seeing in the physical environment before blaming the model.
