import React, { useState } from 'react';
import { Sparkles, Download, Wand2, Image as ImageIcon, Filter } from 'lucide-react';
import { generateImageWithGemini } from '../services/geminiService';
import { downloadMedia } from '../utils/file';

const PRESET_PROMPTS = [
  "A cute couple holding hands walking in a park during autumn",
  "Photorealistic portrait of a couple laughing together at a cafe",
  "Anime style illustration of a couple sharing a milkshake",
  "Oil painting of a romantic couple dancing under the moonlight",
  "Cyberpunk style couple standing on a neon bridge"
];

const FILTERS = {
  none: { name: 'Normal', value: 'none' },
  grayscale: { name: 'Classic B&W', value: 'grayscale(100%)' },
  sepia: { name: 'Sepia', value: 'sepia(100%)' },
  vintage: { name: 'Vintage', value: 'sepia(50%) contrast(120%) brightness(90%)' },
  cool: { name: 'Cool Tone', value: 'hue-rotate(180deg) contrast(110%)' },
  warm: { name: 'Warm Glow', value: 'sepia(30%) hue-rotate(-10deg) saturate(140%)' },
  fade: { name: 'Faded', value: 'brightness(110%) contrast(80%) saturate(80%)' },
};

type FilterType = keyof typeof FILTERS;

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>("A cute couple holding hands walking in a park");
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('none');

  const handleGenerate = async () => {
    if (!prompt) return;

    setIsLoading(true);
    setError(null);
    setSelectedFilter('none');

    try {
      const result = await generateImageWithGemini(prompt);
      setResultImage(result);
    } catch (err) {
      setError("Failed to generate image. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!resultImage) return;

    if (selectedFilter === 'none') {
      downloadMedia(resultImage, 'lovelens-gen.png');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.src = resultImage;
      await new Promise((resolve) => { img.onload = resolve; });

      canvas.width = img.width;
      canvas.height = img.height;

      if (ctx) {
        ctx.filter = FILTERS[selectedFilter].value;
        ctx.drawImage(img, 0, 0);
        const filteredDataUrl = canvas.toDataURL('image/png');
        downloadMedia(filteredDataUrl, `lovelens-gen-${selectedFilter}.png`);
      }
    } catch (e) {
      console.error("Error applying filter for download", e);
      // Fallback
      downloadMedia(resultImage, 'lovelens-gen.png');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6 p-6">
      {/* Controls */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl flex-1 flex flex-col">
          <h2 className="text-xl font-semibold mb-4 text-green-400 flex items-center gap-2">
            <Wand2 className="w-5 h-5" /> Dream Generator
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-green-500 focus:outline-none resize-none h-32"
              placeholder="Describe the image you want to generate..."
            />
          </div>

          <div className="mb-6">
             <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Quick Ideas</label>
             <div className="flex flex-wrap gap-2">
               {PRESET_PROMPTS.map((p, i) => (
                 <button
                   key={i}
                   onClick={() => setPrompt(p)}
                   className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1.5 rounded-full transition-colors text-left"
                 >
                   {p}
                 </button>
               ))}
             </div>
          </div>

          <div className="mb-6">
             <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
               <Filter className="w-4 h-4" /> Apply Filter
             </label>
             <select
               value={selectedFilter}
               onChange={(e) => setSelectedFilter(e.target.value as FilterType)}
               className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-green-500 focus:outline-none"
             >
               {Object.entries(FILTERS).map(([key, filter]) => (
                 <option key={key} value={key}>{filter.name}</option>
               ))}
             </select>
          </div>

          <div className="mt-auto">
            <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt}
                className={`w-full py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
                isLoading || !prompt
                    ? 'bg-slate-700 cursor-not-allowed text-slate-400'
                    : 'bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-500 hover:to-teal-500 hover:scale-[1.02]'
                }`}
            >
                {isLoading ? (
                <>
                    <Sparkles className="w-5 h-5 animate-spin" /> Dreaming...
                </>
                ) : (
                <>
                    <Wand2 className="w-5 h-5" /> Generate Image
                </>
                )}
            </button>
            
            {error && (
                <div className="mt-4 p-3 bg-red-900/30 border border-red-800 text-red-200 rounded-lg text-sm">
                {error}
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="w-full lg:w-2/3 bg-slate-800 rounded-2xl border border-slate-700 shadow-xl p-6 flex flex-col">
        <h2 className="text-xl font-semibold mb-4 text-green-400 flex items-center gap-2">
          <ImageIcon className="w-5 h-5" /> Result
        </h2>
        <div className="flex-1 bg-slate-900/50 rounded-xl border border-slate-700/50 flex items-center justify-center p-4 relative overflow-hidden group">
          {resultImage ? (
            <>
              <img 
                src={resultImage} 
                alt="Result" 
                className="max-w-full max-h-[600px] object-contain rounded-lg shadow-2xl transition-all duration-300" 
                style={{ filter: FILTERS[selectedFilter].value }}
              />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={handleDownload}
                  className="bg-slate-800/80 hover:bg-slate-700 text-white p-2 rounded-lg backdrop-blur-sm border border-slate-600 shadow-lg"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="text-slate-500 text-center">
              <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">Describe a scene to visualize it</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;