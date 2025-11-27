import {CropRect, Point} from "./crop.interface";

export type ResizeHandle =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | null;

export interface ResizeState {
  active: boolean;
  handle: ResizeHandle;
  startPoint: Point;
  startCrop: CropRect;
}
