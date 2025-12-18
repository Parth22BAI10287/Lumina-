
export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface DetectedObject {
  label: string;
  confidence: number;
  box_2d: BoundingBox;
}

export interface ImageAnalysis {
  description: string;
  objects: DetectedObject[];
  mood: string;
  dominantColors: string[];
}

export type ProcessingStatus = 'idle' | 'analyzing' | 'generating' | 'error';
