import {Component, ElementRef, Input, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {Shipment} from "../../../../data/models/shipment.model";
import {NgbActiveModal} from "@ng-bootstrap/ng-bootstrap";
import {ShipmentService} from "../../shipment/shipment.service";
import {NgxSpinnerService} from "ngx-spinner";
import {ToastrService} from "ngx-toastr";
import {ResponseError} from "../../../../core/helpers/response-error";
import {QuotationService} from "../../quotation/quotation.service";

@Component({
  selector: 'app-statment-amoun-quotation-modal',
  templateUrl: './statment-amoun-quotation-modal.component.html',
  styleUrl: './statment-amoun-quotation-modal.component.scss'
})
export class StatmentAmounQuotationModalComponent {
  @ViewChild('quotationInput') quotationInput!: ElementRef<HTMLInputElement>;
  @ViewChild('f') f!: FormGroupDirective;
  @Input() shipmentData: Shipment;

  masterQuoteNumber: string = '';

  saveSubmitted: boolean = false;
  submitted: boolean = false;


  constructor(
    public activeModal: NgbActiveModal,
    private shipmentService: ShipmentService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private quotationService: QuotationService
  ) {
  }


  ngAfterViewInit() {
    setTimeout(() => this.focusQuotationInput(), 0);
  }

  focusQuotationInput() {
    this.quotationInput.nativeElement.focus();
  }

  close(): void {
    this.activeModal.close();
  }



  onQuotationNumberEnter() {
    this.loadStatementAmount(this?.shipmentData?.shipmentId, this.masterQuoteNumber);
  }

  loadStatementAmount(shipmentId:string,masterQuoteNumber:string) {

    this.spinner.show();

    this.quotationService.statementAmountList({
      shipmentId: shipmentId ?? null,
      masterQuoteNumber: masterQuoteNumber ?? null,
    }).subscribe({

      next: (res: any) => {

        this.activeModal.close({res})

        this.spinner.hide();
      },
      error: (err: ResponseError) => {

        this.spinner.hide();

        this.toastr.error(err.message, "Listing");
      }
    });
  }



}
