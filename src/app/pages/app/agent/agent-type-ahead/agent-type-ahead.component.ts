import {ChangeDetectorRef, Component} from '@angular/core';
import {OneCellRendererComponent, OneCellRendererParams} from 'src/app/one-grid';
import {NgbHighlight, NgbModal, NgbTypeahead} from "@ng-bootstrap/ng-bootstrap";
import {debounceTime, distinctUntilChanged, Observable, of, OperatorFunction, switchMap, tap} from "rxjs";
import {FormsModule} from "@angular/forms";
import {CompanyAgentSelection} from 'src/app/data/models/agent.model';
import {AgentService} from '../agent.service';
import {AgentModalComponent} from '../agent-modal/agent-modal.component';

@Component({
  selector: 'app-agent-type-ahead',
  templateUrl: './agent-type-ahead.component.html',
  standalone: true,
  imports: [
    NgbHighlight,
    FormsModule,
    NgbTypeahead
  ],
  styleUrl: './agent-type-ahead.component.scss'
})
export class AgentTypeAheadComponent implements OneCellRendererComponent {

  protected params: OneCellRendererParams;
  protected agent: CompanyAgentSelection = {};
  protected agentTypeaheadSearching = false;
  protected agentDisplayValue: string = '';

  oneInit(params: OneCellRendererParams) {
    this.params = params;

    if (params.data['agentId']) {
      this.agent = {
        agentId: params.data['agentId'],
        agentName: params.data['agent']
      };
      this.agentDisplayValue = this.agent.agentName || '';
    } else {
      this.agent = {};
      this.agentDisplayValue = '';
    }
  }

  refresh(params: OneCellRendererParams): boolean {
    this.params = params;

    if (params.data['agentId']) {
      this.agent = {
        agentId: params.data['agentId'],
        agentName: params.data['agent']
      };
      this.agentDisplayValue = this.agent.agentName || '';
    } else {
      this.agent = {};
      this.agentDisplayValue = '';
    }

    this.cdr.detectChanges();
    return true;
  }

  constructor(private agentService: AgentService, private modalService: NgbModal, private cdr: ChangeDetectorRef) { }

  resetAgentSelection(): void {
    this.agent = {};
    this.agentDisplayValue = '';

    if (this.params.node && this.params.node.data) {
      this.params.node.data['agent'] = null;
      this.params.node.data['agentId'] = null;
    }

    this.selectItemAgentChanged(null);
  }

  typeaheadSetAgent: OperatorFunction<string, readonly any[]> = (text$: Observable<string>) => text$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.agentTypeaheadSearching = true),
    switchMap((term) => {
      if (term.trim() === '') {
        this.agentTypeaheadSearching = false;
        return of([]);
      }
      const params = { search: term.trim(), excludeAgentIds: this.agent.agentId ? [this.agent.agentId] : [] };
      return term.trim().length > 0 ? this.agentService.loadModalDataTypeahead(params, 1, 5) : [];
    }),
    tap(() => this.agentTypeaheadSearching = false),
  );

  selectItemAgentChanged(result: any) {
    const selectedAgent: CompanyAgentSelection = result?.item;
    this.setAgent(selectedAgent ?? {});
  }

  focusoutAgent() {
    if (this.agent && this.agent.agentId) {
      this.agentDisplayValue = this.agent.agentName || '';
    } else {
      this.agentDisplayValue = '';
    }
  }

  buttonSelectAgentClicked() {
    const modalRef = this.modalService.open(AgentModalComponent, {
      windowClass: 'modal-holder',
      centered: false,
      backdrop: 'static',
      size: 'xl'
    });

    modalRef.componentInstance.excludeIds = this.agent.agentId ? [this.agent.agentId] : [];
    modalRef.result.then((result) => {
      const agent: CompanyAgentSelection = result?.companyAgents;
      const selectedAgent: CompanyAgentSelection = agent;

      if (selectedAgent && selectedAgent.agentId) {
        this.setAgent(selectedAgent);
      }
    }, () => { });
  }

  setAgent(agent: CompanyAgentSelection) {
    if (!agent || !agent.agentId) {
      this.agent = {};
      this.agentDisplayValue = '';

      if (this.params.node && this.params.node.data) {
        this.params.node.data['agent'] = null;
        this.params.node.data['agentId'] = null;
      }

      this.cdr.detectChanges();
      return;
    }

    if (agent.agentId !== this.agent.agentId) {
      this.agent = { ...agent };
      this.agentDisplayValue = agent.agentName || '';

      if (this.params.node && this.params.node.data) {
        this.params.node.data['agent'] = agent.agentName;
        this.params.node.data['agentId'] = agent.agentId;
      }

      if (this.params.context && this.params.data) {
        this.params.context.componentParent.typeaheadAgentChanged({
          rowIndex: this.params.node.rowIndex,
          agent: this.agent,
          node: this.params.node,
          data: this.params.node.data
        });
      }

      this.cdr.detectChanges();
    }

    setTimeout(() => (document.activeElement as HTMLElement).blur());
  }
}
