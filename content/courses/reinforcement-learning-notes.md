---
slug: reinforcement-learning-notes
order: 5
status: learning
category_zh: 机器学习、视觉与强化学习
category_en: Machine Learning, Vision & RL
module_zh: 公开课自学
module_en: Self-Study
badge_zh: 赵世钰老师公开课
badge_en: Mathematical RL
title_zh: 强化学习的数学原理
title_en: Mathematical Foundations of Reinforcement Learning
has_notes: true
summary_zh: 跟随赵世钰老师课程与教材学习：涵盖马尔可夫决策过程（MDP）、贝尔曼方程与矩阵形式、压缩映射定理与贝尔曼最优方程、值迭代与策略迭代、蒙特卡洛方法、随机近似与时序差分（TD / Q-Learning）、值函数近似及策略梯度框架。
summary_en: Studying Prof. Shiyu Zhao's course & textbook: MDP fundamentals, Bellman equations, contraction mapping & Bellman optimality, value/policy iteration, Monte Carlo, stochastic approximation & TD/Q-learning, value approximation, and policy gradients.
topics_zh: [马尔可夫决策过程 MDP, 贝尔曼方程与最优性, 压缩映射定理, 值迭代与策略迭代, 蒙特卡洛与时序差分]
topics_en: [MDP, Bellman Optimality, Contraction Mapping, Value & Policy Iteration, MC & TD]
---
<!-- lang:zh -->
## 1. 课程主线与学习进度

西湖大学赵世钰老师的《强化学习的数学原理》从严密的数学定义出发，把强化学习串联成一条清晰的脉络：**基本概念与 MDP** → **贝尔曼方程** → **贝尔曼最优方程与压缩映射定理** → **值迭代与策略迭代** → **无模型蒙特卡洛（MC）估计** → **随机近似与时序差分（TD / Q-Learning）** → **值函数近似与策略梯度（Actor-Critic）**。目前我正顺着教材推导前中期章节，并把与控制理论相通的部分记录下来。

---

## 2. 推导笔记：压缩映射不动点与现代控制平衡点

在证明贝尔曼最优方程 $v = f(v)$ 解的存在唯一性时，核心工具是**压缩映射定理（Contraction Mapping Theorem）**；这让我联想到本科《现代控制理论》里的系统平衡点：

- **离散迭代的不动点（强化学习）**：对迭代序列 $x_{k+1} = f(x_k)$，若收敛到一点 $x^*$ 不再变化，则满足 $x^* = f(x^*)$。
- **连续系统的平衡点（现代控制）**：对状态方程 $\dot{x} = g(x)$，状态不再变化意味着导数为零，即 $g(x^*) = 0$。
- **两者的联系**：用前向欧拉法将连续系统按步长 $\Delta t$ 离散化：
  $$x_{k+1} = x_k + \Delta t \cdot g(x_k) \triangleq f(x_k)$$
  代入不动点条件 $x^* = x^* + \Delta t \cdot g(x^*)$，两边消去 $x^*$（且 $\Delta t > 0$），恰好等价于 $g(x^*) = 0$；而迭代局部收敛与平衡点渐近稳定（特征值落入单位圆 vs. 左半复平面）也在同一视角下统一起来。

<!-- lang:en -->
## 1. Course Scope & Study Status

Prof. Shiyu Zhao's *Mathematical Foundations of Reinforcement Learning* builds RL along a rigorous mathematical chain: **MDP Fundamentals** → **Bellman Equations** → **Bellman Optimality & Contraction Mapping** → **Value & Policy Iteration** → **Model-Free Monte Carlo** → **Stochastic Approximation & TD / Q-Learning** → **Value Function Approximation & Policy Gradients**. I am working through the textbook proofs step by step.

---

## 2. Derivation Note: Contraction Fixed Points vs. Control Equilibria

When proving the existence and uniqueness of solutions to the Bellman Optimality Equation $v = f(v)$ via the **Contraction Mapping Theorem**, we can directly connect discrete fixed points to continuous-time equilibria from *Modern Control Theory*:

- **Discrete Fixed Point (RL)**: An iteration $x_{k+1} = f(x_k)$ stops moving at $x^* = f(x^*)$.
- **Continuous Equilibrium (Control)**: A dynamical system $\dot{x} = g(x)$ rests where $g(x^*) = 0$.
- **Bridging the Two**: Discretizing $\dot{x} = g(x)$ via forward Euler with step $\Delta t > 0$ gives:
  $$x_{k+1} = x_k + \Delta t \cdot g(x_k) \triangleq f(x_k)$$
  At the fixed point $x^* = x^* + \Delta t \cdot g(x^*)$, cancelling $x^*$ immediately yields $g(x^*) = 0$.
