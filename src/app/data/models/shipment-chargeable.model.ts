import { UserAuthSelection } from "./user-auth.model";

export interface ShipmentChargeable {

    shipmentChargeableId: string;
    shipmentChargeableCode: string;
    shipmentChargeableTitle: string;
    chargeableStatus:        number;

    sDimensionWeight:       number;
    sWeightCbmM3:           number;
    kgsMinChargeValue:      number;
    kgsMinChargeablePcs:    number;
    kgsCeilingValue:        number;
    cbmsMinChargeValue:     number;
    cbmsMinChargeablePcs:   number;
    cbmsCeilingValue:       number;

    cDimensionWeight:       number;
    cWeightCbmM3:           number;
    kgcMinChargeValue:       number;
    kgcMinChargeablePcs:     number;
    kgcCeilingValue:        number;
    cbmcMinChargeValue:     number;
    cbmcMinChargeablePcs:   number;
    cbmcCeilingValue:       number;

    activeAt:               Date;
    expireAt:               Date;
    enableStatus:           number;
    createdAt:              Date;
    updatedAt:              Date;
    createdBy:              UserAuthSelection;
    updatedBy:              UserAuthSelection;
}
