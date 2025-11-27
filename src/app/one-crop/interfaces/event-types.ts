export enum CropEventType {
  // Image events
  IMAGE_LOADED = 'image.loaded',
  IMAGE_ERROR = 'image.error',
  IMAGE_CROPPED = 'image.cropped',

  // Crop area events
  CROP_START = 'crop.start',
  CROP_MOVE = 'crop.move',
  CROP_END = 'crop.end',
  CROP_RESIZE = 'crop.resize',
  CROP_RESET = 'crop.reset',

  // Transform events
  ZOOM_CHANGE = 'transform.zoom',
  ROTATE_CHANGE = 'transform.rotate',
  MIRROR_HORIZONTAL = 'transform.mirror.horizontal',
  MIRROR_VERTICAL = 'transform.mirror.vertical',

  // History events
  HISTORY_UNDO = 'history.undo',
  HISTORY_REDO = 'history.redo',
  HISTORY_SAVE = 'history.save',

  // Filter events
  FILTER_CHANGE = 'filter.change',
  FILTER_RESET = 'filter.reset',

  // Export events
  EXPORT_START = 'export.start',
  EXPORT_COMPLETE = 'export.complete',
  EXPORT_ERROR = 'export.error',

  // UI events
  MODAL_OPEN = 'ui.modal.open',
  MODAL_CLOSE = 'ui.modal.close',
  DRAG_START = 'ui.drag.start',
  DRAG_END = 'ui.drag.end',

  // Preset events
  PRESET_APPLY = 'preset.apply',
  PRESET_SAVE = 'preset.save',

  // Auto-crop events
  AUTO_CROP_START = 'autocrop.start',
  AUTO_CROP_COMPLETE = 'autocrop.complete',
  AUTO_CROP_ERROR = 'autocrop.error'
}
