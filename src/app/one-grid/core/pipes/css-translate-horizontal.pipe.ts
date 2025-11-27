import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cssTranslateHorizontal'
})
export class CssTranslateHorizontalPipe implements PipeTransform {

  transform(value: number): string {
    
    return `translateX(-${value}px)`;
  }
}
