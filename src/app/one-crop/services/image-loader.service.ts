import {Injectable} from "@angular/core";
import {from, Observable, throwError} from "rxjs";
import {catchError} from "rxjs/operators";

@Injectable({
  providedIn: 'root'
})
export class ImageLoaderService {

  loadFromFile(file: File): Observable<string> {
    return from(this.fileToDataUrl(file)).pipe(
      catchError(error => throwError(() => ({
        type: 'load',
        message: 'Failed to load image file',
        error
      })))
    );
  }

  loadFromUrl(url: string): Observable<HTMLImageElement> {
    return from(this.loadImage(url)).pipe(
      catchError(error => throwError(() => ({
        type: 'load',
        message: 'Failed to load image from URL',
        error
      })))
    );
  }

  async urlToBlob(url: string): Promise<Blob> {
    if (url.startsWith('data:')) {
      return this.dataUrlToBlob(url);
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.blob();
  }

  private async fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: any) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private async loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = src;
    });
  }

  private dataUrlToBlob(dataUrl: string): Blob {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }
}
