import {Injectable} from "@angular/core";
import {FilterState} from "../interfaces";
import {BehaviorSubject, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class FilterService {
  private defaultFilters: FilterState = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0
  };

  private filtersSubject = new BehaviorSubject<FilterState>(this.defaultFilters);

  get filters$(): Observable<FilterState> {
    return this.filtersSubject.asObservable();
  }

  get currentFilters(): FilterState {
    return this.filtersSubject.value;
  }

  setBrightness(value: number): void {
    this.updateFilter('brightness', Math.max(0, Math.min(200, value)));
  }

  setContrast(value: number): void {
    this.updateFilter('contrast', Math.max(0, Math.min(200, value)));
  }

  setSaturation(value: number): void {
    this.updateFilter('saturation', Math.max(0, Math.min(200, value)));
  }

  setHue(value: number): void {
    this.updateFilter('hue', Math.max(-180, Math.min(180, value)));
  }

  reset(): void {
    this.filtersSubject.next({ ...this.defaultFilters });
  }

  getFilterString(): string {
    const { brightness, contrast, saturation, hue } = this.currentFilters;
    return `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg)`;
  }

  private updateFilter(key: keyof FilterState, value: number): void {
    this.filtersSubject.next({
      ...this.currentFilters,
      [key]: value
    });
  }
}
