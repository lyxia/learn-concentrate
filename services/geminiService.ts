import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const getTaskEncouragement = async (taskName: string): Promise<string> => {
  if (!apiKey) return "你能行的！专注积累成功。";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a supportive, cheerful coach for a 4th grade student with ADHD. 
      The student is about to start a task: "${taskName}". 
      Give a very short (1 sentence), fun, and motivating encouragement in Simplified Chinese. 
      Use emojis.`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "让我们一起种出奇迹！🌱";
  }
};

export const getCompletionRewardMessage = async (totalMinutes: number, taskName: string): Promise<string> => {
  if (!apiKey) return `太棒了，完成了 ${taskName}！`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a cheerful garden spirit. The student just focused for ${totalMinutes} minutes on "${taskName}".
      Write a short, celebratory message (max 20 words) in Simplified Chinese praising their specific effort. Mention how their focus garden is thriving.`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "哇！你的专注让花园开得真美！🌸";
  }
};

export const suggestBreakdown = async (taskName: string): Promise<string[]> => {
    if (!apiKey) return ["开始第一部分", "开始第二部分"];
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Break down the homework task "${taskName}" into 2-3 very small, manageable steps for a 4th grader. Return only the steps as a JSON array of strings. The steps must be in Simplified Chinese.`,
            config: {
                responseMimeType: "application/json"
            }
        });
        const text = response.text.trim();
        // Simple cleanup if MD block is returned despite JSON config (safety)
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '');
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Gemini breakdown error", error);
        return [];
    }
}