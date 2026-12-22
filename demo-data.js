// Example JDs and evidence are synthetic. They describe no real person.
export const examples = [
  {
    id: 'ai', label: 'AI 应用研发',
    text: 'AI 应用研发工程师\n\n【岗位职责】开发内部知识库问答工具，搭建可追溯的文档检索流程。\n【必需技能】具备 Python、RAG 和 FastAPI 项目经验。\n【加分项】做过检索评估，了解 Docker 部署。',
  },
  {
    id: 'frontend', label: '前端工程师',
    text: '前端工程师\n\n【岗位职责】面向业务团队搭建低门槛的数据浏览工具。\n【任职要求】熟悉 TypeScript、React，有前端项目经验。\n【加分项】使用过 Playwright，重视无障碍设计。',
  },
  {
    id: 'data', label: '数据工程师',
    text: '数据工程师\n\n【岗位职责】为报告建设可复用的数据处理流程。\n【必需技能】熟悉 SQL、Python 和 Airflow。\n【加分项】实践过数据质量检查，了解 Docker。',
  },
];

// Every profile and quote below was invented for this demonstration.
export const profiles = [
  {
    id: 'XY-014', role: 'AI 应用工程', area: '检索与后端',
    summary: '有知识库问答、服务封装和离线评估的项目样例。',
    evidence: [
      { title: '知识库问答 · 技术说明', excerpt: '用 Python 实现 RAG 检索链路，以 FastAPI 提供问答接口，回答可回溯到原段落。', skills: ['Python', 'RAG', 'FastAPI'] },
      { title: '问答质量 · 测试记录', excerpt: '构造问答样例进行检索评估，分别记录命中文档和答案引用，分析检索偏差。', skills: ['检索评估'] },
      { title: '部署 · 运行说明', excerpt: '使用 Docker Compose 启动问答服务与本地索引，并文档化检查过程。', skills: ['Docker'] },
    ],
  },
  {
    id: 'XY-028', role: '后端开发', area: '接口与部署',
    summary: '能用 Python 开发服务，同时有文档检索原型。',
    evidence: [
      { title: '文档查询 · 项目说明', excerpt: '用 Python 实现小型 RAG 文档查询原型，提供引用定位和结果预览。', skills: ['Python', 'RAG'] },
      { title: '接口服务 · 运行说明', excerpt: '实现文件索引的 FastAPI 接口，使用 Docker 打包服务镜像。', skills: ['FastAPI', 'Docker'] },
    ],
  },
  {
    id: 'XY-036', role: '数据与检索', area: '文档检索',
    summary: '有检索评估样例，服务端接口封装待进一步核对。',
    evidence: [
      { title: '文档索引 · 实验笔记', excerpt: '用 Python 搭建 RAG 文档检索流程，对不同分块策略进行检索评估。', skills: ['Python', 'RAG', '检索评估'] },
      { title: '数据整理 · 查询说明', excerpt: '以 SQL 抽取样例文档的类别与使用统计。', skills: ['SQL'] },
    ],
  },
  {
    id: 'XY-042', role: '前端开发', area: '界面与质量',
    summary: '有 TypeScript 前端界面、交互测试和无障碍样例。',
    evidence: [
      { title: '数据目录 · 组件说明', excerpt: '以 React 和 TypeScript 开发目录浏览页，并为键盘交互与表单提示补充无障碍支持。', skills: ['React', 'TypeScript', '无障碍'] },
      { title: '目录筛选 · 测试记录', excerpt: '使用 Playwright 覆盖筛选、空结果和键盘导航场景。', skills: ['Playwright'] },
    ],
  },
  {
    id: 'XY-057', role: '产品工程', area: '数据工具',
    summary: '有面向业务人员的 React 面板与数据查询小工具。',
    evidence: [
      { title: '指标浏览器 · 项目说明', excerpt: '使用 React 和 TypeScript 制作可筛选的数据表，加入空状态和错误提示。', skills: ['React', 'TypeScript'] },
      { title: '查询层 · 数据说明', excerpt: '以 SQL 建立指标视图，并解释时间窗口和重复记录的处理口径。', skills: ['SQL'] },
    ],
  },
  {
    id: 'XY-064', role: '数据工程', area: '调度与校验',
    summary: '有管道调度及字段校验的样例，包含可复现的部署步骤。',
    evidence: [
      { title: '离线报表 · 管道说明', excerpt: '用 Airflow 编排 Python 数据加载任务，以 SQL 汇总出报表分区。', skills: ['Airflow', 'Python', 'SQL'] },
      { title: '数据质量 · 验收记录', excerpt: '为管道增加重复行和缺失键检查，使用 Docker 搭建离线运行环境。', skills: ['数据质量', 'Docker'] },
    ],
  },
  {
    id: 'XY-071', role: '分析工程', area: '数据建模',
    summary: '具备 SQL 建模和数据质量检查样例。',
    evidence: [
      { title: '业务报告 · 建模笔记', excerpt: '使用 SQL 构建日级事实表，以 Python 比较同一指标在两种计算口径下的结果。', skills: ['SQL', 'Python'] },
      { title: '指标检查 · 校验记录', excerpt: '分别设置数据质量检查的空值、唯一性与范围规则。', skills: ['数据质量'] },
    ],
  },
  {
    id: 'XY-083', role: '全栈开发', area: '页面与服务',
    summary: '有 React 页面与单独的接口服务样例。',
    evidence: [
      { title: '文档查看器 · 界面说明', excerpt: '用 React 完成文档状态和预览界面，以 Playwright 验证可见状态。', skills: ['React', 'Playwright'] },
      { title: '状态服务 · 接口说明', excerpt: '用 FastAPI 提供文档处理状态接口。', skills: ['FastAPI'] },
    ],
  },
];
