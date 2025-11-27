import {Injectable} from "@angular/core";
import {CropRect, ImageState, ImageTransform} from "../interfaces";

@Injectable({
  providedIn: 'root'
})
export class CropCalculationService {

  constrain(crop: CropRect, imageState: ImageState, minSize: number = 30): CropRect {
    let x = Math.max(0, crop.x);
    let y = Math.max(0, crop.y);
    let w = Math.max(minSize, crop.width);
    let h = Math.max(minSize, crop.height);

    if (x + w > imageState.displayWidth) {
      w = imageState.displayWidth - x;
    }
    if (y + h > imageState.displayHeight) {
      h = imageState.displayHeight - y;
    }
    if (x > imageState.displayWidth - minSize) {
      x = imageState.displayWidth - minSize;
    }
    if (y > imageState.displayHeight - minSize) {
      y = imageState.displayHeight - minSize;
    }

    return { x, y, width: w, height: h };
  }

  applyAspectRatio(crop: CropRect, ratio: number, imageState: ImageState): CropRect {
    const centerX = crop.x + crop.width / 2;
    const centerY = crop.y + crop.height / 2;

    let newWidth = crop.width;
    let newHeight = crop.height;

    if (crop.width / crop.height > ratio) {
      newWidth = Math.round(crop.height * ratio);
    } else {
      newHeight = Math.round(crop.width / ratio);
    }

    const maxWidth = imageState.displayWidth * 0.95;
    const maxHeight = imageState.displayHeight * 0.95;

    if (newWidth > maxWidth) {
      newWidth = maxWidth;
      newHeight = newWidth / ratio;
    }
    if (newHeight > maxHeight) {
      newHeight = maxHeight;
      newWidth = newHeight * ratio;
    }

    return {
      width: Math.floor(newWidth),
      height: Math.floor(newHeight),
      x: Math.floor(centerX - newWidth / 2),
      y: Math.floor(centerY - newHeight / 2),
    };
  }

  clampToRotatedImage(
    crop: CropRect,
    imageState: ImageState,
    transform: ImageTransform
  ): CropRect {
    const baseW = imageState.displayWidth;
    const baseH = imageState.displayHeight;

    if (!baseW || !baseH) return crop;

    const z = this.getEffectiveZoom(transform, imageState);
    const A = (baseW * z) / 2;
    const B = (baseH * z) / 2;
    const theta = Math.abs(transform.rotation % 360) * Math.PI / 180;
    const c = Math.abs(Math.cos(theta));
    const s = Math.abs(Math.sin(theta));

    let a = crop.width / 2;
    let b = crop.height / 2;

    let pX = a * c + b * s;
    let pY = a * s + b * c;

    const sizeScale = Math.min(A / pX, B / pY, 1);
    if (sizeScale < 1) {
      a *= sizeScale;
      b *= sizeScale;
      pX *= sizeScale;
      pY *= sizeScale;
    }

    const stageCx = imageState.displayWidth / 2;
    const stageCy = imageState.displayHeight / 2;

    let cx = crop.x + crop.width / 2;
    let cy = crop.y + crop.height / 2;

    const angle = (transform.rotation * Math.PI) / 180;
    const cosA = Math.cos(-angle);
    const sinA = Math.sin(-angle);
    const vx = cx - stageCx;
    const vy = cy - stageCy;
    let vxp = vx * cosA - vy * sinA;
    let vyp = vx * sinA + vy * cosA;

    const maxX = Math.max(0, A - pX);
    const maxY = Math.max(0, B - pY);
    vxp = Math.max(-maxX, Math.min(maxX, vxp));
    vyp = Math.max(-maxY, Math.min(maxY, vyp));

    const cosB = Math.cos(angle);
    const sinB = Math.sin(angle);
    const vx2 = vxp * cosB - vyp * sinB;
    const vy2 = vxp * sinB + vyp * cosB;
    cx = stageCx + vx2;
    cy = stageCy + vy2;

    const newWidth = Math.max(30, Math.floor(a * 2));
    const newHeight = Math.max(30, Math.floor(b * 2));
    const nx = Math.floor(cx - newWidth / 2);
    const ny = Math.floor(cy - newHeight / 2);

    return this.constrain({ x: nx, y: ny, width: newWidth, height: newHeight }, imageState);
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
}
