import { Component, HostListener } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-customize-fields',
  templateUrl: './customize-fields.component.html',
  styleUrls: ['./customize-fields.component.scss']
})
export class CustomizeFieldsComponent {
  height: string = (window.innerHeight - 400) + 'px';
  customizeFieldsForm: FormGroup;

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.customizeFieldsForm = this.formBuilder.group({
      company: [false],
      subCompany: [true],
      companyBranchType: [true],
      branchId: [true],
      branchCode: [true],
      branchTitle: [true],
      activeStatus: [true],
      enableStatus: [true],
      createdInfo: [false],
      updatedInfo: [false]
    });
  }

  save(): void {
    if (this.customizeFieldsForm.valid) {
      const selectedFields = Object.keys(this.customizeFieldsForm.value)
        .filter(field => this.customizeFieldsForm.value[field]);

      this.activeModal.close(selectedFields);
    }
  }

  close(): void {
    this.activeModal.dismiss();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    let grid_height = window.innerHeight - 400;
    if (grid_height <= 350) { grid_height = 350; }
    this.height =  grid_height + 'px';
  }
}
