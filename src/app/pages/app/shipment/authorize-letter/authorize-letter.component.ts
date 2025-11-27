import {Component, Input} from '@angular/core';
import {Shipment} from "../../../../data/models/shipment.model";

@Component({
  selector: 'authorize-letter',
  templateUrl: './authorize-letter.component.html',
  styleUrl: './authorize-letter.component.scss'
})
export class AuthorizeLetterComponent {

  @Input() shipmentBillData?: Shipment[];

  getContainerSizeSummary(): string {
    if (!Array.isArray(this.shipmentBillData) || this.shipmentBillData.length === 0) return '';
    const counts: { [size: string]: number } = {};
    this.shipmentBillData.forEach(item => {
      if (Array.isArray(item?.shipmentContainers)) {
        item.shipmentContainers.forEach(c => {
          const size = c?.containerSize?.containerSizeTitle;
          if (size) {
            counts[size] = (counts[size] || 0) + 1;
          }
        });
      }
    });
    return Object.entries(counts)
      .map(([size, count]) => `${count}x${size}`)
      .join(' and ');
  }

  getContainerNumbers(containers: any[]): string {
    return containers?.map(c => c.containerNumber).join(',') || '';
  }

  protected readonly Boolean = Boolean;

}
