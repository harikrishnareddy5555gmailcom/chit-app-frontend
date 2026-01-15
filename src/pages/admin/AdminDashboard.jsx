import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Card,
  Spin,
  Button,
  Typography,
  Space,
  Table,
  Modal,
  InputNumber,
  Switch,
  message,
  Divider,
  Input,
  Tag,
  Alert,
  Empty,
} from "antd";
import {
  ProjectOutlined,
  TeamOutlined,
  WalletOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  BellOutlined,
  SettingOutlined,
  SendOutlined,
  EyeOutlined,
  MessageOutlined,
  NotificationOutlined,
  RightOutlined,
} from "@ant-design/icons";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { confirm } = Modal;

const AdminDashboard = () => {
  const navigate = useNavigate();

 const [stats, setStats] = useState({
  totalPlans: 0,
  activePlans: 0,

  totalMembers: 0,
  activeMembers: 0,

  totalCollectedAmount: 0,
  totalPendingAmount: 0,

  pendingInstallmentsCount: 0,
  overdueInstallmentsCount: 0,
});


  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [pendingBids, setPendingBids] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  // ✅ Admin info (fixed)
  const [adminUser, setAdminUser] = useState(null);

  // ✅ Announcements
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);

  // ================= NOTIFICATION STATE =================
  const [configVisible, setConfigVisible] = useState(false);
  const [configLoading, setConfigLoading] = useState(false);
  const [configData, setConfigData] = useState({
    dailyTime: "08:00",
    daysBefore: 2,
    dailyForLast7Days: false,
    emailEnabled: true,
    emailSevenDay: true,
    emailUpcoming: true,
    emailOverdue: true,
    smsEnabled: false,
    smsSevenDay: false,
    smsUpcoming: false,
    smsOverdue: false,
    manualSendEnabled: true,
    urgentNotifications: true,
    lastRunTime: null,
    lastRunCount: 0,
  });

  const [noteVisible, setNoteVisible] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState([]);

  // ================= FUNCTIONS =================

  // ✅ FIXED: fetch admin name from backend
  const fetchAdminMe = async () => {
    try {
      const res = await api.get("/api/auth/me");
      setAdminUser(res?.data || null);

      // ✅ store in localStorage for future pages if you want
      localStorage.setItem("user", JSON.stringify(res?.data || {}));
      if (res?.data?.id) localStorage.setItem("userId", String(res.data.id));
      if (res?.data?.role) localStorage.setItem("role", res.data.role);
    } catch (e) {
      // fallback: keep existing storage behavior
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setAdminUser(user && Object.keys(user).length ? user : null);
    }
  };

  const fetchStats = async () => {
  setLoading(true);
  try {
    // ✅ NEW correct API for dashboard cards
    const res = await api.get("/api/admin/stats");

    setStats({
      totalPlans: res?.data?.totalPlans || 0,
      activePlans: res?.data?.activePlans || 0,

      totalMembers: res?.data?.totalMembers || 0,
      activeMembers: res?.data?.activeMembers || 0,

      totalCollectedAmount: res?.data?.totalCollectedAmount || 0,
      totalPendingAmount: res?.data?.totalPendingAmount || 0,

      pendingInstallmentsCount: res?.data?.pendingInstallmentsCount || 0,
      overdueInstallmentsCount: res?.data?.overdueInstallmentsCount || 0,
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    message.error("Failed to load dashboard stats");
  } finally {
    setLoading(false);
  }
};


  const fetchPendingBids = async () => {
    try {
      setPendingLoading(true);
      const response = await api.get("/api/admin/bids/pending");
      const formatted = (response.data || []).sort((a, b) => {
        const aTime = new Date(a.requestedAt || a.bidDate);
        const bTime = new Date(b.requestedAt || b.bidDate);
        return aTime - bTime;
      });
      setPendingBids(formatted);
    } catch (err) {
      console.error("Error fetching pending bids", err);
    } finally {
      setPendingLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await api.get("/api/admin/notifications/config");
      if (res.data) {
        setConfigData({
          ...res.data,
          dailyTime: res.data.dailyTime || "08:00",
        });
      }
    } catch (e) {
      console.warn("No config found yet. Using defaults.");
    }
  };

  const updateConfig = async () => {
    setConfigLoading(true);
    try {
      await api.put("/api/admin/notifications/config", configData);
      message.success("✅ Notification settings updated!");
      setConfigVisible(false);
    } catch (err) {
      message.error("Failed to update settings");
    } finally {
      setConfigLoading(false);
    }
  };

  const fetchStatsNotification = async () => {
    try {
      const res = await api.get("/api/admin/notifications/stats");
      setConfigData((prev) => ({ ...prev, ...res.data }));
    } catch (e) {
      console.warn("Stats fetch failed");
    }
  };

  const runScheduledJob = async () => {
    try {
      await api.post("/api/admin/notifications/run");
      message.success("🔄 Daily job executed successfully");
      fetchStatsNotification();
    } catch {
      message.error("Failed to run job");
    }
  };

  const sendAllReminders = async () => {
    try {
      await api.post("/api/admin/notifications/send/all");
      message.success("📧 Reminders sent to all pending users");
      fetchStatsNotification();
    } catch (err) {
      message.error(err.response?.data?.error || "Failed to send reminders");
    }
  };

  const sendAllWithNote = async () => {
    if (!noteText.trim()) {
      message.error("Please enter a message");
      return;
    }
    try {
      await api.post("/api/admin/notifications/send/all-with-note", {
        message: noteText,
      });
      message.success("📝 Custom note sent to all pending users");
      setNoteVisible(false);
      setNoteText("");
    } catch (err) {
      message.error(err.response?.data?.error || "Failed to send");
    }
  };

  const previewList = async () => {
    try {
      const res = await api.get("/api/admin/notifications/preview");
      setPreviewData(res.data || []);
      setPreviewVisible(true);
    } catch (e) {
      message.error("Preview failed");
    }
  };

  const handleApprove = (bidId) => {
    confirm({
      title: "Approve Lift Request?",
      icon: <CheckCircleOutlined style={{ color: "green" }} />,
      content: "This will finalize the payout for this member.",
      onOk: async () => {
        try {
          await api.post(`/api/admin/bids/${bidId}/approve`);
          message.success("Lift approved");
          fetchPendingBids();
        } catch (err) {
          message.error("Approval failed");
        }
      },
    });
  };

  const handleReject = (bidId) => {
    confirm({
      title: "Reject Request?",
      icon: <ExclamationCircleOutlined style={{ color: "red" }} />,
      content: "Member can request again later.",
      okType: "danger",
      onOk: async () => {
        try {
          await api.post(`/api/admin/bids/${bidId}/reject`);
          message.success("Request rejected");
          fetchPendingBids();
        } catch {
          message.error("Rejection failed");
        }
      },
    });
  };

  // ✅ fetch announcements
  const fetchAnnouncements = async () => {
    try {
      setAnnouncementsLoading(true);
      const res = await api.get("/api/admin/announcements");
      setAnnouncements(res?.data?.announcements || []);
    } catch (e) {
      console.error("Announcements error:", e);
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  const refreshAll = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchAdminMe(),
        fetchPendingBids(),
        fetchAnnouncements(),
        fetchStatsNotification(),
      ]);
      fetchStats();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminMe();
    fetchStats();
    fetchPendingBids();
    fetchConfig();
    fetchStatsNotification();
    fetchAnnouncements();
  }, []);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "Never";
    try {
      const d = new Date(dateStr);
      return d.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "Invalid";
    }
  };

  const getStatusTag = (status) => {
    const colors = { OVERDUE: "red", DUE_TODAY: "orange", UPCOMING: "blue" };
    return <Tag color={colors[status] || "default"}>{status.replace("_", " ")}</Tag>;
  };

  const getTypeColor = (type) => {
    switch (type) {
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

  // ✅ FIXED: proper name rendering
  const adminName =
    adminUser?.fullName ||
    adminUser?.name ||
    adminUser?.username ||
    (adminUser?.email ? adminUser.email.split("@")[0] : null) ||
    "Admin";

  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Space direction="vertical" size={2}>
            <Title level={2} style={{ marginBottom: 0 }}>
              Admin Dashboard
            </Title>
            <Text type="secondary">
              Welcome, <b>{adminName}</b> 👋
            </Text>
          </Space>
        </Col>
        <Col>
          <Space>
            <Button
              icon={<SettingOutlined />}
              onClick={() => {
                fetchConfig();
                setConfigVisible(true);
              }}
            >
              Notification Settings
            </Button>
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={refreshing}
              onClick={refreshAll}
            >
              Refresh
            </Button>
          </Space>
        </Col>
      </Row>

      {/* ✅ ANNOUNCEMENTS SHORTCUT SECTION */}
      <Card style={{ marginBottom: 24, borderRadius: 12 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <NotificationOutlined style={{ fontSize: 20, color: "#722ed1" }} />
              <Text strong>Announcements</Text>
              <Tag color="purple">{announcements.length}</Tag>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button onClick={fetchAnnouncements} loading={announcementsLoading}>
                Refresh
              </Button>
              <Button
                type="primary"
                icon={<RightOutlined />}
                onClick={() => navigate("/admin/announcements")}
              >
                Manage Announcements
              </Button>
            </Space>
          </Col>
        </Row>

        <Divider style={{ margin: "12px 0" }} />

        {announcementsLoading ? (
          <Spin />
        ) : announcements.length === 0 ? (
          <Empty description="No announcements posted yet" />
        ) : (
          <Space direction="vertical" style={{ width: "100%" }}>
            {announcements.slice(0, 3).map((a) => (
              <Card
                key={a.id}
                size="small"
                style={{
                  borderRadius: 12,
                  background: "#faf5ff",
                  border: "1px solid #f3e8ff",
                }}
              >
                <Space style={{ width: "100%", justifyContent: "space-between" }}>
                  <Space>
                    <Tag color={getTypeColor(a.type)}>{a.type}</Tag>
                  </Space>

                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {a.createdAt?.replace("T", " ")}
                  </Text>
                </Space>

                <Text strong style={{ display: "block", marginTop: 8 }}>
                  {a.title}
                </Text>

                <Text type="secondary">{a.message}</Text>

                <Divider style={{ margin: "10px 0" }} />

                <Text type="secondary" style={{ fontSize: 12 }}>
                  Posted by: <b>{a.createdByAdminName || "Admin"}</b>
                </Text>
              </Card>
            ))}

            {announcements.length > 3 && (
              <Text type="secondary">
                Showing latest 3 announcements. Click “Manage Announcements” to view all.
              </Text>
            )}
          </Space>
        )}
      </Card>

      {/* NOTIFICATION CENTER */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 12,
          borderLeft: "4px solid #1890ff",
        }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <BellOutlined style={{ fontSize: 20, color: "#1890ff" }} />
              <Text strong>Notification Center</Text>
              <Tag color={configData.emailEnabled ? "green" : "red"}>
                {configData.emailEnabled ? "Email ON" : "Email OFF"}
              </Tag>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button icon={<EyeOutlined />} onClick={previewList}>
                Preview
              </Button>
              <Button icon={<MessageOutlined />} onClick={() => setNoteVisible(true)}>
                Send Note
              </Button>
              <Button icon={<ClockCircleOutlined />} onClick={runScheduledJob}>
                Run Job
              </Button>
              <Button
                type="primary"
                danger
                icon={<SendOutlined />}
                onClick={sendAllReminders}
              >
                Remind All
              </Button>
            </Space>
          </Col>
        </Row>
        <Divider />
        <Row gutter={16}>
          <Col>
            <Text strong>Last Run: </Text>
            <Text>{formatDateTime(configData.lastRunTime)}</Text>
          </Col>
          <Col>
            <Text strong>Emails Sent: </Text>
            <Text>{configData.lastRunCount || 0}</Text>
          </Col>
          <Col>
            <Text strong>Next: </Text>
            <Text>{configData.dailyTime} daily</Text>
          </Col>
        </Row>
      </Card>

      {/* STATS CARDS */}
<Row gutter={[24, 24]} style={{ marginTop: 8 }}>
  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Total Plans"
      value={stats.totalPlans}
      icon={<ProjectOutlined />}
      color="#e6f7ff"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Active Plans"
      value={stats.activePlans}
      icon={<CheckCircleOutlined />}
      color="#f6ffed"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Total Members"
      value={stats.totalMembers}
      icon={<TeamOutlined />}
      color="#f9f0ff"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Active Members"
      value={stats.activeMembers}
      icon={<TeamOutlined />}
      color="#f0fff0"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Total Collected"
      value={stats.totalCollectedAmount}
      isCurrency
      icon={<WalletOutlined />}
      color="#fffbe6"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Total Pending Amount"
      value={stats.totalPendingAmount}
      isCurrency
      icon={<WalletOutlined />}
      color="#fff1f0"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Pending Installments"
      value={stats.pendingInstallmentsCount}
      icon={<ClockCircleOutlined />}
      color="#fff7e6"
    />
  </Col>

  <Col xs={24} sm={12} lg={6}>
    <DashboardCard
      title="Overdue Installments"
      value={stats.overdueInstallmentsCount}
      icon={<ExclamationCircleOutlined />}
      color="#fff0f6"
    />
  </Col>
</Row>


      {/* PENDING LIFTS */}
      <Card title="Pending Lift Requests" style={{ marginTop: 32, borderRadius: 12 }}>
        <Table
          loading={pendingLoading}
          dataSource={pendingBids}
          rowKey="id"
          pagination={{ pageSize: 5 }}
          columns={[
            {
              title: "Requested At",
              render: (_, r) => <Text>{formatDateTime(r.requestedAt || r.bidDate)}</Text>,
            },
            {
              title: "Member",
              dataIndex: "memberName",
              render: (v) => <Text strong>{v}</Text>,
            },
            {
              title: "Plan / Month",
              render: (_, r) => (
                <>
                  {r.planName}
                  <Tag color="blue" style={{ marginLeft: 8 }}>
                    Month {r.monthNo}
                  </Tag>
                </>
              ),
            },
            {
              title: "Prize",
              dataIndex: "prizeAmount",
              render: (amt) => <>₹{Number(amt).toLocaleString("en-IN")}</>,
            },
            {
              title: "Action",
              render: (_, r) => (
                <Space>
                  <Button type="primary" size="small" onClick={() => handleApprove(r.id)}>
                    Approve
                  </Button>
                  <Button danger size="small" onClick={() => handleReject(r.id)}>
                    Reject
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      {/* CONFIG MODAL */}
      <Modal
        title="🔔 Notification Settings"
        open={configVisible}
        confirmLoading={configLoading}
        onOk={updateConfig}
        onCancel={() => setConfigVisible(false)}
        width={600}
      >
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <div>
            <Text strong>⏰ Daily Reminder Time</Text>
            <Text type="secondary" style={{ display: "block", marginBottom: 8 }}>
              Set time for automatic daily reminders
            </Text>
            <Input
              value={configData.dailyTime}
              onChange={(e) => setConfigData({ ...configData, dailyTime: e.target.value })}
              placeholder="08:00"
              style={{ width: "100%" }}
            />
          </div>

          <Divider />

          <div>
            <Text strong>📊 Days Before Due Date</Text>
            <InputNumber
              min={1}
              max={15}
              value={configData.daysBefore}
              onChange={(v) => setConfigData({ ...configData, daysBefore: v })}
              style={{ width: "100%", marginTop: 6 }}
            />
            <Text type="secondary">Send upcoming reminders this many days before</Text>
          </div>

          <Divider />

          <div>
            <Text strong>📧 Email Notifications</Text>
            <Row gutter={16} style={{ marginTop: 12 }}>
              <Col span={8}>
                <Space direction="vertical">
                  <Text>7 Days Before</Text>
                  <Switch
                    checked={configData.emailSevenDay}
                    onChange={(v) => setConfigData({ ...configData, emailSevenDay: v })}
                  />
                </Space>
              </Col>
              <Col span={8}>
                <Space direction="vertical">
                  <Text>Upcoming</Text>
                  <Switch
                    checked={configData.emailUpcoming}
                    onChange={(v) => setConfigData({ ...configData, emailUpcoming: v })}
                  />
                </Space>
              </Col>
              <Col span={8}>
                <Space direction="vertical">
                  <Text>Overdue</Text>
                  <Switch
                    checked={configData.emailOverdue}
                    onChange={(v) => setConfigData({ ...configData, emailOverdue: v })}
                  />
                </Space>
              </Col>
            </Row>
          </div>

          <Divider />

          <Row justify="space-between" align="middle">
            <Col>
              <Text strong>📱 SMS Notifications</Text>
              <Text type="secondary">Enable when SMS credits available</Text>
            </Col>
            <Col>
              <Switch
                checked={configData.smsEnabled}
                onChange={(v) => setConfigData({ ...configData, smsEnabled: v })}
              />
            </Col>
          </Row>

          <Divider />

          <Row gutter={16}>
            <Col span={12}>
              <Space direction="vertical">
                <Text>🚨 Member Dashboard Alerts</Text>
                <Switch
                  checked={configData.urgentNotifications}
                  onChange={(v) => setConfigData({ ...configData, urgentNotifications: v })}
                />
              </Space>
            </Col>
            <Col span={12}>
              <Space direction="vertical">
                <Text>🔧 Manual Send Allowed</Text>
                <Switch
                  checked={configData.manualSendEnabled}
                  onChange={(v) =>
                    setConfigData({ ...configData, manualSendEnabled: v })
                  }
                />
              </Space>
            </Col>
          </Row>
        </Space>
      </Modal>

      {/* SEND NOTE MODAL */}
      <Modal
        title="📝 Send Custom Note to All"
        open={noteVisible}
        onOk={sendAllWithNote}
        onCancel={() => {
          setNoteVisible(false);
          setNoteText("");
        }}
      >
        <Input.TextArea
          rows={4}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder='e.g. "Please pay before Friday - office closed on Saturday"'
        />
        <Alert
          style={{ marginTop: 12 }}
          message="Sent to all overdue + next 15 days pending"
          type="info"
        />
      </Modal>

      {/* PREVIEW MODAL */}
      <Modal
        title={`📋 Preview Recipients (${previewData.length})`}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={800}
      >
        <Table
          size="small"
          dataSource={previewData}
          rowKey="installmentId"
          columns={[
            { title: "Member", dataIndex: "memberName", width: 150 },
            { title: "Plan", dataIndex: "planName", width: 120 },
            { title: "Due Date", dataIndex: "dueDate", width: 100 },
            {
              title: "Amount",
              dataIndex: "amount",
              render: (v) => `₹${Number(v).toLocaleString("en-IN")}`,
            },
            { title: "Status", dataIndex: "status", render: (s) => getStatusTag(s) },
          ]}
          pagination={{ pageSize: 10 }}
        />
      </Modal>
    </div>
  );
};

const DashboardCard = ({ title, value, icon, color, isCurrency }) => (
  <Card style={{ borderRadius: 12 }}>
    <Space direction="vertical">
      <Space>
        <div style={{ background: color, padding: 8, borderRadius: 8 }}>
          {React.cloneElement(icon, { style: { fontSize: 20 } })}
        </div>
        <Text type="secondary">{title}</Text>
      </Space>
      <Title level={3} style={{ margin: 0 }}>
        {isCurrency ? `₹${(value || 0).toLocaleString("en-IN")}` : value}
      </Title>
    </Space>
  </Card>
);

export default AdminDashboard;
