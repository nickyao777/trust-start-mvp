/* =========================
   TOPGUN Day 1｜信任起点画像
   - 25 题问卷
   - 计分：能力/温度/一致性
   - 雷达图 + 结果文案
   - AI 分析（Netlify Function）
========================= */

/** 题库说明
 * 每题 3 个选项（A/B/C），大多数题有 score，用于三类信任信号计分
 * 少数 meta 题（Q22-25）不计分，只用于 AI 分析与行动建议个性化
 */
const QUESTIONS = [
  // 1–2 场景校准
  {
    group: "场景校准",
    text: "你通常在首次接触中，主导时间大约是：",
    options: [
      { key: "A", label: "我说得比较多", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "我听和说差不多", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "对方说得更多", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "场景校准",
    text: "首次接触通常持续多久：",
    options: [
      { key: "A", label: "10 分钟以内", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "10–20 分钟", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "20 分钟以上", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },

  // 3–7 进入方式
  {
    group: "进入方式",
    text: "你走近会员时，最常做的第一件事是：",
    options: [
      { key: "A", label: "主动打招呼并说明接下来要做什么", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "先观察对方状态，再决定开口", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "先询问对方今天的感受或情况", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "进入方式",
    text: "你开口的第一句话，通常更接近：",
    options: [
      { key: "A", label: "今天我们主要练 ××", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "我先简单了解一下你的情况", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "你最近训练感觉怎么样", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "进入方式",
    text: "当会员表达需求时，你更常：",
    options: [
      { key: "A", label: "立刻给出专业建议", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "先确认我理解得是否准确", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "先表示我理解对方的感受", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "进入方式",
    text: "你是否会提前说明流程或节奏：",
    options: [
      { key: "A", label: "会，且比较清晰", score: { ability: 0, warmth: 0, consistency: 2 } },
      { key: "B", label: "视情况而定", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "很少说明", score: { ability: 0, warmth: 0, consistency: 0 } },
    ],
  },
  {
    group: "进入方式",
    text: "当对方沉默或犹豫时，你通常：",
    options: [
      { key: "A", label: "主动继续讲解", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "给对方一些时间", score: { ability: 0, warmth: 1, consistency: 0 } },
      { key: "C", label: "询问是否哪里不清楚", score: { ability: 0, warmth: 0, consistency: 1 } },
    ],
  },

  // 8–13 专业呈现
  {
    group: "专业呈现",
    text: "你解释训练内容时，更常：",
    options: [
      { key: "A", label: "讲清楚原理和逻辑", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "讲关键点即可", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "边做边看对方反应调整", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "专业呈现",
    text: "当会员听不太懂时，你通常：",
    options: [
      { key: "A", label: "换一种专业说法", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "用更简单的方式说明", score: { ability: 0, warmth: 1, consistency: 0 } },
      { key: "C", label: "直接让对方先体验", score: { ability: 0, warmth: 0, consistency: 1 } },
    ],
  },
  {
    group: "专业呈现",
    text: "你在训练中更常强调：",
    options: [
      { key: "A", label: "技术与标准", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "安全与稳定", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "感受与体验", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "专业呈现",
    text: "面对不确定情况，你更常：",
    options: [
      { key: "A", label: "给出明确判断", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "说明需要观察后再决定", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "询问对方感受作为参考", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "专业呈现",
    text: "你是否会在训练中重复强调同一要点：",
    options: [
      { key: "A", label: "会，多次确认", score: { ability: 0, warmth: 0, consistency: 2 } },
      { key: "B", label: "只在关键时刻强调", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "很少重复", score: { ability: 0, warmth: 0, consistency: 0 } },
    ],
  },
  {
    group: "专业呈现",
    text: "你更在意会员是否：",
    options: [
      { key: "A", label: "动作做得标准", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "按计划持续训练", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "训练时感受舒服", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },

  // 14–20 结束与跟进
  {
    group: "结束与跟进",
    text: "结束接触时，你通常会：",
    options: [
      { key: "A", label: "总结今天的专业重点", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "说明接下来的安排", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "询问对方的整体感受", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "结束与跟进",
    text: "对下一步的说明，你更常：",
    options: [
      { key: "A", label: "明确给出建议", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "给出选择空间", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "等对方主动询问", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "结束与跟进",
    text: "你是否会确认对方是否理解你的建议：",
    options: [
      { key: "A", label: "基本都会", score: { ability: 0, warmth: 0, consistency: 2 } },
      { key: "B", label: "偶尔会", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "很少会", score: { ability: 0, warmth: 0, consistency: 0 } },
    ],
  },
  {
    group: "结束与跟进",
    text: "你在结束时是否会给对方明确的时间预期：",
    options: [
      { key: "A", label: "会", score: { ability: 0, warmth: 0, consistency: 2 } },
      { key: "B", label: "视情况", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "不太会", score: { ability: 0, warmth: 0, consistency: 0 } },
    ],
  },
  {
    group: "结束与跟进",
    text: "对方提出疑问时，你通常：",
    options: [
      { key: "A", label: "直接回答", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "先确认问题背景", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "先稳定对方情绪", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "结束与跟进",
    text: "结束后，你更常留下：",
    options: [
      { key: "A", label: "专业建议", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "明确下一步", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "一句关心或提醒", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },
  {
    group: "结束与跟进",
    text: "当会员没有按约定执行时，你更常：",
    options: [
      { key: "A", label: "指出偏差并给出纠正方法", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "先确认原因，再重新约定", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "先稳定情绪，再谈执行", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },

  // 21 自我校准（计分）
  {
    group: "自我校准",
    text: "首次接触后，你通常感觉：",
    options: [
      { key: "A", label: "专业输出多", score: { ability: 1, warmth: 0, consistency: 0 } },
      { key: "B", label: "流程比较清楚", score: { ability: 0, warmth: 0, consistency: 1 } },
      { key: "C", label: "情绪消耗较多", score: { ability: 0, warmth: 1, consistency: 0 } },
    ],
  },

  // 22–25 meta（不计分，供 AI）
  {
    group: "自我校准",
    meta: true,
    id: "fatigue",
    text: "你更容易因为哪类情况感到疲惫：",
    options: [
      { key: "A", label: "反复解释专业" },
      { key: "B", label: "反复确认流程" },
      { key: "C", label: "反复照顾情绪" },
    ],
  },
  {
    group: "自我校准",
    meta: true,
    id: "recognition",
    text: "你更希望在首次接触中被认可的是：",
    options: [
      { key: "A", label: "专业能力" },
      { key: "B", label: "稳定可靠" },
      { key: "C", label: "亲和耐心" },
    ],
  },
  {
    group: "自我校准",
    meta: true,
    id: "adjust",
    text: "如果只能优先调整一件事，你更想：",
    options: [
      { key: "A", label: "表达更聚焦专业" },
      { key: "B", label: "行动更有结构" },
      { key: "C", label: "关系更自然" },
    ],
  },
  {
    group: "自我校准",
    meta: true,
    id: "readiness",
    text: "未来 7 天，你对“刻意调整一个行为”的态度是：",
    options: [
      { key: "A", label: "愿意" },
      { key: "B", label: "可以尝试" },
      { key: "C", label: "暂时不确定" },
    ],
  },
];

/* =========================
   状态
========================= */
let idx = 0;
let answers = new Array(QUESTIONS.length).fill(null);
let meta = { fatigue: "", recognition: "", adjust: "", readiness: "" };
let scene = "体验课";

/* =========================
   DOM
========================= */
const intro = document.getElementById("intro");
const quiz = document.getElementById("quiz");
const result = document.getElementById("result");

const sceneSelect = document.getElementById("sceneSelect");
const startBtn = document.getElementById("startBtn");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const groupTitle = document.getElementById("groupTitle");
const qIndex = document.getElementById("qIndex");
const questionBox = document.getElementById("questionBox");
const progressBar = document.getElementById("progressBar");

const abilityScoreEl = document.getElementById("abilityScore");
const warmthScoreEl = document.getElementById("warmthScore");
const consistencyScoreEl = document.getElementById("consistencyScore");

const summaryTextEl = document.getElementById("summaryText");
const oneActionEl = document.getElementById("oneAction");
const plan7El = document.getElementById("plan7");

const restartBtn = document.getElementById("restartBtn");
const aiBtn = document.getElementById("aiBtn");
const copyBtn = document.getElementById("copyBtn");

const radarCanvas = document.getElementById("radar");
const ctx = radarCanvas.getContext("2d");

/* =========================
   事件
========================= */
startBtn.addEventListener("click", () => {
  scene = sceneSelect.value || "体验课";
  idx = 0;
  answers = new Array(QUESTIONS.length).fill(null);
  meta = { fatigue: "", recognition: "", adjust: "", readiness: "" };

  intro.classList.add("hidden");
  result.classList.add("hidden");
  quiz.classList.remove("hidden");

  renderQuestion();
});

prevBtn.addEventListener("click", () => {
  if (idx > 0) idx--;
  renderQuestion();
});

nextBtn.addEventListener("click", () => {
  if (answers[idx] == null) {
    alert("请选择一个选项。");
    return;
  }
  if (idx < QUESTIONS.length - 1) {
    idx++;
    renderQuestion();
  } else {
    showResult();
  }
});

restartBtn.addEventListener("click", () => {
  // 回到开始页
  quiz.classList.add("hidden");
  result.classList.add("hidden");
  intro.classList.remove("hidden");
  progressBar.style.width = "0%";
});

copyBtn.addEventListener("click", async () => {
  try {
    const txt = buildCopyText();
    await navigator.clipboard.writeText(txt);
    alert("已复制到剪贴板。");
  } catch (e) {
    alert("复制失败，请手动选择文本复制。");
  }
});

aiBtn.addEventListener("click", async () => {
  await runAIAnalysis();
});

/* =========================
   渲染题目
========================= */
function renderQuestion() {
  const q = QUESTIONS[idx];

  groupTitle.textContent = q.group;
  qIndex.textContent = `第 ${idx + 1} / ${QUESTIONS.length} 题`;

  const pct = Math.round((idx / QUESTIONS.length) * 100);
  progressBar.style.width = `${pct}%`;

  questionBox.innerHTML = "";

  const h = document.createElement("h3");
  h.textContent = q.text;
  questionBox.appendChild(h);

  q.options.forEach((opt) => {
    const label = document.createElement("label");
    label.className = "option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "q";
    input.value = opt.key;
    input.checked = answers[idx] === opt.key;

    input.addEventListener("change", () => {
      answers[idx] = opt.key;
      if (q.meta && q.id) meta[q.id] = opt.label;
    });

    const text = document.createElement("div");
    text.textContent = `${opt.key}. ${opt.label}`;

    label.appendChild(input);
    label.appendChild(text);

    questionBox.appendChild(label);
  });

  prevBtn.disabled = idx === 0;
  nextBtn.textContent = idx === QUESTIONS.length - 1 ? "查看结果" : "下一题";
}

/* =========================
   计分
========================= */
function calcScores() {
  let a = 0, w = 0, c = 0;

  QUESTIONS.forEach((q, i) => {
    const selected = answers[i];
    if (!selected) return;

    const opt = q.options.find((o) => o.key === selected);
    if (!opt || !opt.score) return;

    a += opt.score.ability || 0;
    w += opt.score.warmth || 0;
    c += opt.score.consistency || 0;
  });

  return { a, w, c };
}

/* =========================
   生成本地报告（不依赖 AI）
========================= */
function buildLocalReport(scores) {
  const { a, w, c } = scores;

  const arr = [
    { k: "能力信号", v: a },
    { k: "温度信号", v: w },
    { k: "一致性信号", v: c },
  ].sort((x, y) => y.v - x.v);

  const lead = arr[0].k;
  const second = arr[1].k;

  const summary =
    `你在「${scene}」场景中，信任起点更偏向【${lead}】。\n` +
    `同时，你的第二优势更接近【${second}】，它会影响会员对你“是否愿意继续配合”的判断。`;

  // 最低项决定优先调整方向（行为级，不评价）
  const minVal = Math.min(a, w, c);
  let oneAction = "";
  if (minVal === c) {
    oneAction = "在结束前用一句话说明下一步安排，并确认对方是否理解。";
  } else if (minVal === w) {
    oneAction = "在给建议前先复述对方的目标或当前状态，让对方感觉信息被接住。";
  } else {
    oneAction = "在开场用一句话明确今天要解决的训练目标，让对方感到方向清晰。";
  }

  const plan7 = [
    `第1天：在「${scene}」结束前完成一次“下一步说明/确认”。`,
    "第2天：在给建议前先做一次简短复述。",
    "第3天：把开场第一句话固定为“先确认目标/状态”。",
    "第4天：把结束语固定为“下一步安排 + 时间预期”。",
    "第5天：在关键节点先让对方体验，再补一句关键点。",
    "第6天：请同事观察一次你的开场与结束，并给一句反馈。",
    "第7天：复盘一周，只保留一个最有效的小动作继续做。",
  ];

  return { summary, oneAction, plan7 };
}

/* =========================
   结果页展示
========================= */
function showResult() {
  const scores = calcScores();

  abilityScoreEl.textContent = String(scores.a);
  warmthScoreEl.textContent = String(scores.w);
  consistencyScoreEl.textContent = String(scores.c);

  const rep = buildLocalReport(scores);

  summaryTextEl.textContent = rep.summary;
  oneActionEl.textContent = rep.oneAction;

  plan7El.innerHTML = "";
  rep.plan7.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    plan7El.appendChild(li);
  });

  drawRadar(scores);

  quiz.classList.add("hidden");
  result.classList.remove("hidden");
  progressBar.style.width = "100%";
}

/* =========================
   雷达图（无第三方库）
========================= */
function drawRadar({ a, w, c }) {
  ctx.clearRect(0, 0, radarCanvas.width, radarCanvas.height);

  const cx = 210;
  const cy = 160;
  const r = 110;

  const vals = [a, w, c];
  const maxVal = Math.max(1, ...vals);

  const labels = ["能力", "温度", "一致性"];
  const angles = [
    -Math.PI / 2,
    -Math.PI / 2 + (2 * Math.PI) / 3,
    -Math.PI / 2 + (4 * Math.PI) / 3,
  ];

  // 网格
  ctx.strokeStyle = "#d1d5db";
  ctx.lineWidth = 1;
  for (let k = 1; k <= 4; k++) {
    const rr = (r * k) / 4;
    ctx.beginPath();
    angles.forEach((ang, i) => {
      const x = cx + rr * Math.cos(ang);
      const y = cy + rr * Math.sin(ang);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  }

  // 轴线与标签
  ctx.fillStyle = "#111827";
  ctx.font = "14px sans-serif";
  angles.forEach((ang, i) => {
    const x = cx + r * Math.cos(ang);
    const y = cy + r * Math.sin(ang);

    ctx.strokeStyle = "#e5e7eb";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();

    const tx = x + Math.cos(ang) * 10;
    const ty = y + Math.sin(ang) * 10;
    ctx.fillText(labels[i], tx, ty);
  });

  // 数据多边形
  const pts = vals.map((v, i) => {
    const rr = r * (v / maxVal);
    return {
      x: cx + rr * Math.cos(angles[i]),
      y: cy + rr * Math.sin(angles[i]),
    };
  });

  ctx.fillStyle = "rgba(15,118,110,0.20)";
  ctx.strokeStyle = "rgba(15,118,110,0.90)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  pts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/* =========================
   AI 分析（调用 Netlify Function）
   - 本地打开 file:// 时不会成功（因为没有 Functions）
   - 部署到 Netlify 后才会成功
========================= */
async function runAIAnalysis() {
  // 只允许在结果页点击后运行
  aiBtn.disabled = true;
  const oldText = aiBtn.textContent;
  aiBtn.textContent = "生成中...";

  try {
    const scores = calcScores();

    const payload = {
      scene,
      abilityScore: scores.a,
      warmthScore: scores.w,
      consistencyScore: scores.c,
      fatigueSource: meta.fatigue || "",
      recognitionPreference: meta.recognition || "",
      adjustmentPreference: meta.adjust || "",
      actionReadiness: meta.readiness || "",
    };

    const resp = await fetch("/.netlify/functions/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await resp.json().catch(() => ({}));

    if (!resp.ok) {
      const msg = data?.error ? `${data.error}` : "AI 分析失败";
      throw new Error(msg);
    }

    // summary / strength / watchout 合并展示
    const parts = [data.summary, data.strength, data.watchout].filter(Boolean);
    if (parts.length) summaryTextEl.textContent = parts.join("\n");

    if (data.one_action) oneActionEl.textContent = data.one_action;

    if (Array.isArray(data.plan_7) && data.plan_7.length) {
      plan7El.innerHTML = "";
      data.plan_7.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        plan7El.appendChild(li);
      });
    }
  } catch (e) {
    // 本地 file:// 打开时通常会失败，这是正常的
    alert(String(e));
  } finally {
    aiBtn.disabled = false;
    aiBtn.textContent = oldText;
  }
}

/* =========================
   复制结果文本
========================= */
function buildCopyText() {
  const a = abilityScoreEl.textContent;
  const w = warmthScoreEl.textContent;
  const c = consistencyScoreEl.textContent;

  const summary = summaryTextEl.textContent || "";
  const action = oneActionEl.textContent || "";

  const plan = Array.from(plan7El.querySelectorAll("li"))
    .map((li) => `- ${li.textContent}`)
    .join("\n");

  return `TOPGUN Day 1｜信任起点画像
场景：${scene}

得分：
- 能力信号：${a}
- 温度信号：${w}
- 一致性信号：${c}

画像报告：
${summary}

优先调整：
${action}

7 天游标行动：
${plan}
`;
}

