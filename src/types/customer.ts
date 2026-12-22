export interface CustomerInput {
  name: string;
  pan: string;
  mobile: string;
  email: string;
  dob: string;
  address: string;
  status: "Active" | "Inactive";
}

export interface Customer extends CustomerInput {
  id: number;
}

export type CustomerListResponse = Customer[];

export function formatCustomerId(id: number): string {
  return "C" + (1000 + id);
}
