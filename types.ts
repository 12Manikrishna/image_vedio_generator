export enum AppMode {
  EDITOR = 'EDITOR',
  GENERATOR = 'GENERATOR',
  ANIMATOR = 'ANIMATOR',
}

export interface GeneratedImage {
  url: string;
  timestamp: number;
}

export interface GeneratedVideo {
  url: string;
  timestamp: number;
}

export type AspectRatio = '16:9' | '9:16';
export type Resolution = '720p' | '1080p';