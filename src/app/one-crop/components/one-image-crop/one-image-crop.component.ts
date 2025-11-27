import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
import {
  AspectRatioOption,
  CropEventType,
  CropRect,
  ExportOptions,
  HistoryState,
  ImageCropConfig,
  ImageState,
  Point,
  ResizeHandle
} from '../../interfaces';
import {CropCalculationService} from '../../services/crop-calculation.service';
import {HistoryService} from "../../services/history.service";
import {ImageLoaderService} from "../../services/image-loader.service";
import {ImageTransformService} from "../../services/image-transform.service";
import {CanvasRendererService} from '../../services/canvas-renderer.service';
import {InteractionHandlerService} from '../../services/interaction-handler.service';
import {PresetService} from "../../services/preset.service";
import {AutoCropService} from "../../services/auto-crop.service";
import {FilterService} from "../../services/filter.service";
import {CropEvents} from "../../events/crop.events";
import {CropEventBus} from "../../events/event-bus.service";
import {Subject, takeUntil} from "rxjs";
import {ExportService} from "../../services/export.service";
import {DecimalPipe, NgForOf, NgIf, NgStyle} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {CdkTrapFocus} from "@angular/cdk/a11y";

/**
 * Default configuration for the image crop component
 * Defines sensible defaults for all configurable options
 */
const DEFAULT_CONFIG: ImageCropConfig = {
  enableRotate: true,           // Allow image rotation
  enableMirror: true,           // Allow image mirroring/flipping
  enableZoom: true,             // Allow zooming in/out
  enableFreeRotation: true,     // Allow free rotation (not just 90° increments)
  enableShortcuts: false,       // Enable keyboard shortcuts
  enableFilters: false,         // Enable image filters
  enablePresets: false,         // Enable aspect ratio presets
  enableHistory: true,          // Enable undo/redo functionality
  enableMultipleCrops: false,   // Allow multiple crop areas
  enableAutoCrop: false,        // Enable automatic crop detection
  disableDragDrop: false,       // Disable drag & drop file upload
  disable: false,               // Disable the entire component
  showGuidelines: true,         // Show crop guidelines
  guidelineType: 'rule-of-thirds', // Type of guidelines to show
  outputFormat: 'image/png',    // Output image format
  outputQuality: 0.92,          // JPEG quality (0-1)
  maxBytes: 1024 * 1024,        // Maximum file size in bytes
  emitType: 'file',             // Output type: 'file', 'base64', or 'both'
  exportSizes: [],              // Additional export sizes
  customPresets: [],            // Custom aspect ratio presets
  imageUrl: null,               // Initial image URL
  autoFillMode: 'stage'         // How to fill the crop area
};

/**
 * OneImageCropComponent - A comprehensive image cropping component for Angular
 *
 * This component provides a full-featured image cropping interface with support for:
 * - Image rotation, zooming, and mirroring
 * - Multiple aspect ratio options
 * - Drag & drop file upload
 * - Undo/redo functionality
 * - Image filters
 * - Keyboard shortcuts
 * - Multiple export formats
 *
 * @example
 * Basic usage:
 * ```html
 * <one-image-crop
 *   [enableRotate]="true"
 *   [enableZoom]="true"
 *   [outputFormat]="'image/jpeg'"
 *   [outputQuality]="0.8"
 *   (onImageCroppedAction)="handleCroppedImage($event)">
 * </one-image-crop>
 * ```
 *
 * @example
 * Advanced configuration:
 * ```html
 * <one-image-crop
 *   [config]="{
 *     enableRotate: true,
 *     enableFilters: true,
 *     enableHistory: true,
 *     outputFormat: 'image/png',
 *     maxOutputWidth: 1024,
 *     maxOutputHeight: 768
 *   }"
 *   (onImageCroppedAction)="handleCroppedImage($event)"
 *   (onHistoryChange)="handleHistoryChange($event)">
 * </one-image-crop>
 * ```
 */
@Component({
  selector: 'one-image-crop',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './one-image-crop.component.html',
  styleUrls: ['./one-image-crop.component.scss'],
  encapsulation: ViewEncapsulation.None,
  providers: [
    CropCalculationService,
    ImageTransformService,
    HistoryService,
    ImageLoaderService,
    ExportService,
    CanvasRendererService,
    InteractionHandlerService,
    PresetService,
    AutoCropService,
    FilterService,
    CropEvents,
    CropEventBus
  ],
  imports: [
    NgIf,
    FormsModule,
    DecimalPipe,
    NgStyle,
    CdkTrapFocus,
    NgForOf
  ]
})
export class OneImageCropComponent implements AfterViewInit, OnDestroy, OnChanges {

  // ============================================================================
  // INPUT PROPERTIES
  // ============================================================================

  /**
   * Configuration object that overrides individual input properties
   * This provides a convenient way to configure multiple options at once
   * @example
   * ```typescript
   * config = {
   *   enableRotate: true,
   *   enableZoom: true,
   *   outputFormat: 'image/jpeg',
   *   outputQuality: 0.8
   * };
   * ```
   */
  @Input() set config(value: Partial<ImageCropConfig>) {
    this._config = { ...DEFAULT_CONFIG, ...value };
    this.applyConfig();
  }

  // Transform control inputs
  /** Enable/disable image rotation controls */
  @Input() enableRotate = true;
  /** Enable/disable image mirroring controls */
  @Input() enableMirror = true;
  /** Enable/disable zoom controls */
  @Input() enableZoom = true;
  /** Enable/disable free rotation (allows any angle, not just 90° increments) */
  @Input() enableFreeRotation = true;
  /** Enable/disable keyboard shortcuts */
  @Input() enableShortcuts = false;

  // Component behavior inputs
  /** Disable drag & drop file upload functionality */
  @Input() disableDragDrop = false;
  /** Disable the entire component */
  @Input() disable = false;

  // Export configuration inputs
  /** Output image format: 'image/png', 'image/jpeg', or 'image/webp' */
  @Input() outputFormat: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png';
  /** JPEG quality (0.0 to 1.0, only applies to JPEG format) */
  @Input() outputQuality = 0.92;
  /** Maximum output image width (optional) */
  @Input() maxOutputWidth?: number;
  /** Maximum output image height (optional) */
  @Input() maxOutputHeight?: number;
  /** Maximum file size in bytes */
  @Input() maxBytes = 1024 * 1024;
  /** Output type: 'file' (File object), 'base64' (data URL), or 'both' */
  @Input() emitType: 'file' | 'base64' | 'both' = 'file';

  // Image source input
  /** Initial image URL to load */
  @Input() imageUrl: string | null = null;

  // Feature toggle inputs
  /** Enable/disable image filters */
  @Input() enableFilters = false;
  /** Enable/disable aspect ratio presets */
  @Input() enablePresets = false;
  /** Enable/disable undo/redo functionality */
  @Input() enableHistory = true;
  /** Enable/disable multiple crop areas */
  @Input() enableMultipleCrops = false;
  /** Enable/disable automatic crop detection */
  @Input() enableAutoCrop = false;

  // UI display inputs
  /** Show/hide crop guidelines */
  @Input() showGuidelines = true;
  /** Type of guidelines to display */
  @Input() guidelineType: 'rule-of-thirds' | 'golden-ratio' | 'diagonal' = 'rule-of-thirds';

  // ============================================================================
  // OUTPUT EVENTS
  // ============================================================================

  /** Emitted when image is cropped and a File object is ready */
  @Output() onImageCroppedAction = new EventEmitter<File>();
  /** Emitted when image is cropped and base64 data URL is ready */
  @Output() onImageCroppedBase64 = new EventEmitter<string>();
  /** Emitted when history state changes (for undo/redo buttons) */
  @Output() onHistoryChange = new EventEmitter<{canUndo: boolean; canRedo: boolean;}>();
  /** Emitted when filter settings change */
  @Output() onFiltersChange = new EventEmitter<any>();
  /** Emitted when multiple crops are exported */
  @Output() onMultipleCropsExport = new EventEmitter<{crops: File[]; metadata: any[];}>();

  // ============================================================================
  // TEMPLATE REFERENCE VARIABLES
  // ============================================================================

  /** Reference to the main image container element */
  @ViewChild('imageContainer', { static: false }) imageContainerRef?: ElementRef<HTMLElement>;
  /** Reference to the crop image element */
  @ViewChild('cropImage', { static: false }) cropImageRef?: ElementRef<HTMLImageElement>;
  /** Reference to the image wrapper element */
  @ViewChild('imageWrapperEl', { static: false }) imageWrapperEl?: ElementRef<HTMLDivElement>;
  /** Reference to the modal content element */
  @ViewChild('modalContent', { static: false }) modalContent?: ElementRef<HTMLElement>;
  /** Reference to the crop area element */
  @ViewChild('cropAreaEl', { static: false }) cropAreaEl?: ElementRef<HTMLDivElement>;

  // ============================================================================
  // COMPONENT STATE
  // ============================================================================

  /**
   * Current image state including dimensions and display properties
   */
  imageState: ImageState = {
    src: null,              // Image data URL
    originalWidth: 0,       // Original image width in pixels
    originalHeight: 0,      // Original image height in pixels
    displayWidth: 0,        // Display width in the UI
    displayHeight: 0,       // Display height in the UI
    isVertical: false,      // Whether image is taller than wide
    containerWidth: 0,      // Container width
    containerHeight: 0      // Container height
  };

  /**
   * Current crop rectangle
   * Coordinates are relative to the displayed image
   */
  crop: CropRect = { x: 50, y: 50, width: 50, height: 100 };

  /** Current aspect ratio constraint (null = free crop) */
  aspectRatio: number | null = null;
  /** Currently selected aspect ratio from UI */
  selectedAspectRatio: number | null = null;

  /**
   * Available aspect ratio options for the UI
   */
  aspectRatioOptions: AspectRatioOption[] = [
    { label: 'Free', value: null },
    { label: '1:1', value: 1 },           // Square
    { label: '4:3', value: 4 / 3 },       // Standard photo
    { label: '3:4', value: 3 / 4 },       // Portrait photo
    { label: '16:9', value: 16 / 9 },     // Widescreen
    { label: '9:16', value: 9 / 16 },     // Vertical video
    { label: '3:2', value: 3 / 2 },       // Classic 35mm
    { label: '2:3', value: 2 / 3 },       // Portrait 35mm
  ];

  // UI state properties
  /** Whether user is currently dragging an element */
  isDragging = false;
  /** Source URL of the final cropped result */
  resultSrc: string | null = null;
  /** Width of the final cropped result */
  resultWidth = 0;
  /** Height of the final cropped result */
  resultHeight = 0;
  /** Object URL for cleanup */
  private objectUrl?: string;

  /** Tick marks for the rotation slider UI (from -45° to +45°) */
  ticks: number[] = Array.from({ length: 91 }, (_, i) => -45 + i);

  // Internal state
  private _config: ImageCropConfig = DEFAULT_CONFIG;
  private destroy$ = new Subject<void>();
  private resizeObserver?: ResizeObserver;
  private rafId: number | null = null;
  private pendingCrop: CropRect | null = null;

  // ============================================================================
  // COMPUTED PROPERTIES (GETTERS)
  // ============================================================================

  /** Get current image source */
  get imageSrc() { return this.imageState.src; }
  /** Get current image display width */
  get imageDisplayWidth() { return this.imageState.displayWidth; }
  /** Get current image display height */
  get imageDisplayHeight() { return this.imageState.displayHeight; }
  /** Check if image is in vertical orientation */
  get isVerticalImage() { return this.imageState.isVertical; }
  /** Get current zoom level */
  get zoom() { return this.transformService.currentTransform.zoom; }
  /** Get current rotation angle */
  get rotation() { return this.transformService.currentTransform.rotation; }
  /** Get horizontal mirror state */
  get mirrorX() { return this.transformService.currentTransform.mirrorX; }
  /** Get vertical mirror state */
  get mirrorY() { return this.transformService.currentTransform.mirrorY; }
  /** Get current filter settings */
  get filters() { return this.filterService.currentFilters; }
  /** Get minimum rotation angle */
  get minAngle() { return this.transformService.minAngle; }
  /** Get maximum rotation angle */
  get maxAngle() { return this.transformService.maxAngle; }

  // ============================================================================
  // CONSTRUCTOR & LIFECYCLE
  // ============================================================================

  constructor(
    private zone: NgZone,
    private cdr: ChangeDetectorRef,
    private cropCalc: CropCalculationService,
    private transformService: ImageTransformService,
    private historyService: HistoryService,
    private imageLoader: ImageLoaderService,
    private exportService: ExportService,
    private canvasRenderer: CanvasRendererService,
    private interaction: InteractionHandlerService,
    private presetService: PresetService,
    private autoCropService: AutoCropService,
    private events: CropEvents,
    private filterService: FilterService,
    private eventBus: CropEventBus
  ) {
    this.setupSubscriptions();
  }

  /**
   * Angular lifecycle hook - called after view initialization
   * Sets up resize observer and saves initial history state
   */
  ngAfterViewInit(): void {
    this.setupResizeObserver();
    this.saveHistoryState();
  }

  /**
   * Angular lifecycle hook - called when component is destroyed
   * Cleans up subscriptions, observers, and object URLs
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.resizeObserver?.disconnect();
    this.cancelRaf();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
  }

  /**
   * Angular lifecycle hook - called when input properties change
   * Handles image URL changes
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['imageUrl'] && changes['imageUrl'].currentValue) {
      this.loadImageFromUrl(changes['imageUrl'].currentValue, false);
    }
  }

  // ============================================================================
  // SETUP AND INITIALIZATION
  // ============================================================================

  /**
   * Sets up reactive subscriptions for service state changes
   * Handles transform updates, filter changes, and history state
   */
  private setupSubscriptions(): void {
    // Subscribe to transform changes (zoom, rotation, mirror)
    this.transformService.transform$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Recalculate crop boundaries when transform changes
        this.crop = this.cropCalc.clampToRotatedImage(
          this.crop,
          this.imageState,
          this.transformService.currentTransform
        );
        this.cdr.markForCheck();
      });

    // Subscribe to filter changes
    this.filterService.filters$
      .pipe(takeUntil(this.destroy$))
      .subscribe(filters => {
        this.events.onFiltersChange.emit(filters);
        this.cdr.markForCheck();
      });

    // Subscribe to history state changes (for undo/redo)
    this.historyService.historyState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.events.onHistoryChange.emit(state);
      });
  }

  /**
   * Sets up ResizeObserver to handle container size changes
   * Automatically adjusts image display when container is resized
   */
  private setupResizeObserver(): void {
    const container = this.imageContainerRef?.nativeElement?.closest('.one-image-crop-container') as HTMLElement | null;
    if (container) {
      this.resizeObserver = new ResizeObserver(() => this.reflowDisplay());
      this.resizeObserver.observe(container);
    }
  }

  /**
   * Applies configuration settings to internal services
   * Called when config input changes
   */
  private applyConfig(): void {
    // Apply custom presets if provided
    if (this._config.customPresets.length > 0) {
      this.presetService.addCustomPresets(this._config.customPresets);
    }
  }

  /**
   * Initializes preset configurations if enabled
   */
  private initializePresets(): void {
    if (this.enablePresets) {
      // Presets are already initialized in PresetService
    }
  }

  // ============================================================================
  // IMAGE LOADING
  // ============================================================================

  /**
   * Handles file input change events
   * Validates file type and loads the selected image
   * @param event - File input change event
   */
  onFileChange(event: Event): void {
    if (this.disable) return;

    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    if (!file.type.startsWith('image/')) return;

    this.openWithFile(file);
  }

  /**
   * Opens the crop modal with a File object
   * Converts file to data URL and initializes the crop interface
   * @param file - Image file to load
   */
  private openWithFile(file: File): void {
    if (this.disable) return;

    this.imageLoader.loadFromFile(file)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (dataUrl) => {
          this.imageState.src = dataUrl;
          this.eventBus.emit(CropEventType.IMAGE_LOADED, { src: dataUrl });
          this.cdr.markForCheck();

          // Focus the crop area for keyboard navigation
          setTimeout(() => this.cropAreaEl?.nativeElement?.focus(), 0);
        },
        error: (error) => {
          this.eventBus.emit(CropEventType.IMAGE_ERROR, error);
          this.events.onError.emit(error);
        }
      });
  }

  /**
   * Loads an image from a URL
   * @param url - Image URL to load
   * @param showModal - Whether to show the crop modal (true) or just set result (false)
   */
  loadImageFromUrl(url: string, showModal: boolean = false): void {
    if (!url) return;

    if (showModal) {
      // Show crop modal for editing
      this.imageState.src = url;
      this.cdr.markForCheck();
      setTimeout(() => this.cropAreaEl?.nativeElement?.focus(), 0);
    } else {
      // Convert URL to blob and set as result
      this.imageLoader.urlToBlob(url).then(blob => {
        this.setResultFromBlob(blob);
      }).catch(error => {
        console.error('Failed to convert URL to blob:', error);
      });
    }
  }

  /**
   * Handles image load event from the img element
   * Updates image state with natural dimensions and triggers display reflow
   * @param img - The loaded image element
   */
  onImageLoad(img: HTMLImageElement): void {
    this.imageState.originalWidth = img.naturalWidth;
    this.imageState.originalHeight = img.naturalHeight;
    this.imageState.isVertical = this.imageState.originalHeight > this.imageState.originalWidth;

    this.reflowDisplay();

    this.events.onImageLoad.emit({
      width: img.naturalWidth,
      height: img.naturalHeight
    });
  }

  // ============================================================================
  // DISPLAY CALCULATIONS
  // ============================================================================

  /**
   * Recalculates display dimensions and repositions crop area
   * Called when container is resized or image is loaded
   */
  private reflowDisplay(): void {
    const containerEl = this.imageContainerRef?.nativeElement?.closest('.one-image-crop-container') as HTMLElement | null;

    if (containerEl) {
      // Use actual container dimensions minus padding
      this.imageState.containerWidth = Math.max(0, containerEl.clientWidth - 32);
      this.imageState.containerHeight = Math.max(0, containerEl.clientHeight - 32);
    } else {
      // Fallback dimensions based on image orientation
      this.imageState.containerWidth = this.imageState.isVertical ? 500 : 700;
      this.imageState.containerHeight = this.imageState.isVertical ? 700 : 500;
    }

    this.calculateBaseDisplaySize();
    this.initializeCropArea();
    this.cdr.markForCheck();
  }

  /**
   * Calculates the base display size for the image
   * Sets display width/height to fit within the container
   */
  private calculateBaseDisplaySize(): void {
    const iw = this.imageState.originalWidth;
    const ih = this.imageState.originalHeight;

    if (!iw || !ih) return;

    // For now, use full container dimensions
    // In a real implementation, you'd calculate aspect-ratio-preserving dimensions
    this.imageState.displayWidth = Math.max(1, Math.floor(this.imageState.containerWidth));
    this.imageState.displayHeight = Math.max(1, Math.floor(this.imageState.containerHeight));
  }

  /**
   * Initializes the crop area with default dimensions and position
   * Respects current aspect ratio constraints
   */
  private initializeCropArea(): void {
    let cropWidth: number;
    let cropHeight: number;

    if (this.selectedAspectRatio === null) {
      // Free crop - use percentage of display area
      cropWidth = Math.floor(this.imageState.displayWidth * 0.4);
      cropHeight = Math.floor(this.imageState.displayHeight * 0.7);
    } else {
      // Constrained aspect ratio
      const ratio = this.selectedAspectRatio;
      const maxWidth = this.imageState.displayWidth * 0.4;
      const maxHeight = this.imageState.displayHeight * 0.8;

      if (ratio >= 1) {
        // Landscape or square
        cropWidth = Math.min(maxWidth, maxHeight * ratio);
        cropHeight = cropWidth / ratio;
      } else {
        // Portrait
        cropHeight = Math.min(maxHeight, maxWidth / ratio);
        cropWidth = cropHeight * ratio;
      }
    }

    // Center the crop area
    this.crop = this.cropCalc.constrain({
      x: Math.floor((this.imageState.displayWidth - cropWidth) / 2),
      y: Math.floor((this.imageState.displayHeight - cropHeight) / 2),
      width: Math.floor(cropWidth),
      height: Math.floor(cropHeight),
    }, this.imageState);

    // Ensure crop fits within rotated image bounds
    this.crop = this.cropCalc.clampToRotatedImage(
      this.crop,
      this.imageState,
      this.transformService.currentTransform
    );
  }

  // ============================================================================
  // TRANSFORM METHODS
  // ============================================================================

  /**
   * Generates CSS transform string for the image
   * Combines zoom, rotation, and mirroring transforms
   * @returns CSS transform string
   */
  getImageTransform(): string {
    const effectiveZoom = this.getEffectiveZoom();
    return this.transformService.getTransformString(effectiveZoom);
  }

  /**
   * Calculates effective zoom level including auto-zoom for rotation
   * Ensures rotated image still fits within display bounds
   * @returns Effective zoom multiplier
   */
  private getEffectiveZoom(): number {
    const autoZoom = this.getAutoZoomForRotation();
    return Math.max(this.zoom, autoZoom);
  }

  /**
   * Calculates minimum zoom required to fit rotated image
   * Prevents image from becoming smaller than display area when rotated
   * @returns Minimum zoom level for current rotation
   */
  private getAutoZoomForRotation(): number {
    if (!this.imageState.displayWidth || !this.imageState.displayHeight) return this.zoom;

    const baseW = this.imageState.displayWidth;
    const baseH = this.imageState.displayHeight;
    const rad = Math.abs(this.rotation % 360) * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    // Calculate rotated bounding box dimensions
    const wRot = Math.abs(baseW * cos) + Math.abs(baseH * sin);
    const hRot = Math.abs(baseW * sin) + Math.abs(baseH * cos);

    if (wRot === 0 || hRot === 0) return this.zoom;

    // Calculate scale needed to fit rotated image
    const sW = baseW / wRot;
    const sH = baseH / hRot;

    return Math.max(sW, sH, 0.1);
  }

  /**
   * Calculates CSS clip-path for crop mask overlay
   * Creates a mask that shows only the crop area
   * @returns CSS padding string for mask positioning
   */
  get maskPadding(): string {
    const top = this.crop.y;
    const right = Math.max(0, this.imageState.displayWidth - (this.crop.x + this.crop.width));
    const bottom = Math.max(0, this.imageState.displayHeight - (this.crop.y + this.crop.height));
    const left = this.crop.x;
    return `${top}px ${right}px ${bottom}px ${left}px`;
  }

  // ============================================================================
  // TRANSFORM CONTROLS
  // ============================================================================

  /** Zoom in by a fixed increment */
  zoomIn(): void { this.transformService.zoomIn(); }

  /** Zoom out by a fixed increment */
  zoomOut(): void { this.transformService.zoomOut(); }

  /** Rotate left by 90 degrees */
  rotateLeft(): void { this.transformService.rotateLeft(); }

  /** Rotate right by 90 degrees */
  rotateRight(): void { this.transformService.rotateRight(); }

  /** Toggle horizontal mirroring */
  mirrorHorizontal(): void { this.transformService.mirrorHorizontal(); }

  /** Toggle vertical mirroring */
  mirrorVertical(): void { this.transformService.mirrorVertical(); }

  /**
   * Set specific rotation angle
   * @param degrees - Rotation angle in degrees
   */
  setRotation(degrees: number): void {
    this.transformService.setRotation(degrees);
    this.saveHistoryState();
  }

  /**
   * Set aspect ratio constraint for crop area
   * @param ratio - Aspect ratio (width/height) or null for free crop
   */
  setAspectRatio(ratio: number | null): void {
    const oldRatio = this.aspectRatio;
    this.aspectRatio = ratio;
    this.selectedAspectRatio = ratio;

    if (ratio !== null) {
      // Apply aspect ratio to current crop
      this.crop = this.cropCalc.applyAspectRatio(this.crop, ratio, this.imageState);
      this.crop = this.cropCalc.clampToRotatedImage(
        this.crop,
        this.imageState,
        this.transformService.currentTransform
      );
    }

    // Save to history if ratio changed
    if (oldRatio !== this.aspectRatio) {
      this.saveHistoryState();
    }

    this.cdr.markForCheck();
  }

  /**
   * Reset zoom and rotation to fit image in container
   */
  fitToContainer(): void {
    this.transformService.reset();
    this.calculateBaseDisplaySize();
    this.initializeCropArea();
    this.cdr.markForCheck();
  }

  /**
   * Reset all transformations and crop settings to defaults
   */
  resetCrop(): void {
    this.transformService.reset();
    this.selectedAspectRatio = null;
    this.aspectRatio = null;
    this.calculateBaseDisplaySize();
    this.initializeCropArea();
    this.cdr.markForCheck();
  }

  // ============================================================================
  // HISTORY MANAGEMENT
  // ============================================================================

  /**
   * Saves current state to history for undo/redo functionality
   * Only saves if history is enabled
   */
  private saveHistoryState(): void {
    if (!this.enableHistory) return;

    const state: HistoryState = {
      crop: { ...this.crop },
      zoom: this.zoom,
      rotation: this.rotation,
      mirrorX: this.mirrorX,
      mirrorY: this.mirrorY,
      filters: { ...this.filters },
      aspectRatio: this.aspectRatio
    };

    this.historyService.saveState(state);
  }

  // ============================================================================
  // INTERACTION HANDLERS
  // ============================================================================

  /**
   * Starts dragging the crop area
   * @param ev - Pointer event from drag handle
   */
  startDrag(ev: PointerEvent): void {
    ev.preventDefault();
    (ev.target as Element).setPointerCapture?.(ev.pointerId);
    this.interaction.startDrag(
      { x: ev.clientX, y: ev.clientY },
      { x: this.crop.x, y: this.crop.y }
    );
  }

  /**
   * Starts resizing the crop area from a specific handle
   * @param ev - Pointer event from resize handle
   * @param handle - Which resize handle was activated
   */
  startResize(ev: PointerEvent, handle: ResizeHandle): void {
    ev.preventDefault();
    ev.stopPropagation();
    (ev.target as Element).setPointerCapture?.(ev.pointerId);
    this.interaction.startResize(handle, { x: ev.clientX, y: ev.clientY }, this.crop);
  }

  /**
   * Handles pointer movement over the container
   * Updates crop position/size during drag/resize operations
   * @param ev - Pointer move event
   */
  onPointerMoveContainer(ev: PointerEvent): void {
    if (this.interaction.isResizing) {
      ev.preventDefault();
      const currentPoint = { x: ev.clientX, y: ev.clientY };
      const resizeState = this.interaction.resizeState.value;

      if (resizeState.active && resizeState.handle) {
        const newCrop = this.calculateResize(
          currentPoint,
          resizeState.startPoint,
          resizeState.startCrop,
          resizeState.handle
        );
        this.scheduleCropUpdate(newCrop);
      }
    } else if (this.interaction.isDragging) {
      ev.preventDefault();
      const currentPoint = { x: ev.clientX, y: ev.clientY };
      const dragState = this.interaction.dragState.value;

      if (dragState.active) {
        const deltaX = currentPoint.x - dragState.startPoint.x;
        const deltaY = currentPoint.y - dragState.startPoint.y;

        const newCrop = {
          ...this.crop,
          x: dragState.startCrop.x + deltaX,
          y: dragState.startCrop.y + deltaY
        };
        this.scheduleCropUpdate(newCrop);
      }
    }
  }

  /**
   * Calculates new crop dimensions during resize operation
   * @param currentPoint - Current mouse/pointer position
   * @param startPoint - Initial pointer position when resize started
   * @param startCrop - Initial crop rectangle when resize started
   * @param handle - Which resize handle is being dragged
   * @returns New crop rectangle
   */
  private calculateResize(
    currentPoint: Point,
    startPoint: Point,
    startCrop: CropRect,
    handle: ResizeHandle
  ): CropRect {
    const deltaX = currentPoint.x - startPoint.x;
    const deltaY = currentPoint.y - startPoint.y;

    let newCrop = { ...startCrop };

    // Apply resize based on which handle is being dragged
    switch (handle) {
      case 'top-left':
        newCrop.x = startCrop.x + deltaX;
        newCrop.y = startCrop.y + deltaY;
        newCrop.width = startCrop.width - deltaX;
        newCrop.height = startCrop.height - deltaY;
        break;
      case 'top-right':
        newCrop.y = startCrop.y + deltaY;
        newCrop.width = startCrop.width + deltaX;
        newCrop.height = startCrop.height - deltaY;
        break;
      case 'bottom-left':
        newCrop.x = startCrop.x + deltaX;
        newCrop.width = startCrop.width - deltaX;
        newCrop.height = startCrop.height + deltaY;
        break;
      case 'bottom-right':
        newCrop.width = startCrop.width + deltaX;
        newCrop.height = startCrop.height + deltaY;
        break;
      case 'top':
        newCrop.y = startCrop.y + deltaY;
        newCrop.height = startCrop.height - deltaY;
        break;
      case 'bottom':
        newCrop.height = startCrop.height + deltaY;
        break;
      case 'left':
        newCrop.x = startCrop.x + deltaX;
        newCrop.width = startCrop.width - deltaX;
        break;
      case 'right':
        newCrop.width = startCrop.width + deltaX;
        break;
    }

    // Ensure minimum crop size to prevent invalid dimensions
    const minSize = 20;
    if (newCrop.width < minSize) {
      if (handle.includes('left')) {
        newCrop.x = startCrop.x + startCrop.width - minSize;
      }
      newCrop.width = minSize;
    }
    if (newCrop.height < minSize) {
      if (handle.includes('top')) {
        newCrop.y = startCrop.y + startCrop.height - minSize;
      }
      newCrop.height = minSize;
    }

    return newCrop;
  }

  /**
   * Schedules a crop update using requestAnimationFrame for smooth performance
   * Prevents excessive DOM updates during fast pointer movements
   * @param next - New crop rectangle to apply
   */
  private scheduleCropUpdate(next: CropRect): void {
    // Constrain crop to image bounds
    const bounded = this.cropCalc.constrain(next, this.imageState);
    this.pendingCrop = this.cropCalc.clampToRotatedImage(
      bounded,
      this.imageState,
      this.transformService.currentTransform
    );

    // Only schedule one RAF at a time
    if (this.rafId !== null) return;

    this.zone.runOutsideAngular(() => {
      this.rafId = requestAnimationFrame(() => {
        if (this.pendingCrop) {
          this.crop = this.pendingCrop;
          this.pendingCrop = null;
          this.cdr.detectChanges();
        }
        this.rafId = null;
      });
    });
  }

  /**
   * Cancels any pending requestAnimationFrame
   */
  private cancelRaf(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  // ============================================================================
  // EXPORT METHODS
  // ============================================================================

  /**
   * Applies the current crop and exports the result
   * This is the main method called when user confirms the crop
   *
   * @example
   * ```typescript
   * // Component will emit events based on emitType setting:
   * // - onImageCroppedAction: File object
   * // - onImageCroppedBase64: base64 data URL
   * await this.applyCrop();
   * ```
   */
  async applyCrop(): Promise<void> {
    if (!this.imageState.src) return;

    // Load the original image
    const img = await this.imageLoader.loadFromUrl(this.imageState.src).toPromise();
    if (!img) return;

    // Render cropped image to canvas with all transforms and filters applied
    const canvas = this.canvasRenderer.drawCroppedCanvas(
      img,
      this.crop,
      this.imageState,
      this.transformService.currentTransform,
      this.enableFilters ? this.filters : undefined
    );

    // Prepare export options
    const exportOptions: ExportOptions = {
      format: this.outputFormat,
      quality: this.outputQuality,
      maxOutputWidth: this.maxOutputWidth,
      maxOutputHeight: this.maxOutputHeight,
      maxBytes: this.maxBytes
    };

    // Export canvas to blob
    const { blob } = await this.exportService.exportImage(canvas, exportOptions);

    if (blob) {
      // Set result for display
      this.setResultFromBlob(blob);
      this.closeModal();

      // Emit appropriate events based on emitType setting
      if (this.emitType === 'file' || this.emitType === 'both') {
        const ext = this.outputFormat.split('/')[1];
        const file = new File([blob], `cropped-image.${ext}`, { type: this.outputFormat });
        this.events.onImageCroppedAction.emit(file);
      }

      if (this.emitType === 'base64' || this.emitType === 'both') {
        const dataUrl = await this.exportService.blobToDataURL(blob);
        this.events.onImageCroppedBase64.emit(dataUrl);
      }
    }
  }

  /**
   * Sets the final result from a blob
   * Creates object URL and updates result display
   * @param blob - Image blob to set as result
   */
  private setResultFromBlob(blob: Blob): void {
    // Clean up previous object URL
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);

    // Create new object URL
    this.objectUrl = URL.createObjectURL(blob);
    this.resultSrc = this.objectUrl;

    // Probe image dimensions
    const probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.src = this.objectUrl;
    probe.onload = () => {
      this.resultWidth = probe.naturalWidth || 0;
      this.resultHeight = probe.naturalHeight || 0;
      this.cdr.markForCheck();
    };

    this.cdr.markForCheck();
  }

  /**
   * Closes the crop modal and resets interaction state
   */
  closeModal(): void {
    this.imageState.src = null;
    this.interaction.reset();
    this.eventBus.emit(CropEventType.MODAL_CLOSE);
    this.cdr.markForCheck();
  }

  // ============================================================================
  // DRAG & DROP HANDLERS
  // ============================================================================

  /**
   * Handles drag over events for file upload
   * @param e - Drag event
   */
  onDragOver(e: DragEvent): void {
    if (this.disableDragDrop || this.disable) return;
    e.preventDefault();
    if (!this.isDragging) {
      this.isDragging = true;
      this.cdr.markForCheck();
    }
  }

  /**
   * Handles drag leave events
   * @param e - Drag event
   */
  onDragLeave(e: DragEvent): void {
    if (this.disableDragDrop || this.disable) return;
    e.preventDefault();
    if (this.isDragging) {
      this.isDragging = false;
      this.cdr.markForCheck();
    }
  }

  /**
   * Handles file drop events
   * Validates and loads dropped image files
   * @param e - Drop event
   */
  onDrop(e: DragEvent): void {
    if (this.disableDragDrop || this.disable) return;
    e.preventDefault();
    this.isDragging = false;

    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      this.openWithFile(file);
    }

    this.cdr.markForCheck();
  }

  // ============================================================================
  // UTILITY METHODS & EVENT HANDLERS
  // ============================================================================

  /**
   * Converts rotation angle to percentage for slider UI
   * @param angle - Rotation angle in degrees
   * @returns Percentage position (0-100)
   */
  tickToPercent(angle: number): number {
    return ((angle - this.minAngle) / (this.maxAngle - this.minAngle)) * 100;
  }

  // ============================================================================
  // STUB METHODS FOR TEMPLATE COMPATIBILITY
  // These methods provide hooks for additional functionality that could be implemented
  // ============================================================================

  /** Handles wrapper pointer down events (for image panning) */
  onWrapperPointerDown(ev: PointerEvent): void {
    // Could be used to implement image panning functionality
  }

  /** Handles rotation control movement */
  onRotateMove(ev: PointerEvent): void {
    // Could be used for continuous rotation during drag
  }

  /** Stops rotation interaction */
  stopRotate(): void {
    // Could be used to end rotation interaction
  }

  /** Starts image interaction (panning, etc.) */
  startImageInteraction(ev: PointerEvent): void {
    // Could be used to start image panning or other interactions
  }

  /** Starts rotation from rotation control */
  startRotate(ev: PointerEvent): void {
    // Could be used to start rotation interaction
  }

  /** Handles rotation bar pointer down */
  onRotateBarDown(ev: PointerEvent): void {
    // Could be used for rotation bar interaction
  }

  /** Handles rotation bar movement */
  onRotateBarMove(ev: PointerEvent): void {
    // Could be used for rotation bar dragging
  }

  /** Handles rotation bar pointer up */
  onRotateBarUp(ev: PointerEvent): void {
    // Could be used to end rotation bar interaction
  }

  /**
   * Handles pointer down on container
   * @param ev - Pointer event
   */
  onPointerDownContainer(ev: PointerEvent): void {
    // Handle pointer down on container - could be used to start image panning
    ev.preventDefault();
  }

  /**
   * Handles pointer up on container
   * Stops any active interactions
   * @param ev - Pointer event
   */
  onPointerUpContainer(ev: PointerEvent): void {
    // Handle pointer up on container - stop any active interactions
    this.interaction.stopDrag();
    this.interaction.stopResize();
  }

  /**
   * Handles keyboard events on crop area
   * @param ev - Keyboard event
   */
  onCropKeydown(ev: KeyboardEvent): void {
    // Could implement keyboard shortcuts for crop manipulation
    // Example: Arrow keys to move crop, Shift+arrows to resize, etc.
  }

  /**
   * Handles mouse wheel events for zooming
   * @param ev - Wheel event
   */
  onWheel(ev: WheelEvent): void {
    // Could implement mouse wheel zooming
    // ev.preventDefault();
    // const delta = ev.deltaY > 0 ? -0.1 : 0.1;
    // this.transformService.adjustZoom(delta);
  }

  /**
   * Handles escape key to close modal
   */
  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.imageState.src) this.closeModal();
  }
}
