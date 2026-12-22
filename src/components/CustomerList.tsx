import { Button, Empty, Popconfirm, Space, Table, Tag } from "antd";
import { useNavigate } from "react-router-dom";
import { formatCustomerId, type Customer } from "../types/customer";

interface CustomerListProps {
  customers: Customer[];
  searching: boolean;
  deleting: boolean;
  onDelete: (id: number) => Promise<void>;
}

export default function CustomerList({
  customers,
  searching,
  deleting,
  onDelete,
}: CustomerListProps) {
  const navigate = useNavigate();
  return (
    <Table<Customer>
      rowKey="id"
      dataSource={customers}
      scroll={{ x: 850 }}
      pagination={{
        pageSize: 5,
        showSizeChanger: false,
        showTotal: (total) => total + " records",
      }}
      locale={{
        emptyText: (
          <Empty
            description={
              searching
                ? "No matching customers"
                : "Add a customer to start your directory"
            }
          />
        ),
      }}
      columns={[
        { title: "Customer ID", dataIndex: "id", render: formatCustomerId },
        { title: "Full name", dataIndex: "name" },
        { title: "PAN", dataIndex: "pan" },
        { title: "Mobile", dataIndex: "mobile" },
        {
          title: "Status",
          dataIndex: "status",
          render: (status) => (
            <Tag color={status === "Active" ? "green" : "default"}>
              {status}
            </Tag>
          ),
        },
        {
          title: "Actions",
          render: (_, customer) => {
            const path = "/customers/" + customer.id;
            return (
              <Space>
                <Button onClick={() => navigate(path)}>View</Button>
                <Button onClick={() => navigate(path + "/edit")}>Edit</Button>
                <Popconfirm
                  title={"Delete " + customer.name + "?"}
                  description="This will remove the customer record."
                  okText="Delete"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => onDelete(customer.id)}
                >
                  <Button danger disabled={deleting}>
                    Delete
                  </Button>
                </Popconfirm>
              </Space>
            );
          },
        },
      ]}
    />
  );
}
