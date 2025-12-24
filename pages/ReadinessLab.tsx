import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { Navigate } from 'react-router-dom';
import { generateInterviewQuestion, evaluateInterviewAnswer, predictFutureSkills } from '../services/geminiService';
import { verifySkill } from '../store/careerSlice';
import { Button } from '../components/ui/Button';
import { Brain, Cpu, Radar, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { PivotSkill, InterviewResult } from '../types';

export const ReadinessLab: React.FC = () => {
  const { roadmap, currentDomain } = useSelector((state: RootState) => state.career);
  const dispatch = useDispatch();

  // Skill Verification State
  const [selectedSkill, setSelectedSkill] = useState<{ id: string, name: string, stageId: string } | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<InterviewResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Future Radar State
  const [pivotSkills, setPivotSkills] = useState<PivotSkill[]>([]);
  const [isLoadingRadar, setIsLoadingRadar] = useState(false);

  // Load Oracle Data on Mount
  useEffect(() => {
    if (currentDomain && pivotSkills.length === 0) {
      setIsLoadingRadar(true);
      predictFutureSkills(currentDomain).then(skills => {
        setPivotSkills(skills);
        setIsLoadingRadar(false);
      });
    }
  }, [currentDomain, pivotSkills.length]);

  if (!roadmap) return <Navigate to="/" />;

  const flatSkills = roadmap.stages.flatMap(stage => 
    stage.skills.map(skill => ({ ...skill, stageId: stage.id }))
  );

  const unverifiedSkills = flatSkills.filter(s => !s.verified);

  const handleStartSimulation = async (skillId: string, skillName: string, stageId: string) => {
    setSelectedSkill({ id: skillId, name: skillName, stageId });
    setQuestion(null);
    setEvaluation(null);
    setUserAnswer('');
    setIsProcessing(true);
    
    try {
      const q = await generateInterviewQuestion(skillName);
      setQuestion(q);
    } catch (e) {
      console.error(e);
      // Optional: Add toast or error state
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!question || !userAnswer.trim()) return;
    setIsProcessing(true);
    try {
      const result = await evaluateInterviewAnswer(question, userAnswer);
      setEvaluation(result);
      if (result.score >= 70 && selectedSkill) {
        dispatch(verifySkill({ stageId: selectedSkill.stageId, skillId: selectedSkill.id }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setSelectedSkill(null);
    setEvaluation(null);
    setQuestion(null);
    setUserAnswer('');
  };

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="h-16 w-16 bg-indigo-600/20 rounded-2xl flex items-center justify-center border border-indigo-500/30">
          <Cpu className="h-8 w-8 text-indigo-400" />
        </div>
        <h1 className="text-3xl font-bold text-white">AI Readiness Lab</h1>
        <p className="text-slate-400 max-w-2xl">Validate your current skills with high-stakes simulations and peer into the future of your industry.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Simulation Console */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-full flex flex-col">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center">
              <Brain className="mr-2 h-5 w-5 text-emerald-400" />
              Skill-Gap Simulation
            </h2>

            {!selectedSkill ? (
              <div className="flex-1">
                <p className="text-slate-400 mb-4 text-sm">Select a skill from your roadmap to verify:</p>
                <div className="flex flex-wrap gap-2">
                  {unverifiedSkills.length > 0 ? unverifiedSkills.map(skill => (
                    <button
                      key={skill.id}
                      onClick={() => handleStartSimulation(skill.id, skill.name, skill.stageId)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all"
                    >
                      {skill.name}
                    </button>
                  )) : (
                    <div className="text-emerald-400 flex items-center p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/20 w-full justify-center">
                      <CheckCircle2 className="mr-2 h-5 w-5" /> 
                      <span className="font-medium">All current skills verified!</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-sm font-semibold text-indigo-400 uppercase tracking-wider flex items-center">
                    <span className="h-2 w-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>
                    Simulating: {selectedSkill.name}
                  </span>
                  {!evaluation && (
                    <button onClick={handleReset} className="text-xs text-slate-500 hover:text-white transition-colors">
                      Cancel
                    </button>
                  )}
                </div>

                {isProcessing && !question && (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4 py-8">
                    <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
                    <span className="text-sm">Generating scenario...</span>
                  </div>
                )}

                {question && !evaluation && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 flex-1 flex flex-col">
                    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 relative">
                      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 rounded-l-lg"></div>
                      <p className="font-medium text-white leading-relaxed">{question}</p>
                    </div>
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="Type your detailed answer here..."
                      className="w-full h-40 bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none placeholder:text-slate-600"
                    />
                    <div className="mt-auto">
                        <Button onClick={handleSubmitAnswer} isLoading={isProcessing} disabled={!userAnswer.trim()} className="w-full">
                        Submit Response
                        </Button>
                    </div>
                  </div>
                )}

                {evaluation && (
                  <div className="space-y-4 animate-in zoom-in-95">
                     <div className={`p-5 rounded-lg border flex items-center justify-between shadow-lg ${evaluation.score >= 70 ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-rose-900/20 border-rose-500/30'}`}>
                        <div>
                          <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">Proficiency Score</p>
                          <p className={`text-3xl font-bold ${evaluation.score >= 70 ? 'text-emerald-400' : 'text-rose-400'}`}>{evaluation.score}/100</p>
                        </div>
                        {evaluation.score >= 70 ? (
                            <div className="flex flex-col items-center">
                                <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-1" />
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wide">Verified</span>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <AlertCircle className="h-10 w-10 text-rose-500 mb-1" />
                                <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wide">Gap Detected</span>
                            </div>
                        )}
                     </div>
                     
                     {evaluation.score >= 70 && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 flex items-center justify-center">
                           <CheckCircle2 className="h-4 w-4 text-emerald-400 mr-2" />
                           <span className="text-emerald-300 text-sm font-medium">Roadmap Updated Successfully</span>
                        </div>
                     )}

                     <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                        <p className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">Feedback</p>
                        <p className="text-sm text-slate-400 leading-relaxed">{evaluation.feedback}</p>
                     </div>

                     {evaluation.missingConcepts.length > 0 && (
                       <div>
                         <p className="text-xs text-rose-400 font-bold mb-2 uppercase tracking-wide">Missing Concepts</p>
                         <div className="flex flex-wrap gap-2">
                            {evaluation.missingConcepts.map((c, i) => (
                              <span key={i} className="px-2 py-1 bg-rose-500/10 text-rose-300 text-xs rounded border border-rose-500/20">{c}</span>
                            ))}
                         </div>
                       </div>
                     )}

                     <Button onClick={handleReset} variant="secondary" className="w-full mt-2">
                       {evaluation.score >= 70 ? "Verify Another Skill" : "Try Again / Select Another"}
                     </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Future Radar (Oracle) */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Radar className="h-32 w-32 text-indigo-500" />
            </div>
            
            <h2 className="text-xl font-bold text-white mb-6 flex items-center relative z-10">
              <Radar className="mr-2 h-5 w-5 text-rose-400" />
              Future Radar (2026-2027)
            </h2>

            {isLoadingRadar ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-24 bg-slate-800/50 rounded-lg animate-pulse border border-slate-800" />
                ))}
              </div>
            ) : (
              <div className="space-y-4 relative z-10">
                {pivotSkills.map((skill, idx) => (
                  <div key={idx} className="group relative bg-slate-950/50 hover:bg-slate-950 border border-slate-800 hover:border-rose-500/50 transition-all p-5 rounded-lg">
                    <div className="absolute -left-[1px] top-1/2 -translate-y-1/2 h-8 w-1 bg-rose-500 rounded-r opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-indigo-200 group-hover:text-indigo-400 transition-colors">{skill.name}</h3>
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mt-2">{skill.description}</p>
                    <p className="text-xs text-rose-300/80 mt-3 italic border-t border-slate-800 pt-2">Why: {skill.reason}</p>
                  </div>
                ))}
              </div>
            )}
            
            {!isLoadingRadar && pivotSkills.length === 0 && (
               <div className="text-center text-slate-500 py-12">
                 Unable to fetch Oracle predictions at this time.
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};