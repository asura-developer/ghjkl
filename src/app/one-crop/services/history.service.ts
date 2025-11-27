import {Injectable} from "@angular/core";
import {HistoryState} from "../interfaces";
import {BehaviorSubject} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class HistoryService {
  private history: HistoryState[] = [];
  private historyIndex = -1;
  private readonly maxHistorySize = 20;

  private historyStateSubject = new BehaviorSubject<{
    canUndo: boolean;
    canRedo: boolean;
  }>({ canUndo: false, canRedo: false });

  get historyState$() {
    return this.historyStateSubject.asObservable();
  }

  saveState(state: HistoryState): void {
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push({ ...state });

    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    } else {
      this.historyIndex++;
    }

    this.updateHistoryState();
  }

  undo(): HistoryState | null {
    if (this.historyIndex <= 0) return null;

    this.historyIndex--;
    this.updateHistoryState();
    return { ...this.history[this.historyIndex] };
  }

  redo(): HistoryState | null {
    if (this.historyIndex >= this.history.length - 1) return null;

    this.historyIndex++;
    this.updateHistoryState();
    return { ...this.history[this.historyIndex] };
  }

  clear(): void {
    this.history = [];
    this.historyIndex = -1;
    this.updateHistoryState();
  }

  private updateHistoryState(): void {
    this.historyStateSubject.next({
      canUndo: this.historyIndex > 0,
      canRedo: this.historyIndex < this.history.length - 1
    });
  }
}
