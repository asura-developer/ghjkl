import { ComponentRef, Directive, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, Type, ViewContainerRef } from '@angular/core';
import { OneCellRendererParams } from '../models/one-column-def-types.model';
import { OneCellRendererComponent } from '../models/one-tree-data.model';
import { getFieldValue } from '../../helpers/one-cell.helper';

@Directive({
  selector: '[oneCellRendererComponent]'
})
export class OneCellRendererComponentDirective implements OnInit, OnChanges, OnDestroy {

  @Input() cellRendererComponent!: Type<any>;
  @Input() params!: OneCellRendererParams;

  private compRef?: ComponentRef<any>;

  constructor(private vcr: ViewContainerRef) {}

  ngOnInit(): void {

    this.createOrUpdateComponent();
  }

  ngOnChanges(changes: SimpleChanges): void {

    if (changes['params'] && this.compRef?.instance) {

      const refreshed = this.compRef.instance.refresh?.(this.params);

      if (!refreshed) {

        this.compRef?.destroy();
        this.compRef = undefined;

        this.createOrUpdateComponent();
      }
    }
  }

  private createOrUpdateComponent(): void {

    if (!this.cellRendererComponent) return;

    this.vcr.clear();

    this.compRef = this.vcr.createComponent(this.cellRendererComponent);

    const instance = this.compRef.instance as OneCellRendererComponent;

    if (instance.oneInit) {

      this.params = { ...this.params, value: getFieldValue(this.params.data, this.params.columnDef.field) };

      instance.oneInit(this.params);

    } else {

      Object.assign(instance, this.params);
    }
  }

  ngOnDestroy(): void {

    this.compRef?.destroy();
    this.compRef = undefined;
  }
}
