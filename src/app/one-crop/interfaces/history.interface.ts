import {CropRect} from "./crop.interface";
import {FilterState} from "./transform.interface";

export interface HistoryState {
  crop: CropRect;
  zoom: number;
  rotation: number;
  mirrorX: boolean;
  mirrorY: boolean;
  filters: FilterState;
  aspectRatio: number | null;
}
