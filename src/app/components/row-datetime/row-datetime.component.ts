import { ICellRendererAngularComp } from '@ag-grid-community/angular';
import { ICellRendererParams } from '@ag-grid-community/core';
import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';


@Component({
  selector: 'app-row-datetime',
  templateUrl: './row-datetime.component.html',
  styleUrls: ['./row-datetime.component.scss']
})
export class RowDateTimeComponent implements ICellRendererAngularComp {

  value?: any;
  params!: any;
  suffix: string;

  constructor(private datePipe: DatePipe) { }

  agInit(params: any): void {

    this.params = params;
    this.suffix = params.hasReferenceId ? params.data.referenceId ?? "" : params.suffix ?? "";

    switch (this.params.status) {

      case 1: this.value = this.datePipe.transform(this.params.data?.activeAt, 'yyyy-MM-dd HH:mm:ss') ?? null; break;
      case 2: this.value = this.datePipe.transform(this.params.data?.expireAt, 'yyyy-MM-dd HH:mm:ss') ?? null; break;

      case 3: this.value = this.datePipe.transform(this.params.data?.createdAt, 'yyyy-MM-dd HH:mm:ss') ?? null; break;
      case 4: this.value = this.datePipe.transform(this.params.data?.updatedAt, 'yyyy-MM-dd HH:mm:ss') ?? null; break;

      default: break;
    }
  }

  refresh(params: ICellRendererParams) {

    return false;
  }

  public invokeDateTimeChanged(event: any) {

    if(this.params.context && this.params.data){


      this.params.context.componentParent.rowDateTimeChanged({
        rowIndex: this.params.node.rowIndex,
        data: this.params.data,
        status: this.params.status,
        control: !(this.suffix && this.suffix.length > 0)
          ? 'cell' + this.params.colDef.field + '' + this.params.rowIndex
          : 'cell' + this.params.colDef.field + '' + this.params.rowIndex + '' + this.suffix,
        value: this.value ? this.value : null
      });
    }
  }
}
