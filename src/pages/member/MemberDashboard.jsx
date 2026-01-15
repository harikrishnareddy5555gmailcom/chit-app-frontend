import React, { useState, useEffect } from "react";
import {
  Layout,
  Typography,
  Card,
  Spin,
  Space,
  Tag,
  Button,
  Modal,
  Select,
  Empty,
  message,
  Alert,
  Row,
  Col,
  Divider,
} from "antd";
import {
  CheckCircleOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined,
  BellOutlined,
  WarningOutlined,
  NotificationOutlined,
  InfoCircleOutlined,
  DownOutlined,
  UpOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import MemberInstallmentTable from "./MemberInstallmentTable";
import api from "../../api/axios";

const { Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;

const MemberDashboard = () => {
  const [myPlans, setMyPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  // ✅ Announcements
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);

  // ✅ NEW: collapse state for each plan table
  const [openPlans, setOpenPlans] = useState({}); // { membershipId: true/false }

  // Lift Modal States
  const [openModal, setOpenModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [availableMonths, setAvailableMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 🚀 1. Load PLANS FIRST
  useEffect(() => {
    fetchMyPlans();
  }, []);

  // 🚀 2. Load NOTIFICATIONS after PLANS ready
  useEffect(() => {
    if (myPlans.length > 0 && notificationsLoading) {
      fetchNotifications();
    }
  }, [myPlans]);

  // ✅ 3. Load ANNOUNCEMENTS once
  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchMyPlans = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/my-plans");
      setMyPlans(res.data || []);

      // ✅ init collapse states (default hidden)
      const next = {};
      (res.data || []).forEach((p) => {
        next[p.membershipId] = false;
      });
      setOpenPlans(next);
    } catch (error) {
      console.error("❌ Plans error:", error);
      message.error("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Notifications (kept same for now - will improve after NotificationController fix)
  const fetchNotifications = async () => {
    setNotificationsLoading(true);
    try {
      const res = await api.get(`/api/member/notifications`);
      const list = res?.data?.notifications || [];
      setNotifications(list);
    } catch (error) {
      console.error("❌ Notifications ERROR:", error.response?.data || error.message);
      setNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  };

  // ✅ Announcements (NO userId needed)
  const fetchAnnouncements = async () => {
    setAnnouncementsLoading(true);
    try {
      const res = await api.get(`/api/member/announcements`);
      setAnnouncements(res?.data?.announcements || []);
    } catch (err) {
      console.error("❌ Announcements ERROR:", err);
      message.error(err?.response?.data?.message || "Failed to load announcements");
      setAnnouncements([]);
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  const handleRequestLift = async (plan) => {
    try {
      setSelectedPlan(plan);
      setSelectedMonth("");
      const response = await api.get(
        `/api/chits/${plan.planId}/available-months-with-prizes`
      );
      setAvailableMonths(response.data || []);
      setOpenModal(true);
    } catch (err) {
      message.error("Could not load auction months for this plan.");
    }
  };

  const handleSubmitLift = async () => {
    if (!selectedPlan || !selectedMonth) {
      return message.warning("Please select a month to lift.");
    }
    setSubmitting(true);
    try {
      await api.post(`/api/chits/${selectedPlan.planId}/bids`, {
        membershipId: selectedPlan.membershipId,
        monthNo: parseInt(selectedMonth, 10),
        bidAmount: null,
      });
      message.success("Chit lift request submitted successfully!");
      setOpenModal(false);
      fetchMyPlans();
    } catch (err) {
      message.error(err.response?.data || "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  // urgent notifications
  const overdueCount = notifications.filter((n) => n.type === "OVERDUE").length;
  const urgentCount = notifications.filter(
    (n) => n.type === "OVERDUE" || n.type === "DUE_TODAY"
  ).length;

  // UI show flags
  const showAnnouncements = announcements.length > 0;
  const showNotifications = notifications.length > 0 && !notificationsLoading;
  const showUrgentBanner = urgentCount > 0 && !notificationsLoading;

  const togglePlan = (membershipId) => {
    setOpenPlans((prev) => ({
      ...prev,
      [membershipId]: !prev[membershipId],
    }));
  };

  if (loading) {
    return (
      <Layout
        style={{
          background: "transparent",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Spin size="large" />
      </Layout>
    );
  }

  return (
    <Layout style={{ background: "transparent" }}>
      <Content style={{ padding: "0 0 24px 0" }}>
        <Title level={2}>Member Dashboard</Title>

        {/* ✅ ANNOUNCEMENTS */}
        {showAnnouncements && (
          <Card
            title={
              <Space>
                <NotificationOutlined style={{ color: "#722ed1" }} />
                <Text strong>Announcements</Text>
                <Tag color="purple">{announcements.length}</Tag>
              </Space>
            }
            extra={
              <Button
                size="small"
                onClick={fetchAnnouncements}
                loading={announcementsLoading}
              >
                Refresh
              </Button>
            }
            style={{ marginBottom: 16, borderRadius: "12px" }}
            size="small"
          >
            <Space direction="vertical" style={{ width: "100%" }}>
              {announcements.map((a) => (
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
                      {/* ✅ show only type for members */}
                      <Tag color="purple">{a.type}</Tag>
                    </Space>

                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {a.createdAt?.replace("T", " ")}
                    </Text>
                  </Space>

                  <Title level={5} style={{ marginTop: 10, marginBottom: 6 }}>
                    {a.title}
                  </Title>

                  <Text>{a.message}</Text>

                  <Divider style={{ margin: "10px 0" }} />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Posted by: <b>{a.createdByAdminName || "Admin"}</b>
                  </Text>
                </Card>
              ))}
            </Space>
          </Card>
        )}

        {/* 🚨 URGENT BANNER */}
        {showUrgentBanner && (
          <Card
            style={{
              marginBottom: 16,
              borderRadius: "12px",
              borderLeft: "4px solid #ff4d4f",
            }}
          >
            <Row align="middle">
              <Col flex="auto">
                <Space>
                  <ExclamationCircleOutlined
                    style={{ color: "#ff4d4f", fontSize: 20 }}
                  />
                  <div>
                    <Text strong style={{ color: "#ff4d4f" }}>
                      {urgentCount} Urgent Payment{urgentCount > 1 ? "s" : ""}
                    </Text>
                    <Text style={{ color: "#ff4d4f", marginLeft: 8 }}>
                      ({overdueCount} Overdue, {urgentCount - overdueCount} Due Today)
                    </Text>
                  </div>
                </Space>
              </Col>
              <Col>
                <Button
                  type="primary"
                  danger
                  size="small"
                  onClick={fetchNotifications}
                >
                  Refresh Alerts
                </Button>
              </Col>
            </Row>
          </Card>
        )}

        {/* 🔔 NOTIFICATIONS */}
        {showNotifications && (
          <Card
            title={
              <Space>
                <BellOutlined style={{ color: "#1890ff" }} />
                <Text strong>Payment Notifications</Text>
                <Tag color="blue">{notifications.length}</Tag>
              </Space>
            }
            extra={
              <Button size="small" onClick={fetchNotifications}>
                Refresh
              </Button>
            }
            style={{ marginBottom: 16, borderRadius: "12px" }}
            size="small"
          >
            <Space direction="vertical" style={{ width: "100%" }}>
              {notifications.map((notif, index) => (
                <Alert
                  key={index}
                  message={
                    <Space>
                      <WarningOutlined
                        style={{
                          color:
                            notif.type === "OVERDUE"
                              ? "#ff4d4f"
                              : notif.type === "DUE_TODAY"
                              ? "#faad14"
                              : "#52c41a",
                        }}
                      />
                      <span>
                        <strong>{notif.planName}</strong> - ₹
                        {Number(notif.amount).toLocaleString("en-IN")}
                        {notif.type === "OVERDUE" &&
                          ` (Overdue ${notif.daysOverdue} days)`}
                        {notif.type === "DUE_TODAY" && " (Due Today!)"}
                        {notif.type === "UPCOMING" && ` (Due in ${notif.daysUntil} days)`}
                      </span>
                    </Space>
                  }
                  type={
                    notif.type === "OVERDUE"
                      ? "error"
                      : notif.type === "DUE_TODAY"
                      ? "warning"
                      : "info"
                  }
                  showIcon={false}
                  style={{ marginBottom: 8 }}
                />
              ))}
            </Space>
          </Card>
        )}

        {/* ✅ Empty State */}
        {!showAnnouncements && !showNotifications && !notificationsLoading && (
          <Card style={{ marginBottom: 16, borderRadius: 12 }}>
            <Space>
              <InfoCircleOutlined style={{ fontSize: 18, color: "#52c41a" }} />
              <Text strong>All good ✅</Text>
              <Text type="secondary">
                No announcements and no pending notifications
              </Text>
            </Space>
          </Card>
        )}

        {/* ✅ PLANS */}
        {myPlans.length > 0 ? (
          myPlans.map((plan) => {
            const isOpen = !!openPlans[plan.membershipId];

            return (
              <Card
                key={plan.membershipId}
                style={{ borderRadius: "12px", marginBottom: "32px" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <Space direction="vertical" size={0}>
                    <Space>
                      <Title level={4} style={{ margin: 0 }}>
                        {plan.name}
                      </Title>
                      <Tag color="purple">{plan.planType} PLAN</Tag>
                    </Space>

                    <Text type="secondary">
                      <CalendarOutlined /> Joined: {plan.joinDate}
                    </Text>
                  </Space>

                  <Space wrap>
                    <Button
                      icon={<UnorderedListOutlined />}
                      onClick={() => togglePlan(plan.membershipId)}
                    >
                      {isOpen ? (
                        <>
                          Hide Installments <UpOutlined />
                        </>
                      ) : (
                        <>
                          View Installments <DownOutlined />
                        </>
                      )}
                    </Button>

                    {plan.hasLifted ? (
                      <Tag
                        color="success"
                        style={{ padding: "6px 12px", fontSize: "14px" }}
                      >
                        <CheckCircleOutlined /> Funds Disbursed: Month{" "}
                        {plan.liftedMonth || plan.bidMonth || "1"}
                      </Tag>
                    ) : (
                      <Button
                        type="primary"
                        onClick={() => handleRequestLift(plan)}
                      >
                        Request to Lift Chit
                      </Button>
                    )}
                  </Space>
                </div>

                {/* ✅ Installments only when expanded */}
                {isOpen && (
                  <div style={{ marginTop: 16 }}>
                    <MemberInstallmentTable
                      membershipId={plan.membershipId}
                      planType={plan.planType}
                    />
                  </div>
                )}
              </Card>
            );
          })
        ) : (
          <Empty description="You have not joined any plans yet." />
        )}

        {/* ✅ LIFT MODAL */}
        <Modal
          title={`Request to Lift: ${selectedPlan?.name || ""}`}
          open={openModal}
          onOk={handleSubmitLift}
          onCancel={() => setOpenModal(false)}
          confirmLoading={submitting}
          okText="Submit Request"
        >
          <div style={{ marginBottom: 16 }}>
            <Text>
              Select the month you wish to receive the chit amount. The prize value
              is determined by the plan schedule.
            </Text>
          </div>

          <Select
            placeholder="-- Select Month --"
            style={{ width: "100%" }}
            onChange={(val) => setSelectedMonth(val)}
            value={selectedMonth}
          >
            {availableMonths.map((m) => (
              <Option key={m.monthNo} value={m.monthNo}>
                Month {m.monthNo} (Prize: ₹{m.prizeAmount?.toLocaleString("en-IN")})
              </Option>
            ))}
          </Select>
        </Modal>
      </Content>
    </Layout>
  );
};

export default MemberDashboard;
