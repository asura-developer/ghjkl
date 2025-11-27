import {Injectable} from '@angular/core';
import {environment} from "../../../../environments/environment";
import {RequestService} from "../../../data/services/request.service";
import {Api} from "../../../data/models/api.models";
import {map, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class QuotationService {

  selection = environment.endpointV1 + 'quote/selection/list';
  list = environment.endpointV1 + 'quote/list';
  create = environment.endpointV1 + 'quote/create';
  update = environment.endpointV1 + 'quote/update';
  delete = environment.endpointV1 + 'quote/delete';
  detail = environment.endpointV1 + 'quote/detail';
  bill = environment.endpointV1 + 'quote/bill/list';
  issuedBill = environment.endpointV1 + 'quote/quote-bill/issued';
  customerSign = environment.endpointV1 + 'issued/update/awarded';
  quotationInvoiceStatement = environment.endpointV1 + 'issued/quotation-invoice-statement/create';
  availableQuotation = environment.endpointV1 + 'issued/shipment/available/list';
  statementAmount = environment.endpointV1 + 'issued/statement-amount/list';
  issuedHistory = environment.endpointV1 + 'issued/issued/history/list';

  constructor(private requestService: RequestService) { }

  loadModalDataTypeahead(params: any, pageNum: number = 1, pageSize?: number): Observable<any[]> {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, {params}).pipe( map(res => { return res.payload?.data; }));
  }

  loadModalData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.selection}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => res?.payload));
  }

  loadData(params: any, pageNum: number = 1, pageSize?: number) {

    return this.requestService.postJSON<Api>(`${this.list}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadDetail(params: any) {

    return this.requestService.postJSON<Api>(this.detail, { params }).pipe(map(res => { return res; }));
  }

  loadCustomerBill(params: any) {

    return this.requestService.postJSON<Api>(this.bill, { params }).pipe(map(res => { return res; }));
  }

  invoiceStatement(params: any) {
    return this.requestService.postJSON<Api>(this.quotationInvoiceStatement, { params }).pipe(map(res => { return res }));
  }

  issued(params: any) {
    return this.requestService.postJSON<Api>(this.issuedBill, { params }).pipe(map(res => { return res; }));
  }

  signed(params: any) {
    return this.requestService.postJSON<Api>(this.customerSign, { params }).pipe(map(res => { return res; }));
  }

  available(params: any) {
    return this.requestService.postJSON<Api>(this.availableQuotation, { params }).pipe(map(res => { return res; }));
  }

  deleteQuotation(params: any) {

    return this.requestService.postJSON<Api>(this.delete, { params }).pipe(map(res => { return res; }));
  }

  statementAmountList(params: any, pageNum: number = 1, pageSize?: number) {
    return this.requestService.postJSON<Api>(`${this.statementAmount}?pageNum=${pageNum}${ pageSize ? '&pageSize=' + pageSize : '' }`, { params }).pipe(map(res => { return res.payload; }));
  }

  loadIssuedHistory(params: any) {
    return this.requestService.postJSON<Api>(this.issuedHistory, { params }).pipe(map(res => { return res; }));
  }

  storeData(params: any) {

    if(params.masterQuoteId && params.copyStatus === 1){
      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    } else if(params.masterQuoteId){
      return this.requestService.postJSON<Api>(this.update, { params }).pipe(map(res => { return res }));
    }else {
      return this.requestService.postJSON<Api>(this.create, { params }).pipe(map(res => { return res }));
    }
  }

}
