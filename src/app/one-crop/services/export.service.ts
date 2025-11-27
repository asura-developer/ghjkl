import {Injectable} from '@angular/core';
import {ExportOptions, ExportResult, ExportSize} from '../interfaces';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  constructor() {}

  async exportImage(
    canvas: HTMLCanvasElement,
    options: ExportOptions
  ): Promise<ExportResult> {
    // Clone the canvas to avoid modifying the original
    const exportCanvas = this.cloneCanvas(canvas);

    // Apply size constraints if specified
    if (options.maxOutputWidth || options.maxOutputHeight) {
      this.resizeCanvas(exportCanvas, options.maxOutputWidth, options.maxOutputHeight);
    }

    // Start with the requested quality
    let quality = options.quality;
    let blob: Blob;

    // Try to create blob with specified quality
    blob = await this.canvasToBlob(exportCanvas, options.format, quality);

    // If maxBytes is specified and blob is too large, reduce quality
    if (options.maxBytes && blob.size > options.maxBytes) {
      const result = await this.optimizeForSize(exportCanvas, options);
      blob = result.blob;
      quality = result.quality;
    }

    return {
      blob,
      canvas: exportCanvas,
      quality
    };
  }

  async blobToDataURL(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async dataURLToBlob(dataURL: string): Promise<Blob> {
    return new Promise((resolve) => {
      const arr = dataURL.split(',');
      const mime = arr[0].match(/:(.*?);/)![1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      resolve(new Blob([u8arr], { type: mime }));
    });
  }

  downloadBlob(blob: Blob, filename: string = 'cropped-image'): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async exportMultipleSizes(
    canvas: HTMLCanvasElement,
    sizes: ExportSize[],
    options: Omit<ExportOptions, 'maxOutputWidth' | 'maxOutputHeight'>
  ): Promise<{ size: ExportSize; result: ExportResult }[]> {
    const results: { size: ExportSize; result: ExportResult }[] = [];

    for (const size of sizes) {
      const sizedOptions: ExportOptions = {
        ...options,
        maxOutputWidth: size.width,
        maxOutputHeight: size.height
      };

      const result = await this.exportImage(canvas, sizedOptions);
      results.push({ size, result });
    }

    return results;
  }

  private cloneCanvas(originalCanvas: HTMLCanvasElement): HTMLCanvasElement {
    const clonedCanvas = document.createElement('canvas');
    const clonedContext = clonedCanvas.getContext('2d')!;

    clonedCanvas.width = originalCanvas.width;
    clonedCanvas.height = originalCanvas.height;

    clonedContext.drawImage(originalCanvas, 0, 0);

    return clonedCanvas;
  }

  private resizeCanvas(
    canvas: HTMLCanvasElement,
    maxWidth?: number,
    maxHeight?: number
  ): void {
    if (!maxWidth && !maxHeight) return;

    const currentWidth = canvas.width;
    const currentHeight = canvas.height;
    const currentRatio = currentWidth / currentHeight;

    let newWidth = currentWidth;
    let newHeight = currentHeight;

    // Calculate new dimensions
    if (maxWidth && maxHeight) {
      if (currentWidth > maxWidth || currentHeight > maxHeight) {
        if (currentRatio > maxWidth / maxHeight) {
          newWidth = maxWidth;
          newHeight = maxWidth / currentRatio;
        } else {
          newHeight = maxHeight;
          newWidth = maxHeight * currentRatio;
        }
      }
    } else if (maxWidth && currentWidth > maxWidth) {
      newWidth = maxWidth;
      newHeight = maxWidth / currentRatio;
    } else if (maxHeight && currentHeight > maxHeight) {
      newHeight = maxHeight;
      newWidth = maxHeight * currentRatio;
    }

    // Only resize if dimensions changed
    if (newWidth !== currentWidth || newHeight !== currentHeight) {
      const imageData = canvas.getContext('2d')!.getImageData(0, 0, currentWidth, currentHeight);

      // Create temporary canvas for scaling
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d')!;
      tempCanvas.width = currentWidth;
      tempCanvas.height = currentHeight;
      tempCtx.putImageData(imageData, 0, 0);

      // Resize the original canvas
      canvas.width = Math.round(newWidth);
      canvas.height = Math.round(newHeight);

      // Draw scaled image
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(tempCanvas, 0, 0, currentWidth, currentHeight, 0, 0, newWidth, newHeight);
    }
  }

  private async canvasToBlob(
    canvas: HTMLCanvasElement,
    format: string,
    quality: number
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob from canvas'));
          }
        },
        format,
        quality
      );
    });
  }

  private async optimizeForSize(
    canvas: HTMLCanvasElement,
    options: ExportOptions
  ): Promise<{ blob: Blob; quality: number }> {
    let quality = options.quality;
    let blob: Blob;
    const minQuality = 0.1;
    const qualityStep = 0.1;

    // Binary search for optimal quality
    let low = minQuality;
    let high = quality;
    let bestBlob: Blob | null = null;
    let bestQuality = quality;

    while (high - low > qualityStep / 2) {
      const midQuality = (low + high) / 2;
      blob = await this.canvasToBlob(canvas, options.format, midQuality);

      if (blob.size <= options.maxBytes) {
        bestBlob = blob;
        bestQuality = midQuality;
        low = midQuality;
      } else {
        high = midQuality;
      }
    }

    // If no acceptable quality found, use minimum quality
    if (!bestBlob) {
      bestBlob = await this.canvasToBlob(canvas, options.format, minQuality);
      bestQuality = minQuality;
    }

    return { blob: bestBlob, quality: bestQuality };
  }

  // Utility method to get image dimensions from blob
  async getBlobDimensions(blob: Blob): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(blob);

      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image from blob'));
      };

      img.src = url;
    });
  }

  // Utility method to check if format supports quality
  formatSupportsQuality(format: string): boolean {
    return format === 'image/jpeg' || format === 'image/webp';
  }
}
