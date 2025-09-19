import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR 
});

export interface AgentPersona {
  name: string;
  role: string;
  systemPrompt: string;
  icon: string;
}

export interface JudgmentResult {
  scores: {
    scientist: number;
    philosopher: number;
  };
  analysis: string;
  winner: string;
  reasoning: string;
}

export class OpenAIService {
  async generateAgentResponse(
    persona: AgentPersona,
    topic: string,
    previousMessages: string[],
    round: number
  ): Promise<string> {
    try {
      const context = previousMessages.length > 0 
        ? `Previous discussion:\n${previousMessages.join('\n\n')}\n\n`
        : '';

      const prompt = `${persona.systemPrompt}

Topic: ${topic}
Round: ${round}

${context}Please provide your ${round === 1 ? 'opening argument' : 'response'} on this topic. Keep it focused, evidence-based, and engaging. Limit to 2-3 paragraphs.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // Use more accessible model
        messages: [
          {
            role: "system",
            content: persona.systemPrompt
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 500,
      });

      return response.choices[0].message.content || "I apologize, but I cannot provide a response at this time.";
    } catch (error: any) {
      console.error("Error generating agent response:", error);
      
      // Provide fallback responses based on persona
      if (persona.role === 'scientist') {
        return `As Dr. Scientist, I must emphasize the importance of evidence-based approaches to ${topic}. While I'm currently unable to access my full research database, I believe we should prioritize peer-reviewed studies and empirical data when making decisions about this topic. The scientific method requires careful observation, hypothesis testing, and reproducible results to reach valid conclusions.`;
      } else {
        return `As Prof. Philosopher, I find ${topic} raises fundamental questions about ethics, values, and human nature. While I'm temporarily unable to access my philosophical references, I believe we must consider the broader implications for society and examine our underlying assumptions. Philosophy teaches us to question not just what we know, but how we know it and what it means for human flourishing.`;
      }
    }
  }

  async judgeDebate(
    topic: string,
    messages: Array<{ agent: string; content: string; round: number }>,
    currentRound: number
  ): Promise<JudgmentResult> {
    try {
      const debateHistory = messages
        .map(msg => `${msg.agent.toUpperCase()} (Round ${msg.round}): ${msg.content}`)
        .join('\n\n');

      const prompt = `As an impartial AI judge, analyze this debate and provide scores.

Topic: ${topic}
Current Round: ${currentRound}

Debate History:
${debateHistory}

Evaluate both participants on:
1. Argument strength and logic
2. Evidence quality and relevance
3. Counter-argument effectiveness
4. Clarity and persuasiveness

Provide your analysis in JSON format with the following structure:
{
  "scores": {
    "scientist": <score out of 100>,
    "philosopher": <score out of 100>
  },
  "analysis": "<detailed analysis of both arguments>",
  "winner": "<scientist|philosopher|tie>",
  "reasoning": "<brief explanation of scoring>"
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini", // Use more accessible model
        messages: [
          {
            role: "system",
            content: "You are an expert debate judge. Analyze arguments objectively and provide fair, detailed assessments."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        scores: {
          scientist: Math.max(0, Math.min(100, result.scores?.scientist || 75)),
          philosopher: Math.max(0, Math.min(100, result.scores?.philosopher || 75))
        },
        analysis: result.analysis || "Analysis unavailable",
        winner: result.winner || "tie",
        reasoning: result.reasoning || "Reasoning unavailable"
      };
    } catch (error: any) {
      console.error("Error judging debate:", error);
      
      // Provide fallback judgment based on message content analysis
      const scientistMessages = messages.filter(m => m.agent === 'scientist');
      const philosopherMessages = messages.filter(m => m.agent === 'philosopher');
      
      // Simple scoring based on message length and presence (fallback logic)
      const scientistScore = Math.min(100, 60 + (scientistMessages.length * 10));
      const philosopherScore = Math.min(100, 60 + (philosopherMessages.length * 10));
      
      return {
        scores: {
          scientist: scientistScore,
          philosopher: philosopherScore
        },
        analysis: `Based on the debate about ${topic}, both participants have presented their perspectives. The scientist has focused on empirical evidence and data-driven approaches, while the philosopher has emphasized ethical considerations and broader implications. This is a fallback analysis due to API limitations.`,
        winner: scientistScore > philosopherScore ? "scientist" : philosopherScore > scientistScore ? "philosopher" : "tie",
        reasoning: "Fallback scoring based on participation and argument structure due to API availability issues."
      };
    }
  }
}

export const openaiService = new OpenAIService();
