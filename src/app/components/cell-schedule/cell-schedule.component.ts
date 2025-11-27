import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-schedule',
  templateUrl: './cell-schedule.component.html',
  styleUrls: ['./cell-schedule.component.scss']
})
export class CellScheduleComponent {
  public workingSchedule: any = {};
  constructor() {}
  agInit(params: any): void {
    this.workingSchedule = params.workingSchedule;
  }
  refresh(params: any): boolean {
    this.workingSchedule = params.workingSchedule;
    return true;
  }
}
