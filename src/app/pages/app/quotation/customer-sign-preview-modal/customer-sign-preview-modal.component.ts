import {Component, Input} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {DomSanitizer, SafeResourceUrl} from "@angular/platform-browser";


@Component({
  selector: 'app-customer-sign-preview-modal',
  templateUrl: './customer-sign-preview-modal.component.html',
  styleUrl: './customer-sign-preview-modal.component.scss'
})
export class CustomerSignPreviewModalComponent {

  @Input() fileUrl?: string;

  pdfSrc: SafeResourceUrl

  constructor(
    public activeModal: NgbActiveModal,
    public sanitizer: DomSanitizer
  ) {
  }

  setPdfSrc(url: string) {
    this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  ngOnInit() {
    const url = this?.fileUrl;
    this.setPdfSrc(url);
  }

}
