export class ResponseError {

    status: number;
    code: number;
    message: string

    constructor(status: number, data?: any){

        this.status = status;
        
        if(data){

            this.code = data.code ?? null;
            this.message = data.message ?? null;
        }
    }
}
