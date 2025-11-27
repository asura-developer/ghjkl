import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FileManager } from 'src/app/data/models/file-manager.model';
import { AspectRatio } from 'src/app/data/models/enums/aspect-ratio.enum';

@Component({
  selector: 'single-image-upload',
  templateUrl: './single-image-upload.component.html',
  styleUrl: './single-image-upload.component.scss'
})
export class SingleImageUploadComponent implements OnInit {

  @ViewChild('inputRef') inputRef!: ElementRef;

  @Input() disabled: boolean;
  @Input() hideButton: boolean;
  @Input() file: FileManager;
  @Input() aspectRatio: AspectRatio;
  @Output() onImageChanged = new EventEmitter<File>();

  ratio?: string;

  ngOnInit(): void {

    const { RATIO_1_1, RATIO_4_3, RATIO_3_4, RATIO_16_9, RATIO_9_16, RATIO_21_9, RATIO_9_21 } = AspectRatio;

    switch(this.aspectRatio) {

      case RATIO_1_1: this.ratio = 'ratio cs-ratio-1-1'; break;
      case RATIO_4_3: this.ratio = 'ratio cs-ratio-4-3'; break;
      case RATIO_3_4: this.ratio = 'ratio cs-ratio-3-4'; break;
      case RATIO_16_9: this.ratio = 'ratio cs-ratio-16-9'; break;
      case RATIO_9_16: this.ratio = 'ratio cs-ratio-9-16'; break;
      case RATIO_21_9: this.ratio = 'ratio cs-ratio-21-9'; break;
      case RATIO_9_21: this.ratio = 'ratio cs-ratio-9-21'; break;

      default: this.ratio = 'ratio ratio-4x3';
    }
  }

  onInputRefClick() { this.inputRef.nativeElement.click(); }

  onChange(event: any) {

    if(event.target?.files && event.target?.files.length > 0) {

      this.onImageChanged.emit(event.target.files[0]);
    }
  }
}
