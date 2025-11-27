import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MiscellaneousHomeComponent } from './miscellaneous-home/miscellaneous-home.component';

const routes: Routes = [
  {
    path: '',
    component: MiscellaneousHomeComponent
  },
  {
    path: '**',
    component: MiscellaneousHomeComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MiscellaneousRoutingModule { }
