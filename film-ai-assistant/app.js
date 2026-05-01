// ========== 影视拍摄 AI 智能助手 - 核心逻辑 ==========

// ===== 全局状态 =====
const state = {
    currentTab: 'script',
    scriptData: null,
    scenes: [],
    locations: [],
    crewList: { actors: [], crew: [] },
    currentCrewType: 'actors',
    shotList: [],
    schedule: [],
    chatHistory: []
};

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initInputTabs();
    initScriptAnalyzer();
    initShotList();
    initStoryboard();
    initSchedule();
    initLocation();
    initCrew();
    initAIChat();
    initSidebar();
    loadFromLocalStorage();
    addAIMessage('你好！我是你的 AI 拍摄助手。请选择上方功能模块开始使用！');
});

// ===== 本地存储 =====
function saveToLocalStorage() {
    localStorage.setItem('film-ai-state', JSON.stringify({
        scenes: state.scenes,
        locations: state.locations,
        crewList: state.crewList,
        shotList: state.shotList,
        schedule: state.schedule
    }));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('film-ai-state');
    if (saved) {
        const data = JSON.parse(saved);
        Object.assign(state, data);
        renderLocations();
        renderCrewList();
    }
}

// ===== Tab 导航 =====
function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            const tabId = btn.dataset.tab;
            document.getElementById(tabId).classList.add('active');
            state.currentTab = tabId;
        });
    });
}

// ===== 输入 Tab 切换 =====
function initInputTabs() {
    document.querySelectorAll('.input-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.input-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const inputType = tab.dataset.input;
            document.getElementById('script-input-area').queryContent =
            document.querySelector('#script-input-area textarea').style.display =
                inputType === 'paste' ? 'block' : 'none';
            document.getElementById('script-upload-area').style.display =
                inputType === 'upload' ? 'block' : 'none';
            document.getElementById('template-area').style.display =
                inputType === 'template' ? 'block' : 'none';
        });
    });

    // 模板卡片点击
    document.querySelectorAll('.template-card').forEach(card => {
        card.addEventListener('click', () => {
            loadTemplate(card.dataset.template);
        });
    });

    // 修复上面的 bug，重新写 input tab 逻辑
    reinitializeInputTabs();
}

function reinitializeInputTabs() {
    const textarea = document.getElementById('script-text');
    const uploadArea = document.getElementById('script-upload-area');
    const templateArea = document.getElementById('template-area');

    document.querySelectorAll('.input-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.input-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const inputType = tab.dataset.input;

            textarea.style.display = inputType === 'paste' ? 'block' : 'none';
            uploadArea.style.display = inputType === 'upload' ? 'block' : 'none';
            templateArea.style.display = inputType === 'template' ? 'block' : 'none';
        });
    });
}

// ===== 剧本模板 =====
function loadTemplate(type) {
    const templates = {
        short: `场景1 外景 白天
地点：城市公园
人物：小明（25岁，程序员）、小红（24岁，设计师）

小明和小红坐在公园长椅上，小明紧张地握着一封信。

小明
（结巴）
这封信……是我想对你说的。

小红接过信，微笑着。

小红
我就知道你会说出来的。

场景2 内景 夜晚
地点：小明家中

小明打开电脑，开始写代码。手机亮起，是小红发来的消息。

小红（消息）
明天的约会，别忘了！

小明笑了笑，继续工作。

场景3 外景 白天
地点：咖啡厅门外

小明站在咖啡厅门口，手里拿着花，紧张地整理衣服。`,

        feature: `场景1 外景 清晨
地点：北京胡同
人物：老李（55岁，退休工人）、小李（28岁，老李的儿子）

清晨的胡同里，老李在练太极，小李匆匆跑出来。

小李
爸，我走了！公司有事！

老李
（停下动作）
又加班？你这身体……

小李
没事爸，我年轻！

小李骑上共享单车消失在胡同口。

场景2 内景 白天
地点：科技公司办公室

小李和同事们忙碌着，白板上写满代码架构图。

同事小王
李哥，老板叫你去会议室。

小李叹了口气，放下手中的咖啡。

场景3 外景 傍晚
地点：医院门口

小李接到医院电话后匆匆赶到，老李坐在门口长椅上。

老李
没事，就是例行检查。

小李
爸，我陪你。`,

        commercial: `场景1 产品展示
画面：阳光洒进现代简约的客厅
人物：年轻女性（28岁，时尚）

女主角走进客厅，拿起产品（智能手机），露出满意的微笑。

旁白
科技让生活更美好。

场景2 功能展示
画面：快速剪辑产品功能特写
- 超清摄像头
- 超长续航
- 极速充电

旁白
每一个细节，都为你而设计。

场景3 品牌定格
画面：产品Logo和Slogan

旁白
XX手机，超越期待。`
    };

    document.getElementById('script-text').value = templates[type] || '';
    addAIMessage(`已加载「${type === 'short' ? '短剧' : type === 'feature' ? '长片' : '广告'}」模板，你可以修改后点击"AI分析剧本"。`);
}

// ===== AI 剧本分析 =====
function initScriptAnalyzer() {
    document.getElementById('analyze-script-btn').addEventListener('click', analyzeScript);
    document.getElementById('clear-script-btn').addEventListener('click', () => {
        document.getElementById('script-text').value = '';
        document.getElementById('script-result').innerHTML = `
            <div class="result-placeholder">
                <div class="placeholder-icon">📊</div>
                <p>AI 分析结果将显示在这里</p>
            </div>`;
        state.scenes = [];
        updateSceneSelector();
    });

    // 文件上传
    document.getElementById('script-file').addEventListener('change', handleFileUpload);
}

async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    addAIMessage(`正在读取文件：${file.name}...`);

    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('script-text').value = e.target.result;
        addAIMessage('文件读取成功！点击"AI分析剧本"开始分析。');
    };
    reader.readAsText(file);
}

async function analyzeScript() {
    const scriptText = document.getElementById('script-text').value.trim();
    if (!scriptText) {
        addAIMessage('请先输入或上传剧本内容！');
        return;
    }

    addAIMessage('🤖 AI 正在分析剧本，请稍候...');

    // 显示加载状态
    const resultPanel = document.getElementById('script-result');
    resultPanel.innerHTML = `
        <div class="result-placeholder">
            <div class="placeholder-icon">⏳</div>
            <p>AI 正在分析剧本...</p>
        </div>`;

    // 模拟 AI 分析（实际可接入 AI API）
    await sleep(1500);

    const analysis = performScriptAnalysis(scriptText);
    state.scriptData = analysis;
    state.scenes = analysis.scenes;

    renderScriptAnalysis(analysis);
    updateSceneSelector();
    saveToLocalStorage();

    addAIMessage(`✅ 剧本分析完成！共识别 ${analysis.scenes.length} 个场景，${analysis.characters.length} 个角色。切换到"分镜生成"模块可生成分镜脚本。`);
}

function performScriptAnalysis(text) {
    // 解析场景
    const sceneRegex = /场景(\d+)\s+([内外]景)\s*([白天夜晚昼夜]+)?\s*[\n地点：:]*\s*([^\n]+)?/g;
    const scenes = [];
    const characters = new Set();
    const locations = new Set();
    const props = new Set();

    // 简单解析逻辑
    const lines = text.split('\n');
    let currentScene = null;

    lines.forEach((line, idx) => {
        // 检测场景
        if (line.match(/场景\d+|场景 \d+/i) || line.match(/^第\d+场/)) {
            if (currentScene) scenes.push(currentScene);
            currentScene = {
                id: scenes.length + 1,
                raw: line,
                location: '',
                type: line.includes('内') ? '内景' : '外景',
                time: line.includes('白天') ? '白天' : line.includes('夜晚') ? '夜晚' : '未指定',
                characters: [],
                description: '',
                props: []
            };

            // 提取地点
            const locMatch = line.match(/地点[：:]\s*([^\n]+)/);
            if (locMatch) {
                currentScene.location = locMatch[1].trim();
                locations.add(locMatch[1].trim());
            }
        }

        // 提取角色
        const charMatch = line.match(/人物[：:]\s*([^\n]+)/);
        if (charMatch && currentScene) {
            const chars = charMatch[1].split(/[，,、]/).map(c => c.trim().split('（')[0].trim());
            chars.forEach(c => {
                if (c) {
                    characters.add(c);
                    currentScene.characters.push(c);
                }
            });
        }

        // 收集场景描述
        if (currentScene && line.trim() && !line.match(/场景|人物|地点/)) {
            currentScene.description += line + ' ';
        }

        // 提取道具关键词
        const propKeywords = ['拿', '拿着', '握', '戴着', '穿', '坐在', '手机', '信', '咖啡', '花', '电脑', '包'];
        propKeywords.forEach(kw => {
            if (line.includes(kw)) {
                props.add(kw);
            }
        });
    });

    if (currentScene) scenes.push(currentScene);

    // 如果没有识别到场景，做一次简单分段
    if (scenes.length === 0) {
        const paragraphs = text.split(/\n\s*\n/);
        paragraphs.forEach((para, idx) => {
            if (para.trim().length > 10) {
                scenes.push({
                    id: idx + 1,
                    raw: para.substring(0, 50) + '...',
                    location: '未指定',
                    type: '未指定',
                    time: '未指定',
                    characters: [],
                    description: para.trim().substring(0, 100),
                    props: []
                });
            }
        });
    }

    return {
        scenes,
        characters: [...characters],
        locations: [...locations],
        props: [...props],
        estimatedDays: Math.ceil(scenes.length / 3),
        summary: generateScriptSummary(scenes, characters)
    };
}

function generateScriptSummary(scenes, characters) {
    return {
        totalScenes: scenes.length,
        totalCharacters: characters.size,
        locationCount: new Set(scenes.map(s => s.location).filter(l => l && l !== '未指定')).size,
        estimatedShootDays: Math.ceil(scenes.length / 3),
        recommendations: [
            '建议按场地集中拍摄，减少转场时间',
            '主要角色档期需优先协调',
            '建议准备备用方案应对天气变化'
        ]
    };
}

function renderScriptAnalysis(analysis) {
    const resultPanel = document.getElementById('script-result');

    resultPanel.innerHTML = `
        <div class="analysis-section">
            <h3>📊 剧本概览</h3>
            <div class="analysis-cards">
                <div class="analysis-card">
                    <h4>场景数量</h4>
                    <p style="font-size:24px;font-weight:700;color:var(--primary-light)">${analysis.scenes.length}</p>
                </div>
                <div class="analysis-card">
                    <h4>角色数量</h4>
                    <p style="font-size:24px;font-weight:700;color:var(--primary-light)">${analysis.characters.length}</p>
                </div>
                <div class="analysis-card">
                    <h4>场地数量</h4>
                    <p style="font-size:24px;font-weight:700;color:var(--primary-light)">${analysis.locations.length || '待确认'}</p>
                </div>
                <div class="analysis-card">
                    <h4>预计拍摄天数</h4>
                    <p style="font-size:24px;font-weight:700;color:var(--success)">${analysis.estimatedDays} 天</p>
                </div>
            </div>
        </div>

        <div class="analysis-section">
            <h3>👥 角色列表</h3>
            <div class="tag-list">
                ${analysis.characters.map(c => `<span class="tag">${c}</span>`).join('')}
            </div>
        </div>

        <div class="analysis-section">
            <h3>📍 场地信息</h3>
            <div class="tag-list">
                ${(analysis.locations.length ? analysis.locations : ['待补充']).map(l => `<span class="tag">${l}</span>`).join('')}
            </div>
        </div>

        <div class="analysis-section">
            <h3>🎬 场景分解</h3>
            ${analysis.scenes.map((scene, idx) => `
                <div class="schedule-scene">
                    <h4>场景 ${scene.id}：${scene.location || '未指定地点'}</h4>
                    <p>类型：${scene.type} | 时间：${scene.time}</p>
                    ${scene.characters.length ? `<p>角色：${scene.characters.join('、')}</p>` : ''}
                    ${scene.description ? `<p style="margin-top:8px;font-size:12px">${scene.description.substring(0, 100)}</p>` : ''}
                </div>
            `).join('')}
        </div>

        <div class="analysis-section">
            <h3>💡 AI 拍摄建议</h3>
            <div class="analysis-card">
                ${analysis.summary.recommendations.map(r => `<p>• ${r}</p>`).join('')}
            </div>
        </div>
    `;
}

function updateSceneSelector() {
    const selector = document.getElementById('scene-selector');
    selector.innerHTML = '<option value="all">全部场景</option>' +
        state.scenes.map(s => `<option value="${s.id}">场景 ${s.id}：${s.location || '未指定'}</option>`).join('');
}

// ===== 分镜生成 =====
function initShotList() {
    const shotCountSlider = document.getElementById('shot-count');
    const shotCountDisplay = document.getElementById('shot-count-display');

    shotCountSlider.addEventListener('input', () => {
        shotCountDisplay.textContent = shotCountSlider.value;
    });

    document.getElementById('generate-shotlist-btn').addEventListener('click', generateShotList);
}

async function generateShotList() {
    if (state.scenes.length === 0) {
        addAIMessage('请先在"剧本分析"模块分析剧本！');
        return;
    }

    addAIMessage('🎬 AI 正在生成分镜脚本...');

    const resultPanel = document.getElementById('shotlist-result');
    resultPanel.innerHTML = `
        <div class="result-placeholder">
            <div class="placeholder-icon">⏳</div>
            <p>正在生成分镜脚本...</p>
        </div>`;

    await sleep(1200);

    const shotCount = parseInt(document.getElementById('shot-count').value);
    const style = document.getElementById('shot-style').value;
    const selectedScene = document.getElementById('scene-selector').value;

    const shotList = generateShotListData(selectedScene, shotCount, style);
    state.shotList = shotList;

    renderShotList(shotList);
    saveToLocalStorage();

    addAIMessage(`✅ 分镜脚本生成完成！共 ${shotList.length} 个镜头。切换到"故事板"模块可生成视觉故事板。`);
}

function generateShotListData(sceneId, count, style) {
    const shotTypes = [
        { type: '远景', desc: '建立场景氛围，展示环境全貌' },
        { type: '全景', desc: '展示人物全身及周围环境' },
        { type: '中景', desc: '人物膝盖以上，适合对话场景' },
        { type: '近景', desc: '人物胸部以上，突出表情' },
        { type: '特写', desc: '突出细节，强化情感' },
        { type: '大特写', desc: '极致细节，制造张力' },
        { type: '过肩镜头', desc: '透过人物肩膀拍摄，增强对话感' },
        { type: '俯拍', desc: '从高处向下拍摄，展现场面调度' },
        { type: '仰拍', desc: '从低处向上拍摄，突出人物气势' },
        { type: '推轨', desc: '摄影机向前移动，引导观众注意力' },
        { type: '拉镜', desc: '摄影机向后移动，展示更多环境' },
        { type: '摇镜', desc: '摄影机左右摇动，跟随人物运动' }
    ];

    const movements = ['固定', '推', '拉', '摇', '移', '跟', '升降'];
    const angles = ['平视', '俯拍', '仰拍', '倾斜'];
    const lenses = ['24mm', '35mm', '50mm', '85mm', '100mm'];

    const shots = [];
    const scenesToUse = sceneId === 'all' ? state.scenes : state.scenes.filter(s => s.id == sceneId);

    for (let i = 0; i < count; i++) {
        const scene = scenesToUse[i % scenesToUse.length];
        const shotType = shotTypes[i % shotTypes.length];

        shots.push({
            id: i + 1,
            sceneId: scene.id,
            sceneLocation: scene.location || '未指定',
            shotType: shotType.type,
            description: shotType.desc,
            movement: movements[Math.floor(Math.random() * movements.length)],
            angle: angles[Math.floor(Math.random() * angles.length)],
            lens: lenses[Math.floor(Math.random() * lenses.length)],
            duration: Math.floor(Math.random() * 8 + 2) + '秒',
            note: generateShotNote(shotType.type, style)
        });
    }

    return shots;
}

function generateShotNote(shotType, style) {
    const notes = {
        cinematic: {
            '远景': '注意光线层次，建议使用无人机或高台',
            '特写': '确保化妆细节到位，注意眼神光',
            '全景': '注意场面调度，人物位置要合理'
        },
        tv: {
            '远景': '快速建立场景，注意连贯性',
            '特写': '保证对话清晰度，注意收音',
            '中景': '电视剧常用景别，保持节奏'
        }
    };

    return (notes[style] && notes[style][shotType]) || '注意画面构图，确保叙事清晰';
}

function renderShotList(shots) {
    const resultPanel = document.getElementById('shotlist-result');

    resultPanel.innerHTML = `
        <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
            <h3>分镜脚本（共 ${shots.length} 个镜头）</h3>
            <button class="btn-small" onclick="exportShotList()">导出 CSV</button>
        </div>
        <table class="shot-table">
            <thead>
                <tr>
                    <th>镜号</th>
                    <th>场景</th>
                    <th>景别</th>
                    <th>运镜</th>
                    <th>角度</th>
                    <th>镜头</th>
                    <th>时长</th>
                    <th>说明</th>
                </tr>
            </thead>
            <tbody>
                ${shots.map(shot => `
                    <tr>
                        <td><span class="shot-number">${shot.id}</span></td>
                        <td>${shot.sceneLocation}</td>
                        <td><strong>${shot.shotType}</strong></td>
                        <td>${shot.movement}</td>
                        <td>${shot.angle}</td>
                        <td>${shot.lens}</td>
                        <td>${shot.duration}</td>
                        <td>${shot.note}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function exportShotList() {
    if (state.shotList.length === 0) return;

    const headers = ['镜号', '场景', '景别', '运镜', '角度', '镜头', '时长', '说明'];
    const rows = state.shotList.map(s => [s.id, s.sceneLocation, s.shotType, s.movement, s.angle, s.lens, s.duration, s.note]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '分镜脚本.csv';
    a.click();
    URL.revokeObjectURL(url);
}

// ===== 故事板生成 =====
function initStoryboard() {
    document.getElementById('generate-storyboard-btn').addEventListener('click', generateStoryboard);
}

async function generateStoryboard() {
    if (state.shotList.length === 0) {
        addAIMessage('请先生成分镜脚本！');
        // 自动生成分镜
        if (state.scenes.length > 0) {
            await new Promise(r => { setTimeout(r, 500); });
            state.shotList = generateShotListData('all', 8, 'cinematic');
        } else {
            return;
        }
    }

    addAIMessage('🎨 AI 正在生成故事板...');

    const resultPanel = document.getElementById('storyboard-result');
    resultPanel.innerHTML = `
        <div class="result-placeholder">
            <div class="placeholder-icon">⏳</div>
            <p>正在生成故事板图像...</p>
        </div>`;

    await sleep(1800);

    const count = parseInt(document.getElementById('sb-count').value);
    const artStyle = document.getElementById('art-style').value;

    renderStoryboard(count, artStyle);
    addAIMessage('✅ 故事板生成完成！你可以根据故事板进行实际拍摄准备。');
}

function renderStoryboard(count, artStyle) {
    const resultPanel = document.getElementById('storyboard-result');
    const shots = state.shotList.slice(0, count);

    const styleColors = {
        sketch: { bg: '#f5f5f5', stroke: '#333', fill: '#ddd' },
        storyboard: { bg: '#fff8e1', stroke: '#8d6e63', fill: '#d7ccc8' },
        anime: { bg: '#e3f2fd', stroke: '#1565c0', fill: '#90caf9' },
        realistic: { bg: '#f3e5f5', stroke: '#7b1fa2', fill: '#ce93d8' }
    };

    const colors = styleColors[artStyle] || styleColors.storyboard;

    resultPanel.innerHTML = `
        <div style="margin-bottom:16px;">
            <h3>故事板（${artStyle === 'sketch' ? '铅笔草图' : artStyle === 'storyboard' ? '专业故事板' : artStyle === 'anime' ? '动漫风格' : '写实风格'}风格）</h3>
        </div>
        <div class="storyboard-grid">
            ${shots.map((shot, idx) => `
                <div class="sb-card">
                    <div class="sb-image" style="background:${colors.bg};color:${colors.stroke};font-size:14px;flex-direction:column;gap:8px;">
                        <div style="font-size:40px;">🎬</div>
                        <div style="font-size:12px;background:${colors.fill};padding:4px 12px;border-radius:20px;">镜头 ${shot.id}</div>
                        <!-- SVG 故事板草图 -->
                        ${generateStoryboardSVG(shot, colors)}
                    </div>
                    <div class="sb-info">
                        <h4>镜头 ${shot.id}：${shot.shotType}</h4>
                        <p>场景：${shot.sceneLocation}</p>
                        <p>运镜：${shot.movement} | ${shot.angle}</p>
                        <p>说明：${shot.note}</p>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function generateStoryboardSVG(shot, colors) {
    // 生成简单的 SVG 故事板草图
    return `<svg width="200" height="112" viewBox="0 0 200 112" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="112" fill="${colors.bg}" stroke="${colors.stroke}" stroke-width="1"/>
        <rect x="60" y="40" width="80" height="50" fill="none" stroke="${colors.stroke}" stroke-width="1.5" rx="4"/>
        <circle cx="100" cy="50" r="8" fill="none" stroke="${colors.stroke}" stroke-width="1.5"/>
        <line x1="20" y1="100" x2="180" y2="100" stroke="${colors.stroke}" stroke-width="1"/>
        <text x="100" y="90" text-anchor="middle" font-size="8" fill="${colors.stroke}">${shot.shotType}</text>
    </svg>`;
}

// ===== 拍摄计划 =====
function initSchedule() {
    // 设置默认日期
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('shoot-start-date').value = today;

    document.getElementById('generate-schedule-btn').addEventListener('click', generateSchedule);
}

async function generateSchedule() {
    if (state.scenes.length === 0) {
        addAIMessage('请先分析剧本，以便生成拍摄计划！');
        return;
    }

    addAIMessage('📅 AI 正在生成拍摄计划...');

    const resultPanel = document.getElementById('schedule-result');
    resultPanel.innerHTML = `
        <div class="result-placeholder">
            <div class="placeholder-icon">⏳</div>
            <p>正在生成拍摄计划...</p>
        </div>`;

    await sleep(1500);

    const startDate = new Date(document.getElementById('shoot-start-date').value);
    const shootDays = parseInt(document.getElementById('shoot-days').value);
    const hoursPerDay = parseInt(document.getElementById('hours-per-day').value);
    const strategy = document.getElementById('optimize-strategy').value;

    const schedule = generateScheduleData(startDate, shootDays, hoursPerDay, strategy);
    state.schedule = schedule;

    renderSchedule(schedule);
    saveToLocalStorage();

    addAIMessage(`✅ 拍摄计划生成完成！共 ${shootDays} 天，已按"${getStrategyName(strategy)}"优化。`);
}

function getStrategyName(strategy) {
    const names = { location: '场地优化', actor: '演员档期', time: '时间效率', budget: '预算优化' };
    return names[strategy] || strategy;
}

function generateScheduleData(startDate, days, hoursPerDay, strategy) {
    const schedule = [];
    const scenes = [...state.scenes];

    // 根据策略排序场景
    if (strategy === 'location') {
        scenes.sort((a, b) => (a.location || '').localeCompare(b.location || ''));
    }

    let sceneIdx = 0;
    for (let d = 0; d < days; d++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(currentDate.getDate() + d);

        const daySchedule = {
            day: d + 1,
            date: currentDate.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' }),
            fullDate: currentDate.toISOString().split('T')[0],
            scenes: [],
            hours: hoursPerDay
        };

        // 每天分配 2-4 个场景
        const scenesPerDay = Math.min(3, scenes.length - sceneIdx);
        for (let s = 0; s < Math.max(scenesPerDay, 1); s++) {
            if (sceneIdx >= scenes.length) break;
            daySchedule.scenes.push({
                ...scenes[sceneIdx],
                estimatedHours: (hoursPerDay / Math.max(scenesPerDay, 1)).toFixed(1)
            });
            sceneIdx++;
        }

        // 如果场景已分配完，后面的天数为空
        if (sceneIdx >= scenes.length && d >= Math.ceil(scenes.length / 3)) {
            // 不再添加更多天
        }

        schedule.push(daySchedule);
    }

    return schedule.slice(0, Math.max(Math.ceil(scenes.length / 3), 1));
}

function renderSchedule(schedule) {
    const resultPanel = document.getElementById('schedule-result');

    resultPanel.innerHTML = `
        <div style="margin-bottom:16px;">
            <h3>拍摄计划（共 ${schedule.length} 天）</h3>
            <button class="btn-small" onclick="exportSchedule()" style="margin-top:8px;">导出计划</button>
        </div>
        ${schedule.map(day => `
            <div class="schedule-day">
                <div class="schedule-day-header">
                    <div>
                        <span class="day-label">第 ${day.day} 天</span>
                        <span class="day-date">${day.date}</span>
                    </div>
                    <div style="font-size:13px;color:var(--text-muted)">预计 ${day.hours} 小时</div>
                </div>
                ${day.scenes.length > 0 ? day.scenes.map(scene => `
                    <div class="schedule-scene">
                        <h4>场景 ${scene.id}：${scene.location || '未指定地点'}</h4>
                        <p>类型：${scene.type} | 时间：${scene.time}</p>
                        ${scene.characters.length ? `<p>角色：${scene.characters.join('、')}</p>` : ''}
                        <p style="color:var(--primary-light);font-size:12px;">预计用时：${scene.estimatedHours} 小时</p>
                    </div>
                `).join('') : '<p style="color:var(--text-muted);font-size:13px;">休息日 / 备用日</p>'}
            </div>
        `).join('')}
    `;
}

function exportSchedule() {
    let text = '影视拍摄计划\n\n';
    state.schedule.forEach(day => {
        text += `第 ${day.day} 天（${day.date}）\n`;
        day.scenes.forEach(scene => {
            text += `  - 场景${scene.id}：${scene.location} | 预计${scene.estimatedHours}h\n`;
        });
        text += '\n';
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '拍摄计划.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// ===== 场地管理 =====
function initLocation() {
    document.getElementById('add-location-btn').addEventListener('click', () => {
        document.getElementById('location-form').style.display = 'block';
        clearLocationForm();
    });

    document.getElementById('save-location-btn').addEventListener('click', saveLocation);
    document.getElementById('cancel-location-btn').addEventListener('click', () => {
        document.getElementById('location-form').style.display = 'none';
    });

    document.getElementById('ai-recommend-btn').addEventListener('click', aiRecommendLocation);
}

function clearLocationForm() {
    ['loc-name', 'loc-address', 'loc-notes'].forEach(id => {
        document.getElementById(id).value = '';
    });
    document.getElementById('loc-type').value = 'indoor';
}

function saveLocation() {
    const name = document.getElementById('loc-name').value.trim();
    if (!name) {
        alert('请输入场地名称');
        return;
    }

    const location = {
        id: Date.now(),
        name,
        type: document.getElementById('loc-type').value,
        address: document.getElementById('loc-address').value.trim(),
        notes: document.getElementById('loc-notes').value.trim()
    };

    state.locations.push(location);
    renderLocations();
    document.getElementById('location-form').style.display = 'none';
    saveToLocalStorage();

    addAIMessage(`✅ 场地"${name}"已保存！`);
}

function renderLocations() {
    const list = document.getElementById('location-list');

    if (state.locations.length === 0) {
        list.innerHTML = '<div class="location-card empty"><p>暂无场地，点击添加</p></div>';
        return;
    }

    list.innerHTML = state.locations.map(loc => `
        <div class="location-card" data-id="${loc.id}">
            <h4>${loc.name}</h4>
            <p>${loc.type === 'indoor' ? '室内' : loc.type === 'outdoor' ? '室外' : loc.type === 'studio' ? '摄影棚' : '自然外景'}</p>
            ${loc.address ? `<p style="font-size:11px;">${loc.address}</p>` : ''}
        </div>
    `).join('');

    // 点击查看详情
    list.querySelectorAll('.location-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = parseInt(card.dataset.id);
            const loc = state.locations.find(l => l.id === id);
            if (loc) showLocationDetail(loc);
        });
    });
}

function showLocationDetail(loc) {
    const panel = document.querySelector('.location-detail-panel');
    panel.innerHTML = `
        <h3>场地详情</h3>
        <div class="analysis-card" style="margin-top:16px;">
            <h4>${loc.name}</h4>
            <p>类型：${loc.type === 'indoor' ? '室内' : loc.type === 'outdoor' ? '室外' : loc.type === 'studio' ? '摄影棚' : '自然外景'}</p>
            ${loc.address ? `<p>地址：${loc.address}</p>` : ''}
            ${loc.notes ? `<p>备注：${loc.notes}</p>` : ''}
        </div>
        <button class="btn-secondary" style="margin-top:16px;" onclick="deleteLocation(${loc.id})">删除此场地</button>
    `;
}

function deleteLocation(id) {
    state.locations = state.locations.filter(l => l.id !== id);
    renderLocations();
    document.querySelector('.location-detail-panel').innerHTML = `
        <div class="ai-recommendation">
            <h3>🤖 AI 场地推荐</h3>
            <p>基于剧本场景，AI 将推荐合适的拍摄场地</p>
            <button class="btn-primary" id="ai-recommend-btn">获取推荐</button>
        </div>`;
    document.getElementById('ai-recommend-btn').addEventListener('click', aiRecommendLocation);
    saveToLocalStorage();
}

async function aiRecommendLocation() {
    addAIMessage('🤖 AI 正在分析剧本场景，推荐合适场地...');
    await sleep(1200);

    const panel = document.querySelector('.location-detail-panel');
    const recommendations = generateLocationRecommendations();

    panel.innerHTML = `
        <h3>🤖 AI 场地推荐</h3>
        <div style="margin-top:16px;">
            ${recommendations.map(r => `
                <div class="analysis-card" style="margin-bottom:12px;">
                    <h4>${r.name}</h4>
                    <p>匹配度：${'⭐'.repeat(r.rating)}</p>
                    <p>${r.reason}</p>
                    <button class="btn-small" style="margin-top:8px;" onclick="addRecommendedLocation('${r.name}', '${r.type}')">添加到场地列表</button>
                </div>
            `).join('')}
        </div>
    `;

    addAIMessage('✅ 场地推荐完成！点击"添加"可将推荐场地加入你的场地列表。');
}

function generateLocationRecommendations() {
    const scenes = state.scenes;
    const recommendations = [];

    const locationMap = {};
    scenes.forEach(s => {
        const loc = s.location || '未指定';
        if (!locationMap[loc]) locationMap[loc] = 0;
        locationMap[loc]++;
    });

    Object.entries(locationMap).forEach(([loc, count]) => {
        if (loc === '未指定') return;
        recommendations.push({
            name: loc,
            type: s?.type || 'indoor',
            rating: Math.min(5, Math.ceil(count / 2)),
            reason: `剧本中出现 ${count} 次，建议优先踏勘并确认拍摄许可。`
        });
    });

    if (recommendations.length === 0) {
        recommendations.push({
            name: '城市公园',
            type: 'outdoor',
            rating: 4,
            reason: '适合多种外景拍摄，建议作为备选场地。'
        }, {
            name: '现代办公室',
            type: 'indoor',
            rating: 3,
            reason: '适合职场场景，建议联系共享办公空间。'
        });
    }

    return recommendations;
}

function addRecommendedLocation(name, type) {
    const location = {
        id: Date.now(),
        name,
        type: type === '室内' ? 'indoor' : type === '室外' ? 'outdoor' : type,
        address: '',
        notes: 'AI 推荐场地'
    };

    state.locations.push(location);
    renderLocations();
    saveToLocalStorage();
    addAIMessage(`✅ 场地"${name}"已添加到场地列表！`);
}

// ===== 剧组管理 =====
function initCrew() {
    document.querySelectorAll('.crew-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.crew-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            state.currentCrewType = tab.dataset.crew;
            document.getElementById('crew-list-title').textContent =
                state.currentCrewType === 'actors' ? '演员列表' : '工作人员列表';
            renderCrewList();
        });
    });

    document.getElementById('add-crew-btn').addEventListener('click', () => {
        document.getElementById('crew-form').style.display = 'block';
        clearCrewForm();
    });

    document.getElementById('save-crew-btn').addEventListener('click', saveCrew);
    document.getElementById('cancel-crew-btn').addEventListener('click', () => {
        document.getElementById('crew-form').style.display = 'none';
    });
}

function clearCrewForm() {
    ['crew-name', 'crew-role', 'crew-contact', 'crew-schedule'].forEach(id => {
        document.getElementById(id).value = '';
    });
}

function saveCrew() {
    const name = document.getElementById('crew-name').value.trim();
    if (!name) {
        alert('请输入姓名');
        return;
    }

    const person = {
        id: Date.now(),
        name,
        role: document.getElementById('crew-role').value.trim(),
        contact: document.getElementById('crew-contact').value.trim(),
        schedule: document.getElementById('crew-schedule').value.trim()
    };

    state.crewList[state.currentCrewType].push(person);
    renderCrewList();
    document.getElementById('crew-form').style.display = 'none';
    saveToLocalStorage();

    addAIMessage(`✅ "${name}" 已添加到${state.currentCrewType === 'actors' ? '演员' : '工作人员'}列表！`);
}

function renderCrewList() {
    const list = document.getElementById('crew-list');
    const people = state.crewList[state.currentCrewType];

    if (people.length === 0) {
        list.innerHTML = '<div class="crew-card empty"><p>暂无人员，点击添加</p></div>';
        return;
    }

    list.innerHTML = people.map(p => `
        <div class="crew-card" data-id="${p.id}">
            <h4>${p.name}</h4>
            <div class="crew-role">${p.role || '未设置'}</div>
            ${p.contact ? `<div class="crew-contact">${p.contact}</div>` : ''}
        </div>
    `).join('');

    list.querySelectorAll('.crew-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = parseInt(card.dataset.id);
            const person = state.crewList[state.currentCrewType].find(p => p.id === id);
            if (person) showCrewDetail(person);
        });
    });
}

function showCrewDetail(person) {
    const panel = document.querySelector('.crew-detail-panel');
    panel.innerHTML = `
        <h3>人员详情</h3>
        <div class="analysis-card" style="margin-top:16px;">
            <h4>${person.name}</h4>
            <p>角色/职位：${person.role || '未设置'}</p>
            ${person.contact ? `<p>联系方式：${person.contact}</p>` : ''}
            ${person.schedule ? `<p>档期备注：${person.schedule}</p>` : ''}
        </div>
        <button class="btn-secondary" style="margin-top:16px;" onclick="deleteCrew(${person.id})">删除此人</button>
    `;
}

function deleteCrew(id) {
    state.crewList[state.currentCrewType] =
        state.crewList[state.currentCrewType].filter(p => p.id !== id);
    renderCrewList();
    document.querySelector('.crew-detail-panel').innerHTML = `
        <div class="crew-form" id="crew-form" style="display:none;">
            <!-- 表单内容 -->
        </div>
        <div style="color:var(--text-muted);text-align:center;padding:40px;">
            <p>选择左侧人员查看详情</p>
        </div>
    `;
    saveToLocalStorage();
}

// ===== AI 聊天 =====
function initAIChat() {
    document.getElementById('send-chat-btn').addEventListener('click', sendChat);
    document.getElementById('ai-chat-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendChat();
        }
    });
}

function sendChat() {
    const input = document.getElementById('ai-chat-input');
    const message = input.value.trim();
    if (!message) return;

    addUserMessage(message);
    input.value = '';

    // AI 回复
    setTimeout(() => {
        const reply = generateAIReply(message);
        addAIMessage(reply);
    }, 800);
}

function addUserMessage(text) {
    const chat = document.getElementById('ai-chat');
    const msg = document.createElement('div');
    msg.className = 'chat-message user-message';
    msg.innerHTML = `<p>${escapeHtml(text)}</p>`;
    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
}

function addAIMessage(text) {
    const chat = document.getElementById('ai-chat');
    const msg = document.createElement('div');
    msg.className = 'chat-message ai-message';
    msg.innerHTML = `<p>${text.replace(/\n/g, '<br>')}</p>`;
    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
}

function generateAIReply(message) {
    const lower = message.toLowerCase();

    // 简单的关键词回复逻辑
    if (lower.includes('剧本') || lower.includes('脚本')) {
        return '关于剧本分析：你可以粘贴剧本内容到"剧本分析"模块，AI 会自动识别场景、角色、场地等信息。你也可以点击"示例模板"快速体验。';
    }
    if (lower.includes('分镜') || lower.includes('镜头')) {
        return '关于分镜生成：先分析剧本，然后在"分镜生成"模块选择场景和镜头数量，AI 会自动生成专业分镜脚本，包括景别、运镜、角度等。';
    }
    if (lower.includes('故事板') || lower.includes('草图')) {
        return '关于故事板：生成分镜后，可以在"故事板"模块生成视觉故事板。支持铅笔草图、专业故事板等多种风格。';
    }
    if (lower.includes('计划') || lower.includes('日程') || lower.includes('拍摄安排')) {
        return '关于拍摄计划：在"拍摄计划"模块，设置开始日期和天数，AI 会根据场景自动生成优化的拍摄日程，支持按场地、演员档期等策略优化。';
    }
    if (lower.includes('场地') || lower.includes('取景')) {
        return '关于场地管理：在"场地管理"模块可以添加、管理拍摄场地。AI 还能根据剧本场景推荐合适的场地哦！';
    }
    if (lower.includes('演员') || lower.includes('剧组') || lower.includes('工作人员')) {
        return '关于剧组管理：在"剧组管理"模块可以添加演员和工作人员信息，包括角色、联系方式、档期等。';
    }
    if (lower.includes('你好') || lower.includes('hi') || lower.includes('hello')) {
        return '你好！我是你的 AI 影视拍摄助手。有什么可以帮你的吗？你可以问我关于剧本分析、分镜生成、拍摄计划等问题。';
    }

    return '这是一个很好的问题！你可以尝试使用上方的功能模块：剧本分析、分镜生成、故事板、拍摄计划、场地管理、剧组管理。每个模块都有 AI 辅助功能，帮你更高效地完成拍摄准备。';
}

// ===== 侧边栏 =====
function initSidebar() {
    document.getElementById('sidebar-toggle').addEventListener('click', () => {
        const sidebar = document.getElementById('ai-sidebar');
        sidebar.classList.toggle('collapsed');
        const btn = document.getElementById('sidebar-toggle');
        btn.textContent = sidebar.classList.contains('collapsed') ? '▶' : '◀';
    });
}

// ===== 工具函数 =====
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== 页面加载完成提示 =====
console.log('🎬 影视拍摄 AI 智能助手已启动');
console.log('功能模块：剧本分析 | 分镜生成 | 故事板 | 拍摄计划 | 场地管理 | 剧组管理');
