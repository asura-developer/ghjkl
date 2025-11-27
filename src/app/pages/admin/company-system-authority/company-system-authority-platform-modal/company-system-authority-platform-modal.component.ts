import { DatePipe } from '@angular/common';
import { Component, HostListener, ViewChild } from '@angular/core';
import { FormGroupDirective } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CompanySystemAuthorityPlatform } from 'src/app/data/models/compny-system-authority.model';
import { MAX_CODE_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, MAX_URL_LENGTH } from 'src/app/data/models/constants/app-default-value.const';
import { APP_DATETIME_FORMAT } from 'src/app/data/models/constants/title-status-option.const';
import { TitleLanguageModalComponent } from 'src/app/pages/shared/title-language-modal/title-language-modal.component';

@Component({
  selector: 'app-company-system-authority-platform-modal',
  templateUrl: './company-system-authority-platform-modal.component.html',
  styleUrl: './company-system-authority-platform-modal.component.scss'
})
export class CompanySystemAuthorityPlatformModalComponent {

	@ViewChild('f') f: FormGroupDirective;

	maxCodeLength = MAX_CODE_LENGTH;
	maxTitleLength = MAX_TITLE_LENGTH;
	maxUrlLength = MAX_URL_LENGTH;
	maxDescriptionLength = MAX_DESCRIPTION_LENGTH;

	mainData?: CompanySystemAuthorityPlatform;
	companySystemAuthorityPlatformId?: string;
	authorityPlatformCode?: string;

	title?: string;
	subtitle?: string;
	functionCode?: string;
	functionData?: string;

	icon?: string;
	iconUrl?: string;
	image?: string;
	imageUrl?: string;

	enableStatus?: boolean = false;
	expireAt?: any;
	activeAt?: any;

	allowedEdit: boolean = false;
	notAllowEdit: boolean = false;
	submitted: boolean = false;
	isJsonFormat: boolean = false;

	height: string = (window.innerHeight - 400) + 'px';

	public context: any;

	constructor(
		public modal: NgbActiveModal,
		private toastr: ToastrService,
		private datePipe: DatePipe,
		private modalService: NgbModal
	) { this.context = { componentParent: this }; }

	ngOnInit(): void {

		if (this.mainData && this.mainData.authorityPlatformCode) {

			this.initData(this.mainData);
		}
	}

	@HostListener('window:resize', ['$event'])
	onResize(event: any) {
		let grid_height = window.innerHeight - 400;
		if (grid_height <= 350) { grid_height = 350; }
		this.height = grid_height + 'px';
	}

	initData(data: CompanySystemAuthorityPlatform): void {

		this.companySystemAuthorityPlatformId = data?.companySystemAuthorityPlatformId;
		this.authorityPlatformCode = data?.authorityPlatformCode;
		this.title = data?.title;
		this.subtitle = data?.subtitle;
		this.functionCode = data?.functionCode;
		this.functionData = data?.functionData;
		this.icon = data?.icon;
		this.iconUrl = data?.iconUrl;
		this.image = data?.image;
		this.imageUrl = data?.imageUrl;
		this.enableStatus =  data?.enableStatus === 1 ? true : false;
		this.activeAt = this.datePipe.transform(data?.activeAt, APP_DATETIME_FORMAT) ?? null;
		this.expireAt = this.datePipe.transform(data?.expireAt, APP_DATETIME_FORMAT) ?? null;
	}

	addTitleLanguageAction() {

		if (!this.companySystemAuthorityPlatformId) return;

		const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

		modalRef.componentInstance.parentId = this.companySystemAuthorityPlatformId;
	
		modalRef.componentInstance.moduleEndpoint = 'company-system-authority-platform/company-system-authority-platform-title';
	}

	addSubTitleLanguageAction() {

		if (!this.companySystemAuthorityPlatformId) return;

		const modalRef = this.modalService.open(TitleLanguageModalComponent, { windowClass: 'modal-holder', centered: false, backdrop: 'static', size: 'xl' });

		modalRef.componentInstance.parentId = this.companySystemAuthorityPlatformId;
	
		modalRef.componentInstance.moduleEndpoint = 'company-system-authority-platform/company-system-authority-platform-subtitle';
	}

	passData() {

		return {

			companySystemAuthorityPlatformId: this.companySystemAuthorityPlatformId ?? null,
			authorityPlatformCode: this.authorityPlatformCode ?? null,
			title: this.title ?? null,
			subtitle: this.subtitle ?? null,
			functionCode: this.functionCode ?? null,
			functionData: this.functionData ?? null,
			icon: this.icon ?? null,
			iconUrl: this.iconUrl ?? null,
			image: this.image ?? null,
			imageUrl: this.imageUrl ?? null,
			enableStatus: this.enableStatus ? 1 : 0,
			activeAt: this.activeAt ? new Date(this.datePipe.transform(this.activeAt, "yyyy-MM-dd HH:mm:ss")) : null,
			expireAt: this.expireAt ? new Date(this.datePipe.transform(this.expireAt, "yyyy-MM-dd HH:mm:ss")) : null
		}
	}

	onFunctionDataChanged(data: any) {

		this.isJsonFormat = this.isJSON(this.functionData);		
	}
	
	onSubmit() {

		this.isJsonFormat = this.isJSON(this.functionData);
		this.submitted = true;
	
		if (this.f.form.invalid) {
	
		  this.toastr.error('Field(s) required!', 'Validation!');
		  return;

		} else if(this.f.form.valid && this.functionData && !this.isJsonFormat) {

			this.toastr.error('FUNCTION_DATA is wrong JSON format!', 'Validation!');
			return;

		} else {

			let data: CompanySystemAuthorityPlatform = this.passData();
			this.modal.close({ companySystemAuthorityPlatform: data });
		}
	}

	handleTabKey(e) {
		if (e.which === 9) {
		  e.preventDefault();
		  var start = e.target.selectionStart;
		  var end = e.target.selectionEnd;
		  this.functionData = this.functionData.substring(0, start) + '\t' + this.functionData.substring(end);
		  e.target.selectionStart = e.target.selectionEnd = start + 1;
		}
	  };

	isJSON(val: string): boolean {

		try { JSON.parse(val); } catch(e) { return false; } return true;
	}
}