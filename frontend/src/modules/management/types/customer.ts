
export type CustomerStatus = "Active" | "Inactive";

export interface Customer {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstNumber?: string;
  status: CustomerStatus;
  createdAt: string;
  updatedAt: string;
}
