import {DragState} from "./drag.interface";
import {ResizeState} from "./resize.interface";
import {RotationState} from "./rotation.interface";

export interface InteractionState {
  drag: DragState;
  resize: ResizeState;
  rotation: RotationState;
  pinch: {
    startZoom: number;
    startDistance: number;
  };
  activePointers: Map<number, PointerEvent>;
  spacePressed: boolean;
}
