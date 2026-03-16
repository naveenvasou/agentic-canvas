import { aiService } from './api';

export const generateAgentResponse = async (
  prompt: string,
  context: string,
  currentArtifact: string,
  workspaceId: string
): Promise<{ text: string; suggestedArtifact?: string }> => {
  try {
    // Call the backend AI endpoint
    // We combine context and artifact into the 'context' field for simplicity
    const fullContext = `
CONTEXT:
${context}

CURRENT ARTIFACT:
${currentArtifact}
    `;

    const response = await aiService.generate(prompt, fullContext, workspaceId);
    const responseText = response.content || "I'm having trouble thinking right now.";

    // Parse for artifact updates (keeping same logic as before)
    const artifactMatch = responseText.match(/```artifact_update([\s\S]*?)```/);
    let suggestedArtifact = undefined;
    let cleanText = responseText;

    if (artifactMatch) {
      suggestedArtifact = artifactMatch[1].trim();
      // Remove the code block from the chat message to keep it clean
      cleanText = responseText.replace(/```artifact_update[\s\S]*?```/, '').trim();
    }

    return {
      text: cleanText,
      suggestedArtifact
    };

  } catch (error) {
    console.error("Backend AI Error:", error);
    return { text: "Sorry, I encountered an error connecting to the agent backend (Make sure FastAPI is running)." };
  }
};