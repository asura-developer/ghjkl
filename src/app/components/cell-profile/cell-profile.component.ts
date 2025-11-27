import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-profile',
  templateUrl: './cell-profile.component.html',
  styleUrl: './cell-profile.component.scss'
})
export class CellProfileComponent {
  thumbnailUrl: string | null = null;
  fullName: string | null = null;
  positionTitle: string | null = null;

  agInit(params: any): void {
    // Initialize with the values passed from the cellRendererParams
    this.thumbnailUrl = params.thumbnailUrl;
    this.fullName = params.fullName;
    this.positionTitle = params.positionTitle;
  }
}
