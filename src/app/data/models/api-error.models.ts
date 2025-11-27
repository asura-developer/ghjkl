import { DatePipe } from '@angular/common';

export class ApiError {

  private pipe = new DatePipe('en-US');
  code: number
  message: string
}
