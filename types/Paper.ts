// This file defines the structure of a research paper from arXiv
export interface Paper {
  id: string;                    // Unique identifier from arXiv (e.g., "2301.00001")
  title: string;                 // Paper title
  summary: string;               // Abstract/description of the paper
  claudeSummary?: string;        // AI-generated 3-line summary from Claude (optional)
  authors: string[];             // List of author names
  published: Date;               // Publication date
  updated?: Date;                // Last update date (optional)
  link: string;                  // URL to the paper on arXiv
  pdfLink: string;              // Direct link to PDF
  category: string;              // Primary category (e.g., "cs.AI")
  categories: string[];          // All categories the paper belongs to
  tags?: string[];               // Optional tags for filtering
}

export interface ArXivResponse {
  totalResults: number;
  startIndex: number;
  itemsPerPage: number;
  entries: Paper[];
}

export type PaperCategory = 
  | 'cs.AI'      // Artificial Intelligence
  | 'cs.LG'      // Machine Learning
  | 'cs.CL'      // Computation and Language
  | 'cs.CV'      // Computer Vision
  | 'cs.NE'      // Neural and Evolutionary Computing
  | 'stat.ML';   // Machine Learning (Statistics)

export interface PaperFilters {
  category?: PaperCategory;
  search?: string;
  startDate?: Date;
  endDate?: Date;
}
