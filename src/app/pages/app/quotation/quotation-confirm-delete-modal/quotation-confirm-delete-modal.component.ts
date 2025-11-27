import {Component, Input} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {QuotationService} from "../quotation.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";

@Component({
  selector: 'app-quotation-confirm-delete-modal',
  templateUrl: './quotation-confirm-delete-modal.component.html',
  styleUrl: './quotation-confirm-delete-modal.component.scss'
})
export class QuotationConfirmDeleteModalComponent {

  @Input() masterQuotationId: string;

  saveSubmitted: boolean = false;
  submitted: boolean = false;

  confirmIssuedBill?: boolean = false;

  deletedRemark?: string;



  constructor(
    public activeModal: NgbActiveModal,
    private quotationService: QuotationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
  ) {
  }

  save(): void {
    this.onSubmit()
  }

  params() {
    return {
      masterQuotationId: this.masterQuotationId,
      deletedRemark: this.deletedRemark,
    }
  }



  onSubmit(): void {
    this.submitted = true;
    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.quotationService.deleteQuotation(this.params()).subscribe(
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
