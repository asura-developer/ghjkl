import { Directive, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[layoutTabs]'
})
export class LayoutTabsDirective {

  constructor(public viewContainerRef: ViewContainerRef) { }
  
}


// layoutTabs
// layout-tabs
