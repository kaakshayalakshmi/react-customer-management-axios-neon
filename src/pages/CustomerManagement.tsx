import { useState } from "react";
import { Link, Outlet, useNavigate, useParams } from "react-router-dom";
import CustomerList from "../components/CustomerList";
import CustomerForm from "../components/CustomerForm";
import CustomerView from "../components/CustomerView";
import { App, Alert, Button, Card, Input, Spin } from "antd";
import { useCustomers, useCustomer } from "../hooks/useCustomers";
import {
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../services/customerService";
import { formatCustomerId } from "../types/customer";
import type { CustomerInput } from "../types/customer";

export default function CustomerManagement() {
  const { customers, loading, error, refresh } = useCustomers();
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [deleting, setDeleting] = useState(false);

  const query = search.trim().toLowerCase();
  const filteredCustomers = customers.filter(
    (customer) =>
      formatCustomerId(customer.id).toLowerCase().includes(query) ||
      String(customer.id).includes(query) ||
      customer.name.toLowerCase().includes(query) ||
      customer.pan.toLowerCase().includes(query),
  );

  async function handleDelete(id: number) {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteCustomer(id);
      message.success("Customer deleted.");
      await refresh();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Unable to delete customer.",
      );
    } finally {
      setDeleting(false);
    }
  }
  return (
    <>
      <div className="toolbar">
        <h1>Customers</h1>
        <Button
          type="primary"
          size="large"
          onClick={() => navigate("/customers/new")}
        >
          + Add customer
        </Button>
      </div>
      <Card>
        <div className="toolbar">
          <Input.Search
            allowClear
            aria-label="Search customers"
            style={{ maxWidth: 400 }}
            placeholder="Search by customer ID, name or PAN"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span>
            {filteredCustomers.length} of {customers.length} customers
          </span>
        </div>
        <Spin spinning={loading || deleting}>
          {error ? (
            <Alert
              type="error"
              message={error}
              action={<Button onClick={refresh}>Retry</Button>}
            />
          ) : (
            <CustomerList
              key={query}
              customers={filteredCustomers}
              searching={query.length > 0}
              deleting={deleting}
              onDelete={handleDelete}
            />
          )}
        </Spin>
      </Card>
      {/* The nested route opens customer details above the current search results. */}
      <Outlet />
    </>
  );
}

export function CreateCustomerPage() {
  const navigate = useNavigate();

  async function handleSave(data: CustomerInput) {
    await createCustomer(data);
    navigate("/customers");
  }

  return (
    <CustomerForm onSave={handleSave} onCancel={() => navigate("/customers")} />
  );
}

export function CustomerDetailsPage({
  editing = false,
}: {
  editing?: boolean;
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const customerId = Number(id);
  const { customer, loading, error } = useCustomer(customerId);

  if (loading) return <Spin aria-label="Loading customer" />;
  if (error || !customer) {
    return (
      <section className="card">
        <p className="error" role="alert">
          {error || "Customer not found."}
        </p>
        <Link to="/customers">Back to customers</Link>
      </section>
    );
  }

  async function handleSave(data: CustomerInput) {
    await updateCustomer(customerId, data);
    navigate("/customers");
  }

  return editing ? (
    <CustomerForm
      key={customer.id}
      customer={customer}
      onSave={handleSave}
      onCancel={() => navigate("/customers")}
    />
  ) : (
    <CustomerView customer={customer} />
  );
}
