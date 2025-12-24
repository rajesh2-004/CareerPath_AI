import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { startGeneration, setCareerData, setError } from '../store/careerSlice';
import { generateCareerRoadmap } from '../services/geminiService';

export const Landing: React.FC = () => {
  const [domain, setDomain] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    setIsLoading(true);
    dispatch(startGeneration());

    try {
      const data = await generateCareerRoadmap(domain);
      dispatch(setCareerData({
        domain,
        roadmap: data.roadmap,
        projects: data.projects,
        insights: data.insights
      }));
      navigate('/dashboard');
    } catch (err) {
      dispatch(setError("Failed to generate career path. Please try again."));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center max-w-4xl mx-auto space-y-12">
      <div className="space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium animate-fade-in">
          <Sparkles className="h-3 w-3" />
          <span>Next-Gen Career Architect</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
          Build Your Future with <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Intelligent Guidance</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Generate personalized roadmaps, validate skills through AI simulations, and predict future job trends using real-time market data.
        </p>
      </div>

      <div className="w-full max-w-xl relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <form onSubmit={handleSearch} className="relative flex items-center bg-slate-900 rounded-xl border border-slate-800 p-2 shadow-2xl">
          <Search className="h-6 w-6 text-slate-400 ml-3" />
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter your dream role (e.g., 'Full Stack Engineer')"
            className="flex-1 bg-transparent border-none outline-none text-white px-4 py-3 placeholder:text-slate-500 text-lg"
            disabled={isLoading}
          />
          <Button 
            type="submit" 
            size="lg" 
            isLoading={isLoading}
            className="rounded-lg shadow-lg"
          >
            {isLoading ? 'Architecting...' : 'Generate Path'}
            {!isLoading && <ArrowRight className="ml-2 h-5 w-5" />}
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left pt-12 border-t border-slate-800/50">
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
          <div className="h-10 w-10 bg-indigo-500/20 rounded-lg flex items-center justify-center mb-4">
            <span className="text-2xl">🗺️</span>
          </div>
          <h3 className="font-semibold text-lg text-white mb-2">Adaptive Roadmaps</h3>
          <p className="text-slate-400 text-sm">Dynamic, 4-stage career paths that evolve as you verify your skills.</p>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
          <div className="h-10 w-10 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4">
            <span className="text-2xl">🧪</span>
          </div>
          <h3 className="font-semibold text-lg text-white mb-2">Skill Verification</h3>
          <p className="text-slate-400 text-sm">Real-world simulations and interviews to validate your expertise.</p>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
          <div className="h-10 w-10 bg-rose-500/20 rounded-lg flex items-center justify-center mb-4">
            <span className="text-2xl">🔮</span>
          </div>
          <h3 className="font-semibold text-lg text-white mb-2">Future Radar</h3>
          <p className="text-slate-400 text-sm">AI-driven predictions for pivot skills needed in 2026-2027.</p>
        </div>
      </div>
    </div>
  );
};
