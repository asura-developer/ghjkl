export interface ShippingTermSelection {
  shippingTermStatusId?:    string;
  shippingTermStatusCode?:  string;
  shippingTermStatusTitle?: string;
  shippingTerm?: ShippingTerm;
}

export interface ShippingTerm {
  shippingTermId?:    string;
  shippingTermCode?:  string;
  shippingTermTitle?: string;

}
