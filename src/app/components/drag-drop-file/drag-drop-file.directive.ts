import { Directive, EventEmitter, HostBinding, HostListener, Output } from '@angular/core';

@Directive({
  selector: '[dragDropFile]',
  standalone: true
})
export class DragDropFileDirective {

  fileOver: boolean = false;

  @HostBinding('class') get hostClasses() {

    return this.fileOver ? 'text-primary border-primary' : '';
  }

  @Output()
  onFileDropped = new EventEmitter<File[]>();

  constructor() { }

  // Dragover Listener
  @HostListener('dragover', ['$event']) onDragOver(event: any) {

    event.preventDefault();
    event.stopPropagation();

    this.fileOver = true;
  }

  // Dragleave Listener
  @HostListener('dragleave', ['$event'])
  onDragLeave(event: any) {

    event.preventDefault();
    event.stopPropagation();

    this.fileOver = false;
  }

  // Drop Listener
  @HostListener('drop', ['$event'])
  onDrop(event: any) {
    
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer.files;
    this.fileOver = false;

    if (files.length > 0) this.onFileDropped.emit(files);
  }
}
