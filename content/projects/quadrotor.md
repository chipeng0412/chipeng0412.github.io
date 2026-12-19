---
slug: quadrotor
order: 4
kind: project
date: 2026.05
has_video: true
inline_figures: 12
role_zh: 《控制系统计算机辅助设计》课程设计与建模练习
role_en: Course Control Modeling & Simulation Project (MATLAB / Simulink)
title_zh: 四旋翼无人机闭环控制系统仿真
title_en: Quadrotor Closed-Loop Dynamics & Control Simulation
summary_zh: 在 MATLAB / Simulink 中从坐标系旋转矩阵、旋翼推力与反力矩、平动与转动动力学出发，搭建位置与姿态闭环控制系统并编写三维运动动画。
summary_en: Quadrotor kinematics/dynamics modeling (rotation matrices, rotor thrust/torque allocation, translational & rotational equations) and PD closed-loop simulation in MATLAB/Simulink.
photo_folder: projects/quadrotor
link_url: https://github.com/chipeng0412/PD_Control_UAV
link_label_zh: 查看 MATLAB / Simulink 仿真源码 (GitHub: PD_Control_UAV)
link_label_en: View MATLAB / Simulink Source Code (GitHub: PD_Control_UAV)
---
<!-- lang:zh -->
![MATLAB 四旋翼三维闭环仿真动画](../../images/quadrotor/drone_animation.mp4?v=2)

这是我在《控制系统计算机辅助设计》课上用 MATLAB / Simulink 动手搭的一个四旋翼无人机闭环仿真。四旋翼本身没法直接产生水平方向的推力，想往水平方向飞，必须先改变横滚（Roll）或俯仰（Pitch）姿态，让总升力的方向斜过来，才能在世界坐标系里产生水平加速度。

整套仿真分成两步：先把四旋翼的**坐标变换、旋翼受力、平动与转动动力学**搭出来，再用**外环位置控制 + 内环姿态控制**的串级 PD 结构连成闭环：

![图 1-1 四旋翼闭环控制整体结构（外环位置控制 → 内环姿态控制 → 电机混控 → 平动与转动动力学）](../../images/quadrotor/fig1-1-cascade-loop.png)

---

## 1. 动力学建模与 Simulink 模块

### 1.1 世界坐标系与机体坐标系

设固定的世界坐标系为 $\{W\}$，固连在四旋翼中心上的机体坐标系为 $\{U\}$。两个坐标系之间的位置与姿态关系用齐次变换矩阵表示为：

$${}^{w}_{u}T = \begin{bmatrix} {}^{w}_{u}R & {}^{w}p_{u} \\ 0_{1 \times 3} & 1 \end{bmatrix}$$

机体坐标系的三个坐标轴单位向量在世界坐标系下就是旋转矩阵 ${}^{w}_{u}R$ 的三列：

$${}^{w}x_{u} = {}^{w}_{u}R \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \quad {}^{w}y_{u} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \quad {}^{w}z_{u} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}$$

机架采用 X 型布局，单根机臂长度为 $l$，四个旋翼位于与 $x_u$ 轴成 $\pm 45^\circ$ 的交叉机臂端点上，分别记作前左 $M_{fl}$、前右 $M_{fr}$、后左 $M_{bl}$ 和后右 $M_{br}$：

![图 2-1 世界坐标系 {W}（实线）与机体坐标系 {U}（虚线）及 X 型机架四个旋翼位置](../../images/quadrotor/fig2-1-frames.png)

### 1.2 姿态角（RPY）与旋转矩阵子系统

用横滚（Roll, $R$）、俯仰（Pitch, $P$）、偏航（Yaw, $Y$）表示机体姿态。把绕固定轴的 RPY 旋转写成等效的 $Z-Y-X$ 欧拉角形式，旋转矩阵为（简记 $c_{(\cdot)} = \cos(\cdot),\; s_{(\cdot)} = \sin(\cdot)$）：

$${}^{w}_{u}R = \begin{bmatrix} \cos Y & -\sin Y & 0 \\ \sin Y & \cos Y & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} \cos P & 0 & \sin P \\ 0 & 1 & 0 \\ -\sin P & 0 & \cos P \end{bmatrix} \begin{bmatrix} 1 & 0 & 0 \\ 0 & \cos R & -\sin R \\ 0 & \sin R & \cos R \end{bmatrix} = \begin{bmatrix} c_Y c_P & c_Y s_P s_R - s_Y c_R & c_Y s_P c_R + s_Y s_R \\ s_Y c_P & s_Y s_P s_R + c_Y c_R & s_Y s_P c_R - c_Y s_R \\ -s_P & c_P s_R & c_P c_R \end{bmatrix}$$

在 Simulink 里把这部分单独封装成一个输入姿态角与坐标、输出变换矩阵的子系统：

![图 2-2-1 RPY 变换矩阵模块封装参数界面](../../images/quadrotor/fig2-2-1-rpy-mask.png)

![图 2-2-2 封装内部的坐标变换 Simulink 子系统](../../images/quadrotor/fig2-2-2-rpy-subsys.png)

### 1.3 旋翼升力与三轴力矩

四个旋翼正反交替旋转，每个旋翼产生沿机体 $z_u$ 轴向上的升力（与转速平方成正比）以及螺旋桨旋转带来的反力矩：

$$F_{fl} = k_f \omega_{fl}^2, \quad F_{fr} = k_f \omega_{fr}^2, \quad F_{bl} = k_f \omega_{bl}^2, \quad F_{br} = k_f \omega_{br}^2$$

![图 2-3 四个旋翼的升力与反力矩示意](../../images/quadrotor/fig2-3-forces.png)

总升力与绕机体三轴的控制力矩分别为：

$$F_u = F_{fl} + F_{fr} + F_{bl} + F_{br}$$

$$\tau_{\text{roll}} = l(F_{fr} - F_{fl} + F_{br} - F_{bl}), \quad \tau_{\text{pitch}} = l(F_{bl} + F_{br} - F_{fl} - F_{fr}), \quad \tau_{\text{yaw}} = M_{fl} - M_{fr} - M_{bl} + M_{br}$$

### 1.4 平动与转动动力学方程

机体 $z_u$ 轴方向的总升力乘上旋转矩阵 ${}^{w}_{u}R$ 转到世界坐标系，再减去重力，就得到无人机质心的三维平动方程：

$$m \begin{bmatrix} \ddot{x} \\ \ddot{y} \\ \ddot{z} \end{bmatrix} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ F_{fl} + F_{fr} + F_{bl} + F_{br} \end{bmatrix} - \begin{bmatrix} 0 \\ 0 \\ m g \end{bmatrix}$$

![图 2-4 平动动力学对应的 Simulink 模型](../../images/quadrotor/fig2-4-translation-simulink.png)

刚体转动方程为 $J\dot{\Omega} + \Omega \times J\Omega = \tau$。在小角度简化下忽略角速度耦合项，三轴转动方程写为：

$$I_x \ddot{\phi} = \tau_\phi, \quad I_y \ddot{\theta} = \tau_\theta, \quad I_z \ddot{\psi} = \tau_\psi$$

![图 2-5 由四旋翼推力计算总升力与三轴力矩的 quadrotorDynamicsInput 模块](../../images/quadrotor/fig2-5-dynamics-block.png)

### 1.5 电机混控（控制分配）

控制器算出的总推力指令 $T_{\text{cmd}}$ 和三轴姿态控制指令 $(R_{\text{cmd}}, P_{\text{cmd}}, Y_{\text{cmd}})$，通过电机混控（`motorMixer`）分配到四个旋翼上：

$$M_{fr} = T_{\text{cmd}} + Y_{\text{cmd}} + P_{\text{cmd}} + R_{\text{cmd}}, \quad M_{fl} = T_{\text{cmd}} - Y_{\text{cmd}} + P_{\text{cmd}} - R_{\text{cmd}}$$

$$M_{br} = T_{\text{cmd}} - Y_{\text{cmd}} - P_{\text{cmd}} + R_{\text{cmd}}, \quad M_{bl} = T_{\text{cmd}} + Y_{\text{cmd}} - P_{\text{cmd}} - R_{\text{cmd}}$$

![图 2-6 Simulink 中的 motorMixer 控制分配模块](../../images/quadrotor/fig2-6-motor-mixer.png)

---

## 2. 闭环系统连接与仿真结果

把左侧的期望位置 $(x_d, y_d, z_d)$ 与当前实际位置 $(x, y, z)$ 作差送进 PD 控制器（$z$ 方向误差产生总推力指令，$x, y$ 方向误差产生俯仰与横滚控制指令），再依次接上 `motorMixer`、`quadrotorDynamicsInput`、两级积分和坐标变换模块，将算出的位置与姿态反馈回输入端，就构成了完整的闭环系统：

![图 3-1 四旋翼闭环控制系统 Simulink 总框图](../../images/quadrotor/fig3-1-full-closed-loop.png)

仿真里机体的质量（$m = 0.8\,\text{kg}$）、机臂长度和转动惯量等基础参数参考了 Flight Evaluation 网站上的多旋翼数据，并省去了复杂的空气阻力项以便观察核心动力学与控制响应：

![图 4-1 四旋翼质量、转动惯量与推力系数参考参数](../../images/quadrotor/fig4-1-2-math-params.png)

下面以高度方向给定阶跃目标位置为例观察闭环响应，同时把每个时间步的位置和姿态用 MATLAB 画成三维机架动画（关于 MATLAB 动画循环的具体写法，可以看另一篇笔记[《怎么用 MATLAB 做仿真动画？》](../../disciplines/matlab-simulation-animation/index.html)）：

![图 4-2-1 MATLAB 四旋翼三维运动动画截图](../../images/quadrotor/fig4-2-1-3d-anim.png)

![图 4-2-2 Z 轴位置阶跃响应曲线](../../images/quadrotor/fig4-2-2-z-response.png)

从响应曲线可以看到：起飞阶段上升较快，在 $t \approx 4\,\text{s}$ 时出现了超调（峰值约 $1.58\,\text{m}$，说明这组参数下比例增益偏大或微分阻尼还不够），随后在误差反馈下呈阻尼衰减振荡，最终收敛稳定在目标位置。

<!-- lang:en -->
![3D MATLAB Quadrotor Closed-Loop Simulation Animation](../../images/quadrotor/drone_animation.mp4?v=2)

This is a closed-loop quadrotor UAV simulation I built in MATLAB / Simulink for my *Computer-Aided Design of Control Systems* course. Because all four rotors point along the body $z_u$-axis, a quadrotor cannot push sideways directly—to accelerate horizontally in the world frame, it has to tilt its total thrust vector by rolling or pitching first.

The model connects **coordinate transformations, rotor forces/torques, and translational/rotational dynamics** inside an **outer-loop position + inner-loop attitude PD cascade loop**:

![Figure 1-1 Cascade closed-loop structure (Position Control → Attitude Control → Motor Mixer → Translational & Rotational Dynamics)](../../images/quadrotor/fig1-1-cascade-loop.png)

---

## 1. Dynamics Modeling & Simulink Blocks

### 1.1 World Frame & Body Frame

We define a fixed World Frame $\{W\}$ and a Body Frame $\{U\}$ attached to the quadrotor's center, linked by the homogeneous transformation matrix:

$${}^{w}_{u}T = \begin{bmatrix} {}^{w}_{u}R & {}^{w}p_{u} \\ 0_{1 \times 3} & 1 \end{bmatrix}$$

$${}^{w}x_{u} = {}^{w}_{u}R \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \quad {}^{w}y_{u} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \quad {}^{w}z_{u} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}$$

Using an X-configuration frame of arm length $l$, the four rotors ($M_{fl}, M_{fr}, M_{bl}, M_{br}$) sit at $\pm 45^\circ$ from the body $x_u$-axis:

![Figure 2-1 World Frame {W} (solid), Body Frame {U} (dashed), and X-frame rotor endpoints](../../images/quadrotor/fig2-1-frames.png)

### 1.2 RPY Attitude Angles & Rotation Matrix Subsystem

Representing attitude via fixed-axis Roll ($R$), Pitch ($P$), and Yaw ($Y$)—equivalent to the $Z-Y-X$ Euler sequence (with $c_{(\cdot)} = \cos(\cdot),\; s_{(\cdot)} = \sin(\cdot)$):

$${}^{w}_{u}R = \begin{bmatrix} \cos Y & -\sin Y & 0 \\ \sin Y & \cos Y & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} \cos P & 0 & \sin P \\ 0 & 1 & 0 \\ -\sin P & 0 & \cos P \end{bmatrix} \begin{bmatrix} 1 & 0 & 0 \\ 0 & \cos R & -\sin R \\ 0 & \sin R & \cos R \end{bmatrix} = \begin{bmatrix} c_Y c_P & c_Y s_P s_R - s_Y c_R & c_Y s_P c_R + s_Y s_R \\ s_Y c_P & s_Y s_P s_R + c_Y c_R & s_Y s_P c_R - c_Y s_R \\ -s_P & c_P s_R & c_P c_R \end{bmatrix}$$

![Figure 2-2-1 Masked RPY transformation block in Simulink](../../images/quadrotor/fig2-2-1-rpy-mask.png)

![Figure 2-2-2 Internal Simulink subsystem generating the homogeneous transform](../../images/quadrotor/fig2-2-2-rpy-subsys.png)

### 1.3 Rotor Thrust, Torques & Equations of Motion

Each rotor produces thrust $F_i = k_f \omega_i^2$ along body $z_u$ and a reaction torque:

$$F_{fl} = k_f \omega_{fl}^2, \quad F_{fr} = k_f \omega_{fr}^2, \quad F_{bl} = k_f \omega_{bl}^2, \quad F_{br} = k_f \omega_{br}^2$$

![Figure 2-3 Rotor thrust vectors and reaction torques](../../images/quadrotor/fig2-3-forces.png)

$$F_u = F_{fl} + F_{fr} + F_{bl} + F_{br}, \quad \tau_{\text{roll}} = l(F_{fr} - F_{fl} + F_{br} - F_{bl}), \quad \tau_{\text{pitch}} = l(F_{bl} + F_{br} - F_{fl} - F_{fr}), \quad \tau_{\text{yaw}} = M_{fl} - M_{fr} - M_{bl} + M_{br}$$

Rotating the body thrust into the world frame against gravity gives the translational dynamics:

$$m \begin{bmatrix} \ddot{x} \\ \ddot{y} \\ \ddot{z} \end{bmatrix} = {}^{w}_{u}R \begin{bmatrix} 0 \\ 0 \\ F_{fl} + F_{fr} + F_{bl} + F_{br} \end{bmatrix} - \begin{bmatrix} 0 \\ 0 \\ m g \end{bmatrix}$$

![Figure 2-4 Translational dynamics Simulink model](../../images/quadrotor/fig2-4-translation-simulink.png)

Under a small-angle simplification neglecting gyroscopic coupling ($\Omega \times J\Omega$), rotational dynamics reduce to:

$$I_x \ddot{\phi} = \tau_\phi, \quad I_y \ddot{\theta} = \tau_\theta, \quad I_z \ddot{\psi} = \tau_\psi$$

![Figure 2-5 quadrotorDynamicsInput block](../../images/quadrotor/fig2-5-dynamics-block.png)

### 1.4 Motor Mixing

`motorMixer` maps total thrust command $T_{\text{cmd}}$ and attitude commands $(R_{\text{cmd}}, P_{\text{cmd}}, Y_{\text{cmd}})$ to the four rotors:

$$M_{fr} = T_{\text{cmd}} + Y_{\text{cmd}} + P_{\text{cmd}} + R_{\text{cmd}}, \quad M_{fl} = T_{\text{cmd}} - Y_{\text{cmd}} + P_{\text{cmd}} - R_{\text{cmd}}$$

$$M_{br} = T_{\text{cmd}} - Y_{\text{cmd}} - P_{\text{cmd}} + R_{\text{cmd}}, \quad M_{bl} = T_{\text{cmd}} + Y_{\text{cmd}} - P_{\text{cmd}} - R_{\text{cmd}}$$

![Figure 2-6 Simulink motorMixer block](../../images/quadrotor/fig2-6-motor-mixer.png)

---

## 2. Closed-Loop Integration & Step Response

Feeding position error $(x_d - x,\; y_d - y,\; z_d - z)$ through the PD controller into `motorMixer`, `quadrotorDynamicsInput`, double integration, and coordinate transformation forms the complete closed-loop model:

![Figure 3-1 Full Simulink closed-loop quadrotor diagram](../../images/quadrotor/fig3-1-full-closed-loop.png)

Baseline physical parameters ($m = 0.8\,\text{kg}$, moments of inertia, thrust coefficient) were adapted from Flight Evaluation reference data while omitting complex aerodynamic drag:

![Figure 4-1 Reference physical parameters](../../images/quadrotor/fig4-1-2-math-params.png)

Testing a step position command along the $Z$-axis and rendering each step as a 3D frame animation in MATLAB (see [How to Make Simulation Animations in MATLAB](../../disciplines/matlab-simulation-animation/index.html) for how the frame loop works):

![Figure 4-2-1 3D MATLAB attitude & position animation](../../images/quadrotor/fig4-2-1-3d-anim.png)

![Figure 4-2-2 Z-axis position step response](../../images/quadrotor/fig4-2-2-z-response.png)

The response rises rapidly with an overshoot peaking around $1.58\,\text{m}$ at $t \approx 4\,\text{s}$ (reflecting a relatively large proportional gain / light derivative damping under this gain set), followed by damped oscillations that settle stably onto the target position.
