import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PageSizeOption } from 'src/app/data/models/constants/title-status-option.const';

@Component({
  selector: 'grid-pagination',
  templateUrl: './grid-pagination.component.html',
  styleUrls: ['./grid-pagination.component.scss']
})
export class GridPaginationComponent{

  @Input() total: number = 0;
  @Input() currentPage: number = 1;
  @Input() lastPage: number = 1;
  @Input() perPage: number = 0;
  @Input() firstRowIndex: number = 1;
  @Input() lastRowIndex: number = 1;

  @Output() goToFirst = new EventEmitter();
  @Output() goToPrevious = new EventEmitter();
  @Output() goToNext = new EventEmitter();
  @Output() goToLast = new EventEmitter();
  @Output() pageSizeChange = new EventEmitter();

  pageSizeOption: { text: string; value: number; }[] = PageSizeOption;
  pageSize: number = PageSizeOption[0].value;

  onPageSizeSelectionChanged(pageSize: number) {
    this.pageSize = pageSize;
    this.pageSizeChange.emit(this.pageSize);
  }
  
  btFirst() {
    if (!(this.perPage < this.total && this.currentPage > 1)) return;
    this.goToFirst.emit(this.currentPage);
  }

  btPrevious() {
    if (!(this.perPage < this.total && this.currentPage > 1)) return;
    this.goToPrevious.emit(this.currentPage);
  }

  btNext() {

    if (!(this.perPage < this.total && this.currentPage < this.lastPage)) return;
    this.goToNext.emit(this.currentPage);
  }

  btLast() {
    if (!(this.perPage < this.total && this.currentPage < this.lastPage)) return;
    this.goToLast.emit(this.currentPage);
  }
}
