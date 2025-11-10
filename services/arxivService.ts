// This service fetches AI research papers from the arXiv API
// arXiv API documentation: https://info.arxiv.org/help/api/user-manual.html

import { Paper } from '../types/Paper';
import { summarizePaperAbstract } from './claudeService';

const ARXIV_API_BASE = 'http://export.arxiv.org/api/query';

// Helper function to parse arXiv XML response and extract paper data
function parseArXivXML(xmlText: string): Paper[] {
  const papers: Paper[] = [];
  
  // Parse XML manually (since we don't have a XML parser library yet)
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  const entries = xmlText.match(entryRegex) || [];
  
  entries.forEach((entry) => {
    // Extract fields using regex
    const idMatch = entry.match(/<id>(.*?)<\/id>/);
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const summaryMatch = entry.match(/<summary>([\s\S]*?)<\/summary>/);
    const publishedMatch = entry.match(/<published>(.*?)<\/published>/);
    const updatedMatch = entry.match(/<updated>(.*?)<\/updated>/);
    
    // Extract authors
    const authorMatches = entry.matchAll(/<author>[\s\S]*?<name>(.*?)<\/name>[\s\S]*?<\/author>/g);
    const authors = Array.from(authorMatches).map(match => match[1].trim());
    
    // Extract categories
    const categoryMatches = entry.matchAll(/<category.*?term="(.*?)".*?\/>/g);
    const categories = Array.from(categoryMatches).map(match => match[1]);
    
    if (idMatch && titleMatch && summaryMatch && publishedMatch) {
      const arxivId = idMatch[1].split('/abs/')[1] || idMatch[1];
      
      papers.push({
        id: arxivId,
        title: titleMatch[1].replace(/\s+/g, ' ').trim(),
        summary: summaryMatch[1].replace(/\s+/g, ' ').trim(),
        authors: authors,
        published: new Date(publishedMatch[1]),
        updated: updatedMatch ? new Date(updatedMatch[1]) : undefined,
        link: `https://arxiv.org/abs/${arxivId}`,
        pdfLink: `https://arxiv.org/pdf/${arxivId}.pdf`,
        category: categories[0] || 'unknown',
        categories: categories,
        tags: categories,
      });
    }
  });
  
  return papers;
}

// Fetch AI research papers from arXiv
// Defaults to recent papers in AI/ML categories
export async function fetchAIPapers(options?: {
  query?: string;
  maxResults?: number;
  startIndex?: number;
  sortBy?: 'relevance' | 'lastUpdatedDate' | 'submittedDate';
  sortOrder?: 'ascending' | 'descending';
  summarize?: boolean; // Whether to generate Claude summaries
}): Promise<Paper[]> {
  const {
    query = 'cat:cs.AI OR cat:cs.LG OR cat:cs.CL OR cat:cs.CV OR cat:cs.NE',
    maxResults = 20,
    startIndex = 0,
    sortBy = 'submittedDate',
    sortOrder = 'descending',
    summarize = true,
  } = options || {};
  
  // Build the query URL
  const params = new URLSearchParams({
    search_query: query,
    start: startIndex.toString(),
    max_results: maxResults.toString(),
    sortBy: sortBy,
    sortOrder: sortOrder,
  });
  
  const url = `${ARXIV_API_BASE}?${params.toString()}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`arXiv API request failed: ${response.status}`);
    }
    
    const xmlText = await response.text();
    const papers = parseArXivXML(xmlText);
    
    // Generate Claude summaries if requested
    if (summarize && papers.length > 0) {
      console.log('Generating Claude summaries for papers...');
      for (let i = 0; i < papers.length; i++) {
        try {
          const claudeSummary = await summarizePaperAbstract(papers[i].summary);
          papers[i].claudeSummary = claudeSummary;
          console.log(`Summarized paper ${i + 1}/${papers.length}`);
          
          // Add delay between API calls to avoid rate limiting
          // Claude has 5 requests/minute limit, so wait 13 seconds between calls
          if (i < papers.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 13000));
          }
        } catch (error) {
          console.error(`Failed to summarize paper ${i}:`, error);
          // Continue without Claude summary for this paper
        }
      }
    }
    
    return papers;
  } catch (error) {
    console.error('Error fetching papers from arXiv:', error);
    throw error;
  }
}

// Search for papers by specific terms
export async function searchPapers(
  searchTerms: string,
  maxResults: number = 20
): Promise<Paper[]> {
  return fetchAIPapers({
    query: `all:${searchTerms} AND (cat:cs.AI OR cat:cs.LG OR cat:cs.CL OR cat:cs.CV OR cat:cs.NE)`,
    maxResults,
    sortBy: 'relevance',
  });
}

// Get recent papers from a specific category
export async function getPapersByCategory(
  category: string,
  maxResults: number = 20
): Promise<Paper[]> {
  return fetchAIPapers({
    query: `cat:${category}`,
    maxResults,
    sortBy: 'submittedDate',
    sortOrder: 'descending',
  });
}
