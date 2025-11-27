import {AfterContentInit, Component, EventEmitter, Input, OnInit, Output, SimpleChanges} from '@angular/core';
import {SystemFunctionService} from 'src/app/data/services/system-function.service';

@Component({
  selector: 'content-header',
  templateUrl: './content-header.component.html',
  styleUrls: ['./content-header.component.scss']
})
export class ContentHeaderComponent implements OnInit, AfterContentInit{

  update: boolean = false;
  unlockIcon: string = "fas fa-lock";

  newEnable: boolean = false;
  unlockEnable: boolean = false;
  copyEnable: boolean = false;
  saveEnable: boolean = false;
  printEnable: boolean = false;
  deleteEnable: boolean = false;
  importEnable: boolean = false;
  exportEnable: boolean = false;
  @Input() assignEnable: boolean = false;

  @Input() showSearch: boolean = false;
  @Input() searchSuggestions: string[] = []; // List of job numbers for autocomplete
  @Input() initialSearchText: string = ''; // Initial value for search input (e.g., job number)

  @Input() functionStatus: number = 0; // 1 = Listing, 2 = Operation
  @Input() operationStatus: number = 0; // 1 = new, 2 = update
  @Input() id?: any;
  @Input() saved: boolean = false;
  @Input() title: string = '';

  @Input() unLockPrintFunction = false; // If true, print button will be enabled when unlock button is clicked

  @Input() newFunctionCode: string = '';
  @Input() newCondition: boolean = false;

  @Input() unlockFunctionCode: string = '';
  @Input() unlockCondition: boolean = false;

  @Input() copyFunctionCode: string = '';
  @Input() copyCondition: boolean = false;

  @Input() saveFunctionCode: string = '';
  @Input() saveCondition: boolean = false;

  @Input() printFunctionCode: string = '';
  @Input() printCondition: boolean = false;

  @Input() deleteFunctionCode: string = '';
  @Input() deleteCondition: boolean = false;

  @Input() importFunctionCode: string = '';
  @Input() importCondition: boolean = false;

  @Input() exportFunctionCode: string = '';
  @Input() exportCondition: boolean = false;

  @Input() assignFunctionCode: string = '';
  @Input() assignCondition: boolean = false;

  @Output() newAction = new EventEmitter();
  @Output() unlockAction = new EventEmitter();
  @Output() copyAction = new EventEmitter();
  @Output() saveAction = new EventEmitter();
  @Output() printAction = new EventEmitter();
  @Output() deleteAction = new EventEmitter();
  @Output() importAction = new EventEmitter();
  @Output() exportAction = new EventEmitter();
  @Output() assignAction = new EventEmitter();
  @Output() searchDataAction = new EventEmitter<string>();

  searchText: string = '';
  filteredSuggestions: string[] = [];

  constructor(private systemFunctionService: SystemFunctionService){}

  ngAfterContentInit(): void {

    if(this.functionStatus > 0){

      if(this.functionStatus == 1){ // Listing

        this.newEnable = this.systemFunctionService.validFunction(this.newFunctionCode);
        // this.unlockEnable = this.systemFunctionService.validFunction(this.unlockFunctionCode);
        // this.copyEnable = this.systemFunctionService.validFunction(this.copyFunctionCode);
        // this.saveEnable = this.systemFunctionService.validFunction(this.saveFunctionCode);
        this.printEnable = this.unLockPrintFunction
        // this.deleteEnable = this.systemFunctionService.validFunction(this.deleteFunctionCode);
        this.importEnable = this.systemFunctionService.validFunction(this.importFunctionCode);
        this.exportEnable = this.systemFunctionService.validFunction(this.exportFunctionCode);
      }
      else if(this.functionStatus == 2){ // Operation

        // this.newEnable = this.systemFunctionService.validFunction(this.newFunctionCode);
        // this.unlockEnable = this.systemFunctionService.validFunction(this.unlockFunctionCode);
        // this.copyEnable = this.systemFunctionService.validFunction(this.copyFunctionCode);
        // this.saveEnable = this.systemFunctionService.validFunction(this.saveFunctionCode);
        // this.printEnable = this.systemFunctionService.validFunction(this.printFunctionCode);
        // this.deleteEnable = this.systemFunctionService.validFunction(this.deleteFunctionCode);
        // this.importEnable = this.systemFunctionService.validFunction(this.importFunctionCode);
        // this.exportEnable = this.systemFunctionService.validFunction(this.exportFunctionCode);
      }
    }
  }

  initEnableStatus() {

    this.newEnable = false;
    this.unlockEnable = false;
    this.copyEnable = false;
    this.saveEnable = false;
    this.printEnable = false;
    this.deleteEnable = false;
    this.importEnable = false;
    this.exportEnable = false;
    this.assignEnable = false;
  }

  ngOnInit(): void { }

  ngOnChanges(changes: SimpleChanges) {

    if(changes){

      // Initialize filtered suggestions when search suggestions change
      if(changes.searchSuggestions && changes.searchSuggestions.currentValue) {
        this.filteredSuggestions = this.searchSuggestions.slice(0, 10);
      }

      // Auto-fill search text when initial search text is provided
      if(changes.initialSearchText && changes.initialSearchText.currentValue) {
        this.searchText = changes.initialSearchText.currentValue;
        this.onSearchInput(); // Update filtered suggestions
      }

      if(changes.operationStatus){

        this.initEnableStatus();
        this.unlockIcon = "fas fa-lock";

        if(changes.operationStatus.currentValue == 1){

          this.saveEnable = this.systemFunctionService.validFunction(this.saveFunctionCode);

          if(this.showSearch) {
            this.newEnable = this.systemFunctionService.validFunction(this.newFunctionCode);
          }
        }
        else if(changes.operationStatus.currentValue == 2){

          this.newEnable = this.systemFunctionService.validFunction(this.newFunctionCode);
          this.unlockEnable = this.systemFunctionService.validFunction(this.unlockFunctionCode);
          this.printEnable = this.systemFunctionService.validFunction(this.printFunctionCode);
        }
      }
      // Save Click
      if(changes.saved){

        if(changes.saved.currentValue){

          this.initEnableStatus();

          this.update = false;
          this.unlockIcon = "fas fa-lock";

          this.newEnable = this.systemFunctionService.validFunction(this.newFunctionCode);
          this.unlockEnable = this.systemFunctionService.validFunction(this.unlockFunctionCode);
          this.printEnable = this.systemFunctionService.validFunction(this.printFunctionCode);
        }
      }
    }
  }

  newClicked() { this.newAction.emit(); }

  unlockClicked() {

    if(this.functionStatus == 2 && this.id){

      this.initEnableStatus();

      if(this.update){

        this.update = false;
        this.unlockIcon = "fas fa-lock";

        this.newEnable = this.systemFunctionService.validFunction(this.newFunctionCode);
        this.unlockEnable = this.systemFunctionService.validFunction(this.unlockFunctionCode);
        this.printEnable = this.systemFunctionService.validFunction(this.printFunctionCode);
      }
      else{

        this.update = true;
        this.unlockIcon = "fas fa-unlock";

        this.unlockEnable = this.systemFunctionService.validFunction(this.unlockFunctionCode);
        this.saveEnable = this.systemFunctionService.validFunction(this.saveFunctionCode);
      }

      this.unlockAction.emit({update: this.update});
    }
  }

  copyClicked() { if(this.functionStatus == 2 && this.id) this.copyAction.emit(); }

  saveClicked() { if(this.functionStatus == 2) this.saveAction.emit(); }

  printClicked() { this.printAction.emit(); }

  deleteClicked() { this.deleteAction.emit(); }

  importClicked() { this.importAction.emit(); }

  exportClicked() { this.exportAction.emit(); }

  assignClicked() { if(this.functionStatus == 1) this.assignAction.emit(); }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.searchDataAction.emit(this.searchText);
    }
  }

  onSearchClick() {
    this.searchDataAction.emit(this.searchText);
  }

  onSearchInput() {
    // Filter suggestions based on search text
    if (this.searchText && this.searchText.trim()) {
      const searchLower = this.searchText.toLowerCase();
      this.filteredSuggestions = this.searchSuggestions
        .filter(suggestion => suggestion.toLowerCase().includes(searchLower))
        .slice(0, 10); // Limit to 10 suggestions for performance
    } else {
      this.filteredSuggestions = this.searchSuggestions.slice(0, 10);
    }
  }

  clearSearch() {
    this.searchText = '';
    this.filteredSuggestions = this.searchSuggestions.slice(0, 10);
  }
}
