import { Component } from '@angular/core';
import { OneCellRendererComponent } from '../../core/models/one-tree-data.model';
import { OneCellRendererParams } from '../../core/models/one-column-def-types.model';

@Component({
  selector: 'one-grid-status',
  templateUrl: './one-grid-status.component.html',
  styleUrl: './one-grid-status.component.scss'
})
export class OneGridStatusComponent implements OneCellRendererComponent {

  protected params!: OneCellRendererParams;
  protected value = '';
  protected label = 0;
  protected type: 'enableStatus' | 'activeStatus' | null = null;

  oneInit(params: OneCellRendererParams): void {

    this.params = params;
    this.label = params?.value ?? 0;
    this.type = this.getType(params.columnDef.field);
    this.value = this.getLabel(this.type, this.label);
  }

  refresh(): boolean {

    return false;
  }

  private getType(field: string): 'enableStatus' | 'activeStatus' | null {

    return field === 'enableStatus' || field === 'activeStatus' ? field : null;
  }

  private getLabel(type: 'enableStatus' | 'activeStatus' | null, status: number): string {

    if (!type) return 'UNKNOWN';

    const labels = { enableStatus: ['Disabled', 'Enabled'], activeStatus: ['Inactive', 'Active'] } as const;

    return labels[type][status === 1 ? 1 : 0];
  }
}
