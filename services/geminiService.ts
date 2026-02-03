
import { GoogleGenAI, Type } from "@google/genai";
import { ReviewResult, ReviewScores, ReviewDetails } from "../types";
import { 
  WEIGHT_MUSIC, 
  WEIGHT_TECH, 
  WEIGHT_FUSION, 
  WEIGHT_CREATIVE, 
  WEIGHT_ART,
  GEMINI_MODEL 
} from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const reviewSchema = {
  type: Type.OBJECT,
  properties: {
    scores: {
      type: Type.OBJECT,
      properties: {
        music: { type: Type.NUMBER, description: "音乐与文本创作得分 (0-100)" },
        tech: { type: Type.NUMBER, description: "AIGC 技术应用得分 (0-100)" },
        fusion: { type: Type.NUMBER, description: "视听融合度得分 (0-100)" },
        creative: { type: Type.NUMBER, description: "叙事、创意表现得分 (0-100)" },
        art: { type: Type.NUMBER, description: "美术风格与视觉语言得分 (0-100)" },
      },
      required: ["music", "tech", "fusion", "creative", "art"],
    },
    descriptions: {
      type: Type.OBJECT,
      properties: {
        musicDesc: { type: Type.STRING, description: "音乐评估：涵盖词作文学性、作曲编曲美学、格律与人声质量。" },
        techDesc: { type: Type.STRING, description: "技术评估：涵盖时空一致性、动作可控性、工作流复杂度。" },
        fusionDesc: { type: Type.STRING, description: "融合评估：涵盖节奏精准对位、语义视觉化映射。" },
        creativeDesc: { type: Type.STRING, description: "创意评估：涵盖概念与想象力、叙事完整度。" },
        artDesc: { type: Type.STRING, description: "美术评估：涵盖美术风格独特性、光影构图与艺术美感。" },
        overallSuggestion: { type: Type.STRING, description: "综合专业评审建议 (约200字)，需包含未来优化建议。" },
      },
      required: ["musicDesc", "techDesc", "fusionDesc", "creativeDesc", "artDesc", "overallSuggestion"],
    }
  },
  required: ["scores", "descriptions"],
};

export const analyzeVideo = async (file: File): Promise<ReviewResult> => {
  const base64Data = await fileToBase64(file);
  
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: file.type,
            data: base64Data,
          },
        },
        {
          text: `你是一位专业 AIGC MV 竞赛评审助手。请严格按照以下【最新官方评分标准】对上传的视频作品进行多维度量化分析与评价：

1. 音乐与文本创作 (25%) - 权重 S1：
   - 词作选题与文学性 (40分)：选题是否有独特社会洞察（如：职业叙事、时间哲学）；词作意象是否精准，拒绝 AI 废话。
   - 作曲编曲美学 (40分)：旋律的记忆点与情感张力；编曲丰富度；动态段落（Verse/Chorus）对比。
   - 格律与人声质量 (20分)：词曲重音匹配度；人声生成的呼吸感与音质清晰度。

2. AIGC 技术应用 (25%) - 权重 S2：
   - 时空一致性 (Consistency) (40分)：核心指标为角色面部、服装、关键物件及场景风格在全片中的稳定性。
   - 动作可控性 (Control) (30分)：运镜（Pan/Zoom）设计感；人物动作设计与物理逻辑的契合度。
   - 工作流复杂度 (30分)：是否协同多模型（如：图形模型 + 视频模型 + 功能型模型调整及后期修复）；复杂长镜头的处理水平。

3. 视听融合度 (10%) - 权重 S3：
   - 节奏精准对位 (50分)：剪辑点、镜头运动频率与音乐 Bpm/鼓点的瞬时对齐精度。
   - 语义视觉化映射 (50分)：画面是否通过隐喻或直接表达，升华了歌词的意境；视觉对音乐情感的补偿能力。

4. 叙事、创意表现 (15%) - 权重 S4：
   - 概念与想象力 (50分)：利用 AI 实现了实拍无法企及的超现实构思；创意概念是否足够新颖独特。
   - 叙事 (50分)：叙事表达完整，有效传递歌曲所表达的意境，综合运用视听技术达成完整叙事表达。

5. 美术风格与视觉语言 (15%) - 权重 S5：
   - 美术风格与视觉语言 (100分)：美术风格是否独特新颖，生成画面光影运用是否独具一格，画面构图与虚实关系是否具备美感与艺术性。

【输出要求】：
- 语言：必须使用专业、严谨的简体中文。
- 评分风格：严禁给出平庸分，必须体现专业评审的敏锐度。
- 总分逻辑：总分 = (S1 * 25%) + (S2 * 25%) + (S3 * 10%) + (S4 * 15%) + (S5 * 15%)。
- 评审建议：应包含针对具体工作流（如模型组合、后期修复）的实操性改进建议。
- 格式：严格以 JSON 格式返回。`,
        },
      ],
    },
    config: {
      thinkingConfig: { thinkingBudget: 24576 },
      responseMimeType: "application/json",
      responseSchema: reviewSchema,
    },
  });

  const data = JSON.parse(response.text || "{}");
  const scores: ReviewScores = data.scores;
  const desc: ReviewDetails = data.descriptions;

  const totalScore = (
    scores.music * WEIGHT_MUSIC +
    scores.tech * WEIGHT_TECH +
    scores.fusion * WEIGHT_FUSION +
    scores.creative * WEIGHT_CREATIVE +
    scores.art * WEIGHT_ART
  );

  return {
    id: crypto.randomUUID(),
    fileName: file.name,
    scores,
    totalScore: parseFloat(totalScore.toFixed(2)),
    details: desc,
    timestamp: Date.now(),
  };
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(",")[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};
