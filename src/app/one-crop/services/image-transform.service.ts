import {Injectable} from "@angular/core";
import {BehaviorSubject, Observable} from "rxjs";
import {ImageTransform} from "../interfaces";

@Injectable({
  providedIn: 'root'
})
export class ImageTransformService {
  private transformState = new BehaviorSubject<ImageTransform>({
    zoom: 1,
    rotation: 0,
    mirrorX: false,
    mirrorY: false
  });

  readonly minAngle = -45;
  readonly maxAngle = 45;
  readonly minZoom = 0.1;
  readonly maxZoom = 3;

  get transform$(): Observable<ImageTransform> {
    return this.transformState.asObservable();
  }

  get currentTransform(): ImageTransform {
    return this.transformState.value;
  }

  setZoom(zoom: number): void {
    const clamped = Math.min(this.maxZoom, Math.max(this.minZoom, Number(zoom.toFixed(3))));
    this.updateTransform({ zoom: clamped });
  }

  zoomIn(): void {
    this.setZoom(this.currentTransform.zoom * 1.1);
  }

  zoomOut(): void {
    this.setZoom(this.currentTransform.zoom / 1.1);
  }

  setRotation(degrees: number): void {
    const clamped = Math.max(this.minAngle, Math.min(this.maxAngle, degrees));
    this.updateTransform({ rotation: Number(clamped.toFixed(1)) });
  }

  rotateLeft(): void {
    this.setRotation(this.currentTransform.rotation - 90);
  }

  rotateRight(): void {
    this.setRotation(this.currentTransform.rotation + 90);
  }

  mirrorHorizontal(): void {
    this.updateTransform({ mirrorX: !this.currentTransform.mirrorX });
  }

  mirrorVertical(): void {
    this.updateTransform({ mirrorY: !this.currentTransform.mirrorY });
  }

  reset(): void {
    this.transformState.next({
      zoom: 1,
      rotation: 0,
      mirrorX: false,
      mirrorY: false
    });
  }

  getTransformString(effectiveZoom: number): string {
    const { rotation, mirrorX, mirrorY } = this.currentTransform;
    const sx = mirrorX ? -1 : 1;
    const sy = mirrorY ? -1 : 1;
    return `translateZ(0) scale(${effectiveZoom}) rotate(${rotation}deg) scale(${sx}, ${sy})`;
  }

  private updateTransform(partial: Partial<ImageTransform>): void {
    this.transformState.next({
      ...this.currentTransform,
      ...partial
    });
  }
}
