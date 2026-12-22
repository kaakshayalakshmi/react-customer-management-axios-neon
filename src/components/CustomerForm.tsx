import { useState } from "react";
import {
  App,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Select,
  Space,
  Spin,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import type { Customer, CustomerInput } from "../types/customer";

interface CustomerFormProps {
  customer?: Customer;
  onSave: (data: CustomerInput) => Promise<void>;
  onCancel: () => void;
}

// DatePicker uses a Dayjs date. JSON Server stores the date as text.
type CustomerFormValues = Omit<CustomerInput, "dob"> & { dob: Dayjs };

function countNameLetters(name: string) {
  return name.split(" ").join("").length;
}

export default function CustomerForm({
  customer,
  onSave,
  onCancel,
}: CustomerFormProps) {
  const [form] = Form.useForm<CustomerFormValues>();
  const [saving, setSaving] = useState(false);
  const { message } = App.useApp();
  const latestBirthDate = dayjs().subtract(18, "year");

  async function save(values: CustomerFormValues) {
    if (saving) return;
    setSaving(true);
    try {
      await onSave({
        ...values,
        name: values.name.trim(),
        address: values.address.trim(),
        dob: values.dob.format("YYYY-MM-DD"),
      });
      message.success(customer ? "Customer updated." : "Customer created.");
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Unable to save customer.";
      if (reason === "PAN already exists.") {
        form.setFields([{ name: "pan", errors: [reason] }]);
      }
      message.error(reason);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Spin spinning={saving} tip="Saving…">
      <Card title={customer ? "Edit customer" : "Create customer"}>
        <Form<CustomerFormValues>
          layout="vertical"
          form={form}
          disabled={saving}
          onFinish={save}
          scrollToFirstError
          initialValues={
            customer
              ? { ...customer, dob: dayjs(customer.dob) }
              : { status: "Active" }
          }
        >
          <div className="fields">
            <Form.Item
              name="name"
              label="Full name"
              rules={[
                { required: true },
                {
                  pattern: /^[A-Za-z ]+$/,
                  message: "Use letters and spaces only.",
                },
                {
                  async validator(_, name: string) {
                    if (name && countNameLetters(name) < 3) {
                      throw new Error("Enter at least three letters.");
                    }
                  },
                },
              ]}
            >
              <Input autoFocus />
            </Form.Item>
            <Form.Item
              name="pan"
              label="PAN"
              normalize={(value: string) => value.toUpperCase()}
              rules={[
                { required: true },
                {
                  pattern: /^[A-Z]{5}\d{4}[A-Z]$/,
                  message: "Use the format ABCDE1234F.",
                },
              ]}
            >
              <Input maxLength={10} />
            </Form.Item>
            <Form.Item
              name="dob"
              label="Date of birth"
              rules={[
                { required: true, message: "Select a date of birth." },
                {
                  async validator(_, date: Dayjs) {
                    if (date && date.isAfter(latestBirthDate, "day")) {
                      throw new Error("Customer must be at least 18.");
                    }
                  },
                },
              ]}
            >
              <DatePicker
                format="YYYY-MM-DD"
                maxDate={latestBirthDate}
                placeholder="YYYY-MM-DD (18 or older)"
              />
            </Form.Item>
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select options={[{ value: "Active" }, { value: "Inactive" }]} />
            </Form.Item>
            <Form.Item
              name="mobile"
              label="Mobile number"
              rules={[
                { required: true },
                {
                  pattern: /^[6-9]\d{9}$/,
                  message: "Enter 10 digits starting with 6, 7, 8 or 9.",
                },
              ]}
            >
              <Input type="tel" maxLength={10} />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true },
                {
                  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              ]}
            >
              <Input inputMode="email" />
            </Form.Item>
          </div>
          <Form.Item
            name="address"
            label="Address"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "Enter an address.",
              },
            ]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          <Space>
            <Button onClick={onCancel}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Save customer
            </Button>
          </Space>
        </Form>
      </Card>
    </Spin>
  );
}
