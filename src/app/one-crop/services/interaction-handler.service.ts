import {Injectable} from "@angular/core";
import {BehaviorSubject, Observable} from "rxjs";
import {CropRect, DragState, Point, ResizeHandle, ResizeState, RotationState} from "../interfaces";

@Injectable({
  providedIn: 'root'
})
export class InteractionHandlerService {
  dragState = new BehaviorSubject<DragState>({
    active: false,
    startPoint: { x: 0, y: 0 },
    startCrop: { x: 0, y: 0 }
  });

  resizeState = new BehaviorSubject<ResizeState>({
    active: false,
    handle: null,
    startPoint: { x: 0, y: 0 },
    startCrop: { x: 0, y: 0, width: 0, height: 0 }
  });

  private rotationState = new BehaviorSubject<RotationState>({
    active: false,
    startAngle: 0,
    initialRotation: 0,
    onBar: false
  });

  private activePointers = new Map<number, PointerEvent>();
  private pinchState = {
    startZoom: 1,
    startDistance: 0
  };

  private spacePressed = false;

  get drag$(): Observable<DragState> {
    return this.dragState.asObservable();
  }

  get resize$(): Observable<ResizeState> {
    return this.resizeState.asObservable();
  }

  get rotation$(): Observable<RotationState> {
    return this.rotationState.asObservable();
  }

  get isDragging(): boolean {
    return this.dragState.value.active;
  }

  get isResizing(): boolean {
    return this.resizeState.value.active;
  }

  get isRotating(): boolean {
    return this.rotationState.value.active;
  }

  // Public getters for accessing state values
  get dragStateValue(): DragState {
    return this.dragState.value;
  }

  get resizeStateValue(): ResizeState {
    return this.resizeState.value;
  }

  get rotationStateValue(): RotationState {
    return this.rotationState.value;
  }

  startDrag(point: Point, currentCrop: Point): void {
    this.dragState.next({
      active: true,
      startPoint: point,
      startCrop: currentCrop
    });
  }

  stopDrag(): void {
    this.dragState.next({
      ...this.dragState.value,
      active: false
    });
  }

  startResize(handle: ResizeHandle, point: Point, currentCrop: CropRect): void {
    this.resizeState.next({
      active: true,
      handle,
      startPoint: point,
      startCrop: { ...currentCrop }
    });
  }

  stopResize(): void {
    this.resizeState.next({
      ...this.resizeState.value,
      active: false,
      handle: null
    });
  }

  startRotation(mouseAngle: number, currentRotation: number, onBar: boolean = false): void {
    this.rotationState.next({
      active: true,
      startAngle: mouseAngle,
      initialRotation: currentRotation,
      onBar
    });
  }

  stopRotation(): void {
    this.rotationState.next({
      ...this.rotationState.value,
      active: false,
      onBar: false
    });
  }

  addPointer(id: number, event: PointerEvent): void {
    this.activePointers.set(id, event);
  }

  removePointer(id: number): void {
    this.activePointers.delete(id);
    if (this.activePointers.size < 2) {
      this.pinchState.startDistance = 0;
    }
  }

  getActivePointers(): PointerEvent[] {
    return Array.from(this.activePointers.values());
  }

  getPinchDistance(): number | null {
    const pointers = this.getActivePointers();
    if (pointers.length !== 2) return null;

    const [a, b] = pointers;
    const dx = a.clientX - b.clientX;
    const dy = a.clientY - b.clientY;
    return Math.hypot(dx, dy);
  }

  initPinch(zoom: number): void {
    const distance = this.getPinchDistance();
    if (distance) {
      this.pinchState.startDistance = distance;
      this.pinchState.startZoom = zoom;
    }
  }

  calculatePinchZoom(): number | null {
    if (this.pinchState.startDistance === 0) return null;
    const currentDistance = this.getPinchDistance();
    if (!currentDistance) return null;

    const scale = currentDistance / this.pinchState.startDistance;
    return this.pinchState.startZoom * scale;
  }

  setSpacePressed(pressed: boolean): void {
    this.spacePressed = pressed;
  }

  isSpacePressed(): boolean {
    return this.spacePressed;
  }

  transformDelta(dx: number, dy: number, rotation: number): Point {
    let angle = rotation % 360;
    if (angle < 0) angle += 360;

    let tx = dx, ty = dy;
    switch (angle) {
      case 90:
        [tx, ty] = [ty, -tx];
        break;
      case 180:
        [tx, ty] = [-tx, -ty];
        break;
      case 270:
        [tx, ty] = [-ty, tx];
        break;
    }

    return { x: tx, y: ty };
  }

  reset(): void {
    this.stopDrag();
    this.stopResize();
    this.stopRotation();
    this.activePointers.clear();
    this.pinchState = { startZoom: 1, startDistance: 0 };
    this.spacePressed = false;
  }
}
