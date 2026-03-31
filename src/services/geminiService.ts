import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getTrafficPrediction(location: string, congestionLevel: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `As a traffic analyst for Kerala, predict the traffic trend for ${location} given current congestion is ${congestionLevel}. 
  Provide a forecast in 2-3 sentences including probability for the next 2 hours. 
  Format: "Forecast: [Prediction]. Estimated congestion probability at [Time]: [High/Medium/Low]."`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text;
  } catch (error) {
    console.error("Gemini prediction error:", error);
    return "Forecast: Traffic data currently unavailable. Estimated congestion probability: Medium.";
  }
}

export async function getBusStatusSummary(route: string, currentStop: string, delay: number, eta: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `Generate a structured status summary for a Kerala bus (KSRTC).
  Route: ${route}
  Current Stop: ${currentStop}
  Status: ${delay} minutes ${delay > 0 ? 'Late' : 'Early/On Time'}
  ETA: ${eta}
  Format: "Route [Number] ([Operator]): Currently at [Stop]. Status: [X] minutes [Late/On Time]. ETA: [Destination]."`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text;
  } catch (error) {
    console.error("Gemini bus status error:", error);
    return `Route ${route}: Currently at ${currentStop}. Status: ${delay} minutes Late. ETA: ${eta}.`;
  }
}
