import { NgModule } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { PagesRoutingModule } from './pages-routing.module';
import { AgGridModule } from '@ag-grid-community/angular';
import { NgbCarouselModule, NgbCollapseModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ComponentsModule } from '../components/components.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    PagesRoutingModule,
    AgGridModule,
    NgbCollapseModule,
    NgbNavModule,
    FormsModule,
    ReactiveFormsModule,
    ComponentsModule,
    NgbCarouselModule
  ],
  providers: [
    TitleCasePipe,
  ]
})
export class PagesModule { }
