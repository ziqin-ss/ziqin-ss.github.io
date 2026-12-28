// Personal portfolio data for Ziqin Sun (孙姿勤)
// Edit this file anytime to update your internship details, projects, or patents.

export const PROFILE = {
  name: {
    zh: '孙姿勤',
    en: 'Ziqin Sun',
  },
  handle: 'ziqin sun',
  emails: [
    { label: 'Gmail', address: 'ziqinsun670@gmail.com' },
    { label: 'SYSU', address: 'zunzq7@mail2.sysu.edu.cn' },
  ],
  githubUser: 'ziqin-ss',
  githubUrl: 'https://github.com/ziqin-ss',
  location: {
    zh: '广州 · 深圳',
    en: 'Guangzhou / Shenzhen',
  },
  role: {
    zh: '具身智能 × 产品探索者',
    en: 'Embodied AI × Product Builder',
  },
  // 顶部状态胶囊文字（纯粹个人主页定位，随时可改）
  statusPill: {
    zh: 'Embodied AI × Product · 广州 / 深圳',
    en: 'Embodied AI × Product · Guangzhou / Shenzhen',
  },
  company: {
    zh: '雅可比（广州）',
    en: 'Jacobi (Guangzhou)',
  },
  heroGreeting: {
    zh: 'Hi, 你好!',
    en: 'Hi there!',
  },
  heroHeadline: {
    zh: '我是孙姿勤',
    en: "I'm Ziqin",
  },
  heroIntro1: {
    zh: '中山大学信息工程本科在读，在具身智能工程与产品思维之间自由切换——喜欢把机器人算法变成真实可触摸的交互与作品。',
    en: 'Information Engineering undergrad at Sun Yat-sen University, building at the intersection of embodied AI robotics and product design.',
  },
  heroIntro2: {
    zh: '这里是我的数字小站，记录我正在折腾的机器人与 AI 项目、专利与竞赛，以及实验室之外的日常瞬间。',
    en: 'My corner of the internet — documenting robotics & AI builds, patents, experiments, and everyday moments beyond the lab.',
  },
  vibeTags: {
    zh: [
      '🤖 具身智能 × 产品思维',
      '🚀 0→1 造物与落地',
      '✨ 把复杂技术做得有趣',
      '📍 广州 · 深圳',
    ],
    en: [
      '🤖 Embodied AI × Product',
      '🚀 0→1 Builder',
      '✨ Making Deep Tech Approachable',
      '📍 Guangzhou / Shenzhen',
    ],
  },
  // 右下角悬浮动态卡片（参考 sphinxisdesign.com · 自动轮播，可点击跳转）
  dockUpdates: [
    {
      tag: { zh: '个人小站', en: 'Say Hi' },
      title: { zh: '持续记录机器人项目、产品思考与生活瞬间', en: 'Logging robotics builds, product thoughts & daily moments' },
      meta: { zh: '点击复制邮箱 · 欢迎交流', en: 'Click to copy email · Say hi' },
      action: 'copy-gmail',
    },
    {
      tag: { zh: '知识产权', en: 'Patents' },
      title: { zh: '2 项发明专利已受理 · 1 项跨介质专利准备中', en: '2 Filed Invention Patents · 1 In Preparation' },
      meta: { zh: '点击查看专利详情', en: 'Jump to Patents' },
      action: '#patents',
    },
    {
      tag: { zh: '代表荣誉', en: 'Highlight' },
      title: { zh: '“大湾区杯” AI for Science 国家级金奖', en: 'GBA AI for Science · National Gold Award' },
      meta: { zh: '乘波体性能驱动反设计软件', en: 'Waverider cGAN Inverse Design Tool' },
      action: '#projects',
    },
  ],

  stats: [
    { value: '1', label: { zh: '段具身智能大厂/前沿实习', en: 'Embodied AI Internship' } },
    { value: '5', label: { zh: '个端到端机器人与 AI 项目', en: 'End-to-End AI/Bot Projects' } },
    { value: '2+1', label: { zh: '项发明专利（2已受理 · 1准备中）', en: 'Patents (2 Filed · 1 Prep)' } },
    { value: '3.8', label: { zh: '中山大学 GPA / 4.0', en: 'SYSU GPA / 4.0' } },
  ],
  pmPillars: {
    zh: [
      {
        step: '01',
        title: '从真实场景拆解痛点',
        desc: '拒绝“为了炫技做算法”——无论是乘波体反设计软件还是跨介质样机，都从效率瓶颈与任务闭环反推方案。',
      },
      {
        step: '02',
        title: '用工程师语言高效协同',
        desc: '具备 ROS 2、MuJoCo、RL 与实机部署一线经验，能直接与算法、硬件、飞控团队对齐接口与边界。',
      },
      {
        step: '03',
        title: '指标驱动 + 快速迭代',
        desc: '习惯搭建配对对照实验与清晰文档规范，用可量化指标（如 6/6 强脉冲通过、最小实机闭环）推进落地。',
      },
    ],
    en: [
      {
        step: '01',
        title: 'Problem-First Framing',
        desc: 'Start from real workflow bottlenecks — like inverting tedious aerodynamic loops into a performance-driven design tool.',
      },
      {
        step: '02',
        title: 'Zero-Friction Tech Alignment',
        desc: 'Hands-on with ROS 2, MuJoCo, RL, and real hardware so I speak fluently with algorithm, firmware, and mechanical teams.',
      },
      {
        step: '03',
        title: 'Metric-Driven Iteration',
        desc: 'Define clear evaluation baselines, run controlled ablations, and push prototypes to real-world closed-loop milestones.',
      },
    ],
  },
  internship: {
    company: {
      zh: '雅可比（广州）',
      en: 'Jacobi (Guangzhou)',
    },
    role: {
      zh: '具身智能工程师 · 实习',
      en: 'Embodied AI Engineer · Intern',
    },
    period: {
      zh: '2026 — 至今',
      en: '2026 — Present',
    },
    location: {
      zh: '广州',
      en: 'Guangzhou',
    },
    status: {
      zh: '在职实习中',
      en: 'Currently Active',
    },
    summary: {
      zh: '深入具身智能机器人研发一线，参与从仿真验证、感知-控制链路打通到真实机器人平台落地的全过程，积累了扎实的技术可行性判断与跨模块推进经验。',
      en: 'Embedded in the front lines of embodied AI robotics — bridging simulation validation, perception-to-action integration, and real-robot deployment.',
    },
    highlights: {
      zh: [
        '参与具身智能机器人任务的控制与学习策略仿真建模、闭环调试及 Sim2Real 迁移验证。',
        '负责多模块接口联调、实机数据链路梳理与问题定位，推动算法方案在物理机器人平台稳定落地。',
      ],
      en: [
        'Build and validate embodied control & learning pipelines across simulation environments and physical hardware.',
        'Coordinate cross-module interfaces, debug closed-loop execution chains, and improve real-robot deployment stability.',
      ],
    },
    tags: ['Embodied AI', 'Sim2Real', 'Cross-Module Delivery', 'Robot Control', 'Python / C++'],
  },
  education: {
    school: {
      zh: '中山大学 · 系统科学与工程学院',
      en: 'Sun Yat-sen University · School of Systems Science and Engineering',
    },
    degree: {
      zh: '信息工程 本科',
      en: 'B.Eng. in Information Engineering',
    },
    period: '2023.09 — 2027.06',
    metrics: {
      zh: 'GPA 3.8 / 4.0 · 均分 89/100 · CET-6 528',
      en: 'GPA 3.8 / 4.0 · Score 89/100 · CET-6 528',
    },
    courses: {
      zh: '自动控制原理 · C++/Python 程序设计 · ROS 智能机器人 · 嵌入式系统 · 信号与系统 · 数字信号处理',
      en: 'Automatic Control · C++/Python · ROS Robotics · Embedded Systems · Signals & Systems · DSP',
    },
  },
  // ========================================================================
  // 项目经历接口（随时修改文案、增删项目或填入图片路径）
  // 放图片步骤：把图片放进 assets/projects/ 目录，然后把路径填到 image 或 gallery 里
  // 例如：image: './assets/projects/mega-uam.jpg'
  // ========================================================================
  projects: [
    {
      id: 'mega-uam',
      index: '01',
      category: 'embodied',
      badge: { zh: '具身控制 · 研究', en: 'Embodied Control' },
      image: '', // 可填：'./assets/projects/mega-uam.jpg'
      gallery: [
        // 示例：{ src: './assets/projects/mega-uam-1.jpg', caption: { zh: '仿真轨迹图', en: 'Simulation trajectory' } }
      ],
      title: {
        zh: 'MEGA-UAM · 空中机械臂协同控制与模型辅助规划',
        en: 'MEGA-UAM · Aerial Manipulator Control & Model-Aided Planning',
      },
      shortTitle: 'MEGA-UAM',
      period: '2026',
      role: { zh: '核心研究者', en: 'Lead Researcher' },
      repoUrl: null,
      repoLabel: 'MuJoCo Research',
      pmLens: {
        zh: '产品思维：用“末端精度 vs 基座稳定”分层解耦，并建立统一评测基准验证方案收益。',
        en: 'PM Lens: Decoupled conflicting goals (precision vs. stability) with clear A/B benchmarks.',
      },
      summary: {
        zh: '在 MuJoCo 中构建 5 轴空中机械臂与基座偏航协同的 6D 位姿分层控制链（50 Hz 决策 / 200 Hz 执行），引入 13 维参考状态与 FIR 短时域规划，强脉冲测试 6/6 全通过。',
        en: 'Hierarchical 50 Hz / 200 Hz 6-DOF pose control for a 5-DOF aerial manipulator in MuJoCo, combining a 13-D actuator reference state with 160 ms FIR short-horizon planning (6/6 impulse recovery).',
      },
      metrics: [
        { k: 'Control Loop', v: '50 / 200 Hz' },
        { k: 'Horizon', v: '160 ms FIR' },
        { k: 'Impulse Test', v: '6 / 6 Pass' },
      ],
      details: {
        zh: [
          '基于 MuJoCo 搭建五轴机械臂与基座偏航协同的末端六维位姿控制框架，采用目标相对误差反馈实现末端精度与基座稳定分层解耦。',
          '集成关节限速、限加速度、制动距离约束、二阶偏航参考器与构型相关重力矩补偿，构建 50 Hz 上层决策 + 200 Hz 底层执行链路。',
          '引入 13 维执行参考状态保留执行器动态记忆，结合 FIR 动作响应模型实现 8 步 160 ms 候选动作规划；在 DLS、PPO 与 FIR 对照实验中，两批强脉冲测试均达 6/6 通过。',
        ],
        en: [
          'Built a MuJoCo 6-DOF end-effector control hierarchy coordinating a 5-DOF manipulator with base yaw via target-relative error feedback.',
          'Implemented velocity/acceleration/braking constraints, 2nd-order yaw reference shaping, and configuration-dependent gravity torque compensation in a 50 Hz / 200 Hz loop.',
          'Introduced a 13-D actuator reference state with an 8-step (160 ms) FIR action-response planner; achieved 6/6 pass rate across two strong-impulse test suites against DLS and PPO baselines.',
        ],
      },
      stack: ['MuJoCo', 'DLS / IK', 'PPO', 'FIR Planning', 'Evaluation Design'],
    },
    {
      id: 'go2-rl',
      index: '02',
      category: 'embodied',
      badge: { zh: '实机闭环 · 未开源', en: 'Real-Robot · Private' },
      image: '', // 可填：'./assets/projects/go2-rl.jpg'
      gallery: [],
      title: {
        zh: 'GO2-RL · RGB-only 四足机器人前瞻感知与运动控制',
        en: 'GO2-RL · RGB-Only Quadruped Perception & Locomotion',
      },
      shortTitle: 'GO2-RL',
      period: '2026.08 — Present',
      role: { zh: '核心成员', en: 'Core Contributor' },
      repoUrl: null,
      repoLabel: 'Internal Research · 未开源',
      pmLens: {
        zh: '产品思维：用低成本单目 RGB 替代昂贵深度传感器，聚焦“最小可行闭环 (MVP)”快速上机验证。',
        en: 'PM Lens: Replaced costly depth sensors with RGB-only input and shipped an MVP closed-loop on GO2.',
      },
      summary: {
        zh: '将纯 RGB 视觉编码得到的地形潜变量（terrain latent）接入 RMA/RL 运动控制框架，在 Unitree GO2 实机上完成从视觉输入到关节动作输出的最小闭环验证。',
        en: 'Connects RGB-encoded terrain latent representations into an RMA/RL locomotion policy, achieving an end-to-end visual-to-joint-action MVP closed loop on Unitree GO2.',
      },
      metrics: [
        { k: 'Platform', v: 'Unitree GO2' },
        { k: 'Modality', v: 'RGB-Only' },
        { k: 'Status', v: 'MVP Verified' },
      ],
      details: {
        zh: [
          '梳理视觉编码器与 locomotion 控制模块之间的张量接口与时序同步机制，将 RGB 编码得到的 terrain latent 无缝接入 RMA/RL 控制策略。',
          '搭建轻量化推理部署流程，在 Unitree GO2 物理机器人上验证从单目视觉输入到 12 自由度关节目标输出的端到端最小闭环。',
          '明确感知与控制模块的数据契约，降低团队联调成本并提升实机迭代效率（项目代码暂未开源）。',
        ],
        en: [
          'Architected clean tensor interfaces between the RGB visual encoder and locomotion policy, feeding terrain latent vectors into an RMA/RL control framework.',
          'Built the onboard inference deployment pipeline and validated a minimal closed-loop run from RGB images to joint actions on a physical Unitree GO2.',
          'Standardized cross-module data contracts between perception and locomotion teams (private repository).',
        ],
      },
      stack: ['Python', 'RL / RMA', 'Unitree GO2', 'Sim2Real', 'MVP Deployment'],
    },
    {
      id: 'venom-vnv',
      index: '03',
      category: 'opensource',
      badge: { zh: '开源项目', en: 'Open Source' },
      image: '', // 可填：'./assets/projects/venom-vnv.jpg'
      gallery: [],
      title: {
        zh: 'Venom-VNV · 无人系统综合验证与导航开源框架',
        en: 'Venom-VNV · Open-Source UAV Verification & Navigation Stack',
      },
      shortTitle: 'Venom-VNV',
      period: '2026.03 — Present',
      role: { zh: '核心成员', en: 'Core Maintainer' },
      repoUrl: 'https://github.com/ziqin-ss/Venom_VNV',
      secondaryRepoUrl: 'https://github.com/Lumin-edu/uav-mission-stack',
      repoLabel: 'ziqin-ss/Venom_VNV',
      pmLens: {
        zh: '产品思维：面向开发者体验，规范 Git 协作流程、文档体系与开箱即用仿真包。',
        en: 'PM Lens: Focused on developer experience — clean docs, Git workflow, and turnkey simulation.',
      },
      summary: {
        zh: '基于 ROS 2 Humble 的无人机全栈开源框架，集成 PX4 MID360 仿真、YOLO/OpenCV 视觉、RTK 室外悬停、Point-Lio 室内定位与 AprilTag 精准降落。',
        en: 'Full-stack ROS 2 Humble UAV navigation and verification framework integrating PX4 MID360 simulation, YOLO/OpenCV, RTK hovering, Point-Lio SLAM, and AprilTag landing.',
      },
      metrics: [
        { k: 'Middleware', v: 'ROS 2 Humble' },
        { k: 'SLAM', v: 'Point-Lio / RTK' },
        { k: 'Sim', v: 'PX4 MID360' },
      ],
      details: {
        zh: [
          '基于 ROS 2 Humble 集成无人机飞控、视觉感知、激光定位与仿真模块，重构核心代码并优化仿真数据流实时性。',
          '在自建无人机平台上完成 YOLO/OpenCV 目标检测与 AprilTag 精准降落/投放验证，打通 RTK 室外悬停与 Point-Lio 室内定点飞行闭环。',
          '主导 Git 协作规范与技术文档建设，配套发布 PX4 MID360 仿真包（venom_px4_simulation）。',
        ],
        en: [
          'Integrated flight control, vision, localization, and simulation modules on ROS 2 Humble while refactoring core nodes for real-time dataflow.',
          'Validated YOLO/OpenCV detection, RTK outdoor hover, Point-Lio indoor flight, and AprilTag precision landing on custom UAV hardware.',
          'Co-authored Git workflow standards, technical documentation, and the companion PX4 MID360 simulation bundle.',
        ],
      },
      stack: ['ROS 2 Humble', 'C++', 'PX4', 'Point-Lio', 'YOLO / OpenCV', 'Docs & DX'],
    },
    {
      id: 'transmedia-uav',
      index: '04',
      category: 'lead',
      badge: { zh: '0→1 负责人 · 硬件样机', en: 'Project Lead · Hardware' },
      image: '', // 可填：'./assets/projects/transmedia.jpg'
      gallery: [],
      title: {
        zh: '跨介质无人机原理样机制作与非线性控制',
        en: 'Transmedia (Air-Water) UAV Prototype & Nonlinear Control',
      },
      shortTitle: 'Transmedia UAV',
      period: '2025.11 — Present',
      role: { zh: '项目负责人', en: 'Project Lead' },
      repoUrl: null,
      repoLabel: '0→1 Hardware Lead',
      pmLens: {
        zh: '产品思维：统筹机械、硬件选型与控制算法分工，把多学科复杂需求收敛成可验证原理样机。',
        en: 'PM Lens: Owned 0→1 roadmap, cross-disciplinary task allocation, and hardware-control trade-offs.',
      },
      summary: {
        zh: '负责总体方案、任务拆解、双活塞主动排水系统与防水密封结构设计；针对水气交界面强非线性动力学调试带死区补偿 PID，仿真验证平稳跨介质运动。',
        en: 'Led overall architecture, task planning, dual-piston active ballast, and waterproof sealing; tuned dead-zone compensated PID for nonlinear air-water transitions.',
      },
      metrics: [
        { k: 'Role', v: '0→1 Lead' },
        { k: 'Controller', v: 'Dead-Zone PID' },
        { k: 'Patent', v: 'In Prep' },
      ],
      details: {
        zh: [
          '担任项目负责人，主导总体架构设计与团队任务拆解，统筹双活塞主动排水浮力调节系统、整机密封结构与核心硬件选型。',
          '针对水气交界面流体阻力突变与非线性动力学，设计并整定带死区补偿的 PID 控制律，在仿真环境中实现平稳出水/入水过渡。',
          '相关核心机构与控制方案正在推进发明专利申报。',
        ],
        en: [
          'Owned end-to-end architecture and team coordination across mechanical design, dual-piston active ballast, waterproofing, and BOM selection.',
          'Designed and tuned dead-zone compensated PID control for nonlinear hydrodynamic-aerodynamic interface transitions in simulation.',
          'Currently preparing an invention patent covering the transmedia mechanism and control method.',
        ],
      },
      stack: ['0→1 Ownership', 'Mechatronics', 'Nonlinear PID', 'Hardware BOM'],
    },
    {
      id: 'waverider-cgan',
      index: '05',
      category: 'lead',
      badge: { zh: 'AI 产品工具 · 国赛金奖', en: 'AI Tooling · Nat. Gold' },
      image: '', // 可填：'./assets/projects/waverider.jpg'
      gallery: [],
      title: {
        zh: '基于条件 GAN 的乘波体性能驱动反设计软件',
        en: 'cGAN-Based Inverse Aerodynamic Design Software for Waveriders',
      },
      shortTitle: 'Waverider cGAN',
      period: '2025.09 — 2025.12',
      role: { zh: '项目负责人', en: 'Project Lead' },
      repoUrl: null,
      repoLabel: 'AI for Science Gold',
      pmLens: {
        zh: '产品思维：重构设计师工作流——把低效“几何试错”反转为“输入目标指标→一键生成构型”。',
        en: 'PM Lens: Inverted the user workflow from tedious trial-and-error to metric-driven AI generation.',
      },
      summary: {
        zh: '融合乘波体气动理论与条件 GAN，将传统正向几何迭代转化为性能指标驱动的反向生成软件工具链，获“大湾区杯”粤港澳 AI for Science 科技竞赛国家级金奖。',
        en: 'Combines waverider aerodynamic theory with conditional GANs to invert forward geometry iteration into performance-driven design software. National Gold Award at GBA AI for Science.',
      },
      metrics: [
        { k: 'Workflow', v: 'Inverse Design' },
        { k: 'Model', v: 'Conditional GAN' },
        { k: 'Award', v: 'National Gold' },
      ],
      details: {
        zh: [
          '洞察气动工程师在传统“几何扰动—性能评估”正向试错中的效率痛点，重新定义为“目标性能输入→候选构型生成→评估筛选”的反向生成产品流程。',
          '独立负责算法方案设计与软件工具链研发，将前沿生成模型转化为可交互、可落地的工程设计软件。',
          '项目获 2025 年“大湾区杯”粤港澳 AI for Science 科技竞赛国家级金奖，并产出已受理发明专利。',
        ],
        en: [
          'Identified the core efficiency bottleneck in forward aerodynamic design and reimagined it as a metric-input → AI-generation → verification workflow.',
          'Owned end-to-end algorithm design and software packaging, turning a research model into a practical engineering tool.',
          'Won the National Gold Award at the 2025 Greater Bay Area AI for Science Competition and led to a filed invention patent.',
        ],
      },
      stack: ['Product Workflow', 'Conditional GAN', 'PyTorch', 'AI for Science'],
    },
  ],
  // ========================================================================
  // 个人展示模块接口（性格、爱好、当下状态 —— 你或 Codex 随时可直接补充修改）
  // ========================================================================
  personal: {
    intro: {
      zh: '除了写代码和调机器人，我也希望让你看到一个真实、有好奇心、好相处的我。',
      en: 'Beyond code and robots — a quick glimpse into how I think, recharge, and stay curious.',
    },
    personality: {
      badge: { zh: '性格底色', en: 'Personality' },
      headline: { zh: '理性拆解 × 感性共情', en: 'Analytical Mind × Warm Empathy' },
      mbti: 'Editable · 性格名片',
      summary: {
        zh: '面对复杂工程问题时冷静拆解边界；面对人与产品时保持开放、乐观和细腻的洞察力，喜欢在轻松的氛围里把事做成。',
        en: 'Calm and structured with complex systems; open, warm, and curious with people and products.',
      },
      traits: {
        zh: ['高自驱 · 想到就做', '跨团队沟通润滑剂', '好奇心驱动', '既爱宏大叙事也扣细节'],
        en: ['High Agency', 'Cross-Team Bridge', 'Curiosity-Driven', 'Big Picture & Details'],
      },
    },
    hobbies: {
      badge: { zh: '热爱与充电', en: 'Hobbies & Recharge' },
      items: [
        {
          icon: '📷',
          name: { zh: '记录与影像', en: 'Visual Storytelling' },
          note: { zh: '喜欢用镜头捕捉实验瞬间、城市光影与生活碎片', en: 'Capturing lab moments, city light, and everyday stories' },
        },
        {
          icon: '🎧',
          name: { zh: '音乐与播客', en: 'Music & Podcasts' },
          note: { zh: '通勤和散步时听科技产品播客与独立音乐', en: 'Tech product podcasts & indie playlists on walks' },
        },
        {
          icon: '☕',
          name: { zh: '探索与漫游', en: 'Exploring & Coffee' },
          note: { zh: '喜欢在广深街头探店、观察好用的产品细节', en: 'Discovering cafes and observing everyday product UX' },
        },
        {
          icon: '🛠️',
          name: { zh: '动手折腾', en: 'Tinkering' },
          note: { zh: '把脑洞做成能交互的小工具或硬件原型', en: 'Turning playful ideas into interactive prototypes' },
        },
      ],
    },
    nowCard: {
      badge: { zh: '最近在关注', en: 'Currently Exploring' },
      items: {
        zh: [
          '具身智能如何从 Demo 走向真实家庭/工业场景',
          'AI Native 产品的交互范式与人机协同体验',
          '把自己的项目持续沉淀为可分享的案例与作品集',
        ],
        en: [
          'Bridging embodied AI demos into real-world daily scenarios',
          'AI-native interaction design & human-robot collaboration',
          'Continuously documenting projects & product reflections',
        ],
      },
    },
  },

  // ========================================================================
  // 实践与生活照片流接口（不死板的自由比例拼贴！支持任意增减照片）
  // ratio 可选：'wide' (宽幅) | 'tall' (竖图) | 'square' (方图) | 'landscape' (横图)
  // 把照片放进 assets/gallery/，在下面填入 src 即可自动以液态玻璃画框呈现
  // ========================================================================
  practicePhotos: [
    {
      id: 'field-01',
      src: '', // 例如：'./assets/gallery/go2-demo.jpg'
      ratio: 'wide',
      tag: { zh: '实机调试', en: 'Real Robot' },
      title: { zh: 'Unitree GO2 视觉-运动闭环实机测试', en: 'Unitree GO2 Vision-to-Action Field Test' },
      desc: { zh: '把算法真正跑在物理四足机器人上的现场记录。', en: 'Running RGB-only locomotion closed-loop on physical hardware.' },
    },
    {
      id: 'field-02',
      src: '', // 例如：'./assets/gallery/uav-flight.jpg'
      ratio: 'tall',
      tag: { zh: '外场联调', en: 'Flight Test' },
      title: { zh: '无人机 RTK / AprilTag 精准降落外场实验', en: 'UAV Outdoor RTK & AprilTag Landing Trial' },
      desc: { zh: '从 ROS 2 仿真走到真实外场悬停与定点投放。', en: 'Bridging ROS 2 simulation to real-world outdoor flights.' },
    },
    {
      id: 'field-03',
      src: '', // 例如：'./assets/gallery/competition.jpg'
      ratio: 'square',
      tag: { zh: '竞赛与样机', en: 'Prototype & Pitch' },
      title: { zh: '跨介质样机装配 & AI for Science 路演', en: 'Transmedia Prototype & National Gold Pitch' },
      desc: { zh: '从 0→1 硬件原型打磨到面向评委的产品方案路演。', en: 'From 0→1 hardware prototyping to pitching product value.' },
    },
    {
      id: 'field-04',
      src: '', // 例如：'./assets/gallery/life-moment.jpg'
      ratio: 'landscape',
      tag: { zh: '生活与灵感', en: 'Life & Vibes' },
      title: { zh: '实验室之外的日常瞬间与随手拍', en: 'Everyday Moments Beyond the Lab' },
      desc: { zh: '后续可由你或 Codex 直接补充生活照、团队合照或旅行片段。', en: 'Ready for personal snapshots, team photos, or travel frames.' },
    },
  ],

  patents: [
    {
      id: 'PAT-01',
      statusType: 'prep',
      status: { zh: '准备中', en: 'In Preparation' },
      title: {
        zh: '跨介质无人机主动排水密封机构与跨介质控制方法',
        en: 'Active Ballast Sealing Mechanism & Transition Control Method for Transmedia UAVs',
      },
      role: {
        zh: '核心发明人（推进申报中）',
        en: 'Core Inventor (Drafting)',
      },
      year: '2026',
      summary: {
        zh: '围绕双活塞主动排水浮力调节机构、防水密封结构与水气交界面非线性控制方案进行技术交底与专利撰写。',
        en: 'Covers the dual-piston active ballast mechanism, waterproof sealing structure, and nonlinear air-water transition control.',
      },
    },
    {
      id: 'PAT-02',
      statusType: 'filed',
      status: { zh: '已受理 · 发明专利', en: 'Filed · Patent Pending' },
      title: {
        zh: '《一种多旋翼无人机质量计算方法、装置及电子设备》',
        en: 'Method, Apparatus, and Electronic Device for Multi-Rotor UAV Mass Estimation',
      },
      role: {
        zh: '共同发明人',
        en: 'Co-Inventor',
      },
      year: '已受理',
      summary: {
        zh: '面向多旋翼无人机变载与飞行控制场景，提供高精度、可工程落地的整机质量在线计算方法与装置。',
        en: 'Provides an engineering-ready mass estimation method and apparatus for multi-rotor UAVs under varying payload conditions.',
      },
    },
    {
      id: 'PAT-03',
      statusType: 'filed',
      status: { zh: '已受理 · 发明专利', en: 'Filed · Patent Pending' },
      title: {
        zh: '《过渡段可控的曲线头部双后掠密切锥乘波体的设计方法》',
        en: 'Design Method for Curved-Nose Double-Swept Osculating-Cone Waveriders with Controllable Transition',
      },
      role: {
        zh: '共同发明人',
        en: 'Co-Inventor',
      },
      year: '已受理',
      summary: {
        zh: '针对高速飞行器气动构型设计需求，提出过渡段几何可控的曲线头部双后掠密切锥乘波体参数化设计方法。',
        en: 'Proposes a controllable-transition parametric design method for curved-nose double-swept osculating-cone waveriders.',
      },
    },
  ],
  awards: [
    {
      year: '2026',
      title: {
        zh: '全国大学生飞行器创新设计大赛 · 多旋翼赛道区域赛二等奖',
        en: 'National College Aircraft Innovation Design Competition · Regional 2nd Prize',
      },
    },
    {
      year: '2025',
      title: {
        zh: '“大湾区杯”粤港澳 AI for Science 科技竞赛 · 国家级金奖',
        en: 'Greater Bay Area AI for Science Competition · National Gold Award',
      },
    },
    {
      year: '2025',
      title: {
        zh: '全球校园人工智能算法精英大赛 · 国家级二等奖',
        en: 'Global Campus AI Algorithm Elite Competition · National 2nd Prize',
      },
    },
    {
      year: '2025',
      title: {
        zh: '全国大学生电工数学建模竞赛 · 国家级三等奖',
        en: 'National College Electrical Mathematical Modeling Contest · National 3rd Prize',
      },
    },
  ],
  skills: [
    {
      group: { zh: '产品与推进', en: 'Product & Delivery' },
      items: ['需求拆解', '0→1 原型推进', '评测指标设计', '跨模块接口对齐', 'AI 工具链封装', '技术文档沉淀'],
    },
    {
      group: { zh: '具身控制与动力学', en: 'Control & Dynamics' },
      items: ['Rigid-Body Dynamics', 'Kinematics & IK', 'DLS', 'Cascaded PID', 'Gravity Compensation'],
    },
    {
      group: { zh: '仿真与学习', en: 'Sim2Real & AI' },
      items: ['MuJoCo', 'PPO', 'RMA / RL', 'Conditional GAN', 'FIR Planning', 'Unitree GO2'],
    },
    {
      group: { zh: '工程与感知', en: 'Systems & Vision' },
      items: ['Python', 'C++', 'ROS 2 Humble', 'PX4', 'YOLO / OpenCV', 'Point-Lio / RTK'],
    },
  ],
};

export const UI_TEXT = {
  zh: {
    navSkills: '技术栈',
    navExp: '实习',
    navProjects: '项目',
    navEdu: '教育',
    navPatents: '专利',
    navPersonal: '生活',
    cmdHint: '快捷命令',
    emailCopied: '已复制邮箱：',
    accentLabel: '切换活泼强调色',
    themeLabel: '明暗主题',
    armGameTitle: '5-DOF 机械臂 · 抓取挑战',
    armModePlay: '挑战',
    armModeFree: '自由',
    armModeDemo: '演示',
    armHudFree: 'FREE',
    armHudDemo: 'AUTO',
    armStartTitle: '机械臂抓取挑战',
    armStartDesc: '30 秒内操控 5 自由度机械臂，把能量球投进传送门',
    armRule1: '按住鼠标 / 空格抓取，松手投放',
    armRule2: '甩出去也能进：花式投篮 ×1.5',
    armRule3: '金球 +300 & +2 秒 · ✕ 故障球 −3 秒',
    armRule4: '3.5 秒内连投触发连击，最高 ×5',
    armStartBtn: '开始挑战',
    armFreeBtn: '先随便玩玩',
    armResultTitle: '时间到！',
    armNewBest: '新纪录！',
    armStatDelivered: '投递',
    armStatCombo: '最高连击',
    armStatTrick: '花式投篮',
    armRetryBtn: '再来一局',
    ikHint: '按住鼠标或空格抓取 · 松手投放 · 甩出去也能进 · R 重开',
    secEduHonors: '教育经历与荣誉',
    secExp: '实习经历',
    secProjects: '精选项目',
    secProjectsHint: '横向滚动或拖拽卡片 · 每张卡片都附带「产品视角」与技术细节',
    filterAll: '全部 (5)',
    filterLead: '0→1 负责人 (2)',
    filterEmbodied: '具身与控制 (2)',
    filterOpen: '开源框架 (1)',
    viewRail: '滚动视图',
    viewList: '列表预览',
    autoScrollOn: '自动滚动：开',
    autoScrollOff: '自动滚动：关',
    viewDetails: '展开详情',
    viewGithub: 'GitHub 开源',
    secPatents: '发明专利（2 项已受理 · 1 项准备中）',
    secPersonal: '关于我 · 性格与热爱',
    secGallery: '实践与生活瞬间',
    secGalleryHint: '自由拼贴画廊 · 支持宽图/竖图/方图自然混排，后续可直接由你或 Codex 往 data.js 补充照片',
    galleryModeBento: '自由拼贴',
    galleryModePolaroid: '拍立得漫游',
    gallerySlotHint: '待接入照片 · data.js',
    modalGallery: '项目截图与实拍',
    secBackground: '教育、能力与荣誉',
    secEdu: '教育背景',
    secSkills: '产品 × 技术能力栈',
    secAwards: '荣誉奖项',
    footerTag: '保持极简审美，保持好奇与热情，把好技术做成好产品 ✨',
    modalStack: '核心能力与技术栈',
    modalDetails: '项目推进与核心成果',
    cmdPlaceholder: '输入命令或跳转区块...',
    cmdGoExp: '跳转到：雅可比（广州）实习经历',
    cmdGoProj: '跳转到：滚动项目展示',
    cmdGoPatents: '跳转到：3 项发明专利',
    cmdCopyGmail: '复制 Gmail (ziqinsun670@gmail.com)',
    cmdCopySysu: '复制中大邮箱 (zunzq7@mail2.sysu.edu.cn)',
    cmdOpenGithub: '打开 GitHub (ziqin-ss)',
    cmdToggleTheme: '切换 深色 / 浅色 模式',
    cmdToggleLang: '切换语言 (中文 / English)',
    cmdShuffleAccent: '换一个活泼强调色 ✨',
  },
  en: {
    navSkills: 'Stack',
    navExp: 'Experience',
    navProjects: 'Projects',
    navEdu: 'Education',
    navPatents: 'Patents',
    navPersonal: 'Life',
    cmdHint: 'Commands',
    emailCopied: 'Copied: ',
    accentLabel: 'Shift accent hue',
    themeLabel: 'Toggle theme',
    armGameTitle: '5-DOF Arm · Pick & Drop',
    armModePlay: 'Play',
    armModeFree: 'Free',
    armModeDemo: 'Demo',
    armHudFree: 'FREE',
    armHudDemo: 'AUTO',
    armStartTitle: 'Arm Pick & Drop',
    armStartDesc: 'Steer the 5-DOF arm and score as many orbs as you can in 30s',
    armRule1: 'Hold mouse / Space to grab, release to drop',
    armRule2: 'Fling into the portal for a ×1.5 trick shot',
    armRule3: 'Gold +300 & +2s · ✕ Glitch orb −3s',
    armRule4: 'Chain deliveries within 3.5s for up to ×5',
    armStartBtn: 'Start Round',
    armFreeBtn: 'Free Play',
    armResultTitle: "Time's Up!",
    armNewBest: 'NEW BEST!',
    armStatDelivered: 'Delivered',
    armStatCombo: 'Max Combo',
    armStatTrick: 'Trick Shots',
    armRetryBtn: 'Play Again',
    ikHint: 'Hold mouse or Space to grab · Release to drop or fling · R to restart',
    secEduHonors: 'Education & Honors',
    secExp: 'Experience',
    secProjects: 'Projects',
    secProjectsHint: 'Scroll horizontally or drag cards · Each card pairs Product Lens with engineering depth',
    filterAll: 'All (5)',
    filterLead: '0→1 Lead (2)',
    filterEmbodied: 'Embodied AI (2)',
    filterOpen: 'Open Source (1)',
    viewRail: 'Rail',
    viewList: 'List',
    autoScrollOn: 'Auto-drift: ON',
    autoScrollOff: 'Auto-drift: OFF',
    viewDetails: 'Inspect',
    viewGithub: 'GitHub',
    secPatents: 'Patents (2 Filed · 1 In Prep)',
    secPersonal: 'About Me · Personality & Passions',
    secGallery: 'Field & Life Moments',
    secGalleryHint: 'Fluid mixed-ratio gallery · Drop photos into assets/gallery/ & update data.js anytime',
    galleryModeBento: 'Fluid Collage',
    galleryModePolaroid: 'Polaroid Scatter',
    gallerySlotHint: 'Photo slot ready · data.js',
    modalGallery: 'Project Photos',
    secBackground: 'Education, Stack & Honors',
    secEdu: 'Education',
    secSkills: 'Product × Tech Stack',
    secAwards: 'Honors & Awards',
    footerTag: 'Minimalist palette, lively curiosity, real-world products ✨',
    modalStack: 'Skills & Tech Stack',
    modalDetails: 'Execution & Key Outcomes',
    cmdPlaceholder: 'Type a command or jump to a section...',
    cmdGoExp: 'Jump to Experience — Jacobi (Guangzhou)',
    cmdGoProj: 'Jump to Scrolling Projects',
    cmdGoPatents: 'Jump to Patents (3)',
    cmdCopyGmail: 'Copy Gmail (ziqinsun670@gmail.com)',
    cmdCopySysu: 'Copy SYSU Email (zunzq7@mail2.sysu.edu.cn)',
    cmdOpenGithub: 'Open GitHub (ziqin-ss)',
    cmdToggleTheme: 'Toggle Dark / Light Theme',
    cmdToggleLang: 'Switch Language (EN / 中文)',
    cmdShuffleAccent: 'Pop a fresh accent color ✨',
  },
};
