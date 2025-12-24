import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { fetchResources, fetchJobOpportunities, fetchJobRoleInsights } from '../services/geminiService';
import { setResources, setOpportunities, setJobRoleInsights } from '../store/careerSlice';
import { CheckCircle2, Circle, ExternalLink, PlayCircle, Award, Code, Briefcase, TrendingUp, Building2, MapPin, ArrowUpRight, Download, Clock, DollarSign, UserCheck } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Label, Cell } from 'recharts';
import { Navigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const Dashboard: React.FC = () => {
  const { currentDomain, roadmap, resources, projects, marketInsights, opportunities, jobRoleInsights } = useSelector((state: RootState) => state.career);
  const dispatch = useDispatch();

  useEffect(() => {
    if (currentDomain) {
      if (resources.length === 0) {
        fetchResources(currentDomain).then(res => {
          dispatch(setResources(res));
        });
      }
      if (jobRoleInsights.length === 0) {
        fetchJobRoleInsights(currentDomain).then(res => {
          dispatch(setJobRoleInsights(res));
        });
      }
      if (opportunities.length === 0) {
        fetchJobOpportunities(currentDomain).then(res => {
          dispatch(setOpportunities(res));
        });
      }
    }
  }, [currentDomain, resources.length, opportunities.length, jobRoleInsights.length, dispatch]);

  const handleDownloadReport = () => {
    if (!roadmap) return;

    const content = `
# 🚀 CareerFlow AI Report: ${currentDomain}
Generated on: ${new Date().toLocaleDateString()}

## 🗺️ Career Roadmap
${roadmap.stages.map(s => `
### ${s.title} (${s.duration || 'Flexible Pacing'})
_${s.description}_

**Target Skills:**
${s.skills.map(k => `- [${k.verified ? 'x' : ' '}] ${k.name}`).join('\n')}
`).join('\n')}

## 🧪 Recommended Projects
${projects.map(p => `
### [${p.level}] ${p.title}
${p.description}
- **Tech Stack:** ${p.techStack.join(', ')}
- **Learning Goal:** ${p.learningGoal}
`).join('\n')}

## 🔮 Market Intelligence
${marketInsights.map(m => `- **${m.skill}**: Demand ${m.demand}%, Difficulty ${m.difficulty}%`).join('\n')}

## 💼 Potential Roles & Salaries
${jobRoleInsights.map(r => `- **${r.title}**: ${r.avgSalary}\n  ${r.description}`).join('\n')}

## 📚 Top Resources
${resources.map(r => `- [${r.type.toUpperCase()}] ${r.title}: ${r.url}`).join('\n')}

## 🎯 Active Opportunities
${opportunities.map(o => `- [${o.type.toUpperCase()}] ${o.role} at ${o.company} (${o.location}): ${o.url}`).join('\n')}
`;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CareerFlow_Report_${currentDomain.replace(/[\s\W]+/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!currentDomain || !roadmap) {
    return <Navigate to="/" />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT COLUMN: Interactive Roadmap */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 sticky top-24">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-indigo-400" />
              Your Trajectory
            </h2>
             <Button onClick={handleDownloadReport} variant="outline" size="sm" title="Download Report">
               <Download className="h-4 w-4" />
             </Button>
          </div>

          <div className="relative border-l-2 border-slate-800 ml-3 space-y-12 pb-4">
            {roadmap.stages.map((stage, idx) => (
              <div key={stage.id} className="relative pl-8">
                <span className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-slate-950 border-2 border-indigo-500 ring-4 ring-slate-900"></span>
                <div className="mb-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Stage {idx + 1}</span>
                    {stage.duration && (
                      <span className="flex items-center text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                        <Clock className="h-3 w-3 mr-1" />
                        {stage.duration}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-white">{stage.title}</h3>
                  <p className="text-slate-400 text-sm mt-1">{stage.description}</p>
                </div>
                <div className="space-y-2 mt-4">
                  {stage.skills.map(skill => (
                    <div key={skill.id} className={`flex items-center justify-between p-3 rounded-lg border ${skill.verified ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-slate-800/50 border-slate-700'}`}>
                      <div className="flex items-center space-x-3">
                        {skill.verified ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-500" />
                        )}
                        <span className={`text-sm ${skill.verified ? 'text-emerald-100' : 'text-slate-300'}`}>{skill.name}</span>
                      </div>
                      {skill.verified && <span className="text-xs text-emerald-400 font-medium">Verified</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Content Areas */}
      <div className="lg:col-span-8 space-y-8">
        
        {/* Market Insights */}
        <section className="bg-slate-900 rounded-xl border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center">
              <Briefcase className="mr-2 h-5 w-5 text-indigo-400" />
              Market Intelligence
            </h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" dataKey="difficulty" name="Difficulty" unit="%" stroke="#94a3b8">
                  <Label value="Learning Curve Difficulty" offset={-10} position="insideBottom" style={{ fill: '#64748b' }} />
                </XAxis>
                <YAxis type="number" dataKey="demand" name="Demand" unit="%" stroke="#94a3b8">
                  <Label value="Market Demand" angle={-90} position="insideLeft" style={{ fill: '#64748b' }} />
                </YAxis>
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Scatter name="Skills" data={marketInsights} fill="#6366f1">
                  {marketInsights.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.demand > 80 ? '#34d399' : entry.difficulty > 80 ? '#fb7185' : '#6366f1'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-slate-500 mt-2">Data estimated by Gemini 3 based on current industry trends.</p>
        </section>

        {/* Project Lab */}
        <section>
          <h2 className="text-xl font-bold text-white flex items-center mb-4">
            <Code className="mr-2 h-5 w-5 text-indigo-400" />
            Project Lab
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div key={project.id} className="group bg-slate-900 rounded-xl border border-slate-800 hover:border-indigo-500/50 transition-colors p-5 flex flex-col h-full">
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                    project.level === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400' :
                    project.level === 'Intermediate' ? 'bg-indigo-500/10 text-indigo-400' :
                    'bg-rose-500/10 text-rose-400'
                  }`}>
                    {project.level}
                  </span>
                </div>
                <h3 className="font-semibold text-white mb-2">{project.title}</h3>
                <p className="text-slate-400 text-sm mb-4 flex-grow">{project.description}</p>
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <p className="text-xs text-slate-500 mb-2 font-semibold">Tech Stack</p>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map(tech => (
                      <span key={tech} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Resource Hub */}
        <section>
          <h2 className="text-xl font-bold text-white flex items-center mb-4">
            <ExternalLink className="mr-2 h-5 w-5 text-indigo-400" />
            Resource Hub
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-5">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <PlayCircle className="mr-2 h-4 w-4 text-red-500" />
                Recommended Tutorials
              </h3>
              <div className="space-y-3">
                {resources.filter(r => r.type === 'video').length > 0 ? (
                  resources.filter(r => r.type === 'video').map((res, i) => (
                    <a key={i} href={res.url} target="_blank" rel="noreferrer" className="block p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition flex items-start space-x-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-indigo-300 hover:underline line-clamp-1">{res.title}</p>
                        <p className="text-xs text-slate-500 mt-1">{res.platform}</p>
                      </div>
                    </a>
                  ))
                ) : (
                  <div className="text-sm text-slate-500 italic">Searching for top tutorials...</div>
                )}
              </div>
            </div>
            
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-5">
              <h3 className="font-semibold text-white mb-4 flex items-center">
                <Award className="mr-2 h-4 w-4 text-amber-500" />
                Top Certifications
              </h3>
              <div className="space-y-3">
                {resources.filter(r => r.type === 'certification').length > 0 ? (
                  resources.filter(r => r.type === 'certification').map((res, i) => (
                    <a key={i} href={res.url} target="_blank" rel="noreferrer" className="block p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition flex items-start space-x-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-emerald-300 hover:underline line-clamp-1">{res.title}</p>
                        <p className="text-xs text-slate-500 mt-1">{res.platform}</p>
                      </div>
                    </a>
                  ))
                ) : (
                  <div className="text-sm text-slate-500 italic">Searching for top certifications...</div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Career Opportunities */}
        <section>
          <h2 className="text-xl font-bold text-white flex items-center mb-4">
            <Building2 className="mr-2 h-5 w-5 text-indigo-400" />
            Career Opportunities
          </h2>
          
          {/* Available Roles Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
             {jobRoleInsights.length > 0 ? (
                jobRoleInsights.map(role => (
                  <div key={role.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
                     <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-white text-md flex items-center">
                          <UserCheck className="h-4 w-4 mr-2 text-indigo-400" />
                          {role.title}
                        </h3>
                        <span className="flex items-center text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">
                           <DollarSign className="h-3 w-3 mr-0.5" />
                           {role.avgSalary}
                        </span>
                     </div>
                     <p className="text-slate-400 text-sm">{role.description}</p>
                  </div>
                ))
             ) : (
                <div className="col-span-2 text-slate-500 text-sm italic py-2">Loading role insights...</div>
             )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Jobs Column */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider pl-1">Target Roles (Active)</h3>
              {opportunities.filter(o => o.type === 'job').length > 0 ? (
                opportunities.filter(o => o.type === 'job').map((job) => (
                  <a key={job.id} href={job.url} target="_blank" rel="noreferrer" className="group block bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-4 transition-all">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white group-hover:text-indigo-400 transition-colors flex items-center">
                          {job.role} <ArrowUpRight className="ml-1 h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </h4>
                        <p className="text-sm text-slate-400 mt-1">{job.company}</p>
                      </div>
                      <span className="px-2 py-1 bg-slate-800 text-xs rounded text-slate-300 whitespace-nowrap">{job.location}</span>
                    </div>
                  </a>
                ))
              ) : (
                 <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 text-sm">Loading job suggestions...</div>
              )}
            </div>

            {/* Internships Column */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider pl-1">Internships (Active)</h3>
              {opportunities.filter(o => o.type === 'internship').length > 0 ? (
                opportunities.filter(o => o.type === 'internship').map((internship) => (
                  <a key={internship.id} href={internship.url} target="_blank" rel="noreferrer" className="group block bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-4 transition-all">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white group-hover:text-emerald-400 transition-colors flex items-center">
                          {internship.role} <ArrowUpRight className="ml-1 h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </h4>
                        <p className="text-sm text-slate-400 mt-1">{internship.company}</p>
                      </div>
                      <span className="px-2 py-1 bg-slate-800 text-xs rounded text-slate-300 whitespace-nowrap">{internship.location}</span>
                    </div>
                  </a>
                ))
              ) : (
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 text-sm">Loading internship suggestions...</div>
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};