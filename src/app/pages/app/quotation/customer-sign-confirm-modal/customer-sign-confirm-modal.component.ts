import {Component, Input} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {QuotationService} from "../quotation.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {FileService} from "../../../shared/file/file.service";

@Component({
  selector: 'app-customer-sign-confirm-modal',
  templateUrl: './customer-sign-confirm-modal.component.html',
  styleUrl: './customer-sign-confirm-modal.component.scss'
})
export class CustomerSignConfirmModalComponent {
  @Input() quotationData: any;

  saveSubmitted: boolean = false;
  submitted: boolean = false;

  result: string = '';
  status: boolean = false;
  confirmIssuedBill?: boolean = false;

  customerSignFileManagerId?: string;


  constructor(
    public activeModal: NgbActiveModal,
    private quotationService: QuotationService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private fileService: FileService
  ) {
  }

  save(): void {
    this.onSubmit()
  }

  params() {
    return {
      masterQuotationId: this.quotationData.masterQuotationId,
      awardedReferenceFileManagerId: this.customerSignFileManagerId
    }
  }

  onFileChanged(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length === 1) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('file', file, file.name);

      this.spinner.show();
      this.fileService.uploadSingle(formData).subscribe({
        next: (res: any) => {
          if (res.success ?? false) {
            this.customerSignFileManagerId = res.payload?.fileManagerId;
          }
          this.spinner.hide();
        },
        error: (err: ResponseError) => {
          this.spinner.hide();
        }
      });
    }
  }


  onSubmit(): void {
    this.submitted = true;
    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.quotationService.signed(this.params()).subscribe(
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
