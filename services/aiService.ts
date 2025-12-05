import { GoogleGenAI, Type } from "@google/genai";
import { ContentRequest, CampaignRequest, CampaignStrategyResult, AgentConfig } from "../types";

// Ensure API Key is present
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key-for-build' });

// Helper to sanitize markdown response
const cleanResponse = (text: string | undefined): string => {
  if (!text) return "No response generated.";
  return text;
};

// New function to validate a custom API key with robust error handling
export const validateAgentConnection = async (customApiKey: string): Promise<{ valid: boolean; error?: string }> => {
  try {
    const customAi = new GoogleGenAI({ apiKey: customApiKey });
    // Attempt a lightweight generation to validate the key
    await customAi.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'ping',
    });
    return { valid: true };
  } catch (error: any) {
    console.error("API Key Validation Failed:", error);
    
    let errorMessage = "Connection failed. Please check your network.";
    const errString = error.toString();

    if (errString.includes('400') || errString.includes('INVALID_ARGUMENT')) {
      errorMessage = "Invalid API Key format. Please check the key.";
    } else if (errString.includes('403') || errString.includes('PERMISSION_DENIED')) {
      errorMessage = "Access denied. The API key may lack permissions or billing.";
    } else if (errString.includes('404') || errString.includes('NOT_FOUND')) {
      errorMessage = "Model not found. The key might be invalid for this model.";
    } else if (errString.includes('429') || errString.includes('RESOURCE_EXHAUSTED')) {
      errorMessage = "Quota exceeded. Check your plan limits.";
    } else if (error.message) {
      errorMessage = error.message;
    }

    return { valid: false, error: errorMessage };
  }
};

export const generateMarketingContent = async (req: ContentRequest): Promise<string> => {
  try {
    const prompt = `
      You are an expert digital marketer and copywriter for SAR Platform.
      Generate content for the following request:
      - Platform: ${req.platform}
      - Topic: ${req.topic}
      - Target Audience: ${req.audience}
      - Tone: ${req.tone}
      - Desired Length: ${req.length}
      - Include Emojis: ${req.includeEmojis}
      - Include Hashtags: ${req.includeHashtags}

      Platform Specific Instructions:
      - Facebook: Engaging, community-focused, encourage comments/shares.
      - Instagram: Visual-first, include a suggested image description in [brackets], heavy on aesthetic spacing.
      - WhatsApp/Messenger: Conversational, direct, personal, short paragraphs, clear Call to Action (CTA).

      Ensure the output is formatted correctly for the specific platform.
      Return only the content, no conversational filler.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    return cleanResponse(response.text);
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "Error generating content. Please check your API key and try again.";
  }
};

export const generateCampaignStrategy = async (req: CampaignRequest): Promise<CampaignStrategyResult | null> => {
  try {
    const prompt = `
      Create a comprehensive digital marketing campaign strategy.
      - Product/Brand: ${req.productName}
      - Primary Goal: ${req.goal}
      - Budget: ${req.budget}
      - Target Audience: ${req.targetAudience}

      Output a JSON object containing:
      1. 'content': A comprehensive markdown string containing the strategy slogan, detailed channel tactics, and 3 ad concepts. Use markdown headers (#, ##, ###) for structure.
      2. 'metrics': An array of 4 projected KPIs (e.g. Estimated Reach, ROI, Conversions, CTR) suitable for this budget and goal. Each object must have 'label', 'value', and 'trend' (e.g. '+15%').
      3. 'allocation': An array of budget allocation by channel, where each object has 'channel' (string) and 'percentage' (number 0-100).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING },
            metrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  value: { type: Type.STRING },
                  trend: { type: Type.STRING }
                }
              }
            },
            allocation: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  channel: { type: Type.STRING },
                  percentage: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as CampaignStrategyResult;
    }
    return null;
  } catch (error) {
    console.error("AI Strategy Error:", error);
    return null;
  }
};

export const generateAgentConfiguration = async (description: string): Promise<Partial<AgentConfig> | null> => {
  try {
    const prompt = `
      You are an expert AI Architect. Design a configuration for an autonomous AI agent based on this user request: "${description}".
      
      Return a JSON object with:
      - name: A cool, professional name for the agent (e.g., "Sentinel-X", "DataForge").
      - role: A short functional title (e.g., "DevOps Specialist", "Lead Nurturer").
      - description: A 1-sentence summary of its purpose.
      - accessLevel: One of ["admin", "editor", "viewer"] based on the sensitivity of tasks.
      - capabilities: An array of strings representing high-level features (e.g., ["Web Search", "Code Execution", "Data Analysis", "Email Integration"]).
      - permissions: An array of specific RBAC permission strings (e.g., ["read:database", "write:logs", "execute:script", "read:user_data"]).
      - systemInstruction: A detailed, professional system prompt (instruction) that defines the agent's persona, boundaries, and operational logic. It should be at least 3 sentences long.
      - provider: One of ["google", "openai", "anthropic", "mistral", "hybrid"]. Suggest "hybrid" if the task requires both speed and complex reasoning.
      - modelId: Suggest a specific model ID (e.g., 'gemini-2.5-flash', 'gpt-4o', 'claude-3-opus', 'hybrid-router-v1').
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            role: { type: Type.STRING },
            description: { type: Type.STRING },
            accessLevel: { type: Type.STRING },
            capabilities: { type: Type.ARRAY, items: { type: Type.STRING } },
            permissions: { type: Type.ARRAY, items: { type: Type.STRING } },
            systemInstruction: { type: Type.STRING },
            provider: { type: Type.STRING },
            modelId: { type: Type.STRING },
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Partial<AgentConfig>;
    }
    return null;
  } catch (error) {
    console.error("Agent Gen Error:", error);
    return null;
  }
};

export const getChatResponse = async (message: string, history: {role: string, parts: {text: string}[]}[]): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      history: history,
      config: {
        systemInstruction: "You are the SAR Assistant, a helpful, witty, and professional digital marketing assistant for SAR Industries Network. You help users with analytics interpretation, seo tips, and marketing advice.",
      }
    });

    const result = await chat.sendMessage({ message });
    return cleanResponse(result.text);
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting to the neural network right now.";
  }
};