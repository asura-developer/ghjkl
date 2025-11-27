import { Injectable } from '@angular/core';
import { OneGridGetRowIdParams } from '../models/one-grid-types.model';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OneGridRowService {

    private _getRowId: (params: OneGridGetRowIdParams) => string = null;

    /**
     * Set Row Id Funciton
     */
    public setGetRowIdFn(getRowId: (params: OneGridGetRowIdParams) => string) {

        this._getRowId = getRowId;
    }

    /**
     * Generate Unique Row ID
     */
    public generateRowId(data: any, rowIndex: number): string {

        if (this._getRowId) {

            return this._getRowId({ data, rowIndex }) ?? uuidv4();
        }

        return uuidv4();
    }
}
