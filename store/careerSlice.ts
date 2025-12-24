import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CareerState, Roadmap, Project, MarketInsight, Resource, JobOpportunity, JobRoleInsight } from '../types';

const initialState: CareerState = {
  currentDomain: null,
  roadmap: null,
  resources: [],
  projects: [],
  marketInsights: [],
  jobRoleInsights: [],
  opportunities: [],
  isGenerating: false,
  error: null,
};

// Load from local storage if available
const loadState = (): CareerState => {
  try {
    const serialized = localStorage.getItem('careerFlowState');
    if (serialized === null) {
      return initialState;
    }
    return JSON.parse(serialized);
  } catch (err) {
    return initialState;
  }
};

const persistedState = loadState();

const careerSlice = createSlice({
  name: 'career',
  initialState: persistedState,
  reducers: {
    startGeneration: (state) => {
      state.isGenerating = true;
      state.error = null;
    },
    setCareerData: (state, action: PayloadAction<{ 
      domain: string, 
      roadmap: Roadmap, 
      projects: Project[], 
      insights: MarketInsight[] 
    }>) => {
      state.currentDomain = action.payload.domain;
      state.roadmap = action.payload.roadmap;
      state.projects = action.payload.projects;
      state.marketInsights = action.payload.insights;
      state.isGenerating = false;
      // Reset lazy-loaded items when new domain is set
      state.resources = [];
      state.opportunities = [];
      state.jobRoleInsights = [];
      localStorage.setItem('careerFlowState', JSON.stringify(state));
    },
    setResources: (state, action: PayloadAction<Resource[]>) => {
      state.resources = action.payload;
      localStorage.setItem('careerFlowState', JSON.stringify(state));
    },
    setOpportunities: (state, action: PayloadAction<JobOpportunity[]>) => {
      state.opportunities = action.payload;
      localStorage.setItem('careerFlowState', JSON.stringify(state));
    },
    setJobRoleInsights: (state, action: PayloadAction<JobRoleInsight[]>) => {
      state.jobRoleInsights = action.payload;
      localStorage.setItem('careerFlowState', JSON.stringify(state));
    },
    verifySkill: (state, action: PayloadAction<{ stageId: string, skillId: string }>) => {
      if (state.roadmap) {
        const stage = state.roadmap.stages.find(s => s.id === action.payload.stageId);
        if (stage) {
          const skill = stage.skills.find(k => k.id === action.payload.skillId);
          if (skill) {
            skill.verified = true;
            localStorage.setItem('careerFlowState', JSON.stringify(state));
          }
        }
      }
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isGenerating = false;
    },
    resetState: () => {
      localStorage.removeItem('careerFlowState');
      return initialState;
    }
  },
});

export const { 
  startGeneration, 
  setCareerData, 
  setResources, 
  setOpportunities, 
  setJobRoleInsights,
  verifySkill, 
  setError, 
  resetState 
} = careerSlice.actions;
export default careerSlice.reducer;