import {Component, Input, ViewChild} from '@angular/core';
import {Shipment} from "../../../../data/models/shipment.model";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {ShipmentService} from "../shipment.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {MAX_BILL_NUMBER_LENGTH} from "../../../../data/models/constants/app-default-value.const";
import {FormGroupDirective} from "@angular/forms";

@Component({
  selector: 'app-authorization-modal',
  templateUrl: './authorization-modal.component.html',
  styleUrl: './authorization-modal.component.scss'
})
export class AuthorizationModalComponent {
  @ViewChild('f') f!: FormGroupDirective;
  @Input() shipmentData: Shipment;

  authorizationTo: string = '';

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

  ngOnInit(): void {
    this.authorizationTo = this.shipmentData?.customer?.customerName ?? '';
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
      authorizationTo:this.authorizationTo
    }
  }

  onSubmit(): void {
    this.submitted = true;
    if (!this.saveSubmitted) {

      this.spinner.show();
      this.saveSubmitted = true;

      console.log('Authorization', this.params())

      this.shipmentService.authorize(this.params()).subscribe(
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

  protected readonly maxBillNumberLength = MAX_BILL_NUMBER_LENGTH;
}
