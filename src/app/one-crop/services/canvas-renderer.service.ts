import {Injectable} from "@angular/core";
import {CropRect, FilterState, ImageState, ImageTransform} from "../interfaces";

@Injectable({
  providedIn: 'root'
})
export class CanvasRendererService {

  drawCroppedCanvas(
    img: HTMLImageElement,
    crop: CropRect,
    imageState: ImageState,
    transform: ImageTransform,
    filters?: FilterState
  ): HTMLCanvasElement {
    const { originalWidth: ow, originalHeight: oh, displayWidth: sw, displayHeight: sh } = imageState;

    const out = document.createElement('canvas');
    if (!ow || !oh || !sw || !sh) {
      out.width = 1;
      out.height = 1;
      return out;
    }

    const z = this.getEffectiveZoom(transform, imageState);
    const containScale = Math.min(sw / ow, sh / oh);

    // Build stage canvas
    const stage = document.createElement('canvas');
    stage.width = sw;
    stage.height = sh;
    const sctx = stage.getContext('2d')!;

    sctx.save();
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';

    // Apply filters if provided
    if (filters) {
      sctx.filter = this.getFilterString(filters);
    }

    // Apply transforms
    sctx.translate(sw / 2, sh / 2);
    sctx.rotate((transform.rotation * Math.PI) / 180);
    const flipX = transform.mirrorX ? -1 : 1;
    const flipY = transform.mirrorY ? -1 : 1;
    sctx.scale(flipX * z * containScale, flipY * z * containScale);
    sctx.drawImage(img, -ow / 2, -oh / 2);
    sctx.restore();

    // Slice crop area
    const sx = Math.floor(crop.x);
    const sy = Math.floor(crop.y);
    const sWidth = Math.floor(crop.width);
    const sHeight = Math.floor(crop.height);

    out.width = Math.max(1, sWidth);
    out.height = Math.max(1, sHeight);
    const octx = out.getContext('2d')!;
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(stage, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);

    return out;
  }

  scaleCanvas(src: HTMLCanvasElement, scale: number): HTMLCanvasElement {
    const w = Math.max(1, Math.floor(src.width * scale));
    const h = Math.max(1, Math.floor(src.height * scale));
    const dst = document.createElement('canvas');
    dst.width = w;
    dst.height = h;
    const ctx = dst.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, w, h);
    return dst;
  }

  private getEffectiveZoom(transform: ImageTransform, imageState: ImageState): number {
    const autoZoom = this.getAutoZoomForRotation(transform.rotation, imageState);
    return Math.max(transform.zoom, autoZoom);
  }

  private getAutoZoomForRotation(rotation: number, imageState: ImageState): number {
    if (!imageState.displayWidth || !imageState.displayHeight) return 1;

    const baseW = imageState.displayWidth;
    const baseH = imageState.displayHeight;
    const rad = Math.abs(rotation % 360) * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const wRot = Math.abs(baseW * cos) + Math.abs(baseH * sin);
    const hRot = Math.abs(baseW * sin) + Math.abs(baseH * cos);

    if (wRot === 0 || hRot === 0) return 1;

    const sW = baseW / wRot;
    const sH = baseH / hRot;

    return Math.max(Math.max(sW, sH), 0.1);
  }

  private getFilterString(filters: FilterState): string {
    const { brightness, contrast, saturation, hue } = filters;
    return `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg)`;
  }
}
