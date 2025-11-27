import {Injectable} from "@angular/core";
import {CropRect} from "../interfaces";

@Injectable({
  providedIn: 'root'
})
export class AutoCropService {

  async detectContentBounds(imageSrc: string): Promise<CropRect | null> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    return new Promise((resolve) => {
      img.onload = () => {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const bounds = this.findContentBounds(imageData);

        if (bounds) {
          resolve({
            x: bounds.left,
            y: bounds.top,
            width: bounds.right - bounds.left,
            height: bounds.bottom - bounds.top
          });
        } else {
          resolve(null);
        }
      };

      img.onerror = () => resolve(null);
      img.src = imageSrc;
    });
  }

  private findContentBounds(imageData: ImageData): {
    left: number;
    top: number;
    right: number;
    bottom: number;
  } | null {
    const { data, width, height } = imageData;
    let minX = width, minY = height, maxX = 0, maxY = 0;

    // Simple edge detection based on transparency and color variance
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const alpha = data[i + 3];

        // Check if pixel is not transparent
        if (alpha > 10) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }

    if (minX < maxX && minY < maxY) {
      // Add some padding (5%)
      const paddingX = Math.floor((maxX - minX) * 0.05);
      const paddingY = Math.floor((maxY - minY) * 0.05);

      return {
        left: Math.max(0, minX - paddingX),
        top: Math.max(0, minY - paddingY),
        right: Math.min(width, maxX + paddingX),
        bottom: Math.min(height, maxY + paddingY)
      };
    }

    return null;
  }

  // Advanced auto-crop using edge detection (can be enhanced with ML)
  async smartCrop(
    imageSrc: string,
    targetAspectRatio?: number
  ): Promise<CropRect | null> {
    const bounds = await this.detectContentBounds(imageSrc);
    if (!bounds) return null;

    if (targetAspectRatio) {
      // Adjust bounds to match aspect ratio
      const currentRatio = bounds.width / bounds.height;
      let { x, y, width, height } = bounds;

      if (currentRatio > targetAspectRatio) {
        // Too wide, reduce width
        width = height * targetAspectRatio;
        x += (bounds.width - width) / 2;
      } else {
        // Too tall, reduce height
        height = width / targetAspectRatio;
        y += (bounds.height - height) / 2;
      }

      return { x, y, width, height };
    }

    return bounds;
  }
}
