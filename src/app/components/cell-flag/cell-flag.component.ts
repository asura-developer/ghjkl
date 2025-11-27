import { Component } from '@angular/core';

@Component({
  selector: 'app-cell-flag',
  templateUrl: './cell-flag.component.html',
  styleUrl: './cell-flag.component.scss'
})
export class CellFlagComponent {

  flag: string = '';
  description: string = '';

  agInit(params: any): void {

    this.flag = params.flag || '';
    this.description = params.description? params.description : '';
  }
}
