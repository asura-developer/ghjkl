import { AfterContentInit, AfterViewInit, ChangeDetectorRef, Component, ContentChildren, ElementRef, EventEmitter, OnDestroy, OnInit, Output, QueryList } from '@angular/core';
import { LayoutTabComponent } from '../layout-tab/layout-tab.component';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ContextMenu } from 'src/app/data/models/context-menu.model';
import lodash from 'lodash';
import { Subscription } from 'rxjs';
import { TabMenuService } from 'src/app/data/services/tab-menu.service';
import { swapArrayItem } from 'src/app/core/helpers/app-helpers';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ConfirmationModalComponent } from 'src/app/pages/shared/confirmation-modal/confirmation-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-layout-tabs',
  templateUrl: './layout-tabs.component.html',
  styleUrls: ['./layout-tabs.component.scss'],
  host: { '(window:resize)': 'onResize($event)' }
})
export class LayoutTabsComponent implements OnInit, AfterContentInit, AfterViewInit, OnDestroy {

  @ContentChildren(LayoutTabComponent) layoutTabComponents: QueryList<LayoutTabComponent>;
  @Output() tabOrderChanged = new EventEmitter<string[]>();
  @Output() tabChanged = new EventEmitter();
  @Output() tabClose = new EventEmitter();
  @Output() tabCloseOther = new EventEmitter<LayoutTabComponent>();
  @Output() tabCloseToRight = new EventEmitter();
  @Output() tabCloseAll = new EventEmitter<boolean>();

  tabs: LayoutTabComponent[] = [];
  visibleWidthTabs: number[] = [];
  overflowTabs: LayoutTabComponent[] = [];
  showPanelOverflowTab: boolean = false;
  tabMenuServiceSubscribe: Subscription;
  resizeObserver: ResizeObserver;
  verticalMenu: Element;
  verticalMenuWidth: number = 0;
  isMobile: boolean = false;
  limitSize: number = 140;
  icon: string = 'bi bi-folder';
  contextMenuOptions: ContextMenu[] = [
    {
      code: 'CLSTAR',
      title: 'Close',
      prefixIcon: 'bi-x'
    },
    {
      code: 'CLSOTH',
      title: 'Close Others',
      prefixIcon: 'bi-x'
    },
    {
      code: 'CLSTOR',
      title: 'Close to the Right',
      prefixIcon: 'bi-x'
    },
    {
      code: 'CLSALL',
      title: 'Close All',
      prefixIcon: 'bi-x'
    }
  ];

  constructor(
    private modalService: NgbModal,
    private changeDetectorRef: ChangeDetectorRef,
    private elementRef: ElementRef,
    private tabMenuService: TabMenuService,
    private breakpointObserver: BreakpointObserver
  ) { }

  ngOnInit(): void {

    this.tabMenuServiceSubscribe = this.tabMenuService.generateSideBarTabMenu().subscribe(data => {
      
      setTimeout(() => {
        
        this.checkCalculation();
        
        this.showPanelOverflowTab = false;
        
        // RECALCULATE IF ACTIVE TAB EXIST IN OVERFLOW
        if (this.overflowTabs && this.overflowTabs.length > 0 && this.overflowTabs.some(tab => tab.active)) this.checkCalculation();

        this.verticalMenu = document.getElementById("vertical-menu");

        // LISTEN VERTICAL MENU SIZE CHANGED
        this.resizeObserver = new ResizeObserver(entries => {

          this.verticalMenuWidth = entries[0].contentRect.width ?? 0;
        });
        
        this.resizeObserver.observe(this.verticalMenu);
      });
    });

    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe(result => {

      this.isMobile = result.matches;

      this.checkCalculation();
    });
  }

  ngAfterContentInit(): void {

    if (this.layoutTabComponents.toArray().length === 1) this.tabs = this.layoutTabComponents.toArray();

    this.layoutTabComponents.changes.subscribe(tabs => {

      setTimeout(() => {

        const lastVisibleTabIndex = this.tabs.length - 1;

        if (this.overflowTabs.some(tab => tab.active)) {

          const activeTabIndex = tabs.toArray().findIndex(tab => tab.active);

          this.refillActualTabs();

          swapArrayItem(this.tabs, lastVisibleTabIndex, activeTabIndex);

          this.tabOrderChanged.emit(this.tabs.map(tab => tab.id));
        }

        this.checkCalculation();

      });

      this.refillActualTabs();

      let [newLayoutTabComponent]: LayoutTabComponent[] = lodash.differenceBy([...tabs.toArray()], [...this.tabs], "id");

      if (newLayoutTabComponent)this.tabs.push(newLayoutTabComponent);

      this.checkCalculation();
    });
  }

  ngAfterViewInit() {

    this.checkCalculation();
  }

  ngOnDestroy(): void {

    this.tabMenuServiceSubscribe.unsubscribe();

    this.resizeObserver.unobserve(this.verticalMenu);
  }

  onResize(event: any) {

    this.checkCalculation();
  }

  checkCalculation() {

    this.showPanelOverflowTab = false;

    this.visibleWidthTabs = [];

    const visibleTabElements: HTMLDivElement[] = this.elementRef.nativeElement.querySelectorAll('.tab-item');

    let totalWidth: number = 0;

    for (let i = 0; i < visibleTabElements.length; i++) {

      totalWidth += visibleTabElements[i]?.clientWidth;

      this.visibleWidthTabs.push(totalWidth);
    }

    const lastTabIndex = this.tabs.length > 0 ? this.tabs.length - 1 : 0;

    // Get current space of parent element
    let availableSpace = this.elementRef.nativeElement.querySelector('#tab-container')!.offsetWidth - (!this.isMobile ? this.verticalMenuWidth : 0);

    let requiredSpace = this.visibleWidthTabs[lastTabIndex] ? this.visibleWidthTabs[lastTabIndex] + this.limitSize + 100 : this.limitSize;

    if (availableSpace < (this.limitSize * 2.6)) return;

    if (requiredSpace > availableSpace) {

      setTimeout(() => {

        if (this.overflowTabs.some(tab => tab.active)) {

          const lastVisibleTabIndex = this.tabs.length - 1;

          this.refillActualTabs();

          const activeTabIndex = this.tabs.findIndex(tab => tab.active);

          swapArrayItem(this.tabs, lastVisibleTabIndex, activeTabIndex);

          this.tabOrderChanged.emit(this.tabs.map(tab => tab.id));

          this.changeDetectorRef.detectChanges();
        }

      });

      this.overflowTabs.push(this.tabs[lastTabIndex]);

      this.tabs = this.tabs.filter(item => item !== this.tabs[lastTabIndex]);

      this.checkCalculation();

    } else {

      if (this.overflowTabs.length > 0) {

        this.tabs.push(this.overflowTabs[this.overflowTabs.length - 1]);

        this.overflowTabs = this.overflowTabs.filter((item) => item !== this.overflowTabs[this.overflowTabs.length - 1]);
      }

      this.changeDetectorRef.detectChanges();
    }
  }

  // Merge overflow tabs to visible tabs
  refillActualTabs() {

    if (this.overflowTabs && this.overflowTabs.length > 0) {

      this.tabs.push(...this.overflowTabs);

      this.overflowTabs = [];
    }
  }

  selectOverflowTab(tab: LayoutTabComponent) {

    this.showPanelOverflowTab = false;

    const visibleTabElements: HTMLDivElement[] = this.elementRef.nativeElement.querySelectorAll('.tab-item');

    const lastVisibleTabIndex = visibleTabElements.length - 1;

    if (this.overflowTabs && this.overflowTabs.length > 0) this.tabs.push(...this.overflowTabs);

    let currentTab = this.overflowTabs.find(item => item.id === tab.id);

    let currentTabIndex = this.tabs.findIndex(item => item.id === currentTab.id);

    this.overflowTabs = [];

    swapArrayItem(this.tabs, lastVisibleTabIndex, currentTabIndex);

    this.tabOrderChanged.emit(this.tabs.map(tab => tab.id));

    this.tabChanged.emit({ tab: this.tabs[lastVisibleTabIndex], index: lastVisibleTabIndex });

    this.changeDetectorRef.detectChanges();
  }

  selectTab(tab: any, index: number) {

    this.tabChanged.emit({tab, index});

    this.checkCalculation();
  }

  closeTab(tab: LayoutTabComponent, index: number) {

    if (tab && !tab.id.startsWith("LST") && index >= 0 && tab.code !== "DASHBOARD" && tab.code !== "CALENDAR") {

      const modalRef = this.modalService.open(ConfirmationModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'sm' });
      
      modalRef.componentInstance.title = 'Operation';
      modalRef.componentInstance.message = `Do you want to close operation?`;
      modalRef.componentInstance.cancelButtonText = 'No';
      modalRef.componentInstance.confirmButtonText = 'Yes';
      modalRef.result.then((result) => {

        if (result === 1) {

          this.refillActualTabs();

          lodash.remove(this.tabs, item => item.id === tab.id);
      
          this.tabClose.emit({tab, index});
      
          this.checkCalculation();
        }
      });

    } else {

      this.refillActualTabs();

      lodash.remove(this.tabs, item => item.id === tab.id);
  
      this.tabClose.emit({tab, index});
  
      this.checkCalculation();

    }
  }

  cdkDragTabStarted(tab: LayoutTabComponent, index: number) {

    this.selectTab(tab, index);
  }

  cdkDropTabListDropped(event: CdkDragDrop<LayoutTabComponent[]>) {

    if (event.currentIndex === 0) return;

    moveItemInArray(this.tabs, event.previousIndex, event.currentIndex);

    this.tabOrderChanged.emit(this.tabs.map((tab => tab.id)));
  }

  contextMenuClicked(contextMenu: ContextMenu, tab: LayoutTabComponent, index: number) {

    switch(contextMenu.code) {

      case 'CLSTAR':
        if (tab.code !== 'APP-HOME' && tab.code !== 'ADMIN-HOME' && tab.code !== 'MISC-HOME' && tab.code !== 'SMK-HOME') this.closeTab(tab, index);
        break;

      case 'CLSOTH':
        this.tabCloseOther.emit(tab);
        this.refillActualTabs();
        lodash.remove(this.tabs, item => item.id.startsWith("LST") && item.code !== tab.code && item.code !== 'APP-HOME' && item.code !== 'ADMIN-HOME' && item.code !== 'MISC-HOME' && tab.code !== 'SMK-HOME');
        break;

      case 'CLSTOR':
        this.tabCloseToRight.emit({ tab, index });
        this.refillActualTabs();
        lodash.remove(this.tabs, (item, itemIndex) => item.id.startsWith("LST") && item.code !== 'APP-HOME' && item.code !== 'ADMIN-HOME' && item.code !== 'MISC-HOME' && tab.code !== 'SMK-HOME' && itemIndex > index);
        break;

      case 'CLSALL':
        this.tabCloseAll.emit(true);
        this.refillActualTabs();
        lodash.remove(this.tabs, item => item.id.startsWith("LST") && item.code !== 'APP-HOME' && item.code !== 'ADMIN-HOME' && item.code !== 'MISC-HOME' && tab.code !== 'SMK-HOME');
        break;

      default:
        break;
    }
  }
}
