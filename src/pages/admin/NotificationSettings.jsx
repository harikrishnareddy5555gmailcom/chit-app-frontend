import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  InputNumber,
  Switch,
  Button,
  Typography,
  message,
  Divider,
  Space,
  Tag,
} from "antd";
import {
  BellOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SaveOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import api from "../../api/axios";

const { Title, Text } = Typography;

const NotificationSettings = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchConfig = async () => {
    try {
      setLoading(true);

      // ✅ backend endpoint: GET /api/admin/notifications/config
      const res = await api.get("/api/admin/notifications/config");
      const config = res?.data;

      if (!config) {
        message.error("Notification config not received from server");
        return;
      }

      form.setFieldsValue({
        emailEnabled: config.emailEnabled ?? true,
        sendDaysBeforeDue: config.sendDaysBeforeDue ?? 3,
        sendHoursBeforeDue: config.sendHoursBeforeDue ?? 0,
        sendAtHour: config.sendAtHour ?? 10,
        sendAtMinute: config.sendAtMinute ?? 0,
      });

      message.success("Notification config loaded");
    } catch (err) {
      console.error(err);
      message.error(
        err?.response?.data?.message || "Failed to load notification config"
      );
    } finally {
      setLoading(false);
    }
  };

  const onSave = async (values) => {
    try {
      setSaving(true);

      // ✅ backend endpoint: PUT /api/admin/notifications/config
      await api.put("/api/admin/notifications/config", values);

      message.success({
        content: "Notification settings saved successfully",
        icon: <CheckCircleOutlined />,
      });

      fetchConfig();
    } catch (err) {
      console.error(err);
      message.error({
        content: err?.response?.data?.message || "Failed to save settings",
        icon: <ExclamationCircleOutlined />,
      });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchConfig();
    // eslint-disable-next-line
  }, []);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <Card
        style={{
          borderRadius: 16,
          boxShadow: "0px 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <Space align="center" style={{ marginBottom: 10 }}>
          <BellOutlined style={{ fontSize: 22 }} />
          <Title level={3} style={{ margin: 0 }}>
            Notification Settings
          </Title>
          <Tag color="blue">Admin</Tag>
        </Space>

        <Text type="secondary">
          Manage installment reminder emails. These settings control how and when
          reminders will be triggered for pending installments.
        </Text>

        <Divider />

        <Form
          form={form}
          layout="vertical"
          onFinish={onSave}
          initialValues={{
            emailEnabled: true,
            sendDaysBeforeDue: 3,
            sendHoursBeforeDue: 0,
            sendAtHour: 10,
            sendAtMinute: 0,
          }}
        >
          <Card
            size="small"
            style={{
              borderRadius: 12,
              background: "#fafafa",
              border: "1px solid #f0f0f0",
              marginBottom: 16,
            }}
          >
            <Space style={{ width: "100%", justifyContent: "space-between" }}>
              <div>
                <Title level={5} style={{ margin: 0 }}>
                  Email Notifications
                </Title>
                <Text type="secondary">
                  Enable/disable sending reminder emails
                </Text>
              </div>

              <Form.Item
                name="emailEnabled"
                valuePropName="checked"
                style={{ margin: 0 }}
              >
                <Switch checkedChildren="ON" unCheckedChildren="OFF" />
              </Form.Item>
            </Space>
          </Card>

          <Title level={5}>Reminder Timing</Title>

          <Form.Item
            label="Send Days Before Due"
            name="sendDaysBeforeDue"
            rules={[
              { required: true, message: "Please enter days before due date" },
            ]}
          >
            <InputNumber min={0} max={30} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Send Hours Before Due"
            name="sendHoursBeforeDue"
            rules={[
              { required: true, message: "Please enter hours before due date" },
            ]}
          >
            <InputNumber min={0} max={72} style={{ width: "100%" }} />
          </Form.Item>

          <Title level={5}>Daily Schedule</Title>

          <Space style={{ width: "100%" }} size="large">
            <Form.Item
              style={{ flex: 1 }}
              label="Send At Hour (0-23)"
              name="sendAtHour"
              rules={[{ required: true, message: "Enter hour" }]}
            >
              <InputNumber min={0} max={23} style={{ width: "100%" }} />
            </Form.Item>

            <Form.Item
              style={{ flex: 1 }}
              label="Send At Minute (0-59)"
              name="sendAtMinute"
              rules={[{ required: true, message: "Enter minute" }]}
            >
              <InputNumber min={0} max={59} style={{ width: "100%" }} />
            </Form.Item>
          </Space>

          <Divider />

          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchConfig}
              loading={loading}
            >
              Reload
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={saving}
            >
              Save Settings
            </Button>
          </Space>
        </Form>
      </Card>
    </div>
  );
};

export default NotificationSettings;
