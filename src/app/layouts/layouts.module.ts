import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VerticalComponent } from './vertical/vertical.component';
import { TopbarComponent } from './topbar/topbar.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { FooterComponent } from './footer/footer.component';
import { RouterModule } from '@angular/router';
import { SimplebarAngularModule } from 'simplebar-angular';
import { FeatherModule } from 'angular-feather';
import { allIcons } from 'angular-feather/icons';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { AppLayoutComponent } from './app-layout/app-layout.component';
import { LayoutContainerComponent } from './layout-container/layout-container.component';
import { LayoutTabsComponent } from './layout-tabs/layout-tabs.component';
import { LayoutTabComponent } from './layout-tab/layout-tab.component';
import { LayoutTabContainerComponent } from './layout-tab-container/layout-tab-container.component';
import { LayoutTabsDirective } from './layout-tabs.directive';
import { LayoutDynamicTabsDirective } from './layout-dynamic-tabs.directive';
import { CdkDrag, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop'
import { ComponentsModule } from '../components/components.module';
import { CdkContextMenuTrigger, CdkMenu, CdkMenuItem, CdkMenuModule } from '@angular/cdk/menu';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    VerticalComponent,
    TopbarComponent,
    SidebarComponent,
    FooterComponent,
    AppLayoutComponent,
    LayoutContainerComponent,
    LayoutTabsComponent,
    LayoutTabComponent,
    LayoutTabContainerComponent,
    LayoutTabsDirective,
    LayoutDynamicTabsDirective
  ],
  imports: [
    TranslateModule,
    CommonModule,
    RouterModule,
    SimplebarAngularModule,
    FeatherModule.pick(allIcons),
    NgbDropdownModule,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    ComponentsModule,
    CdkMenuModule,
    CdkContextMenuTrigger,
    CdkMenu,
    CdkMenuItem,
    OverlayModule,
    PortalModule,
    FormsModule
  ],
  exports: [VerticalComponent]
})
export class LayoutsModule { }
