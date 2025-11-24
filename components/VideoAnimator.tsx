import React, { useState, useRef } from 'react';
import { Video, Upload, Download, Loader2, PlayCircle, Lock } from 'lucide-react';
import { generateVideoWithVeo, ensureApiKeySelected } from '../services/geminiService';
import { fileToBase64, downloadMedia } from '../utils/file';
import { AspectRatio, Resolution } from '../types';

const VideoAnimator: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Slow motion cinematic shot, gentle movement, romantic lighting");
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progressStatus, setProgressStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  
  // Configs
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [resolution, setResolution] = useState<Resolution>('1080p');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResultVideo(null);
      setError(null);
      const base64 = await fileToBase64(file);
      setPreviewUrl(`data:${file.type};base64,${base64}`);
    }
  };

  const handleGenerate = async () => {
    if (!selectedFile) return;

    try {
      setError(null);
      
      // 1. Check/Request API Key
      const keySelected = await ensureApiKeySelected();
      if (!keySelected) {
        setError("A paid API key is required for Veo video generation.");
        return;
      }

      setIsLoading(true);
      setResultVideo(null);
      setProgressStatus("Initializing Veo model...");

      const base64 = await fileToBase64(selectedFile);
      
      setProgressStatus("Generating video (this may take a minute)...");
      const videoUrl = await generateVideoWithVeo(
        base64, 
        selectedFile.type, 
        prompt,
        resolution,
        aspectRatio
      );

      setResultVideo(videoUrl);
      setProgressStatus("Done!");

    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes("Requested entity was not found")) {
         setError("API Key Error. Please try selecting your key again.");
      } else {
         setError("Video generation failed. Please try again. Ensure you have a valid paid project selected.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const openBillingDocs = () => {
      window.open('https://ai.google.dev/gemini-api/docs/billing', '_blank');
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6 p-6">
      {/* Controls */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-blue-400 flex items-center gap-2">
            <Video className="w-5 h-5" /> Source Frame
          </h2>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-900/50 min-h-[200px]"
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-64 rounded-lg object-contain shadow-md" />
            ) : (
              <div className="text-center text-slate-400">
                <Upload className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>Upload a photo to animate</p>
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
          <h2 className="text-xl font-semibold mb-4 text-blue-400 flex items-center gap-2">
            <PlayCircle className="w-5 h-5" /> Animation Settings
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-2">Motion Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none h-24"
              placeholder="Describe the movement..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Aspect Ratio</label>
                <select 
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200"
                >
                    <option value="16:9">Landscape (16:9)</option>
                    <option value="9:16">Portrait (9:16)</option>
                </select>
            </div>
            <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Resolution</label>
                <select 
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value as Resolution)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200"
                >
                    <option value="1080p">1080p</option>
                    <option value="720p">720p</option>
                </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!selectedFile || isLoading || !prompt}
            className={`w-full py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${
              !selectedFile || isLoading || !prompt
                ? 'bg-slate-700 cursor-not-allowed text-slate-400'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:scale-[1.02]'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> {progressStatus || "Generating..."}
              </>
            ) : (
              <>
                <Video className="w-5 h-5" /> Generate Video
              </>
            )}
          </button>
          
          {error && (
            <div className="mt-4 p-3 bg-red-900/30 border border-red-800 text-red-200 rounded-lg text-sm flex flex-col gap-2">
              <p>{error}</p>
              <button 
                onClick={openBillingDocs}
                className="text-xs text-blue-300 underline self-start"
              >
                Learn about billing & API keys
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preview Area */}
      <div className="w-full lg:w-2/3 bg-slate-800 rounded-2xl border border-slate-700 shadow-xl p-6 flex flex-col">
        <h2 className="text-xl font-semibold mb-4 text-blue-400 flex items-center gap-2">
          <Video className="w-5 h-5" /> Result
        </h2>
        <div className="flex-1 bg-slate-900/50 rounded-xl border border-slate-700/50 flex items-center justify-center p-4 relative overflow-hidden group">
          {resultVideo ? (
            <div className="relative w-full h-full flex items-center justify-center">
                <video 
                    src={resultVideo} 
                    controls 
                    autoPlay 
                    loop
                    className="max-w-full max-h-[600px] rounded-lg shadow-2xl" 
                />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => downloadMedia(resultVideo!, 'lovelens-veo.mp4')}
                  className="bg-slate-800/80 hover:bg-slate-700 text-white p-2 rounded-lg backdrop-blur-sm border border-slate-600 shadow-lg"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-center">
              <Video className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg">Your video will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoAnimator;