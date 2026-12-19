---
slug: control-theory-and-cacsd
order: 1
status: university
category_zh: 控制与电子硬件
category_en: Control & Electronics
module_zh: 自动化专业课
module_en: Automation Coursework
badge_zh: 校内课程
badge_en: USTB Course
title_zh: 自动控制原理 · 现代控制理论 · 控制系统计算机辅助设计
title_en: Classical Control, Modern Control & Computer-Aided Control System Design
has_notes: true
note_url: projects/quadrotor/index.html
note_label_zh: 查看四旋翼闭环控制仿真 →
note_label_en: View Quadrotor Control Simulation →
summary_zh: 整理经典控制频域分析、现代控制状态空间方程，以及基于 MATLAB/Simulink 的简化四旋翼闭环仿真练习。
summary_en: Notes on classical frequency-domain control, continuous/discrete state-space models, and a simplified MATLAB/Simulink quadrotor simulation exercise.
topics_zh: [传递函数与根轨迹, 连续与离散状态空间, 李雅普诺夫稳定, MATLAB/Simulink 仿真]
topics_en: [Root Locus, State-Space Models, Lyapunov Stability, MATLAB/Simulink]
---
<!-- lang:zh -->
## 1. 课程主线梳理

这三门课构成了本科自动化专业最基础的控制主线：
- **《自动控制原理》**：在拉普拉斯变换与频域下，用传递函数、根轨迹和奈奎斯特/波德图分析单输入单输出系统的稳定性与动态响应；
- **《现代控制理论》**：回到时域，用向量与矩阵描述多变量系统的状态空间方程、能控性、能观性、状态观测器与李雅普诺夫稳定性；
- **《控制系统计算机辅助设计》**：使用 MATLAB / Simulink 对控制系统进行建模、框图搭建与数值仿真。

---

## 2. 复习笔记：连续与离散状态空间方程的区分

复习时容易混淆的一组概念是连续系统与离散采样系统的左边写法及稳定判据：

| 系统类型 | 状态空间方程 | 时间变量 | 渐近稳定条件 |
| :--- | :--- | :--- | :--- |
| **连续时间系统** | $\dot{x}(t) = A x(t) + B u(t)$ （左边是**对时间的导数**） | 连续时间 $t$ | 矩阵 $A$ 的特征值实部全部小于 $0$（左半平面） |
| **离散时间系统** | $x(k+1) = G x(k) + H u(k)$ （左边是**下一步状态**） | 离散步数 $k = 0,1,2\dots$ | 矩阵 $G$ 的特征值模长全部小于 $1$（单位圆内） |

---

## 3. 课后练习记录：简化四旋翼闭环仿真

结合课堂所学的状态积分与闭环反馈，自己用 MATLAB / Simulink 搭过一个采用简化参数的四旋翼起飞与悬停练习模型：
- 包含旋翼推力、平动与转动动力学、电机混控以及机体坐标系到世界坐标系的旋转变换；
- 使用 PD 控制使模型从地面起飞至 $1\,\text{m}$ 目标高度并悬停，配合编写了三维轨迹与姿态可视化脚本，用来检验自己对闭环控制流程的理解（详见[四旋翼闭环控制系统仿真](../../projects/quadrotor/index.html)与[怎么用 MATLAB 做仿真动画？](../../disciplines/matlab-simulation-animation/index.html)）。

<!-- lang:en -->
## 1. Course Overview

These three courses form the core control sequence in undergraduate Automation:
- **Classical Control**: Transfer functions, root locus, and Bode/Nyquist stability margins.
- **Modern Control Theory**: State-space modeling, controllability, observability, observers, and Lyapunov stability.
- **Computer-Aided Design of Control Systems**: System modeling and numerical simulation in MATLAB / Simulink.

---

## 2. Review Note: Continuous vs. Discrete State-Space Equations

| System Type | State Equation | Time Variable | Asymptotic Stability Condition |
| :--- | :--- | :--- | :--- |
| **Continuous-Time** | $\dot{x}(t) = A x(t) + B u(t)$ (Derivative on left) | Continuous $t$ | Eigenvalues of $A$ in the **Left Half-Plane** ($\mathrm{Re}(\lambda_i) < 0$) |
| **Discrete-Time** | $x(k+1) = G x(k) + H u(k)$ (Next state on left) | Discrete step $k$ | Eigenvalues of $G$ inside the **Unit Circle** ($\|\lambda_i\| < 1$) |

---

## 3. Practice Exercise: Simplified Quadrotor Hover Simulation

To practice closed-loop simulation workflows in MATLAB / Simulink, I built a simplified quadrotor model covering thrust mixing, translational/rotational dynamics, and body-to-world coordinate transforms, using a PD controller to reach and hold a $1\,\text{m}$ target altitude with 3D trajectory plotting.
