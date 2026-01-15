import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  Typography,
  Form,
  Input,
  Button,
  Switch,
  Divider,
  message,
  Space,
  Tag,
  List,
  Popconfirm,
  Empty,
  Spin,
  Alert,
  Modal,
  Table,
} from "antd";
import {
  NotificationOutlined,
  PlusOutlined,
  DeleteOutlined,
  ReloadOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import api from "../../api/axios";

const { Title, Text } = Typography;
const { TextArea } = Input;

const Announcements = () => {
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [announcements, setAnnouncements] = useState([]);

  // ✅ Members list
  const [membersLoading, setMembersLoading] = useState(false);
  const [members, setMembers] = useState([]);
  const [membersError, setMembersError] = useState("");

  // ✅ Members Modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");

  // Selected member ids
  const selectedMemberIds = Form.useWatch("targetUserIds", form) || [];

  // ✅ helper normalize keys -> ALWAYS numbers
  const normalizeIds = (ids) => {
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.map((x) => Number(x)).filter((x) => !Number.isNaN(x)))];
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/announcements");
      setAnnouncements(res?.data?.announcements || []);
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || "Failed to load announcements");
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    setMembersLoading(true);
    setMembersError("");
    setMembers([]);

    try {
      const res = await api.get("/api/admin/user-management/list");
      const list = res?.data || [];

      const onlyMembers = list
        .filter((u) => {
          const role = String(u?.role || "").toUpperCase();
          return role === "ROLE_MEMBER" || role === "MEMBER";
        })
        .map((u) => ({
          ...u,
          id: Number(u.id), // ✅ ensure numeric id
        }))
        .filter((u) => !Number.isNaN(u.id));

      setMembers(onlyMembers);

      if (onlyMembers.length === 0) {
        setMembersError("No members found (ROLE_MEMBER). Please check member role values.");
      }
    } catch (err) {
      console.error(err);
      setMembersError("Failed to load members list (check backend + token)");
    } finally {
      setMembersLoading(false);
    }
  };

  const onCreate = async (values) => {
    try {
      setCreating(true);

      const payload = {
        title: values.title,
        message: values.message,
        type: values.type,
        forAllMembers: values.forAllMembers,
        targetUserIds: values.forAllMembers ? [] : normalizeIds(values.targetUserIds || []),
      };

      await api.post("/api/admin/announcements", payload);

      message.success("✅ Announcement created!");
      form.resetFields();
      form.setFieldsValue({
        forAllMembers: true,
        type: "INFO",
        targetUserIds: [],
      });

      fetchAnnouncements();
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || "Failed to create announcement");
    } finally {
      setCreating(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await api.delete(`/api/admin/announcements/${id}`);
      message.success("✅ Announcement deleted");
      fetchAnnouncements();
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || "Failed to delete announcement");
    }
  };

  useEffect(() => {
    form.setFieldsValue({ forAllMembers: true, type: "INFO", targetUserIds: [] });
    fetchAnnouncements();
    fetchMembers();
    // eslint-disable-next-line
  }, []);

  const forAllMembers = Form.useWatch("forAllMembers", form);

  const typeColor = (type) => {
    switch (String(type || "").toUpperCase()) {
      case "FESTIVAL":
        return "magenta";
      case "NEW_PLAN":
        return "green";
      case "ALERT":
        return "red";
      default:
        return "blue";
    }
  };

  // ✅ Filter by search ONLY (do not hide selected rows)
  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;

    return members.filter((m) => {
      const name = (m.fullName || "").toLowerCase();
      const email = (m.email || "").toLowerCase();
      const phone = (m.phone || "").toLowerCase();
      return name.includes(q) || email.includes(q) || phone.includes(q);
    });
  }, [members, memberSearch]);

  const selectedMembersObjects = useMemo(() => {
    const selected = normalizeIds(selectedMemberIds);
    return members.filter((m) => selected.includes(m.id));
  }, [members, selectedMemberIds]);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: 20 }}>
      <Space align="center" style={{ marginBottom: 14 }}>
        <NotificationOutlined style={{ fontSize: 22 }} />
        <Title level={3} style={{ margin: 0 }}>
          Announcements
        </Title>
        <Tag color="gold">Admin</Tag>
      </Space>

      <Text type="secondary">
        Create announcements like festival wishes, new plan updates, important notes.
        Members will see it on their dashboard.
      </Text>

      <Divider />

      {/* Create Form */}
      <Card style={{ borderRadius: 14, marginBottom: 18 }}>
        <Title level={5} style={{ marginTop: 0 }}>
          Create New Announcement
        </Title>

        {membersError && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Members list issue"
            description={membersError}
          />
        )}

        <Form layout="vertical" form={form} onFinish={onCreate}>
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input placeholder="Eg: Happy Sankranti 🎉 / New Plan Started" />
          </Form.Item>

          <Form.Item
            label="Message"
            name="message"
            rules={[{ required: true, message: "Message is required" }]}
          >
            <TextArea rows={4} placeholder="Write full message here..." />
          </Form.Item>

          <Space style={{ width: "100%" }} size="large">
            <Form.Item
              style={{ flex: 1 }}
              label="Type"
              name="type"
              rules={[{ required: true, message: "Type is required" }]}
            >
              <Input placeholder="INFO / FESTIVAL / NEW_PLAN / ALERT" />
            </Form.Item>

            <Form.Item
              style={{ flex: 1 }}
              label="Send To All Members"
              name="forAllMembers"
              valuePropName="checked"
            >
              <Switch checkedChildren="YES" unCheckedChildren="NO" />
            </Form.Item>
          </Space>

          {!forAllMembers && (
            <>
              <Form.Item
                label={
                  <Space>
                    <TeamOutlined />
                    <span>Select Members</span>
                  </Space>
                }
                name="targetUserIds"
                rules={[{ required: true, message: "Please select at least one member" }]}
              >
                <Input style={{ display: "none" }} />
              </Form.Item>

              <Card size="small" style={{ borderRadius: 12, marginBottom: 14 }}>
                <Space style={{ width: "100%", justifyContent: "space-between" }} wrap>
                  <Space wrap>
                    <Tag color="blue">Selected: {normalizeIds(selectedMemberIds).length}</Tag>

                    {selectedMembersObjects.map((m) => (
                      <Tag
                        key={m.id}
                        closable
                        onClose={() => {
                          const next = normalizeIds(selectedMemberIds).filter((id) => id !== m.id);
                          form.setFieldValue("targetUserIds", next);
                        }}
                      >
                        {m.fullName} ({m.email})
                      </Tag>
                    ))}
                  </Space>

                  <Button type="primary" onClick={() => setMemberModalOpen(true)}>
                    Choose Members
                  </Button>
                </Space>
              </Card>
            </>
          )}

          <Space>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />} loading={creating}>
              Create
            </Button>

            <Button icon={<ReloadOutlined />} onClick={fetchAnnouncements} loading={loading}>
              Refresh Announcements
            </Button>

            <Button onClick={fetchMembers} loading={membersLoading}>
              Refresh Members
            </Button>
          </Space>

          {membersLoading && (
            <div style={{ marginTop: 10 }}>
              <Spin size="small" /> <Text type="secondary">Loading members...</Text>
            </div>
          )}
        </Form>
      </Card>

      {/* ✅ Members Selection Modal */}
      <Modal
        title={`Select Members (${normalizeIds(selectedMemberIds).length} selected)`}
        open={memberModalOpen}
        onCancel={() => setMemberModalOpen(false)}
        onOk={() => setMemberModalOpen(false)}
        width={900}
        okText="Done"
      >
        <Input
          placeholder="Search member by name/email/phone..."
          value={memberSearch}
          onChange={(e) => setMemberSearch(e.target.value)}
          style={{ marginBottom: 12 }}
        />

        <Table
          rowKey="id"
          loading={membersLoading}
          dataSource={filteredMembers}
          pagination={{ pageSize: 8 }}
          rowSelection={{
            type: "checkbox",

            // ✅ IMPORTANT: Table expects keys same type as rowKey => numeric
            selectedRowKeys: normalizeIds(selectedMemberIds),

            // ✅ IMPORTANT FIX: normalize keys to number
            onChange: (keys) => {
              form.setFieldValue("targetUserIds", normalizeIds(keys));
            },
          }}
          columns={[
            {
              title: "Name",
              dataIndex: "fullName",
              render: (v, r) => (
                <span style={{ fontWeight: 600 }}>
                  {v}{" "}
                  {normalizeIds(selectedMemberIds).includes(r.id) ? (
                    <Tag color="green">Selected</Tag>
                  ) : null}
                </span>
              ),
            },
            { title: "Email", dataIndex: "email" },
            { title: "Phone", dataIndex: "phone" },
          ]}
        />
      </Modal>

      {/* List */}
      <Card style={{ borderRadius: 14 }}>
        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Title level={5} style={{ margin: 0 }}>
            All Announcements
          </Title>
          <Tag color="blue">{announcements.length}</Tag>
        </Space>

        <Divider />

        {announcements.length === 0 ? (
          <Empty description="No announcements yet" />
        ) : (
          <List
            itemLayout="vertical"
            dataSource={announcements}
            renderItem={(item) => (
              <List.Item
                key={item.id}
                actions={[
                  <Popconfirm
                    key="delete"
                    title="Delete this announcement permanently?"
                    okText="Yes Delete"
                    cancelText="Cancel"
                    onConfirm={() => onDelete(item.id)}
                  >
                    <Button danger icon={<DeleteOutlined />}>
                      Delete
                    </Button>
                  </Popconfirm>,
                ]}
              >
                <Space>
                  <Tag color={typeColor(item.type)}>{item.type}</Tag>
                  {item.forAllMembers ? (
                    <Tag color="green">ALL MEMBERS</Tag>
                  ) : (
                    <Tag color="orange">SELECTED MEMBERS</Tag>
                  )}
                </Space>

                <Title level={5} style={{ marginTop: 10, marginBottom: 4 }}>
                  {item.title}
                </Title>

                <Text>{item.message}</Text>

                <Divider style={{ margin: "10px 0" }} />

                <Text type="secondary">
                  Created By: <b>{item.createdByAdminName}</b> | Created At:{" "}
                  <b>{item.createdAt?.replace("T", " ")}</b>
                </Text>
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
};

export default Announcements;
