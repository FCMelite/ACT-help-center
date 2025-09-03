import { GoogleGenAI, Type } from "@google/genai";
import { HelpCenterData, Article } from '../types';

// This function uses a structured prompt to get JSON data from the Gemini API.
export const getHelpCenterData = async (): Promise<HelpCenterData> => {
  // Ensure you have your API_KEY set in your environment variables
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are an expert content creator for a cryptocurrency trading platform's help center. The platform is named 'Altcoin Trader'.
    Your task is to generate a comprehensive set of help articles based on the typical categories for such a platform.
    Please generate content for these 6 categories: Getting Started, Deposits, Withdrawals, Trading, Security, and General.
    The content should be plausible, helpful, and written in a clear, professional tone. Use paragraphs, bullet points, and bold text for clarity in the content.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            categories: {
              type: Type.ARRAY,
              description: "An array of help center categories.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "The name of the category (e.g., 'Getting Started')."
                  },
                  description: {
                    type: Type.STRING,
                    description: "A short, one-sentence description of the category."
                  },
                  articles: {
                    type: Type.ARRAY,
                    description: "A list of articles within this category.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: {
                          type: Type.STRING,
                          description: "The title of the help article."
                        },
                        content: {
                          type: Type.STRING,
                          description: "The full content of the help article in markdown format."
                        }
                      },
                      required: ["title", "content"]
                    }
                  }
                },
                required: ["name", "description", "articles"]
              }
            }
          },
          required: ["categories"]
        }
      }
    });

    const jsonText = response.text.trim();
    const parsedData: HelpCenterData = JSON.parse(jsonText);
    return parsedData;

  } catch (error) {
    console.error("Error fetching or parsing help center data from Gemini API:", error);
    throw new Error("Failed to communicate with the generative AI service.");
  }
};

const stripHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
}

export const getRelatedArticles = async (
  currentArticle: { title: string; content: string },
  allOtherArticles: Array<{ id: string; title: string }>
): Promise<string[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }
  if (allOtherArticles.length === 0) {
    return [];
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const plainTextContent = stripHtml(currentArticle.content);

  const prompt = `
    You are an intelligent assistant for a help center. Your task is to find the most relevant related articles.
    
    This is the article the user is currently writing:
    Title: "${currentArticle.title}"
    Content: "${plainTextContent.substring(0, 1000)}..."
    
    Here is a list of all other available articles:
    ${allOtherArticles.map(a => `- ID: "${a.id}", Title: "${a.title}"`).join('\n')}
    
    Based on the content of the current article, please identify up to 3 of the most relevant articles from the list.
    Return only the IDs of the articles you select.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            relatedArticleIds: {
              type: Type.ARRAY,
              description: "An array of article IDs that are most relevant to the provided article content.",
              items: { type: Type.STRING }
            }
          },
          required: ["relatedArticleIds"]
        }
      }
    });

    const jsonText = response.text.trim();
    const parsedResult = JSON.parse(jsonText);
    
    if (parsedResult && Array.isArray(parsedResult.relatedArticleIds)) {
      return parsedResult.relatedArticleIds;
    }
    
    return [];

  } catch (error) {
    console.error("Error fetching related articles from Gemini API:", error);
    throw new Error("Failed to generate AI suggestions.");
  }
};