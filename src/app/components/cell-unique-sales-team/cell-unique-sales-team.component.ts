import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-cell-unique-sales-team',
  templateUrl: './cell-unique-sales-team.component.html',
  styleUrls: ['./cell-unique-sales-team.component.scss']
})
export class CellUniqueSalesTeamComponent {
  value: string;
  salesTeam: any;
  currentSalesTeamId!: number;
  showIcon: boolean = false;

  agInit(params: any): void {
    this.value = params.value;
    this.salesTeam = params.salesTeam;
    this.currentSalesTeamId = params.currentSalesTeamId;
    this.showIcon = this.salesTeam && this.salesTeam.salesTeamId!== this.currentSalesTeamId;
  }
}
