import {Component, Input} from '@angular/core';
import {Shipment} from "../../../../data/models/shipment.model";

@Component({
  selector: 'fwf-air-waybill',
  templateUrl: './fwf-air-waybill.component.html',
  styleUrl: './fwf-air-waybill.component.scss'
})
export class FwfAirWaybillComponent {
  @Input() shipmentBillData!: Shipment[];

  getDescriptionChunks(description: string): Array<{ headers: string[], rows: string[][], last: boolean }> {
    if (!description) return [];
    const chunkSize = 1500;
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
