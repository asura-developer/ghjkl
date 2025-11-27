import {Component, Input} from '@angular/core';
import {Shipment} from "../../../../data/models/shipment.model";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {ShipmentService} from "../../shipment/shipment.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {QuotationService} from "../quotation.service";

@Component({
  selector: 'app-quotation-issued-confirm-modal',
  templateUrl: './quotation-issued-confirm-modal.component.html',
  styleUrl: './quotation-issued-confirm-modal.component.scss'
})
export class QuotationIssuedConfirmModalComponent {

  @Input() quotationData: any;

  saveSubmitted: boolean = false;
  submitted: boolean = false;

  result: string = '';
  status: boolean = false;
  confirmIssuedBill?: boolean = false;


  constructor(
    public activeModal: NgbActiveModal,
    private quotationService: QuotationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) {
  }


  close(): void {
    this.activeModal.close();
  }

  save(): void {
    this.onSubmit()
  }

  params() {
    return {
      masterQuoteId: this.quotationData.masterQuoteId,
      issuedStatus:1
    }
  }

  onSubmit(): void {
    this.submitted = true;
    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.quotationService.issued(this.params()).subscribe(
        {
          next: (res: any) => {
            this.saveSubmitted = false;
            if (res.success ?? false) {
              this.toastr.success(res.message, 'Operation');
              this.spinner.hide();
              this.activeModal.close({res});
            } else {
              this.spinner.hide();
              this.activeModal.close({res});
              this.toastr.error(res.error.message, 'Operation');
            }

          },
          error: (err: ResponseError) => {

            this.toastr.error(err.message, 'Operation');
            this.saveSubmitted = false;
            this.spinner.hide();
          }
        }
      )
    }
  }

}
