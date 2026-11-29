const D = window.SS_DATA;

// ---------- 本地进度 ----------
const store = {
  get ans() { try { return JSON.parse(localStorage.getItem('ss_ans') || '{}'); } catch (e) { return {}; } },
  set ans(v) { localStorage.setItem('ss_ans', JSON.stringify(v)); },
  get wrong() { try { return JSON.parse(localStorage.getItem('ss_wrong') || '[]'); } catch (e) { return []; } },
  set wrong(v) { localStorage.setItem('ss_wrong', JSON.stringify(v)); }
};

let currentFilter = 'all';
let searchText = '';

// ---------- 知识讲解内容 ----------
const KNOWLEDGE = [
  {
    title: '1. 信号分类与基本运算',
    points: [
      '连续信号：定义域连续，幅值既可连续也可离散；离散信号：定义域离散，幅值同样既可连续也可离散。',
      '周期信号：按固定周期重复；连续正弦恒为周期信号；正弦序列 sin(ωn) 仅当 2π/ω 为整数时才是周期序列。',
      '能量信号总能量有限有界；功率信号平均功率有限有界。',
      '信号基本运算：反转（反褶）t → −t；平移 x(t−a) 右移、x(t+a) 左移；尺度变换 x(at) 压缩/展宽。',
      '欧拉公式：e^{jωt} = cos(ωt) + j sin(ωt)。',
      '调制解调基于乘法；通信延时、雷达探测基于时间平移。'
    ],
    formulas: ['反转：x(t) → x(−t)', '右移：x(t) → x(t−a)', '尺度：x(t) → x(at)', '欧拉：e^{jωt}=cos(ωt)+j sin(ωt)'],
    tags: ['单选 1–11', '判断 1–12']
  },
  {
    title: '2. 典型信号：阶跃、冲激、单位脉冲序列',
    points: [
      '单位阶跃 u(t)：t<0 为 0，t>0 为 1；t=0 处跳变。',
      '单位冲激 δ(t)：t≠0 时为 0；t=0 处幅度无穷大；单位冲激强度（面积）为 1。',
      '单位脉冲序列 δ(n)：n=0 时值为 1，其余为 0。',
      '冲激筛选性质：x(t)δ(t−t0) = x(t0)δ(t−t0)；x(t)δ(t)=x(0)δ(t)。',
      '复合冲激 δ(t²+3t+2) = δ(t+2)+δ(t+1)，在多项式根处各出现一根冲激。'
    ],
    formulas: ['u(t): t<0→0, t>0→1', 'δ(t): 强度=1, t≠0 为 0', 'x(t)δ(t−t0)=x(t0)δ(t−t0)'],
    tags: ['单选 12–30', '判断 13–22']
  },
  {
    title: '3. 系统与响应：零输入 / 零状态 / 卷积',
    points: [
      '线性系统满足叠加性与齐次性：y=2x 为线性；y=2x+3 含常数项，为非线性。',
      '零输入响应：输入激励全为零，仅由初始状态引起；只含齐次项，不含特解项。',
      '零状态响应：初始状态全为零，仅由外部激励引起。',
      '自由响应 = 微分方程齐次解；强迫响应 = 微分方程特解（形式由激励决定）。',
      '冲激响应 h(t)：δ(t) 激励下的零状态响应；阶跃响应 g(t)：u(t) 激励下的零状态响应；h(t)=g′(t)。',
      '零状态响应 y(t)=x(t)*h(t)（卷积）；子系统串联：h=h1*h2（卷积）；并联：h=h1+h2（相加）。',
      '卷积满足交换律、结合律、分配律；卷积结果时移量等于各信号时移量之和。'
    ],
    formulas: ['y_zs = x(t) * h(t)', '串联: h = h1 * h2', '并联: h = h1 + h2', 'h(t) = g′(t)'],
    tags: ['单选 15,17,18,21,27,28,31–43', '判断 13–22']
  },
  {
    title: '4. 傅里叶级数与正交函数集',
    points: [
      '奇函数不含余弦分量：a_n = 0；偶函数不含正弦分量：b_n = 0。',
      '两函数正交：在区间上乘积积分（内积）为 0。',
      '帕斯瓦尔定理：时域能量 = 频域能量（非周期）；周期信号总功率 = 直流 + 基波 + 各次谐波平均功率之和。',
      '周期矩形脉冲：脉冲宽度不变、周期 T 越大，谱线间隔 2π/T 越小，谱线越密集。',
      '周期信号频谱离散，谱线位于基波频率整数倍 nω0 处；谐波振幅总体随次数升高而衰减。'
    ],
    formulas: ['正交: ∫x1(t)x2(t)dt = 0', '奇函数: a_n=0', '偶函数: b_n=0', '周期谱线间隔 = 2π/T'],
    tags: ['单选 44–50', '判断 23–33']
  },
  {
    title: '5. 傅里叶变换、抽样定理与失真',
    points: [
      '时域卷积定理：x1*x2 ↔ X1(jΩ)·X2(jΩ)，时域卷积对应频域乘积。',
      '常用变换对：δ(t) ↔ 1；e^{−at}u(t) ↔ 1/(a+jΩ)；u(t) ↔ πδ(Ω)+1/(jΩ)。',
      '基本性质：线性；尺度 x(at) ↔ (1/|a|)X(jΩ/a)；时移 x(t−a) ↔ X(jΩ)e^{−jΩa}；微分 x′(t) ↔ jΩX(jΩ)。',
      '奈奎斯特抽样定理：fs ≥ 2fm；抽样频率不足会发生频谱混叠；恢复原信号使用低通滤波器。',
      '非线性失真会产生原信号没有的新频率分量；幅频特性为常数、相频特性为过原点直线时为无失真系统。'
    ],
    formulas: ['fs ≥ 2fm', 'δ(t) ↔ 1', 'e^{−at}u(t) ↔ 1/(a+jΩ)', '时域卷积 ↔ 频域乘积'],
    tags: ['单选 51–58', '判断 34–37']
  },
  {
    title: '6. 拉普拉斯变换、零点极点与系统函数 H(s)',
    points: [
      '零点：使 X(s)=0（分子为零）；极点：使 X(s)→∞（分母为零）。收敛域必须连通（半平面或带状），不含极点。',
      '常用变换对：u(t) ↔ 1/s；δ(t) ↔ 1；e^{−at}u(t) ↔ 1/(a+s)。',
      '极点位置与时域响应：负实极点 → 指数衰减；正实极点 → 指数增长；极点在原点 → 幅度恒定不变。',
      '系统函数 H(s)=Yzs(s)/X(s)；只由微分方程系数、系统结构和内部参数决定，与激励、初始状态无关。',
      '初值定理：x(0+) = lim(s→∞) sX(s)；反变换先做部分分式分解，再逐项套用基本变换对。'
    ],
    formulas: ['H(s) = Yzs(s)/X(s)', 'u(t) ↔ 1/s', 'δ(t) ↔ 1', 'x(0+)=lim sX(s)'],
    tags: ['单选 59–65', '判断 38–48', '简答 19–27']
  }
];

// ---------- 工具 ----------
const $ = (sel) => document.querySelector(sel);
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

function questionBank() {
  return [
    ...D.choice.map((q, i) => ({ ...q, key: 'c' + i, type: 'choice' })),
    ...D.judge.map((q, i) => ({ ...q, key: 'j' + i, type: 'judge' })),
    ...D.short.map((q, i) => ({ ...q, key: 's' + i, type: 'short' }))
  ];
}

function isObjective(type) { return type === 'choice' || type === 'judge'; }

function checkCorrect(item, selected) {
  if (item.type === 'choice') return selected === item.ans;
  if (item.type === 'judge') return selected === item.ans;
  return null; // 简答不判分
}

// ---------- 导航 ----------
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    $('#view-' + view).classList.remove('hidden');
    if (view === 'wrong') renderWrong();
    if (view === 'extra') renderExtra();
    if (view === 'home') renderHome();
  });
});

// ---------- 首页 ----------
function renderHome() {
  const cards = [
    { title: '单选题', count: D.choice.length, desc: '信号运算、典型信号、卷积、变换概念' },
    { title: '判断题', count: D.judge.length, desc: '周期、线性、正交、收敛域、极点结论辨析' },
    { title: '简答题', count: D.short.length, desc: '特征根解齐次解、卷积时移、变换对、抽样频率、零极点' },
    { title: '扩展题', count: D.extra.length, desc: '自编巩固题，覆盖考纲重点结论' }
  ];
  const wrap = $('#homeCards');
  wrap.innerHTML = '';
  cards.forEach(c => {
    const card = el('div', 'card');
    card.innerHTML = `<h3>${c.title}（${c.count}）</h3><p>${c.desc}</p>`;
    wrap.appendChild(card);
  });
  renderStats();
}

// ---------- 知识页 ----------
function renderKnowledge() {
  const wrap = $('#view-knowledge');
  wrap.innerHTML = '';
  KNOWLEDGE.forEach(k => {
    const block = el('div', 'know-block');
    const pts = k.points.map(p => `<li>${p}</li>`).join('');
    const fx = k.formulas.map(f => `<span class="formula">${f}</span>`).join(' ');
    const tags = k.tags.map(t => `<span class="mini-tag">${t}</span>`).join(' ');
    block.innerHTML = `<h2>${k.title}</h2><ul>${pts}</ul><div class="tag-row">${fx}</div><div class="tag-row">${tags}</div>`;
    wrap.appendChild(block);
  });
}

// ---------- 题卡渲染 ----------
function renderCard(item, opts = { showAnswer: false }) {
  const card = el('div', 'q-card');
  const typeLabel = item.type === 'choice' ? '单选' : item.type === 'judge' ? '判断' : '简答';
  const head = el('div', 'q-head');
  head.innerHTML = `<span class="q-type ${item.type}">${typeLabel}</span><span class="q-stem">${item.q}</span>`;
  card.appendChild(head);

  const stored = store.ans[item.key];
  const answered = stored !== undefined;

  if (item.type === 'choice') {
    const box = el('div', 'opts');
    item.opts.forEach((opt, idx) => {
      const o = el('button', 'opt' + (answered ? ' disabled' : ''));
      o.innerHTML = `<span class="opt-label">${'ABCD'[idx]}</span><span>${opt}</span>`;
      if (answered) {
        if (idx === item.ans) o.classList.add('correct');
        if (stored === idx && idx !== item.ans) o.classList.add('wrong');
      }
      o.addEventListener('click', () => {
        if (answered) return;
        const ans = { ...store.ans, [item.key]: idx };
        store.ans = ans;
        updateWrong(item, idx);
        renderPractice();
      });
      box.appendChild(o);
    });
    card.appendChild(box);
  } else if (item.type === 'judge') {
    const box = el('div', 'opts');
    const judgeOpts = [{ label: '对', val: true }, { label: '错', val: false }];
    judgeOpts.forEach((jo, idx) => {
      const o = el('button', 'opt' + (answered ? ' disabled' : ''));
      o.innerHTML = `<span class="opt-label">${'AB'[idx]}</span><span>${jo.label}</span>`;
      if (answered) {
        if (jo.val === item.ans) o.classList.add('correct');
        if (stored === jo.val && jo.val !== item.ans) o.classList.add('wrong');
      }
      o.addEventListener('click', () => {
        if (answered) return;
        const ans = { ...store.ans, [item.key]: jo.val };
        store.ans = ans;
        updateWrong(item, jo.val);
        renderPractice();
      });
      box.appendChild(o);
    });
    card.appendChild(box);
  } else {
    const btn = el('button', 'toggle-ans', '查看参考答案与解析');
    const panel = el('div', 'ans-panel');
    panel.innerHTML = `<div><b>参考答案：</b>${item.ans}</div>${item.exp ? `<div style="margin-top:8px"><b>解析：</b>${item.exp}</div>` : ''}`;
    btn.addEventListener('click', () => {
      panel.classList.toggle('show');
      btn.textContent = panel.classList.contains('show') ? '收起参考答案' : '查看参考答案与解析';
    });
    card.appendChild(btn);
    card.appendChild(panel);
  }

  if (isObjective(item.type)) {
    const ex = el('div', 'explain' + (answered ? ' show' : ''));
    ex.textContent = item.exp || '';
    card.appendChild(ex);
  }
  return card;
}

function updateWrong(item, selected) {
  const correct = checkCorrect(item, selected);
  let wrong = [...store.wrong];
  if (correct === false) {
    if (!wrong.includes(item.key)) wrong.push(item.key);
  } else {
    wrong = wrong.filter(k => k !== item.key);
  }
  store.wrong = wrong;
}

// ---------- 题库练习 ----------
function filteredBank() {
  let bank = questionBank();
  if (currentFilter !== 'all') bank = bank.filter(q => q.type === currentFilter);
  if (searchText) bank = bank.filter(q => q.q.toLowerCase().includes(searchText));
  return bank;
}

function renderPractice() {
  const wrap = $('#practiceList');
  wrap.innerHTML = '';
  const bank = filteredBank();
  if (!bank.length) { wrap.appendChild(el('div', 'empty', '没有匹配的题目')); return; }
  bank.forEach(item => wrap.appendChild(renderCard(item)));
  renderStats();
}

$('#practiceChips').addEventListener('click', e => {
  const chip = e.target.closest('.chip'); if (!chip) return;
  document.querySelectorAll('#practiceChips .chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentFilter = chip.dataset.filter;
  renderPractice();
});
$('#searchBox').addEventListener('input', e => {
  searchText = e.target.value.trim().toLowerCase();
  renderPractice();
});

// ---------- 扩展题 ----------
function renderExtra() {
  const wrap = $('#extraList');
  wrap.innerHTML = '';
  D.extra.forEach(item => {
    const wrapped = { ...item, key: 'e' + D.extra.indexOf(item) };
    wrap.appendChild(renderCard(wrapped));
  });
  renderStats();
}

// ---------- 错题 ----------
function renderWrong() {
  const wrap = $('#wrongList');
  wrap.innerHTML = '';
  const wrongKeys = store.wrong;
  if (!wrongKeys.length) { wrap.appendChild(el('div', 'empty', '当前没有错题，继续保持')); renderStats(); return; }
  const bank = questionBank();
  wrongKeys.forEach(key => {
    const item = bank.find(q => q.key === key);
    if (item) wrap.appendChild(renderCard(item));
  });
  renderStats();
}

$('#clearWrong').addEventListener('click', () => {
  store.wrong = [];
  renderWrong();
});

// ---------- 统计 ----------
function renderStats() {
  const bank = questionBank();
  const objective = bank.filter(q => isObjective(q.type));
  const answered = objective.filter(q => store.ans[q.key] !== undefined).length;
  let correct = 0;
  objective.forEach(q => {
    const s = store.ans[q.key];
    if (s !== undefined && checkCorrect(q, s)) correct++;
  });
  const box = $('#sideStats');
  box.innerHTML = `客观题总数：${objective.length}<br>已作答：${answered}<br>答对：${correct}<br>错题数：${store.wrong.length}`;
}

// ---------- 倒计时 ----------
function tickCountdown() {
  const target = new Date(D.examDate).getTime();
  const now = Date.now();
  let diff = target - now;
  const elc = $('#countdown');
  if (diff <= 0) { elc.textContent = '考试已开始，加油！'; return; }
  const d = Math.floor(diff / 86400000); diff -= d * 86400000;
  const h = Math.floor(diff / 3600000); diff -= h * 3600000;
  const m = Math.floor(diff / 60000); diff -= m * 60000;
  const s = Math.floor(diff / 1000);
  elc.textContent = `距考试：${d} 天 ${h} 时 ${m} 分 ${s} 秒`;
}

renderHome();
renderKnowledge();
renderPractice();
tickCountdown();
setInterval(tickCountdown, 1000);
