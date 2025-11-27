import { Directive, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[layoutDynamicTabs]'
})
export class LayoutDynamicTabsDirective {

  constructor(public viewContainerRef: ViewContainerRef) { }
  
}


// layoutTabs
// layout-tabs
