export default async (req) => {
  try {
    if (req.method !== "POST") {
      return json(405, { error: "Method Not Allowed" });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return json(500, { error: "Missing OPENAI_API_KEY in Netlify env vars" });
    }

    const body = JSON.parse(req.body || "{}");

    const {
      scene,
      abilityScore,
      warmthScore,
      consistencyScore,
      fatigueSource,
      recognitionPreference,
      adjustmentPreference,
      actionReadiness,
    } = body;

    // 基础校验
    if (
      !isFiniteNumber(abilityScore) ||
      !isFiniteNumber(warmthScore) ||
      !isFiniteNumber(consistencyScore)
    ) {
      return json(400, {
        error:
          "Scores must be numbers: abilityScore, warmthScore, consistencyScore",
      });
    }

    const system = `
你是一名健身教练职业发展分析师，专注于“职业信赖关系”的行为信号呈现。
你只基于数据做分析，不进行人格评判、不做心理诊断、不使用情绪化措辞。
你输出的建议必须是：具体、可执行、可在门店日常完成的行为级动作。
`.trim();

    const user = `
教练信任信号数据如下：

- 首次接触场景：${scene || "未填写"}
- 能力信号得分：${abilityScore}
- 温度信号得分：${warmthScore}
- 一致性信号得分：${consistencyScore}

补充信息：
- 容易产生疲惫的情况：${fatigueSource || "未填写"}
- 教练更希望被认可的方向：${recognitionPreference || "未填写"}
- 优先想调整的方向：${adjustmentPreference || "未填写"}
- 行动准备度：${actionReadiness || "未填写"}

请基于以上数据完成以下输出（必须严格按 JSON 输出，且只输出 JSON）：

{
  "summary": "2–3 句话，描述当前三类信任信号的分布特点，只描述结构与呈现方式，不评价高低好坏。",
  "strength": "1 句话，指出当前最明显的一类信任信号，并描述它通常带来的正面作用。",
  "watchout": "1–2 句话，结合信任信号分布与疲惫来源，描述一种可能的长期消耗风险，用假设性语言，不下结论。",
  "one_action": "给出 1 条最值得优先尝试的行为级调整建议，必须具体可执行，能在门店日常完成。",
  "plan_7": ["7 条，每天 1 个动作，每条 15–30 字，围绕 one_action 展开，不做解释。"]
}

额外约束：
- 不使用“应该”“必须”“不足”“问题”等词
- 不做横向比较
- 不预测结果，只描述可能性
- 不引用模型名称，不解释框架
`.trim();

    // OpenAI Responses API
    const resp = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-5.2",
        input: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        text: { verbosity: "low" },
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return json(500, { error: "OpenAI API error", details: errText });
    }

    const data = await resp.json();
    const raw = data.output_text || "";

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      // 兜底：保证前端不会崩
      parsed = {
        summary: raw.slice(0, 240),
        strength: "",
        watchout: "",
        one_action: "",
        plan_7: [],
      };
    }

    return json(200, {
      summary: safeStr(parsed.summary),
      strength: safeStr(parsed.strength),
      watchout: safeStr(parsed.watchout),
      one_action: safeStr(parsed.one_action),
      plan_7: Array.isArray(parsed.plan_7) ? parsed.plan_7.map(safeStr) : [],
    });
  } catch (e) {
    return json(500, { error: "Server error", details: String(e) });
  }
};

function json(statusCode, obj) {
  return new Response(JSON.stringify(obj), {
    status: statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function isFiniteNumber(v) {
  return typeof v === "number" && Number.isFinite(v);
}

function safeStr(v) {
  if (v == null) return "";
  return String(v).trim();
}

