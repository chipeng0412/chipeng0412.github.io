---
slug: quadrotor
order: 4
kind: project
date: 2026.05
has_video: true
inline_figures: 13
role_zh: 课程研究型报告与建模仿真（MATLAB / Simulink）
role_en: Course Modeling & Simulation Project (MATLAB / Simulink)
title_zh: 四旋翼无人机闭环控制系统仿真
title_en: Closed-Loop Dynamics Modeling & Control Simulation of a Quadrotor UAV
summary_zh: 从世界/机体坐标系齐次变换、旋翼升力与反力矩、平动与转动动力学及电机混控出发，在 MATLAB/Simulink 中搭建串级 PD 闭环控制系统并完成 1 m 定高悬停与三维姿态动画可视化。
summary_en: First-principles quadrotor modeling (SE(3) transforms, thrust/torque mixing, translational & rotational dynamics) and cascade PD hover control simulation in MATLAB/Simulink.
photo_folder: projects/quadrotor
---
<!-- lang:zh -->
![MATLAB 三维闭环控制仿真动画：四旋翼从地面起飞至 1 m 目标高度并阻尼收敛悬停](../../images/quadrotor/drone_animation.mp4?v=2)

## 1. 研究内容与串级闭环控制概述

四旋翼无人机属于典型的非线性、多变量、强耦合控制系统：机体无法直接在水平方向产生推力，而是通过改变横滚（Roll）、俯仰（Pitch）、偏航（Yaw）姿态使总升力方向倾斜，从而在世界坐标系中产生水平加速度。

本项目首先建立四旋翼无人机的推力模型、平动动力学模型与转动动力学模型；随后采用**外环位置控制 + 内环姿态控制**的串级 PD 闭环结构，在 MATLAB / Simulink 环境下完成定高悬停仿真与三维运动动画可视化。

![图 1-1 四旋翼无人机串级闭环控制整体结构（外环位置控制 → 内环姿态控制 → 电机混控 → 平动与转动动力学）](../../images/quadrotor/fig1-1-cascade-loop.png)

---

## 2. 四旋翼无人机动力学建模

### 2.1 世界坐标系与机体坐标系定义

建立固定参考的世界坐标系 $\{W\}$ 与固连于四旋翼几何中心的机体坐标系 $\{U\}$。两坐标系之间的位姿关系由齐次变换矩阵描述：

$${}^{w}_{u}T = \begin{bmatrix} {}^{w}_{u}R & {}^{w}p_{u} \\ 0_{1 \times 3} & 1 \end{bmatrix}$$

机体坐标系的三个单位轴矢量在世界坐标系下的表示为：

$${}^{w}x_{u} = {}^{w}_{u}R \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \quad {}^{w}y_{u} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \quad {}^{w}z_{u} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}$$

采用 X 型四旋翼机架结构，设单根机臂长度为 $l$，四个旋翼端点分别位于与 $x_u$ 轴夹角 $\pm 45^\circ$ 的交叉机臂端点上，记为前左 $M_{fl}$、前右 $M_{fr}$、后左 $M_{bl}$ 和后右 $M_{br}$。

![图 2-1 世界坐标系 {W}（实线）与无人机机体坐标系 {U}（虚线）及 X 型机架端点示意图](../../images/quadrotor/fig2-1-frames.png)

### 2.2 姿态角（RPY）与旋转矩阵 Simulink 封装

采用横滚（Roll, $R$）、俯仰（Pitch, $P$）、偏航（Yaw, $Y$）描述机体相对于世界坐标系的姿态。将绕固定轴的 RPY 旋转等效转化为 $Z-Y-X$ 欧拉角顺序，得到旋转矩阵：

$${}^{w}_{u}R = \begin{bmatrix} \cos Y & -\sin Y & 0 \\ \sin Y & \cos Y & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} \cos P & 0 & \sin P \\ 0 & 1 & 0 \\ -\sin P & 0 & \cos P \end{bmatrix} \begin{bmatrix} 1 & 0 & 0 \\ 0 & \cos R & -\sin R \\ 0 & \sin R & \cos R \end{bmatrix}$$

展开后（记 $c_{(\cdot)} = \cos(\cdot),\; s_{(\cdot)} = \sin(\cdot)$）：

$${}^{w}_{u}R = \begin{bmatrix} c_Y c_P & c_Y s_P s_R - s_Y c_R & c_Y s_P c_R + s_Y s_R \\ s_Y c_P & s_Y s_P s_R + c_Y c_R & s_Y s_P c_R - c_Y s_R \\ -s_P & c_P s_R & c_P c_R \end{bmatrix}$$

在 Simulink 中将 RPY 角与坐标输入封装为独立的齐次变换生成子系统：

![图 2-2-1 RPY 齐次变换矩阵生成模块封装界面](../../images/quadrotor/fig2-2-1-rpy-mask.png)

![图 2-2-2 封装内部的坐标变换 Simulink 子系统结构](../../images/quadrotor/fig2-2-2-rpy-subsys.png)

### 2.3 旋翼升力与三轴控制力矩分析

相邻旋翼采用正反交替旋转以解耦总升力与三轴力矩。每个旋翼产生沿机体 $z_u$ 轴方向的升力（与角速度平方成正比）以及由螺旋桨旋转引起的反力矩：

$$F_{fl} = k_f \omega_{fl}^2, \quad F_{fr} = k_f \omega_{fr}^2, \quad F_{bl} = k_f \omega_{bl}^2, \quad F_{br} = k_f \omega_{br}^2$$

![图 2-3 X 型四旋翼四个旋翼的升力与反力矩示意图](../../images/quadrotor/fig2-3-forces.png)

机体总升力及绕三轴的控制力矩（设旋翼到质心距离参数为 $l$）分别为：

$$F_u = F_{fl} + F_{fr} + F_{bl} + F_{br}$$

$$\tau_{\text{roll}} = l(F_{fr} - F_{fl} + F_{br} - F_{bl}), \quad \tau_{\text{pitch}} = l(F_{bl} + F_{br} - F_{fl} - F_{fr}), \quad \tau_{\text{yaw}} = M_{fl} - M_{fr} - M_{bl} + M_{br}$$

### 2.4 平动动力学方程与 Simulink 实现

旋翼总升力沿机体 $z_u$ 轴向上，通过旋转矩阵 ${}^{w}_{u}R$ 转换到世界坐标系后与重力共同决定质心的三维平动加速度：

$$m \begin{bmatrix} \ddot{x} \\ \ddot{y} \\ \ddot{z} \end{bmatrix} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ F_{fl} + F_{fr} + F_{bl} + F_{br} \end{bmatrix} - \begin{bmatrix} 0 \\ 0 \\ m g \end{bmatrix}$$

![图 2-4 平动动力学方程对应的 Simulink 积分与坐标变换模型](../../images/quadrotor/fig2-4-translation-simulink.png)

### 2.5 转动动力学方程

完整刚体转动动力学方程为 $J\dot{\Omega} + \Omega \times J\Omega = \tau$。在悬停与小角度近似下采用简化模型并忽略角速度陀螺耦合项，三轴角加速度简化为：

$$I_x \ddot{\phi} = \tau_\phi, \quad I_y \ddot{\theta} = \tau_\theta, \quad I_z \ddot{\psi} = \tau_\psi$$

![图 2-5 由四旋翼推力计算总升力与三轴力矩的 quadrotorDynamicsInput 模块](../../images/quadrotor/fig2-5-dynamics-block.png)

### 2.6 电机混控（控制分配 Motor Mixing）

为了同时控制升力、横滚、俯仰与偏航，需要将控制器输出的总推力指令 $T_{\text{cmd}}$ 与三轴姿态指令 $(R_{\text{cmd}}, P_{\text{cmd}}, Y_{\text{cmd}})$ 分配至四个旋翼：

$$M_{fr} = T_{\text{cmd}} + Y_{\text{cmd}} + P_{\text{cmd}} + R_{\text{cmd}}$$

$$M_{fl} = T_{\text{cmd}} - Y_{\text{cmd}} + P_{\text{cmd}} - R_{\text{cmd}}$$

$$M_{br} = T_{\text{cmd}} - Y_{\text{cmd}} - P_{\text{cmd}} + R_{\text{cmd}}$$

$$M_{bl} = T_{\text{cmd}} + Y_{\text{cmd}} - P_{\text{cmd}} - R_{\text{cmd}}$$

![图 2-6 Simulink 中的 motorMixer 控制分配模块](../../images/quadrotor/fig2-6-motor-mixer.png)

---

## 3. 四旋翼闭环控制系统集成

将期望位置 $(x_d, y_d, z_d)$ 与当前反馈位置 $(x, y, z)$ 作差送入 PD 控制器（$z$ 方向误差生成总推力指令，$x, y$ 方向误差生成俯仰与横滚姿态控制指令），依次串联 `motorMixer` 控制分配、`quadrotorDynamicsInput` 力和力矩解算、平动/姿态两级积分以及旋转矩阵坐标变换，构成完整闭环仿真系统：

![图 3-1 四旋翼无人机闭环控制系统 Simulink 总体框图](../../images/quadrotor/fig3-1-full-closed-loop.png)

---

## 4. 仿真参数与 1 m 定高悬停结果分析

### 4.1 无人机模型参考参数

机体质量（$m = 0.8\,\text{kg}$）、重力加速度（$g = 9.8\,\text{m/s}^2$）、机臂尺寸及转动惯量等初始参数参考了 **Flight Evaluation** 平台提供的多旋翼工程参数，并根据课程非线性控制仿真需求忽略了复杂商业气动阻力细节，做了适当简化。

![图 4-1-1 Flight Evaluation 无人机组件配置参考](../../images/quadrotor/fig4-1-1-flighteval-ui.png)

![图 4-1-2 四旋翼质量、转动惯量与旋翼推力系数参考模型](../../images/quadrotor/fig4-1-2-math-params.png)

### 4.2 1 m 定高悬停响应与三维动画可视化

设定无人机初始高度为 $0\,\text{m}$，期望悬停高度为 $1\,\text{m}$，同时编写 MATLAB 三维姿态动画实时显示世界坐标系与机体 X 型机架运动过程：

![图 4-2-1 MATLAB 四旋翼三维仿真运动动画截图](../../images/quadrotor/fig4-2-1-3d-anim.png)

![图 4-2-2 无人机 Z 轴高度位置响应曲线（0 → 1 m 阶跃定高控制）](../../images/quadrotor/fig4-2-2-z-response.png)

- **响应特性分析**：无人机起飞初期快速上升，在约 $t = 4\,\text{s}$ 时出现超调（峰值高度约 $1.58\,\text{m}$）；随后在 PD 控制器误差反馈调节下围绕 $1\,\text{m}$ 目标高度呈阻尼衰减振荡，最终收敛稳定在 $1\,\text{m}$ 附近悬停。
- **不足与改进方向**：当前阶跃响应仍存在明显超调，说明比例增益偏大或微分阻尼项偏小；后续可进一步整定 PD 微分增益以提高系统阻尼比，并继续向三维圆/螺旋轨迹跟踪及强化学习（如 DDPG / PPO）自适应控制方向拓展。

<!-- lang:en -->
![3D MATLAB Closed-Loop Simulation Animation: Quadrotor takeoff from 0 m and damped hover convergence at 1 m](../../images/quadrotor/drone_animation.mp4?v=2)

## 1. Project Overview & Cascade Control Architecture

A quadrotor UAV is an underactuated, nonlinear, strongly coupled MIMO system: horizontal acceleration in the world frame can only be generated by tilting the total thrust vector through Roll and Pitch attitude changes.

In this project, I derived the rotor thrust/torque equations, translational dynamics, and rotational dynamics from first principles, then implemented an **outer-loop position + inner-loop attitude PD cascade control system** in MATLAB/Simulink with 3D motion animation.

![Figure 1-1 Cascade closed-loop control architecture (Position Control → Attitude Control → Motor Mixer → Translational & Rotational Dynamics)](../../images/quadrotor/fig1-1-cascade-loop.png)

---

## 2. Mathematical Modeling

### 2.1 Coordinate Frames & Homogeneous Transformation

We define a fixed World Frame $\{W\}$ and a Body Frame $\{U\}$ centered at the quadrotor's center of mass:

$${}^{w}_{u}T = \begin{bmatrix} {}^{w}_{u}R & {}^{w}p_{u} \\ 0_{1 \times 3} & 1 \end{bmatrix}$$

For an X-configuration frame with arm length $l$, the four rotors ($M_{fl}, M_{fr}, M_{bl}, M_{br}$) sit at $\pm 45^\circ$ relative to the body $x_u$-axis.

![Figure 2-1 World Frame {W} (solid) and Body Frame {U} (dashed) for the X-configuration quadrotor](../../images/quadrotor/fig2-1-frames.png)

### 2.2 RPY Attitude Angles & Rotation Matrix Subsystem

Converting fixed-axis Roll ($R$), Pitch ($P$), and Yaw ($Y$) rotations into the equivalent $Z-Y-X$ Euler sequence gives:

$${}^{w}_{u}R = \begin{bmatrix} c_Y c_P & c_Y s_P s_R - s_Y c_R & c_Y s_P c_R + s_Y s_R \\ s_Y c_P & s_Y s_P s_R + c_Y c_R & s_Y s_P c_R - c_Y s_R \\ -s_P & c_P s_R & c_P c_R \end{bmatrix}$$

![Figure 2-2-1 Masked RPY transformation block in Simulink](../../images/quadrotor/fig2-2-1-rpy-mask.png)

![Figure 2-2-2 Internal Simulink subsystem generating the homogeneous transform](../../images/quadrotor/fig2-2-2-rpy-subsys.png)

### 2.3 Rotor Thrust, Reaction Torques & Translational/Rotational Dynamics

Each rotor generates thrust $F_i = k_f \omega_i^2$ along body $z_u$ plus a counter-torque:

![Figure 2-3 Rotor thrust vectors and reaction torques](../../images/quadrotor/fig2-3-forces.png)

$$F_u = F_{fl} + F_{fr} + F_{bl} + F_{br}, \quad \tau_{\text{roll}} = l(F_{fr} - F_{fl} + F_{br} - F_{bl}), \quad \tau_{\text{pitch}} = l(F_{bl} + F_{br} - F_{fl} - F_{fr})$$

Rotating total body thrust into the world frame against gravity yields the translational equations of motion:

$$m \begin{bmatrix} \ddot{x} \\ \ddot{y} \\ \ddot{z} \end{bmatrix} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ F_{fl} + F_{fr} + F_{bl} + F_{br} \end{bmatrix} - \begin{bmatrix} 0 \\ 0 \\ m g \end{bmatrix}$$

![Figure 2-4 Translational dynamics Simulink implementation](../../images/quadrotor/fig2-4-translation-simulink.png)

Under hover / small-angle simplification (neglecting gyroscopic cross-coupling $\Omega \times J\Omega$), rotational dynamics reduce to $I_x \ddot{\phi} = \tau_\phi,\; I_y \ddot{\theta} = \tau_\theta,\; I_z \ddot{\psi} = \tau_\psi$, paired with X-frame motor mixing (`motorMixer`):

![Figure 2-5 quadrotorDynamicsInput force and torque calculation block](../../images/quadrotor/fig2-5-dynamics-block.png)

![Figure 2-6 motorMixer control allocation block](../../images/quadrotor/fig2-6-motor-mixer.png)

---

## 3. Full Simulink Closed-Loop System & 1 m Hover Results

![Figure 3-1 Complete closed-loop quadrotor control diagram in Simulink](../../images/quadrotor/fig3-1-full-closed-loop.png)

Physical baseline parameters ($m = 0.8\,\text{kg}$, $g = 9.8\,\text{m/s}^2$, inertia matrix) were adapted from **Flight Evaluation** reference data with simplified aerodynamics for control verification:

![Figure 4-1-2 Reference physical parameters from Flight Evaluation](../../images/quadrotor/fig4-1-2-math-params.png)

Commanding a step takeoff from $z = 0\,\text{m}$ to $z_d = 1\,\text{m}$:

![Figure 4-2-1 3D MATLAB attitude & position animation](../../images/quadrotor/fig4-2-1-3d-anim.png)

![Figure 4-2-2 Z-axis altitude step response (overshoot to 1.58 m at t ≈ 4 s, damped convergence to 1 m hover)](../../images/quadrotor/fig4-2-2-z-response.png)

- **Analysis & Honest Reflection**: The closed-loop model exhibits stable damped convergence to the $1\,\text{m}$ hover target, though the initial peak overshoot ($1.58\,\text{m}$ at $t \approx 4\,\text{s}$) indicates high proportional gain relative to derivative damping — leaving clear room for PD retuning, 3D trajectory tracking, and RL-based (DDPG/PPO) control extensions.
