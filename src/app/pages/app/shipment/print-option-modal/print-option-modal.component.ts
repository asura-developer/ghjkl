import { Component } from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'app-print-option-modal',
  templateUrl: './print-option-modal.component.html',
  styleUrl: './print-option-modal.component.scss'
})
export class PrintOptionModalComponent {
  constructor(public modal: NgbActiveModal) {
  }

  clickOption(status: 0 | 1 | 2 | 3 | 4 | 5): void {

    this.modal.close(status);
  }

  close(status: number) {

    this.modal.close(status);
  }
}
