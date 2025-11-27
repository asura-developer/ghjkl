import {ExportSize} from "./export.interface";
import {CropPreset} from "./preset.interface";

export interface ImageCropConfig {
  // Feature toggles
  enableRotate: boolean;
  enableMirror: boolean;
  enableZoom: boolean;
  enableFreeRotation: boolean;
  enableShortcuts: boolean;
  enableFilters: boolean;
  enablePresets: boolean;
  enableHistory: boolean;
  enableMultipleCrops: boolean;
  enableAutoCrop: boolean;

  // UI options
  disableDragDrop: boolean;
  disable: boolean;
  showGuidelines: boolean;
  guidelineType: 'rule-of-thirds' | 'golden-ratio' | 'diagonal';

  // Export options
  outputFormat: 'image/png' | 'image/jpeg' | 'image/webp';
  outputQuality: number;
  maxOutputWidth?: number;
  maxOutputHeight?: number;
  maxBytes: number;
  emitType: 'file' | 'base64' | 'both';
  exportSizes: ExportSize[];

  // Presets
  customPresets: CropPreset[];

  // Other
  imageUrl: string | null;
  autoFillMode: 'crop' | 'stage';
}
