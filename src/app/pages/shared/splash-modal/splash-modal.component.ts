import { Component, HostListener } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-splash-modal',
  templateUrl: './splash-modal.component.html',
  styleUrl: './splash-modal.component.scss'
})
export class SplashModalComponent {

  constructor (public modal: NgbActiveModal) {}

  @HostListener('contextmenu', ['$event'])
  onContextMenu(event: Event) {
    
    event.preventDefault();
  }
}
