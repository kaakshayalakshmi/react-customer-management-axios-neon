import { Badge, Descriptions, Modal } from "antd";
import { useNavigate } from "react-router-dom";
import { formatCustomerId, type Customer } from "../types/customer";
export default function CustomerView({ customer }: { customer: Customer }) {
  const navigate = useNavigate();
  return (
    <Modal
      open
      title={"Customer details · " + formatCustomerId(customer.id)}
      onCancel={() => navigate("/customers")}
      cancelText="Close"
      okText="Edit customer"
      onOk={() => navigate("/customers/" + customer.id + "/edit")}
    >
      <Descriptions
        column={1}
        bordered
        size="small"
        items={[
          { label: "Full name", children: customer.name },
          { label: "PAN", children: customer.pan },
          { label: "Date of birth", children: customer.dob },
          { label: "Mobile", children: customer.mobile },
          { label: "Email", children: customer.email },
          { label: "Address", children: customer.address },
          {
            label: "Status",
            children: (
              <Badge
                status={customer.status === "Active" ? "success" : "default"}
                text={customer.status}
              />
            ),
          },
        ]}
      />
    </Modal>
  );
}
