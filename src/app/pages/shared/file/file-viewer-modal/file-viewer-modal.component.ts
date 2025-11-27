import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { WatermarkDirective, WatermarkOptions } from '@acrodata/watermark';
import { FileManager } from 'src/app/data/models/file-manager.model';

@Component({
  selector: 'app-file-viewer-modal',
  standalone: true,
  imports: [CommonModule, NgxDocViewerModule, WatermarkDirective],
  templateUrl: './file-viewer-modal.component.html',
  styleUrl: './file-viewer-modal.component.scss'
})
export class FileViewerModalComponent implements OnInit { 

  safeUrl: SafeResourceUrl;
  file: FileManager;
  watermarkLabel: string;
  watermarkOptions: WatermarkOptions;
  viewerType: 'url' | 'google' | 'office' | 'pdf' = 'google';
  allowedDownload: boolean = false;

  constructor(public modal: NgbActiveModal, public sanitizer: DomSanitizer) { }

  disableContextMenu(event: Event) {

    event.preventDefault();
  }

  @HostListener('document:click', ['$event'])
  click(event: any) {

    event.preventDefault();
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {

    if ((event.ctrlKey && ['s', 'p', 'u'].includes(event.key)) || event.key === 'F12') {

      event.preventDefault();
    }
  }

  ngOnInit(): void {

    this.watermarkOptions = {

      text: this.watermarkLabel ?? 'FWF Logistics',
      fontColor: '#FF0000',
      opacity: 0.10,
      rotate: -30,
      gapX: 400,
      gapY: 40
    }

    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.file.fileUrl);

    this.viewerType = this.fileViewerType(this.file.fileExtension);
  }

  fileViewerType(extension: string): "url" | "office" | "google" {

    const office = ['doc', 'docx', 'rtf', 'xls', 'xlsx', 'csv' ]; // Word & Excel

    const url = ['pdf', 'txt', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg']; // PDF & Text & Images

    if (office.includes(extension)) {

      return "office";

    } else if (url.includes(extension)) {

      return "url";

    } else {

      return "google";
    }
  }

  download() { }
}