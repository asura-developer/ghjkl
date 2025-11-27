export interface ImageTransform {
  zoom: number;
  rotation: number;
  mirrorX: boolean;
  mirrorY: boolean;
}

export interface FilterState {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
}
