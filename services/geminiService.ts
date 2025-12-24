import { GoogleGenAI, Type } from "@google/genai";
import { Roadmap, Project, MarketInsight, Resource, InterviewResult, PivotSkill, JobOpportunity, JobRoleInsight } from "../types";

// Initialize Gemini Client
// NOTE: API Key is expected to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FLASH = "gemini-3-flash-preview";

// Helper to clean JSON string if markdown code blocks are present
const cleanJson = (text: string) => {
  return text.replace(/```json/g, "").replace(/```/g, "").trim();
};

export const generateCareerRoadmap = async (domain: string): Promise<{ roadmap: Roadmap, projects: Project[], insights: MarketInsight[] }> => {
  const prompt = `
    Create a comprehensive career roadmap for a "${domain}". 
    Return a valid JSON object with the following structure:
    {
      "roadmap": {
        "domain": "${domain}",
        "stages": [
          {
            "id": "stage-1",
            "title": "Stage Title",
            "description": "Short description",
            "duration": "Estimated time (e.g. 4-6 weeks)",
            "skills": [
              { "id": "skill-1", "name": "Skill Name", "verified": false, "category": "core" }
            ]
          }
        ]
      },
      "projects": [
        {
          "id": "p1",
          "level": "Beginner",
          "title": "Project Title",
          "description": "Project Description",
          "techStack": ["Tech1", "Tech2"],
          "learningGoal": "Goal"
        },
        {
          "id": "p2",
          "level": "Intermediate",
          "title": "Project Title",
          "description": "Project Description",
          "techStack": ["Tech1", "Tech2"],
          "learningGoal": "Goal"
        },
        {
          "id": "p3",
          "level": "Advanced",
          "title": "Project Title",
          "description": "Project Description",
          "techStack": ["Tech1", "Tech2"],
          "learningGoal": "Goal"
        }
      ],
      "insights": [
        { "skill": "Skill Name", "demand": 80, "difficulty": 60 }
      ]
    }
    
    Ensure 4 distinct stages in the roadmap. 
    Ensure "insights" contains at least 6 data points mapping Demand (0-100) vs Difficulty (0-100) for key skills in this domain.
    The response MUST be raw JSON only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });
    
    const text = response.text || "{}";
    return JSON.parse(cleanJson(text));
  } catch (error) {
    console.error("Gemini Roadmap Error:", error);
    throw error;
  }
};

export const fetchResources = async (domain: string): Promise<Resource[]> => {
  const prompt = `
    Find 3 high-quality, real YouTube tutorials and 3 respected certifications for a "${domain}" career.
    Use Google Search to find current, active links.
    Return a JSON array of objects with the following structure:
    [
      { "title": "Video Title", "url": "https://youtube.com/...", "type": "video", "platform": "YouTube" },
      { "title": "Certification Name", "url": "https://...", "type": "certification", "platform": "Provider Name" }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "[]";
    return JSON.parse(cleanJson(text));
  } catch (error) {
    console.error("Gemini Resources Error:", error);
    // Fallback if search fails or format is wrong
    return [];
  }
};

export const fetchJobRoleInsights = async (domain: string): Promise<JobRoleInsight[]> => {
  const prompt = `
    Identify 4 distinct professional job titles/roles associated with the career domain "${domain}".
    For each role, provide a brief description and an estimated US salary range.
    Return a JSON array of objects with the following structure:
    [
      { "id": "r1", "title": "Role Title", "description": "Short description", "avgSalary": "$X - $Y" }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "[]";
    return JSON.parse(cleanJson(text));
  } catch (error) {
    console.error("Job Role Insights Error:", error);
    return [];
  }
};

export const fetchJobOpportunities = async (domain: string): Promise<JobOpportunity[]> => {
  const prompt = `
    Find 3 distinct entry-to-mid level job roles and 3 internship opportunities relevant to a "${domain}" career path.
    Use Google Search to find current demand, specific companies hiring, or active listings.
    Return a JSON array of objects with the following structure:
    [
      { "id": "j1", "role": "Job Title", "type": "job", "company": "Example Company or Industry Sector", "location": "Hubs (e.g., SF, NY) or Remote", "url": "link to search or posting if available" },
      { "id": "i1", "role": "Internship Title", "type": "internship", "company": "Example Company", "location": "Hubs", "url": "link" }
    ]
    Ensure 3 jobs and 3 internships.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "[]";
    return JSON.parse(cleanJson(text));
  } catch (error) {
    console.error("Job Opportunities Error:", error);
    return [];
  }
};

export const generateInterviewQuestion = async (skill: string): Promise<string> => {
  const prompt = `
    Generate one high-stakes, senior-level technical interview question to test a candidate's depth of knowledge in "${skill}". 
    The question should be scenario-based or conceptual, requiring a thoughtful, multi-sentence answer. 
    Avoid simple "what is" questions.
    Return ONLY the question text.
  `;
  
  const response = await ai.models.generateContent({
    model: MODEL_FLASH,
    contents: prompt,
  });

  return response.text || `Explain the core concepts of ${skill} and how they apply in production scenarios.`;
};

export const evaluateInterviewAnswer = async (question: string, answer: string): Promise<InterviewResult> => {
  const prompt = `
    You are a senior technical interviewer.
    Question: "${question}"
    Candidate Answer: "${answer}"

    Evaluate the answer based on technical accuracy, depth, and clarity.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: "Score from 0 to 100 representing proficiency." },
            feedback: { type: Type.STRING, description: "Detailed, constructive feedback on the answer." },
            missingConcepts: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "List of key concepts or terms missing from the candidate's answer." 
            }
          },
          required: ["score", "feedback", "missingConcepts"]
        }
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Evaluation Error:", error);
    throw error;
  }
};

export const predictFutureSkills = async (domain: string): Promise<PivotSkill[]> => {
  const prompt = `
    Analyze emerging trends for "${domain}" roles for the years 2026-2027.
    Identify 3 "Pivot Skills" that are not mainstream yet but gaining traction.
    Use Google Search to ground your prediction.
    Return a JSON array:
    [
      { "name": "Skill Name", "description": "What it is", "reason": "Why it's important for the future" }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "[]";
    return JSON.parse(cleanJson(text));
  } catch (error) {
    console.error("Future Radar Error", error);
    return [];
  }
};