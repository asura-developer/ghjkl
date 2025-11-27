export interface ExportSize {
  name: string;
  width: number;
  height: number;
}

export interface ExportOptions {
  format: 'image/png' | 'image/jpeg' | 'image/webp';
  quality: number;
  maxOutputWidth?: number;
  maxOutputHeight?: number;
  maxBytes: number;
}

export interface ExportResult {
  blob: Blob;
  canvas: HTMLCanvasElement;
  quality?: number;
}
