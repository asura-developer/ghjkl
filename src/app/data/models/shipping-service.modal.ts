export interface ShippingServiceSelection {
  shippingServiceId?:        string;
  shippingServiceCode?:      string;
  shippingServiceTitle?:     string;
  shippingServiceMethods?: ShippingServiceMethod[];
}

export interface ShippingServiceMethod {
  shippingServiceMethodId?:        string;
  shippingMethod?:shipmentMethodSelection;
}

export interface shipmentMethodSelection {
  shippingMethodId?:        string;
  shippingMethodCode?:      string;
  shippingMethodTitle?:     string;
}
