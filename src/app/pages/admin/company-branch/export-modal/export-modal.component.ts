import { Component, EventEmitter, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

interface ExportOptions {
    csv: boolean,
    excel: boolean,
    pdf: boolean,
    sendMail: boolean,
    telegramBot: boolean,
  // Add more export options here
}
@Component({
  selector: 'app-export-modal',
  templateUrl: './export-modal.component.html',
  styleUrl: './export-modal.component.scss'
})
export class ExportModalComponent {

    exportOptions: ExportOptions = {
        csv: false,
        excel: false,
        pdf: false,
        sendMail: false,
        telegramBot: false,
        // Initialize other export options here
    };

    @Output() exportSelected: EventEmitter<ExportOptions> = new EventEmitter<ExportOptions>();

    constructor(public activeModal: NgbActiveModal) {}

    export(): void {
        
        this.exportSelected.emit(this.exportOptions);
        this.closeModal();
    }

    closeModal(): void {
        this.activeModal.close();
    }
}
