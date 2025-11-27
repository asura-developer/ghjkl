import {Injectable} from "@angular/core";
import {CropPreset} from "../interfaces";
import {BehaviorSubject, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class PresetService {
  private defaultPresets: CropPreset[] = [
    { name: 'Center Square', x: 0.25, y: 0.25, width: 0.5, height: 0.5, aspectRatio: 1 },
    { name: 'Top Half', x: 0, y: 0, width: 1, height: 0.5 },
    { name: 'Bottom Half', x: 0, y: 0.5, width: 1, height: 0.5 },
    { name: 'Left Half', x: 0, y: 0, width: 0.5, height: 1 },
    { name: 'Right Half', x: 0.5, y: 0, width: 0.5, height: 1 },
    { name: 'Profile Picture', x: 0.2, y: 0.1, width: 0.6, height: 0.8, aspectRatio: 1 },
    { name: 'Banner', x: 0.1, y: 0.3, width: 0.8, height: 0.4, aspectRatio: 16/9 }
  ];

  private presetsSubject = new BehaviorSubject<CropPreset[]>(this.defaultPresets);

  get presets$(): Observable<CropPreset[]> {
    return this.presetsSubject.asObservable();
  }

  get currentPresets(): CropPreset[] {
    return this.presetsSubject.value;
  }

  addCustomPresets(presets: CropPreset[]): void {
    const current = this.presetsSubject.value;
    this.presetsSubject.next([...current, ...presets]);
  }

  savePreset(name: string, crop: CropPreset): void {
    const presets = this.presetsSubject.value;
    const existing = presets.findIndex(p => p.name === name);

    if (existing >= 0) {
      presets[existing] = { ...crop, name };
    } else {
      presets.push({ ...crop, name });
    }

    this.presetsSubject.next([...presets]);
  }

  removePreset(name: string): void {
    const presets = this.presetsSubject.value.filter(p => p.name !== name);
    this.presetsSubject.next(presets);
  }

  resetToDefaults(): void {
    this.presetsSubject.next([...this.defaultPresets]);
  }
}
