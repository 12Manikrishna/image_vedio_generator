import { GoogleGenAI } from "@google/genai";
import { AspectRatio, Resolution } from "../types";

// Helper to get a fresh client instance (important for Veo key selection)
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Edit an image using Gemini 2.5 Flash Image ("Nano banana")
 */
export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const ai = getAiClient();
  
  // Specific model requested for editing/nano banana features
  const model = 'gemini-2.5-flash-image';

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      // Note: responseMimeType/Schema not supported for nano banana image generation
    });

    // Extract image from response
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini Image Edit Error:", error);
    throw error;
  }
};

/**
 * Generate a new image from text using Gemini 2.5 Flash Image
 */
export const generateImageWithGemini = async (
  prompt: string
): Promise<string> => {
  const ai = getAiClient();
  const model = 'gemini-2.5-flash-image';

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }],
      },
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    throw error;
  }
};

/**
 * Generate a video using Veo 3.1
 */
export const generateVideoWithVeo = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
  resolution: Resolution = '1080p',
  aspectRatio: AspectRatio = '16:9'
): Promise<string> => {
  const ai = getAiClient();
  const model = 'veo-3.1-fast-generate-preview';

  try {
    console.log("Starting video generation...");
    let operation = await ai.models.generateVideos({
      model,
      prompt: prompt || "Animate this scene naturally",
      image: {
        imageBytes: base64Image,
        mimeType: mimeType,
      },
      config: {
        numberOfVideos: 1,
        resolution,
        aspectRatio,
      },
    });

    console.log("Operation created", operation);

    // Polling loop
    while (!operation.done) {
      console.log("Waiting for video generation...");
      await new Promise((resolve) => setTimeout(resolve, 5000)); // Poll every 5 seconds (Veo is fast, but better safe)
      operation = await ai.operations.getVideosOperation({ operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) {
      throw new Error("Video generation completed but no URI returned.");
    }

    // Proxy fetch to get the actual blob/url usable in browser
    // Crucial: Append API key to the download link
    const videoResponse = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);

  } catch (error) {
    console.error("Veo Video Gen Error:", error);
    throw error;
  }
};

/**
 * Check and request API Key for Veo
 */
export const ensureApiKeySelected = async (): Promise<boolean> => {
  const win = window as any;
  if (typeof win.aistudio?.hasSelectedApiKey === 'function') {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey && typeof win.aistudio.openSelectKey === 'function') {
        try {
            await win.aistudio.openSelectKey();
            // Assume success after dialog interaction as per guidelines
            return true;
        } catch (e) {
            console.error("Error selecting key:", e);
            return false;
        }
    }
    return hasKey;
  }
  // Fallback for dev environments without the special window object, assuming env var exists
  return !!process.env.API_KEY;
};