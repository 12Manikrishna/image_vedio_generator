import React, { useState } from 'react';
import { Heart, Image as ImageIcon, Video, Github, Wand2 } from 'lucide-react';
import ImageEditor from './components/ImageEditor';
import ImageGenerator from './components/ImageGenerator';
import VideoAnimator from './components/VideoAnimator';
import { AppMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.GENERATOR);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navbar */}
      <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-pink-500 to-purple-600 p-2 rounded-lg">
                <Heart className="w-5 h-5 text-white fill-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-purple-400">
                LoveLens AI
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500 hidden sm:inline-block">@mani gaonkar</span>
              <a href="#" className="text-slate-400 hover:text-white transition-colors">
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1920px] mx-auto w-full p-4 lg:p-6">
        
        {/* Mode Switcher */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 inline-flex shadow-lg flex-wrap justify-center gap-1">
            <button
              onClick={() => setMode(AppMode.GENERATOR)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === AppMode.GENERATOR
                  ? 'bg-slate-800 text-green-400 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wand2 className="w-4 h-4" />
              Dream Generator
            </button>
            <button
              onClick={() => setMode(AppMode.EDITOR)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === AppMode.EDITOR
                  ? 'bg-slate-800 text-pink-400 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Magic Editor
            </button>
            <button
              onClick={() => setMode(AppMode.ANIMATOR)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                mode === AppMode.ANIMATOR
                  ? 'bg-slate-800 text-blue-400 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Video className="w-4 h-4" />
              Veo Animator
            </button>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="h-[calc(100vh-200px)] min-h-[600px]">
          {mode === AppMode.GENERATOR ? <ImageGenerator /> : 
           mode === AppMode.EDITOR ? <ImageEditor /> : 
           <VideoAnimator />}
        </div>
      </main>
    </div>
  );
};

export default App;