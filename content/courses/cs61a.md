---
slug: cs61a
order: 3
status: completed
category_zh: 计算机基础与系统
category_en: Computer Science & Systems
module_zh: 公开课自学
module_en: Open Course
badge_zh: UC Berkeley
badge_en: UC Berkeley
title_zh: UC Berkeley CS 61A：计算机程序的构造和解释
title_en: "UC Berkeley CS 61A: Structure and Interpretation of Computer Programs"
has_notes: true
summary_zh: 涵盖高阶函数与环境图求值模型、递归与树递归、数据抽象、面向对象继承与接口多态，以及 Scheme 解释器构建；已整理 Ants vs. SomeBees 面向对象与接口抽象图解笔记。
summary_en: Covers higher-order functions, environment diagrams, recursion, data abstraction, OOP inheritance & interfaces, and interpreters; includes illustrated OOP notes from Ants vs. SomeBees.
topics_zh: [高阶函数与环境图, 递归与树递归, 数据抽象, 面向对象与求值器]
topics_en: [Higher-Order Functions, Recursion, Data Abstraction, OOP & Interpreters]
---
<!-- lang:zh -->
你好！请问你们有没有玩过《植物大战僵尸》呢？ 如果是你？你要怎么写一个植物和僵尸相互交互的游戏呢？
![CS 61A Ants vs. SomeBees 本地运行界面（Ants Web GUI）](../../images/cs61a/ants-web-gui.jpg)

没错，这就是 CS 61A 这门课中的其中一个 Project——*Ants vs. SomeBees*。玩过《植物大战僵尸》都知道，其中植物和僵尸都分为上千种，它们有无数不同的特性，那是否要每一种都从头写一遍代码呢？下面这节笔记就记录 Python 中的 `Subclass`（子类继承），也是 **Object-Oriented Programming**（面向对象编程）里很核心的一种思想。

## 1. Ant & Bee 共有的特性

你能想出它们共有的特性吗？
- **血量**（HP）
- **攻击力**（Attack）
- **所在的位置**（Place）

```python
class Insect():
    def __init__(self, health, attack, place):  # create an instance
        self.attack = attack
        self.health = health
        self.place = place

class Ant(Insect):  # parent class is Insect

class Bee(Insect):
```
把这些共有的属性抽出来放在父类 `Insect` 里，具体的 `Ant` 和 `Bee`（以及更细分的 `Harvester`、`Thrower` 等）就可以通过 `Subclass` 直接继承，不用重复造轮子：

![父类 Insect 定义共享属性（HP、Attack、Place），子类 Ant 与 Bee 继承自 Insect](../../images/cs61a/ants-insect-inheritance.svg)

![Ant 子类的进一步派生层级（如 Harvester、Thrower 以及 Long / Short Thrower）](../../images/cs61a/ants-ant-subclasses.svg)
每种Ant还差了至少一个特性，你们能知道是什么吗？
```python
class Ant(Insect):  # parent class is Insect
    money = 0#Class attribute
    def __init__(...)
```

## 2. Object 之间怎么进行交互？

另外，如果它们都是一个个 `Object`，那它们之间怎么进行交互呢？我们以 `Thrower` 对一只 `Bee` 进行攻击举例：

![对象交互示意：Thrower 对 Bee 发起攻击时修改实例状态（Bee.health -= Thrower.attack）](../../images/cs61a/ants-thrower-attack.svg)
```python
class Bee(Insect):
    #...
    #...
    def attack(self, target):
        target.health -= self.attack
```

除了攻击之外，游戏里的另一个核心交互是**移动**：隧道里的每一格都是一个 `Place` 对象（互相连接成一条通道）。当 `Bee` 前方的格子没有 `Ant` 阻挡时，`Bee` 就会向前走一步——落到代码里，其实就是把它从原来的 `Place A` 移出，再把它的 `self.place` 指向下一个格子 `Place B`：

![状态更新动画：前方无 Ant 阻挡时，Bee 从 Place A 向前移动一格至 Place B（Bee.place 更新）](../../images/cs61a/ants-bee-move.svg)

## 3. 抽象（Abstract），接口（Interface）

我们已经知道让一只 `Bee` 往前走一步，本质上是去修改它的 `place` 等变量。但如果场上有许多只 `Ant` 和 `Bee`，每一个回合都要由外部去逐个操作这些底层变量，程序很快就会陷入繁琐的细节中。

因此，我们想到定义一个**方法（Method）**来做一层 **Abstract（抽象）**——这是一种非常有力量的思想：把移动或行动的具体步骤包装成 `action()`，外部每回合只需调用这个方法，而不必直接碰底层的变量细节。

![从逐个修改底层变量到定义方法（Method）进行抽象（Abstract）：将具体步骤包装进 Bee.action()](../../images/cs61a/ants-method-abstraction.svg)

更进一步，如果把不同种类的蚂蚁和蜜蜂每回合的行为都统一包装成 `.action()`，它们就共同组成了一个**接口（Interface）**。

其实计算机里的许多东西——例如 **Agent API**、**NumPy**，或是网络中的 **TCP/IP**、**HTTP**——本质上都是某种接口。它们的共通点在于**有一套约定俗成的契约**：调用方只需要按约定使用，无需关心底下具体是如何实现的。而**操作系统（OS）**更是一种典型的接口：日常使用电脑时，我们并不需要时刻关心操作系统底层如何调度硬件与内存，依然可以熟练地操作电脑。

![从统一的 .action() 到接口（Interface）：约定俗成的抽象边界（延伸至 Agent API、NumPy、TCP/IP 与 HTTP、操作系统 OS）](../../images/cs61a/ants-interface-polymorphism.svg)

<!-- lang:en -->
![CS 61A Ants vs. SomeBees running locally in Ants Web GUI](../../images/cs61a/ants-web-gui.jpg)

This note comes from one of CS 61A's classic projects, *Ants vs. SomeBees*. Anyone who has played *Plants vs. Zombies* knows there are countless unit types with different abilities—do we have to write every single one from scratch? That question motivates `Subclass` inheritance in Python, a core idea in **Object-Oriented Programming**.

## 1. Shared Traits of Ant & Bee

What properties do they share in common?
- **Health** (`HP`)
- **Attack**
- **Location** (`Place`)

![Base class Insect (HP, Attack, Place) inherited by subclasses Ant and Bee](../../images/cs61a/ants-insect-inheritance.svg)

![Further subclass hierarchy under Ant (Harvester, Thrower, Long / Short)](../../images/cs61a/ants-ant-subclasses.svg)

## 2. How Do Objects Interact?

If both `Ant` and `Bee` are objects, how do they interact with each other? Take `Thrower` attacking a `Bee` as an example:

![Object interaction: Thrower attacking Bee (Bee.health -= Thrower.attack)](../../images/cs61a/ants-thrower-attack.svg)

Besides attacking, the other core interaction is **movement**: each tile in the tunnel is a `Place` object. When the tile ahead has no `Ant` blocking it, a `Bee` steps forward by one `Place`—removing itself from `Place A` and updating `self.place` to `Place B`:

![Animated state transition: Bee moving forward one Place from Place A to Place B when unblocked](../../images/cs61a/ants-bee-move.svg)

```python
class Bee(Insect):
    # ...
    def move_to(self, next_place):  # move Bee forward by one Place
        self.place.bees.remove(self)
        next_place.bees.append(self)
        self.place = next_place
```

## 3. From Raw Variable Steps to Method Abstraction and Interfaces

Moving a `Bee` forward boils down to mutating its `place` attribute. However, if every turn required manually manipulating raw variables for dozens of `Ant` and `Bee` instances, the program would quickly drown in low-level state details. Defining a **Method** (such as `action()`) introduces **Abstraction**—packaging those multi-step variable mutations behind a single meaningful action.

![Abstracting low-level per-turn variable mutations into a packaged Bee.action() method](../../images/cs61a/ants-method-abstraction.svg)

When every `Ant` and `Bee` subclass packages its per-turn behavior under the same `.action()` name, they form an **Interface**—an agreed-upon contract. The same principle appears across computing: **Agent APIs**, **NumPy**, **TCP/IP & HTTP**, and even an **Operating System (OS)** act as interfaces where users rely on a shared contract without needing to worry about the internal machinery underneath.

![Shared .action() as an Interface, connected to Agent API, NumPy, TCP/IP & HTTP, and the Operating System](../../images/cs61a/ants-interface-polymorphism.svg)
