import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'drag-drop-file',
  templateUrl: './drag-drop-file.component.html',
  styleUrl: './drag-drop-file.component.scss'
})
export class DragDropFileComponent {

  @ViewChild('inputDragDropFileRef') inputDragDropFileRef!: ElementRef;
  @Input() title?: string;
  @Input() multiple?: boolean = true;
  @Input() allowedEdit: boolean = false;
  @Input() fileComponentId: string = "";
  @Output() onFileChange = new EventEmitter();

  onInputDragDropFileRefClick(): void {

    // Trigger click event on input element
    this.inputDragDropFileRef.nativeElement.click();
  }

  onChanged(files: Event) {

    const element = event.currentTarget as HTMLInputElement;
  
    const fileList: FileList = element.files;

    if (fileList && fileList.length > 0) {

      this.onFileChange.emit({ files: Array.from(fileList), parentId: this.fileComponentId });
    }
  }

  onDropped(files: any) {

    if (files && files.length > 0) {

      this.onFileChange.emit({ files: Array.from(files), parentId: this.fileComponentId });
    }
  }
}
