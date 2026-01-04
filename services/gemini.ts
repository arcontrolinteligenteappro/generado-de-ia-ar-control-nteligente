
import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";
import { decode, decodeAudioData, audioBufferToWav, applyReverb } from "./audioUtils";

/**
 * Service to handle all Gemini and Veo operations
 */
export const GeminiService = {
  /**
   * Generates speech (Audio) from text
   */
  async generateSpeech(text: string, voice: string = 'Kore', instruction: string = '', reverbMix: number = 0): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const fullPrompt = instruction ? `${instruction}: ${text}` : `Generate high quality audio for: ${text}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: fullPrompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data returned from API");

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    let audioBuffer = await decodeAudioData(decode(base64Audio), audioContext, 24000, 1);
    
    // Apply Reverb if requested
    if (reverbMix > 0) {
      audioBuffer = await applyReverb(audioBuffer, reverbMix);
    }

    const wavBlob = await audioBufferToWav(audioBuffer);
    return URL.createObjectURL(wavBlob);
  },

  /**
   * Generates an image, optionally using a face reference
   */
  async generateImage(prompt: string, referenceImageBase64?: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const parts: any[] = [{ text: prompt }];
    
    if (referenceImageBase64) {
      parts.push({
        inlineData: {
          data: referenceImageBase64.split(',')[1],
          mimeType: 'image/jpeg'
        }
      });
    }

    const response = await ai.models.generateContent({
      model: referenceImageBase64 ? 'gemini-2.5-flash-image' : 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  },

  /**
   * Generates a video using Veo model
   */
  async generateVideo(prompt: string, faceImageBase64?: string, onProgress?: (msg: string) => void): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    onProgress?.("Initializing video generation...");
    
    const payload: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    };

    if (faceImageBase64) {
      payload.image = {
        imageBytes: faceImageBase64.split(',')[1],
        mimeType: 'image/jpeg'
      };
    }

    let operation = await ai.models.generateVideos(payload);

    const messages = [
      "Breathing life into your pixels...",
      "Simulating light and shadows...",
      "Orchestrating the frame sequence...",
      "Finalizing artistic details...",
      "Almost there, polishing the result..."
    ];
    let msgIdx = 0;

    while (!operation.done) {
      onProgress?.(messages[msgIdx % messages.length]);
      msgIdx++;
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed or no URI returned");

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);
  }
};
