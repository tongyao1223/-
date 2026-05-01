# 🎬 影视拍摄 AI 智能助手

<p align="center">
  <img src="https://img.shields.io/badge/纯原生-HTML5%2FCSS3%2FJS-blue?style=flat-square" alt="Tech Stack">
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License">
  <img src="https://img.shields.io/badge/无需后端-开箱即用-orange?style=flat-square" alt="No Backend">
  <img src="https://img.shields.io/badge/中文友好-🇨🇳-red?style=flat-square" alt="Chinese Friendly">
</p>

<p align="center">
  一款面向影视创作者的 AI 辅助工具，覆盖从剧本分析到拍摄计划的全流程。
</p>

---

## ✨ 功能一览

| 模块 | 图标 | 功能描述 |
|------|------|---------|
| 剧本分析 | 📝 | 粘贴/上传剧本，AI 自动识别场景、角色、道具、场地 |
| 分镜生成 | 🎥 | 一键生成专业分镜脚本，含景别、运镜、镜头焦段 |
| 故事板 | 🎨 | 为每个镜头生成视觉故事板草图，支持多种艺术风格 |
| 拍摄计划 | 📅 | 智能排程，支持按场地/演员/预算等多策略优化 |
| 场地管理 | 📍 | 管理所有拍摄场地，AI 自动推荐合适取景地 |
| 剧组管理 | 👥 | 管理演员与工作人员信息、联系方式及档期 |

---

## 🖼️ 界面预览

```
┌─────────────────────────────────────────────┐
│  🎬 影视拍摄 AI 智能助手                   │
│  [剧本分析] [分镜生成] [故事板] [拍摄计划] │
├─────────────────────────────────────────────┤
│                                             │
│   📝 AI 剧本分析结果                        │
│   ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│   │ 场景 │ │ 角色 │ │ 场地 │ │ 天数 │    │
│   │  12  │ │   5  │ │   3  │ │   4  │    │
│   └──────┘ └──────┘ └──────┘ └──────┘    │
│                                             │
│   👥 角色：李明 · 小红 · 王导演             │
│   📍 场地：咖啡厅 · 公园 · 办公室           │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 🚀 快速开始

**无需安装任何依赖，直接用浏览器打开即可！**

```bash
# 方法一：直接双击打开 index.html

# 方法二：用本地服务器运行（推荐）
cd film-ai-assistant
python3 -m http.server 8080
# 然后访问 http://localhost:8080
```

---

## 📖 使用流程

```
剧本分析  →  分镜生成  →  故事板  →  拍摄计划
   ↓              ↓            ↓           ↓
 识别场景      生成镜头      视觉草图     智能排程
 提取角色      导出CSV      多风格渲染   优化策略
```

### ① 剧本分析
粘贴剧本文本或上传文件，AI 自动解析：
- 场景拆分（内景/外景/时间）
- 角色列表提取
- 道具与场地识别
- 预计拍摄天数评估

### ② 分镜生成
选择场景与镜头数量，生成专业分镜表：
- 景别（远景/全景/中景/近景/特写/大特写）
- 运镜方式（推/拉/摇/移/跟/升降）
- 拍摄角度（平视/俯拍/仰拍/倾斜）
- 镜头焦段（24mm/35mm/50mm/85mm/100mm）
- ✅ 支持一键导出 CSV

### ③ 故事板
为每个镜头生成视觉故事板草图，支持多种风格：
- 铅笔草图风格
- 专业故事板风格
- 动漫风格
- 写实风格

### ④ 拍摄计划
输入开始日期与天数，AI 自动生成每日拍摄安排：
- 按场地集中优化（减少转场时间）
- 按演员档期优化
- 按时间效率优化
- 按预算优化
- ✅ 支持导出拍摄计划文本

### ⑤ 场地 & 剧组管理
- 添加/编辑/删除拍摄场地
- AI 根据剧本场景智能推荐场地
- 管理演员与工作人员详细信息
- 记录联系方式与档期备注

---

## 🛠 技术栈

```
前端：原生 HTML5 + CSS3 + JavaScript（ES6+）
存储：LocalStorage（浏览器本地持久化）
依赖：零依赖，开箱即用
兼容：Chrome / Firefox / Safari / Edge 现代浏览器
```

---

## 🤖 AI 能力说明

本工具内置**模拟 AI 分析引擎**，可完全离线独立运行。

如需接入真实 AI API（OpenAI / 文心一言 / 通义千问 / DeepSeek 等），修改 `app.js` 中的分析函数，替换为真实 API 调用即可：

```javascript
// 示例：接入 OpenAI API
async function analyzeScriptWithAI(scriptText) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [{ 
        role: 'user', 
        content: `请分析以下影视剧本，提取场景、角色、场地信息：\n${scriptText}` 
      }]
    })
  });
  return await response.json();
}
```

---

## 📂 项目结构

```
film-ai-assistant/
├── index.html        # 主页面（单页应用）
├── style.css         # 样式文件（深色主题 UI）
├── app.js            # 核心逻辑（所有功能模块）
├── README.md         # 项目说明文档
├── .gitignore        # Git 忽略配置
└── assets/           # 静态资源目录
```

---

## 💡 适用人群

| 人群 | 使用场景 |
|------|---------|
| 🎬 独立制片人 | 快速完成拍摄前期筹备，降低成本 |
| 📱 短视频创作者 | 高效规划每一条视频的拍摄方案 |
| 🎓 影视专业学生 | 学习分镜设计与拍摄计划制定 |
| 📺 广告制作团队 | 标准化拍摄流程，提升协作效率 |
| ✍️ 编剧 / 导演 | 可视化剧本，辅助创作决策 |

---

## 🔮 后续计划

- [ ] 接入真实 AI API（OpenAI / 文心一言 / DeepSeek）
- [ ] 支持剧本文件导入（PDF / Fountain / Final Draft 格式）
- [ ] 故事板导出为 PDF / 图片序列
- [ ] 多人协作（剧组共享拍摄计划，实时同步）
- [ ] 拍摄预算管理模块
- [ ] 多语言支持（英文 / 日文 / 韩文）
- [ ] PWA 支持（可安装为桌面/移动应用）

---

## 📄 License

[MIT License](LICENSE) — 可自由使用、修改和分发。

---

## ⭐ Star History

如果这个项目对你有帮助，欢迎给个 Star ⭐

<p align="center">
  Made with ❤️ for filmmakers everywhere
</p>
