import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SalesMarketingHomeComponent } from './sales-marketing-home/sales-marketing-home.component';

const routes: Routes = [
  {
    path: '',
    component: SalesMarketingHomeComponent
  },
  {
    path: '**',
    component: SalesMarketingHomeComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SalesMarketingRoutingModule { }
