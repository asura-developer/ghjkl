import {Component, HostListener, ViewChild} from '@angular/core';
import {FormGroupDirective} from "@angular/forms";
import {
  MAX_CODE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_URL_LENGTH
} from "../../../../data/models/constants/app-default-value.const";
import {CompanySystemAuthorityPlatform} from "../../../../data/models/compny-system-authority.model";
import {NgbActiveModal, NgbModal} from "@ng-bootstrap/ng-bootstrap";
import {ToastrService} from "ngx-toastr";
import {DatePipe} from "@angular/common";
import {APP_DATETIME_FORMAT} from "../../../../data/models/constants/title-status-option.const";
import {TitleLanguageModalComponent} from "../../../shared/title-language-modal/title-language-modal.component";
import {CustomerSelection} from "../../../../data/models/customer.model";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {CustomerModalComponent} from "../../customer/customer-modal/customer-modal.component";
import {CustomerService} from "../../customer/customer.service";
import {QuotationSelection} from "../../../../data/models/quotation.model";
import {QuotationModalComponent} from "../../quotation/quotation-modal/quotation-modal.component";
import {QuotationService} from "../../quotation/quotation.service";
import { LogisticServiceSelection } from 'src/app/data/models/logistic-service.model';
import { LogisticServiceModalComponent } from '../../logistic-service/logistic-service-modal/logistic-service-modal.component';
import { LogisticService } from '../../logistic-service/logistic.service';
import { ShippingServiceSelection } from 'src/app/data/models/shipping-service.modal';
import { ShippingServiceModalComponent } from '../../shipping-service/shipping-service-modal/shipping-service-modal.component';
import { ShippingService } from '../../shipping-service/shipping.service';

@Component({
  selector: 'app-new-shipment-modal',
  templateUrl: './new-shipment-modal.component.html',
  styleUrl: './new-shipment-modal.component.scss'
})
export class NewShipmentModalComponent {

  @ViewChild('f') f: FormGroupDirective;

  maxCodeLength = MAX_CODE_LENGTH;
  maxTitleLength = MAX_TITLE_LENGTH;
  maxUrlLength = MAX_URL_LENGTH;
  maxDescriptionLength = MAX_DESCRIPTION_LENGTH;

  jobNumber?: string;

  trackingNumber?: string;

  customerId?: string;
  customer: CustomerSelection = {};
  customerTypeaheadSearching = false;

  masterQuoteId?: string;
  quotation: QuotationSelection = {};
  quotationTypeaheadSearching = false;

  mainData?: CompanySystemAuthorityPlatform;
  companySystemAuthorityPlatformId?: string;
  authorityPlatformCode?: string;

  logisticServiceId?: string;
  logisticsService: LogisticServiceSelection = {};
  logisticServiceTypeaheadSearching = false;

  shippingServiceId?: string;
  shippingService: ShippingServiceSelection = {};
  shippingServiceTypeaheadSearching = false;

  title?: string;
  subtitle?: string;
  functionCode?: string;
  functionData?: string;

  icon?: string;
  iconUrl?: string;
  image?: string;
  imageUrl?: string;

  enableStatus?: boolean = false;
  expireAt?: any;
  activeAt?: any;

  allowedEdit: boolean = false;
  notAllowEdit: boolean = false;
  submitted: boolean = false;
  isJsonFormat: boolean = false;

  height: string = (window.innerHeight - 400) + 'px';

  public context: any;

  constructor(
    public modal: NgbActiveModal,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private modalService: NgbModal,
    private customerService: CustomerService,
    private quotationService: QuotationService,
    private logisticSvc: LogisticService,
    private shippingSvc: ShippingService,
  ) { this.context = { componentParent: this }; }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height = grid_height + 'px';
  }

  typeaheadSetCompanyCustomer: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.customerTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.customerTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.customerService.loadModalDataTypeahead({
        search: term.trim(),
        showLocationStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.customerTypeaheadSearching = false),
  )

  focusoutCompanyCustomer() {
    this.refillCompanyCustomer();
  }

  refillCompanyCustomer() {

    let customer = this.customer ?? {};
    this.customer = {};
    setTimeout(() => {
      this.customer = customer;
    });
  }

  buttonSelectCompanyCustomerClicked() {
    const modalRef = this.modalService.open(CustomerModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;

      modalRef.componentInstance.excludeIds = this.customerId ? [this.customerId] : [];

      const selectedCustomer: CustomerSelection = result?.customer;

      if (selectedCustomer && selectedCustomer.customerId) {
        this.setCompanyCustomer(selectedCustomer);
        this.customerId = selectedCustomer.customerId;
      }


    }, () => {
    });

  }

  setCompanyCustomer(customer: CustomerSelection) {

    customer && this.customer.customerId != customer.customerId
      ? this.customer = customer ?? {}
      : this.refillCompanyCustomer();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemCompanyCustomerChanged(result: any) {
    const selectedCompanyCustomer: CustomerSelection = result?.item;
    this.setCompanyCustomer(selectedCompanyCustomer ?? {});
    this.customerId = selectedCompanyCustomer && selectedCompanyCustomer.customerId ? selectedCompanyCustomer.customerId : undefined;
  }

  typeaheadSetQuotation: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.quotationTypeaheadSearching = true),
    switchMap((term) => {

      if (term.trim() === '') {

        this.quotationTypeaheadSearching = false;

        return of([]);
      }

      return term.trim().length > 0 ? this.quotationService.loadModalDataTypeahead({
        search: term.trim(),
        showLocationStatus: 1
      }, 1, 5) : [];
    }),
    tap(() => this.quotationTypeaheadSearching = false),
  )

  focusoutQuotation() {
    this.refillQuotation();
  }

  refillQuotation() {

    let quotation = this.quotation ?? {};
    this.quotation = {};
    setTimeout(() => {
      this.quotation = quotation;
    });
  }

  buttonSelectQuotationClicked() {
    const modalRef = this.modalService.open(QuotationModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.customerId = this.customerId

    modalRef.result.then((result) => {

      modalRef.componentInstance.multipleSelected = false;



      const selectedQuotation: QuotationSelection = result?.quotation;

      if (selectedQuotation && selectedQuotation.masterQuoteId) {
        this.setQuotation(selectedQuotation);
        this.masterQuoteId = selectedQuotation.masterQuoteId;
      }


    }, () => {
    });

  }


  setQuotation(quotation: QuotationSelection) {

    quotation && this.quotation.masterQuoteId != quotation.masterQuoteId
      ? this.quotation = quotation ?? {}
      : this.refillQuotation();

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }

  selectItemQuotationChanged(result: any) {
    const selectedQuotation: QuotationSelection = result?.item;
    this.setQuotation(selectedQuotation ?? {});
    this.masterQuoteId = selectedQuotation && selectedQuotation.masterQuoteId ? selectedQuotation.masterQuoteId : undefined;
  }

  resetQuoteSelection() {
  
    this.masterQuoteId = null;
    this.quotation = {};
    this.selectItemQuotationChanged(null);
  }



  typeaheadSetLogisticService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => this.logisticServiceTypeaheadSearching = true),
      switchMap((term) => {
  
        if (term.trim() === '') {
  
          this.logisticServiceTypeaheadSearching = false;
  
          return of([]);
        }
  
        return term.trim().length > 0 ? this.logisticSvc.loadModalDataTypeahead({search: term.trim()}, 1, 5) : [];
      }),
      tap(() => this.logisticServiceTypeaheadSearching = false),
    )
  
    focusoutLogisticService() {
      this.refillLogisticService();
    }
  
    refillLogisticService() {
  
      let logisticsService = this.logisticsService ?? {};
      this.logisticsService = {};
      setTimeout(() => {
        this.logisticsService = logisticsService;
      });
    }
  
    buttonSelectLogisticServiceClicked() {
      const modalRef = this.modalService.open(LogisticServiceModalComponent, {
        windowClass: 'modal-holder',
        centered: false,
        backdrop: 'static',
        size: 'xl'
      });
  
      modalRef.result.then((result) => {
  
        modalRef.componentInstance.multipleSelected = false;
  
        modalRef.componentInstance.excludeIds = this.logisticServiceId ? [this.logisticServiceId] : [];
  
        const selectedLogisticService: LogisticServiceSelection = result?.logisticServices;
  
        if (selectedLogisticService && selectedLogisticService.logisticServiceId) {
          this.setLogisticService(selectedLogisticService);
          this.logisticServiceId = selectedLogisticService.logisticServiceId;
        }
  
  
      }, () => {
      });
    }
  
    resetLogisticServiceSelection() {
  
      this.logisticServiceId = null;
      this.logisticsService = {};
      this.selectItemLogisticServiceChanged(null);
    }
  
    setLogisticService(logisticsService: LogisticServiceSelection) {
  
      logisticsService && this.logisticsService.logisticServiceId != logisticsService.logisticServiceId
        ? this.logisticsService = logisticsService ?? {}
        : this.refillLogisticService();
  
      setTimeout(() => (document.activeElement as HTMLElement).blur());
    }
  
    selectItemLogisticServiceChanged(result: any) {
      const selectedLogisticService: LogisticServiceSelection = result?.item;
      this.setLogisticService(selectedLogisticService ?? {});
      this.logisticServiceId = selectedLogisticService && selectedLogisticService.logisticServiceId ? selectedLogisticService.logisticServiceId : undefined;
    }

  typeaheadSetCargoService: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => this.shippingServiceTypeaheadSearching = true),
      switchMap((term) => {
  
        if (term.trim() === '') {
  
          this.shippingServiceTypeaheadSearching = false;
  
          return of([]);
        }
        return term.trim().length > 0 ? this.shippingSvc.loadModalDataTypeahead({
          search: term.trim(),
          showOptionStatus: 1
        }, 1, 5) : [];
      }),
      tap(() => this.shippingServiceTypeaheadSearching = false),
    )
  
    focusoutCargoService() {
      this.refillCargoService();
    }
  
    refillCargoService() {
  
      let shippingService = this.shippingService ?? {};
      this.shippingService = {};
      setTimeout(() => {
        this.shippingService = shippingService;
  
      });
    }
  
    buttonSelectCargoServiceClicked() {
      const modalRef = this.modalService.open(ShippingServiceModalComponent, {
        windowClass: 'modal-holder',
        centered: false,
        backdrop: 'static',
        size: 'xl'
      });
  
      modalRef.result.then((result) => {
  
        modalRef.componentInstance.multipleSelected = false;
  
        modalRef.componentInstance.excludeIds = this.shippingServiceId ? [this.shippingServiceId] : [];
  
        const selectedShipmentService: ShippingServiceSelection = result?.shippingServices;
  
        if (selectedShipmentService && selectedShipmentService.shippingServiceId) {
          this.setCargoService(selectedShipmentService);
          this.shippingServiceId = selectedShipmentService.shippingServiceId;
        }
  
  
      }, () => {
      });
    }
  
    resetCargoServiceSelection() {
  
      this.shippingServiceId = null;
      this.shippingService = {};
      this.selectItemCargoServiceChanged(null);
    }
  
    setCargoService(shippingService: ShippingServiceSelection) {
  
      shippingService && this.shippingService.shippingServiceId != shippingService.shippingServiceId
        ? this.shippingService = shippingService ?? {}
        : this.refillCargoService();
  
      setTimeout(() => (document.activeElement as HTMLElement).blur());
    }
  
    selectItemCargoServiceChanged(result: any) {
  
      const selectedShipmentService: ShippingServiceSelection = result?.item;
      this.setCargoService(selectedShipmentService ?? {});
      this.shippingServiceId = selectedShipmentService && selectedShipmentService.shippingServiceId ? selectedShipmentService.shippingServiceId : undefined;
    }

  onSubmit() {
    this.submitted = true;

    const result = {
      customer: this.customer ?? null,
      quotation: this.quotation ?? null,
      logisticService : this.logisticsService ?? null,
      shippingService : this.shippingService ?? null,
    };

    this.modal.close(result);
  }

}
