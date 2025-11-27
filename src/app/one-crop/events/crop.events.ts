import {EventEmitter, Injectable} from "@angular/core";
import {CropRect, FilterState} from "../interfaces";

@Injectable()
export class CropEvents {
  // Core crop events
  readonly onImageCroppedAction = new EventEmitter<File>();
  readonly onImageCroppedBase64 = new EventEmitter<string>();
  readonly onCropChange = new EventEmitter<CropRect>();

  // History events
  readonly onHistoryChange = new EventEmitter<{
    canUndo: boolean;
    canRedo: boolean;
  }>();

  // Filter events
  readonly onFiltersChange = new EventEmitter<FilterState>();

  // Multiple crops export
  readonly onMultipleCropsExport = new EventEmitter<{
    crops: File[];
    metadata: any[];
  }>();

  // Image load events
  readonly onImageLoad = new EventEmitter<{
    width: number;
    height: number;
  }>();

  // Transform events
  readonly onTransformChange = new EventEmitter<{
    zoom: number;
    rotation: number;
    mirrorX: boolean;
    mirrorY: boolean;
  }>();

  // Modal events
  readonly onModalOpen = new EventEmitter<void>();
  readonly onModalClose = new EventEmitter<void>();

  // Error events
  readonly onError = new EventEmitter<{
    type: 'load' | 'export' | 'validation';
    message: string;
    error?: any;
  }>();

  // Aspect ratio change
  readonly onAspectRatioChange = new EventEmitter<number | null>();

  // Auto-crop detection complete
  readonly onAutoCropDetected = new EventEmitter<CropRect>();

  // Preset applied
  readonly onPresetApplied = new EventEmitter<string>();

  // Export progress (for multiple sizes)
  readonly onExportProgress = new EventEmitter<{
    current: number;
    total: number;
    sizeName: string;
  }>();
}
