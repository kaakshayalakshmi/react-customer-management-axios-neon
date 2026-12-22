import api from "./api";
import type {
  Customer,
  CustomerInput,
  CustomerListResponse,
} from "../types/customer";

const path = "/customers";

export async function getCustomers(): Promise<CustomerListResponse> {
  const response = await api.get<CustomerListResponse>(path);
  return response.data;
}

export async function getCustomer(id: number): Promise<Customer> {
  const response = await api.get<Customer>(path + "/" + id);
  return response.data;
}

async function checkPan(pan: string, currentId?: number) {
  const response = await api.get<CustomerListResponse>(path, {
    params: { pan },
  });
  // An edit can keep the current customer's PAN.
  if (response.data.some((customer) => customer.id !== currentId)) {
    throw new Error("PAN already exists.");
  }
}

export async function createCustomer(data: CustomerInput): Promise<Customer> {
  await checkPan(data.pan);
  const response = await api.post<Customer>(path, data);
  return response.data;
}

export async function updateCustomer(
  id: number,
  data: CustomerInput,
): Promise<Customer> {
  await checkPan(data.pan, id);
  const response = await api.put<Customer>(path + "/" + id, data);
  return response.data;
}

export async function deleteCustomer(id: number): Promise<void> {
  await api.delete(path + "/" + id);
}
