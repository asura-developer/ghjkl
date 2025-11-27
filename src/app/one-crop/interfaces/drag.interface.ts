import {Point} from "./crop.interface";

export interface DragState {
  active: boolean;
  startPoint: Point;
  startCrop: Point;
}
