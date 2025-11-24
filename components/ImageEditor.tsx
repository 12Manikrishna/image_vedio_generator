import React, { useState, useRef } from 'react';
import { Sparkles, Upload, Download, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { editImageWithGemini } from '../services/geminiService';
import { fileToBase64, downloadMedia } from '../utils/file';

const PRESET_PROMPTS = [
  "Make us hold hands cutely",
  "Add a romantic sunset background",
  "Turn this into a watercolor painting",
  "Add a retro film filter",
  "Make us smile more",
  "Change the setting to a snowy park"
];

const ImageEditor: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Make us hold hands cutely");
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResultImage(null);
      setError(null);
      const base64 = await fileToBase64(file);
      setPreviewUrl(`data:${file.type};base64,${base64}`);
    }
  };

  const handleEdit = async () => {
    if (!selectedFile || !prompt) return;

    setIsLoading(true);
    setError(null);

    try {
      const base64 = await fileToBase64(selectedFile);
      const result = await editImageWithGemini(base64, selectedFile.type, prompt);
      setResultImage(result);
    } catch (err) {
      setError("Failed to generate image. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6 p-6">
      {/* Controls */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-pink-400 flex items-center gap-2">
            <ImageIcon className="w-5 h-5" /> Source Image
          </h2>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-600 hover:border-pink-500 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-900/50 min-h-[200px]"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-64 rounded-lg object-contain shadow-md" />
            ) : (
              <div className="text-center text-slate-400">
                <Upload className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>Click to upload photo</p>
                <p className="text-xs mt-1 text-slate-500">Supports JPG, PNG</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange}
            />
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl flex-1">
          <h2 className="text-xl font-semibold mb-4 text-pink-400 flex items-center gap-2">
            <Sparkles className="w-5 h-5" /> Magic Editor
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none resize-none h-32"
              placeholder="Describe how to change the image..."
            />
          </div>

          <div className="mb-6">
             <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Quick Ideas</label>
             <div className="flex flex-wrap gap-2">
               {PRESET_PROMPTS.map((p, i) => (
                 <button
                   key={i}
                   onClick={() => setPrompt(p)}
                   className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1.5 rounded-full transition-colors"
                 >
                   {p}
                 </button>
               ))}
             </div>
          </div>

          <button
            onClick={handleEdit}
            disabled={!selectedFile || isLoading || !prompt}
            className={`w-full py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
              !selectedFile || isLoading || !prompt
                ? 'bg-slate-700 cursor-not-allowed text-slate-400'
                : 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 hover:scale-[1.02]'
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" /> Generate Magic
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

      {/* Preview Area */}
      <div className="w-full lg:w-2/3 bg-slate-800 rounded-2xl border border-slate-700 shadow-xl p-6 flex flex-col">
        <h2 className="text-xl font-semibold mb-4 text-purple-400 flex items-center gap-2">
          <ImageIcon className="w-5 h-5" /> Result
        </h2>
        <div className="flex-1 bg-slate-900/50 rounded-xl border border-slate-700/50 flex items-center justify-center p-4 relative overflow-hidden group">
          {resultImage ? (
            <>
              <img src={resultImage} alt="Result" className="max-w-full max-h-[600px] object-contain rounded-lg shadow-2xl" />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => downloadMedia(resultImage, 'lovelens-edit.png')}
                  className="bg-slate-800/80 hover:bg-slate-700 text-white p-2 rounded-lg backdrop-blur-sm border border-slate-600 shadow-lg"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="text-slate-500 text-center">
              <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">Your masterpiece will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
