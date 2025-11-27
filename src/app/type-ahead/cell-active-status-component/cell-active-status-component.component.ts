import {Component} from '@angular/core';
import {NgClass} from "@angular/common";
import {OneCellRendererAngularComp} from "../renderer/base-cell-renderer";
import {CellRendererParams} from "../renderer/base-table.types";

@Component({
  selector: 'app-cell-active-status-component',
  standalone: true,
  imports: [
    NgClass
  ],
  templateUrl: './cell-active-status-component.component.html',
  styleUrl: './cell-active-status-component.component.scss'
})
export class CellActiveStatusComponentComponent implements OneCellRendererAngularComp {
  activeStatus: string = '';
  params!: CellRendererParams;

  agInit(params: CellRendererParams): void {
    this.params = params;
    this.updateActiveStatus(params.value);
  }

  refresh(params: CellRendererParams): boolean {
    this.params = params;
    this.updateActiveStatus(params.value);
    return false; // Just like your example
  }

  private updateActiveStatus(value: any): void {
    this.activeStatus = value === 1 ? 'Active' : value === 0 ? 'Inactive' : '';
  }

}
