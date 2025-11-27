import {Component, Input} from '@angular/core';
import {Shipment} from "../../../../data/models/shipment.model";

@Component({
  selector: 'american-cargocare-bill-of-loading',
  templateUrl: './american-cargocare-bill-of-loading.component.html',
  styleUrl: './american-cargocare-bill-of-loading.component.scss'
})
export class AmericanCargocareBillOfLoadingComponent {

  @Input() shipmentBillData?: Shipment[];
  title: string = 'AMERICAN CARGOCARE, INC.';
  subtitle: string = 'Bill of Lading';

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

    return Object.entries(counts).map(([size, count]) => `${count}x${size}`).join(' and ');
  }

  getDescriptionChunk(description: string): Array<{ headers: string[], rows: string[][], last: boolean }> {

    if (!description) return [];

    const chunkSize = 1400;
    const lines = description.split('\n');
    const headers = lines[0]?.split('\t') || [];
    const allRows = lines.slice(1).map(line => line.split('\t'));
    const chunks = [];
    let start = 0;

    while (start < description.length) {

      // Find the chunk's text and split into lines
      const chunkText = description.substring(start, start + chunkSize);
      const chunkLines = chunkText.split('\n');

      // Remove the first line (header) for each chunk
      const chunkRows = chunkLines.slice(1).map(line => line.split('\t'));

      chunks.push({
        headers,
        rows: chunkRows,
        last: start + chunkSize >= description.length
      });

      start += chunkSize;
    }
    return chunks;
  }

  protected readonly Boolean = Boolean;

}
