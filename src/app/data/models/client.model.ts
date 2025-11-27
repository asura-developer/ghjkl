import { CompanyBranch } from "./company.model";

export class Client {
  client_id?: string;
  client_code?: string;
  branch?: CompanyBranch
  operation_branch?: CompanyBranch;
  client_reference_name?: string;
  first_name?: string;
  last_name?: string;
  active_at?: string;
  expire_at?: string;

  getABC? = () => {

    return 'Hello';
  }
}
