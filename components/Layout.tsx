import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Brain, LayoutDashboard, Cpu, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { resetState } from '../store/careerSlice';
import { Button } from './ui/Button';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentDomain } = useSelector((state: RootState) => state.career);
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="bg-indigo-600/20 p-2 rounded-lg group-hover:bg-indigo-600/30 transition-colors">
              <Brain className="h-6 w-6 text-indigo-400 group-hover:text-indigo-300" />
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-emerald-400">
              CareerFlow AI
            </span>
          </Link>

          {currentDomain && (
            <nav className="hidden md:flex items-center space-x-1">
              <Link to="/dashboard">
                <Button variant={isActive('/dashboard') ? 'secondary' : 'ghost'} size="sm">
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  Command Center
                </Button>
              </Link>
              <Link to="/readiness-lab">
                <Button variant={isActive('/readiness-lab') ? 'secondary' : 'ghost'} size="sm">
                  <Cpu className="h-4 w-4 mr-2" />
                  Readiness Lab
                </Button>
              </Link>
            </nav>
          )}

          <div className="flex items-center space-x-2">
             {currentDomain && (
               <Button variant="outline" size="sm" onClick={() => dispatch(resetState())} className="text-xs">
                 <Search className="h-3 w-3 mr-1" />
                 New Search
               </Button>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-slate-900 py-6 mt-12 bg-slate-950">
        <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} CareerFlow AI. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};
