---
slug: matlab-simulation-animation
order: 6
status: published
thumb: matlab
category_zh: 仿真与可视化工具
category_en: Simulation & Visualization
title_zh: 怎么用 MATLAB 做仿真动画？
title_en: "How to Make Simulation Animations in MATLAB"
summary_zh: 影片是一帧一帧的画面，仿真动画也是：每一个 time slot 由方程算出下一时刻的位置，更新图形、drawnow 画出来，再存进文件。以单摆为例。
summary_en: "A video is a sequence of frames, and so is a simulation: each time slot computes the next state from the equations, updates the plot, draws it, and saves the frame. Illustrated with a pendulum."
date: 2026.12
read_time: 3 min
---

<!-- lang:zh -->
你好！你们有没有想过，一段影片到底是怎么动起来的呢？
![用 MATLAB 画出的单摆动画](../../images/disciplines/pendulum-animation.mp4)

没错，影片其实就是一帧一帧的画面连起来播，一秒播个几十张，眼睛就以为它在动了。那在 MATLAB 里呢？也是一样的，`for` 循环每跑一次，就画一帧。

![影片由一帧一帧的画面组成；MATLAB 的 for 循环每跑一次，就画出其中一帧](../../images/disciplines/video-frames-matlab-loop.svg)

## 1. 先让画面动起来

先来个最简单的，画一个球，每一帧把镜头拉近一点：

```matlab
clc; clear; close all;

sphere(30);
axis equal;
grid on;
view(3);

for i = 1:100
    camzoom(1.01);
    drawnow;
    pause(0.02);
end
```

![镜头逐帧拉近球体（camzoom）](../../images/disciplines/perspective-sphere-animation.mp4)

你们觉得这算是仿真吗？

其实不算。球根本没有动，动的只是镜头，也没有任何方程在算球下一刻在哪。

## 2. 那仿真是怎么动起来的？

像我们仿真的[四旋翼无人机](../../projects/quadrotor/index.html)，是由 PD 控制电机输出，得到推力后经过 Simulink，每一个 time slot 都在改变它的位置。物体在哪里，是方程算出来的。

把它写成伪代码（以单摆为例），每一个循环其实只做四件事：
- **算位置**（由方程计算下一时刻物体的位置）
- **改位置**（用 dot expression 改变图形的位置）
- **画出来**（`drawnow` 画出当前这一帧）
- **存起来**（把这一帧存进文件）

```text
初始化：画出摆杆和小球，设定初始角度 θ、角速度 ω、时间步长 dt

for 每一个 time slot k = 1, 2, ..., N
    1. 算位置
           α = -(g / L) * sin(θ)        % angular acceleration
           ω = ω + α * dt
           θ = θ + ω * dt
           x = L * sin(θ),  y = -L * cos(θ)

    2. 改位置
           rod.XData = [0 x];   rod.YData = [0 y];
           ball.XData = x;      ball.YData = y;

    3. drawnow

    4. 存进文件（GIF / MP4）

    → 下一个循环
end
```

那换成无人机呢？只有第一步的方程不一样，后面三步是一样的。

再比如这个二连杆（2R）机械臂，其中有所不同的只是其中算位置的方程，更可以由Simulink进行计算和控制，而其他步则是相同的。
![用 MATLAB 画出的二连杆（2R）机械臂动画](../../images/disciplines/2r-robot-animation.mp4)

## 3. 单摆的完整代码

```matlab
clear; clc; close all;

% Pendulum motion
t = linspace(0, 2*pi, 100);
theta = pi/4 * cos(t);
x = sin(theta);
y = -cos(theta);

% Create figure
figure('Color','w');
hold on
axis equal
axis([-1.2 1.2 -1.3 0.4])
grid on
title('Simple Pendulum')
xlabel('X')
ylabel('Y')

% Create objects
trace = plot(NaN, NaN, '--', 'Color',[0.34 0.71 0.91], 'LineWidth',2);
rod = plot([0 x(1)], [0 y(1)], 'Color',[0.15 0.27 0.33], 'LineWidth',3);
ball = scatter(x(1), y(1), 300, [0.91 0.44 0.32], 'filled');
scatter(0, 0, 80, [0.15 0.27 0.33], 'filled');

% GIF filename
filename = 'pendulum.gif';

% Animation loop
for i = 1:length(t)

    % Update trajectory
    trace.XData = x(1:i);
    trace.YData = y(1:i);

    % Update rod
    rod.XData = [0 x(i)];
    rod.YData = [0 y(i)];

    % Update ball
    ball.XData = x(i);
    ball.YData = y(i);

    drawnow

    % Capture frame
    frame = getframe(gcf);
    im = frame2im(frame);
    [A,map] = rgb2ind(im,256);

    % Save GIF
    if i == 1
        imwrite(A,map,filename,'gif','LoopCount',Inf,'DelayTime',0.03);
    else
        imwrite(A,map,filename,'gif','WriteMode','append','DelayTime',0.03);
    end

end
```


<!-- lang:en -->
![Pendulum animation drawn in MATLAB](../../images/disciplines/pendulum-animation.mp4)

A video is just a sequence of frames played quickly enough that our eyes see continuous motion. MATLAB works the same way: each iteration of a `for` loop draws one frame.

![A video is a sequence of frames; each iteration of the MATLAB for-loop draws one frame](../../images/disciplines/video-frames-matlab-loop.svg)

## 1. Getting the Picture to Move

The simplest example draws a sphere and zooms the camera a little on each frame:

```matlab
clc; clear; close all;

sphere(30);
axis equal;
grid on;
view(3);

for i = 1:100
    camzoom(1.01);
    drawnow;
    pause(0.02);
end
```

![Camera zooming in on a sphere frame by frame (camzoom)](../../images/disciplines/perspective-sphere-animation.mp4)

Note that this is **not a simulation**: the sphere never moves, only the camera does. No physical equation decides where anything goes next.

## 2. Real Simulation: Every Time Slot Is Decided by Equations

In the [quadrotor simulation](../../projects/quadrotor/index.html), a PD controller sets the motor outputs, the resulting thrust is integrated in Simulink, and the position changes at every time slot—the motion comes from the equations, not from us.

Any simulation animation can be written as the following pseudocode (pendulum example):

```text
Initialize: draw rod and ball; set initial angle θ, angular velocity ω, time step dt

for each time slot k = 1, 2, ..., N
    1. Compute the next state from the equations
           α = -(g / L) * sin(θ)        % angular acceleration
           ω = ω + α * dt
           θ = θ + ω * dt
           x = L * sin(θ),  y = -L * cos(θ)

    2. Update graphics positions with dot expressions
           rod.XData = [0 x];   rod.YData = [0 y];
           ball.XData = x;      ball.YData = y;

    3. drawnow to render the current frame

    4. Save this frame to a file (GIF / MP4)

    → next iteration
end
```

Step 1 is the *simulation*; steps 2–4 are the *animation*. For the quadrotor, only step 1 changes (PD control → thrust → dynamics); the other three steps stay identical.

The same four steps also animate a two-link (2R) robot arm: step 1 now computes two joint angles instead of one, and the positions of both links follow from them.

![Two-link (2R) robot arm animation drawn in MATLAB](../../images/disciplines/2r-robot-animation.mp4)

## 3. Full Pendulum Code

```matlab
clear; clc; close all;

% Pendulum motion
t = linspace(0, 2*pi, 100);
theta = pi/4 * cos(t);
x = sin(theta);
y = -cos(theta);

% Create figure
figure('Color','w');
hold on
axis equal
axis([-1.2 1.2 -1.3 0.4])
grid on
title('Simple Pendulum')
xlabel('X')
ylabel('Y')

% Create objects
trace = plot(NaN, NaN, '--', 'Color',[0.34 0.71 0.91], 'LineWidth',2);
rod = plot([0 x(1)], [0 y(1)], 'Color',[0.15 0.27 0.33], 'LineWidth',3);
ball = scatter(x(1), y(1), 300, [0.91 0.44 0.32], 'filled');
scatter(0, 0, 80, [0.15 0.27 0.33], 'filled');

% GIF filename
filename = 'pendulum.gif';

% Animation loop
for i = 1:length(t)

    % Update trajectory
    trace.XData = x(1:i);
    trace.YData = y(1:i);

    % Update rod
    rod.XData = [0 x(i)];
    rod.YData = [0 y(i)];

    % Update ball
    ball.XData = x(i);
    ball.YData = y(i);

    drawnow

    % Capture frame
    frame = getframe(gcf);
    im = frame2im(frame);
    [A,map] = rgb2ind(im,256);

    % Save GIF
    if i == 1
        imwrite(A,map,filename,'gif','LoopCount',Inf,'DelayTime',0.03);
    else
        imwrite(A,map,filename,'gif','WriteMode','append','DelayTime',0.03);
    end

end
```

For simplicity, this script precomputes θ directly: `theta = pi/4 * cos(t)` is the small-angle analytic solution, so step 1 inside the loop becomes "take the `i`-th position". Replacing it with the three update lines `α → ω → θ` from the pseudocode turns it into a true step-by-step numerical simulation.
