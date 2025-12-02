# RideUp: Connect, Compete, Commute 🚴‍♂️🚀

> **The Exclusive Riding Community for XJTLU Students** > *Connecting campus riders, gamifying the commute, and building a sustainable cycling ecosystem.*

![RideUp Banner](“C:\Users\lenovo\Pictures\Screenshots\微信图片_20251123153119_1546_227.jpg") ## 📖 简介 (Introduction)

**RideUp** 是一款专为 **西交利物浦大学 (XJTLU)** 学生量身打造的校园骑行社交应用。

针对现有通用运动 App（如 Keep、Strava）无法满足校园特定场景（如找队友难、缺乏激励机制、功能过于复杂）的问题，RideUp 提出了 **"Connect, Compete, Commute"** 的核心理念。我们要做的不仅仅是一个工具，而是一个基于校园文化的 **"Cycling+" 生态系统**。

### 核心价值
* **连接 (Connect):** 打破校园社交壁垒，让寻找骑友变得简单。
* **竞技 (Compete):** 通过排行榜和赛季挑战，激发运动热情。
* **通勤 (Commute):** 记录每一次校园出行，将里程转化为实实在在的校园福利。

---

## ✨ 核心功能 (Key Features)

### 1. 👥 校园骑行社区 (Campus Community)
* **Community Feed:** 分享骑行动态、路线和风景，点赞评论互动。
* **XJTLU Identity:** 专属的学生身份认证（如 Year 3, AIAC School），增加信任感。
* *Code Reference:* `Components/feed/`, `Pages/Feed.js`, `Components/profile/XJTLUInfoEditor.js`

### 2. 🗺️ 实时骑行追踪 (Real-Time Tracking)
* 实时记录速度、路线轨迹和卡路里消耗。
* 支持校园地图显示，优化骑行体验。
* *Code Reference:* `Pages/LiveRide.js`, `Components/rides/TrackRideDialog.js`

### 3. 🏆 竞技排行榜 (Leaderboard & Gamification)
* **Weekly Challenges:** 每周更新榜单，与校友一决高下。
* **Reward System:** 积分兑换机制，赢得 **Chi-Finder** 优惠券或校园超市积分。
* *Code Reference:* `Components/leaderboard/WeeklyLeaderboard.js`, `Components/profile/AchievementBadges.js`

### 4. 🤖 AI 智能教练 (AI Riding Coach)
* 基于用户的骑行数据，提供个性化的训练建议和路线推荐。
* 智能对话界面，随时解答骑行相关问题。
* *Code Reference:* `Pages/AIChat.js`

### 5. 📅 活动与联名 (Events & Collabs)
* **Social Rides:** 发现并加入校园骑行活动。
* **Chi-Finder Collab:** 深度集成的联名活动（如 "Ride & Refresh"），打通线上骑行与线下消费。
* *Code Reference:* `Components/events/ChiFinderCollab.js`, `Pages/Events.js`

---

## 🎨 UI/UX 设计 (Design)

本项目经历了多次迭代，最终版本 (V3.0) 采用了现代化的设计语言：
* **风格:** Glassmorphism (毛玻璃特效) 与 Deep Purple 品牌色调。
* **体验:** 直观的卡片式布局 (Card-based layout)，注重视觉层级。
* **交互:** 引入 `framer-motion` 动画效果，提升操作流畅度。

---

## 🛠️ 技术栈 (Tech Stack)

* **Frontend:** React.js
* **UI/Animation:** Framer Motion (`AnimatedButton.js`, `ShimmerCard.js`), CSS Modules
* **Data Structure:** JSON-based Entity Management (Simulation for MVP)
* **Development:** Open Source workflow

---

## 📂 项目结构 (Project Structure)

```text
RideUp/
├── Components/                 # Reusable UI components and functional modules
│   ├── events/                 # Event-related components (Chi-Finder Collab, Event Cards)
│   ├── feed/                   # Community feed components (Create Post, Feed Stats)
│   ├── leaderboard/            # Leaderboard components (Weekly Rankings)
│   ├── profile/                # User profile components (Badges, Charts, Info Editor)
│   ├── rides/                  # Ride tracking components (Ride Cards, Stats, Tracking Dialog)
│   └── ui/                     # Basic UI components (Animated Buttons, Skeleton Loaders)
├── Entities/                   # Local simulation data (JSON files)
│   ├── Event.json
│   ├── Post.json
│   └── Ride.json
├── Pages/                      # Core application routes/pages
│   ├── AIChat.js               # AI Coach chat interface
│   ├── Events.js               # Events listing page
│   ├── Feed.js                 # Community feed main page
│   ├── LiveRide.js             # Real-time ride tracking page
│   ├── Profile.js              # User profile page
│   └── Rides.js                # Ride history page
├── Layout.js                   # Global layout configuration
└── LICENSE                     # Open Source License
