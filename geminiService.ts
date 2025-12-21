
import { GoogleGenAI, Type } from "@google/genai";
import { Borrower, ActionLog } from "./types";

// Safety check for process.env in browser environments
const apiKey = typeof process !== 'undefined' && process.env ? process.env.API_KEY : '';
const ai = new GoogleGenAI({ apiKey });

export async function getCollectionStrategy(borrower: Borrower, logs: ActionLog[]) {
  const prompt = `
    Analyze this borrower's collection case for "Milan Lending Corporation".
    
    BORROWER PROFILE:
    - Name: ${borrower.fullName}
    - Status: ${borrower.status}
    - Total Loan: $${borrower.totalLoan}
    - Outstanding Balance: $${borrower.outstandingBalance}
    - Last Payment: ${borrower.lastPaymentDate || 'Never'}
    - Days in current status: ${borrower.daysInStatus}
    
    ACTION HISTORY:
    ${logs.map(log => `- [${log.createdAt}] ${log.actionType}: ${log.notes}`).join('\n')}
    
    TASK:
    1. Summarize the risk level.
    2. Suggest the next best legal or psychological tactic.
    3. Draft a short, professional "Firm Reminder" message template suitable for their current status.
    
    Return the response in a structured JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, description: "Low, Medium, High, or Critical" },
            riskAnalysis: { type: Type.STRING },
            suggestedTactic: { type: Type.STRING },
            messageTemplate: { type: Type.STRING },
          },
          required: ["riskLevel", "riskAnalysis", "suggestedTactic", "messageTemplate"],
        }
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Strategy Error:", error);
    return null;
  }
}
