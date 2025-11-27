import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroupDirective, FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { generateRandomNumber } from 'src/app/core/helpers/app-helpers';
import { DirectivesModule } from 'src/app/directives/directives.module';

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, DirectivesModule],
  templateUrl: './confirmation-modal.component.html',
  styleUrl: './confirmation-modal.component.scss'
})
export class ConfirmationModalComponent implements OnInit {

  @ViewChild('f') f: FormGroupDirective;
  title: string;
  message: string;
  confirmButtonText: string;
  cancelButtonText: string;
  deleteButtonText: string;
  confirmRequired: boolean = false;
  value: string;
  submitted: boolean = false;
  randomNumber: string;
  randomNumberDigit: number;

  constructor(public modal: NgbActiveModal, public toastr: ToastrService) { }

  ngOnInit(): void {
    
    this.randomNumber = generateRandomNumber(this.randomNumberDigit ?? 3);
  }

  onSubmit(status: 0 | 1 | 2): void {

    if (status === 0 || !this.confirmRequired) {

      this.modal.close(status);

    } else if (this.confirmRequired) {

      this.submitted = true;

      if (this.f.form.invalid || (this.value && this.value !== this.randomNumber)) {
  
        return;

      } else {

        this.modal.close(status);
      }
    }
  }
}
