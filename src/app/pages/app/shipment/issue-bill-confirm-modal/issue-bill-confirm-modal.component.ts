import {Component, Input} from '@angular/core';
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {ShipmentService} from "../shipment.service";
import {ResponseError} from "../../../../core/helpers/response-error";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {Shipment} from "../../../../data/models/shipment.model";

@Component({
  selector: 'app-issue-bill-confirm-modal',
  templateUrl: './issue-bill-confirm-modal.component.html',
  styleUrl: './issue-bill-confirm-modal.component.scss'
})
export class IssueBillConfirmModalComponent {

  @Input() shipmentData: Shipment;

  saveSubmitted: boolean = false;
  submitted: boolean = false;

  result: string = '';
  status: boolean = false;
  confirmIssuedBill?: boolean = false;


  constructor(
    public activeModal: NgbActiveModal,
    private shipmentService: ShipmentService,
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
      shipmentId: this.shipmentData.shipmentId,
      issuedBillStatus:1
    }
  }

  onSubmit(): void {
    this.submitted = true;
    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      this.shipmentService.issueBill(this.params()).subscribe(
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
