import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { OnePaginationParams } from '../../core/models/one-pagination-types.model';
import { OnePageSizeOption } from '../../core/models/constants/one-pagination.constant';

@Component({
  selector: 'one-grid-pagination',
  templateUrl: './one-grid-pagination.component.html',
  styleUrl: './one-grid-pagination.component.scss'
})
export class OneGridPaginationComponent implements AfterViewInit {

  @Input() paginate: OnePaginationParams = {
    total: 0,
    currentPage: 1,
    lastPage: 1,
    perPage: 25,
    firstRowIndex: 1,
    lastRowIndex: 1,
  };

  @Output() goToFirst = new EventEmitter();
  @Output() goToPrevious = new EventEmitter();
  @Output() goToNext = new EventEmitter();
  @Output() goToLast = new EventEmitter();
  @Output() pageSizeChange = new EventEmitter();
  
  public pageSize: number = OnePageSizeOption[0];
  public pageSizeOptions: number[] = OnePageSizeOption;

  ngAfterViewInit(): void {

    if (this.paginate?.pageSizeOptions) {

      this.pageSizeOptions = this.paginate.pageSizeOptions;
    }
  }

  goToFirstPage() {

    if (!(this.paginate?.perPage < this.paginate?.total && this.paginate?.currentPage > 1)) return;

    this.goToFirst.emit(this.paginate?.currentPage);
  }

  goToPreviousPage() {

    if (!(this.paginate?.perPage < this.paginate?.total && this.paginate?.currentPage > 1)) return;

    this.goToPrevious.emit(this.paginate?.currentPage);
  }

  goToNextPage() {

    if (!(this.paginate?.perPage < this.paginate?.total && this.paginate?.currentPage < this.paginate?.lastPage)) return;

    this.goToNext.emit(this.paginate?.currentPage);
  }

  goToLastPage() {

    if (!(this.paginate?.perPage < this.paginate?.total && this.paginate?.currentPage < this.paginate?.lastPage)) return;

    this.goToLast.emit(this.paginate?.currentPage);
  }

  onPageSizeChange(event: Event) {

    const select = event.target as HTMLSelectElement;

    const newSize = Number(select.value);

    if (newSize !== this.pageSize) {

      this.pageSize = newSize;

      this.pageSizeChange.emit(this.pageSize);
    }
  }
}
