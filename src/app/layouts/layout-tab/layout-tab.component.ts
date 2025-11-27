import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-layout-tab',
  templateUrl: './layout-tab.component.html',
  styleUrls: ['./layout-tab.component.scss']
})
export class LayoutTabComponent {
  
  @Input() id: string;
  @Input() code: string;
  @Input() title: string;
  @Input() active: boolean = false;
  @Input() isCloseable: boolean = false;
  @Input() template: any;
  @Input() dataContext: any;
}
