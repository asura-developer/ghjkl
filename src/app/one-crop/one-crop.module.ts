import {InjectionToken, ModuleWithProviders, NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ImageCropConfig} from './interfaces';
import {FormsModule} from "@angular/forms";
import {A11yModule} from '@angular/cdk/a11y';
import {OneImageCropComponent} from './components/one-image-crop/one-image-crop.component';
import {CropEventBus} from "./events/event-bus.service";
import {ImageLoaderService} from "./services/image-loader.service";
import {ExportService} from "./services/export.service";
import {CanvasRendererService} from "./services/canvas-renderer.service";
import {CropCalculationService} from './services/crop-calculation.service';
import {ImageTransformService} from './services/image-transform.service';
import {HistoryService} from './services/history.service';
import {InteractionHandlerService} from './services/interaction-handler.service';
import {PresetService} from './services/preset.service';
import {AutoCropService} from './services/auto-crop.service';
import {FilterService} from './services/filter.service';


export const IMAGE_CROP_CONFIG = new InjectionToken<ImageCropConfig>('IMAGE_CROP_CONFIG');

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FormsModule,
    A11yModule,
    OneImageCropComponent // Standalone component
  ],
  exports: [
    OneImageCropComponent
  ]
})
export class OneImageCropModule {
  static forRoot(config?: Partial<ImageCropConfig>): ModuleWithProviders<OneImageCropModule> {
    return {
      ngModule: OneImageCropModule,
      providers: [
        {
          provide: IMAGE_CROP_CONFIG,
          useValue: config || {}
        },
        // Global singleton services
        CropEventBus,
        ImageLoaderService,
        ExportService,
        CanvasRendererService,
        CropCalculationService,
        ImageTransformService,
        HistoryService,
        InteractionHandlerService,
        PresetService,
        AutoCropService,
        FilterService
      ]
    };
  }
}
