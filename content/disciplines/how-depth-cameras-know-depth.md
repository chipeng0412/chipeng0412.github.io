---
slug: how-depth-cameras-know-depth
order: 8
status: published
thumb: depth
category_zh: 传感器与三维视觉
category_en: Sensors & 3D Vision
title_zh: 深度相机怎么知道其深度？
title_en: "How Does a Depth Camera Actually Know Depth?"
summary_zh: 从闭上一只眼睛看手指跳动的视差出发，理解双目相机如何由左右像素偏移算出深度；以及当相机跟着机器人一起动时，为什么还需要标定与坐标映射 f(q)。
summary_en: "From the finger-parallax trick to stereo pixel disparity, and why a moving robot camera needs extrinsic calibration and a pose mapping f(q)."
date: 2026.12
read_time: 4 min
---

<!-- lang:zh -->
你好！你们有没有试过把一根手指竖在眼前，轮流闭上左眼和右眼？

![](../../images/disciplines/finger-parallax.gif)

你会发现，明明手指没有动，它在背景上却左右跳来跳去。要是把手指伸远一点再试一次呢？它左右跳动的距离就变小了。

双目深度相机（比如我们机器人上用的 Gemini 335 和 RealSense）也是长了左右两只“眼睛”，用的正是同样的道理。

## 1. 相机不动时：从像素偏移算出深度

把左右两只镜头同一时刻拍到的画面摆在一起看。空间里的同一个点，在左相机图片里的位置记作 `p_l(fx, fy)`，到了右相机的图片里，它的水平位置就会偏移一段距离（也就是**视差**）：

- **物体离相机比较远时**（右图里的偏移量 `x*` 很小，箭头很短）

![物体较远时，右相机像素 p_r(fx+x*, fy) 的水平偏移 x* 较小](../../images/disciplines/stereo-point-disparity-first.svg)

- **物体离相机比较近时**（右图里的偏移量 `x` 明显变大，箭头变长）

![物体较近时，右相机像素 p_r(fx+x, fy) 的水平偏移 x 变大](../../images/disciplines/stereo-point-disparity.svg)

你们能看出规律了吗？偏移得越多，说明离镜头越近；偏移得越少，说明离镜头越远。

所以只要在左右两张图里找到同一个点 `p_l` 和 `p_r`，再知道两只镜头的间距 $b$（基线）和镜头焦距 $f$，就能通过一个映射函数 `g(p_l, p_r)` 算出这个点离相机的深度 `fz`（双目三角测量里深度与视差成反比：$z = \frac{f \cdot b}{d}$），进而得到物体相对于相机的三维位置：

![由左右像素位置 p_l 与 p_r 经过映射 g(p_l, p_r) 算出深度 fz](../../images/disciplines/stereo-point-disparity-third.svg)

## 2. 标定为什么必要？——当相机也会移动时

不过要注意，上面我们一直默认了一个前提：**相机自己是不动的**。

深度相机算出来的三维坐标，其实是以**相机自己的镜头**为原点量出来的——相机身上就像粘着一套自己的坐标轴，相机往哪歪，这套坐标轴就跟着往哪歪：

![随相机自身姿态一起旋转移动的相机坐标轴](../../images/disciplines/camera-moving-frame.svg)

在相机标定中，可以分为两步：
- **内标定**（标定相机自己的内参数，比如焦距、光心和畸变，用来把图片里的像素位置准确换算成物体**相对于相机**的位置）
- **外标定**（标定两个坐标系之间的坐标变换矩阵——包含旋转与平移，用齐次坐标写出来就是一个 $4 \times 4$ 的变换矩阵）

我们在上一节已经知道，一旦知道了物体在左右图片中的位置，就可以算出现实中物体相对相机的位置。但如果相机装在机器人的头上（眼在头上，转头找球），或者装在机械臂的手腕上（像我们在[人形机器人运动会](../../projects/humanoid-games/index.html)里做的眼在手上抓取），我们需要知道的是**物体和机器人身体、或者物体和机械臂底座的相对距离**，这时候就必须用到外标定了。

不信你看桌上的这只卡比：

![桌上的卡比并没有动，但相机在不同关节状态 q = q0 与 q = q1 下拍到的位置完全不同，需要通过映射 f(q) 统一到同一参考坐标系](../../images/disciplines/camera-pose-mapping-kirby.jpg)

从头到尾，卡比在桌上一动都没动。可是当机械臂（或云台）带着相机转到关节角 `q = q0` 时拍一张，转到 `q = q1` 时再拍一张，在相机自己的眼里，卡比一会儿偏左、一会儿偏右、远近也变了！如果直接拿相机坐标系里的数字去让机械臂抓，肯定会抓空。

所以我们必须找到图片里画的那个映射 `f(q)`（由机械臂当前关节角 $q$ 的正运动学，配合外标定/手眼标定测出的固定变换矩阵共同决定），把 `q = q0` 和 `q = q1` 下相机看到的坐标统统变回同一个固定的参考坐标系里。这样不管相机怎么动，机器人都知道：桌上的卡比其实一直待在原地。

<!-- lang:en -->
Hi! Have you ever held one finger up in front of your face and alternated closing your left and right eyes?

![](../../images/disciplines/finger-parallax.gif)

Even though your finger stays completely still, it appears to jump left and right against the background. Move your finger farther away and try again—the jump becomes much smaller.

A stereo depth camera (such as the Orbbec Gemini 335 or Intel RealSense on our robots) has two "eyes" side by side and uses this exact principle.

## 1. When the Camera Stands Still: From Pixel Shift to Depth

Compare the left and right images captured at the same instant. The same 3D point appears at pixel `p_l(fx, fy)` in the left image, and shifts horizontally in the right image (**disparity**):

- **When the object is farther away** (the horizontal shift `x*` in the right image is small)

![Farther object: small horizontal pixel shift x* in p_r(fx+x*, fy)](../../images/disciplines/stereo-point-disparity-first.svg)

- **When the object is closer** (the horizontal shift `x` becomes much larger)

![Closer object: larger horizontal pixel shift x in p_r(fx+x, fy)](../../images/disciplines/stereo-point-disparity.svg)

The bigger the pixel shift, the closer the object. Once we match `p_l` and `p_r` across the two images—and know the camera focal length $f$ and baseline distance $b$ between the two lenses—a mapping `g(p_l, p_r)` gives us the depth `fz` ($z = \frac{f \cdot b}{d}$) and the object's 3D position relative to the camera:

![Computing depth fz from p_l and p_r via g(p_l, p_r)](../../images/disciplines/stereo-point-disparity-third.svg)

## 2. Why Is Calibration Necessary? — When the Camera Also Moves

Everything above quietly assumed one thing: **the camera itself never moves**.

The 3D coordinates computed from disparity are measured in the **camera's own coordinate frame**—as if a set of axes were glued onto the camera body, tilting and moving wherever the camera goes:

![Camera coordinate axes moving and tilting together with the camera](../../images/disciplines/camera-moving-frame.svg)

Camera calibration splits into two parts:
- **Intrinsic calibration** (finding the camera's internal parameters such as focal length, principal point, and lens distortion, turning pixel coordinates into 3D position **relative to the camera**)
- **Extrinsic calibration** (finding the rigid-body coordinate transformation matrix—rotation plus translation, written as a $4 \times 4$ homogeneous transformation matrix—between the camera and another frame)

If a camera is mounted on a robot's moving head or on a 7-DoF robot wrist (like our Eye-in-Hand grasping setup in the [World Humanoid Robot Games](../../projects/humanoid-games/index.html)), knowing where an object is relative to the camera lens is not enough—we need its position relative to the robot body or arm base.

Look at Kirby sitting on my desk:

![Kirby stays still on the desk, yet changing joint angles q = q0 and q = q1 changes the camera view completely; f(q) maps them back to a common reference frame](../../images/disciplines/camera-pose-mapping-kirby.jpg)

Kirby never moved an inch. Yet when the arm/neck moves the camera to joint state `q = q0` versus `q = q1`, Kirby's coordinates in the camera's eyes change completely. Finding the pose-dependent mapping `f(q)` (combining joint forward kinematics with hand-eye extrinsic calibration) transforms what the camera sees at `q0` or `q1` back into one fixed reference frame—so no matter how the camera moves, the robot knows where Kirby actually sits on the desk.
