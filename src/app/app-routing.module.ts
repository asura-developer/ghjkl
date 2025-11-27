import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { AppLayoutComponent } from './layouts/app-layout/app-layout.component';
import { LoginComponent } from './pages/account/login/login.component';
import {ShipmentListComponent} from "./pages/app/shipment/shipment-list/shipment-list.component";


const routes: Routes = [
  // Application
  {
    path: '',
    redirectTo: 'application',
    pathMatch: 'full'
  },
  {
    path: 'application',
    component: AppLayoutComponent,
    loadChildren: () => import('./pages/app/app-module.module').then(m => m.AppModuleModule),
    canActivate: [AuthGuard]
  },
  // Sales & Marketing
  {
    path: 'sales-marketing',
    component: AppLayoutComponent,
    loadChildren: () => import('./pages/sales-marketing/sales-marketing.module').then(m => m.SalesMarketingModule),
    canActivate: [AuthGuard]
  },
  // Miscellaneous
  {
    path: 'miscellaneous',
    component: AppLayoutComponent,
    loadChildren: () => import('./pages/miscellaneous/miscellaneous.module').then(m => m.MiscellaneousModule),
    canActivate: [AuthGuard]
  },
  // Administrator
  {
    path: 'administrator',
    component: AppLayoutComponent,
    loadChildren: () => import('./pages/admin/admin.module').then(m => m.AdminModule),
    canActivate: [AuthGuard]
  }, 
  // Account
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [AuthGuard]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { enableViewTransitions: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
