// Claude API service for summarizing research paper abstracts
const CLAUDE_API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY || '';
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

export async function summarizePaperAbstract(abstract: string): Promise<string> {
  try {
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 150,
        messages: [
          {
            role: 'user',
            content: `Summarize this research paper abstract in exactly 3 concise sentences. Output only the summary, no reasoning or thinking:\n\n${abstract}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Claude API error:', response.status, errorData);
      throw new Error(`Claude API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.content && data.content[0] && data.content[0].text) {
      const summary = data.content[0].text.trim();
      
      // Split into sentences
      const sentences = summary
        .split(/(?<=[.!?])\s+/)
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 10);
      
      // Return up to 3 sentences
      if (sentences.length > 0) {
        return sentences.slice(0, 3).join(' ');
      }
      
      return summary;
    }

    console.error('Unexpected Claude response structure:', data);
    throw new Error('Unexpected response format from Claude API');
  } catch (error) {
    console.error('Error summarizing abstract with Claude:', error);
    // Return first 3 sentences of original abstract as fallback
    const sentences = abstract.match(/[^.!?]+[.!?]+/g) || [abstract];
    return sentences.slice(0, 3).join(' ').trim();
  }
}

// Batch summarize multiple abstracts (with rate limiting consideration)
export async function summarizeMultiplePapers(
  abstracts: string[],
  delayMs: number = 500
): Promise<string[]> {
  const summaries: string[] = [];
  
  for (let i = 0; i < abstracts.length; i++) {
    try {
      const summary = await summarizePaperAbstract(abstracts[i]);
      summaries.push(summary);
      
      // Add delay between requests to avoid rate limiting
      if (i < abstracts.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    } catch (error) {
      console.error(`Error summarizing abstract ${i}:`, error);
      // Use fallback for failed summaries
      const sentences = abstracts[i].match(/[^.!?]+[.!?]+/g) || [abstracts[i]];
      summaries.push(sentences.slice(0, 3).join(' ').trim());
    }
  }
  
  return summaries;
}