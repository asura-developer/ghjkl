import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { TabMenuItem } from 'src/app/data/models/tab-menu.model';
import { LayoutTabsDirective } from '../layout-tabs.directive';
import { TabInterface } from './tab-interface';

@Component({
  selector: 'app-layout-tab-container',
  templateUrl: './layout-tab-container.component.html',
  styleUrls: ['./layout-tab-container.component.scss']
})
export class LayoutTabContainerComponent implements OnInit {

  @Input() tabMenuItem: TabMenuItem;

  @ViewChild(LayoutTabsDirective, { static: true }) layoutTabs!: LayoutTabsDirective;

  ngOnInit(): void {
    
    this.loadComponent();
  }

  loadComponent() {

    const tabItem = this.tabMenuItem;
    
    const viewContainerRef = this.layoutTabs?.viewContainerRef;

    viewContainerRef?.clear();

    const componentRef = viewContainerRef?.createComponent<TabInterface>(tabItem.component);
    
    if(tabItem.data && tabItem.data.data){ componentRef.instance.data = tabItem.data.data ?? null; }
  }
}
