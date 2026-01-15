import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchMembersByPlan, fetchAvailableMembers } from "../../api/adminMemberApi";
import { assignMemberToPlan, removeMemberFromPlan } from "../../api/adminChitApi";
import AdminAuctionTab from "./AdminAuctionTab";
import api from "../../api/axios";
import {
  Tabs,
  Table,
  Tag,
  Button,
  Select,
  Space,
  Card,
  Typography,
  Popconfirm,
  message,
  Divider
} from "antd";
import {
  UserAddOutlined,
  HistoryOutlined,
  DeleteOutlined,
  TeamOutlined,
  TrophyOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  SwapOutlined
} from "@ant-design/icons";

const { Title, Text } = Typography;
const { Option } = Select;

const AdminPlanMembers = () => {
  const { planId } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);

  const [members, setMembers] = useState([]);
  const [availableMembers, setAvailableMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // ✅ NEW: summary totals for the page
  const [summary, setSummary] = useState({
    loading: false,
    totalMembers: 0,
    totalCollected: 0,
    totalDistributed: 0,
    totalEarned: 0,
    totalPending: 0
  });

  // ✅ 1) Add helper functions inside component (above return)
  const formatINR = (v) => {
    const n = Number(v || 0);
    return `₹${n.toLocaleString("en-IN")}`;
  };

  const getEarnedCardStyle = (earned) => {
    const e = Number(earned || 0);

    if (e < 0) {
      return {
        border: "1px solid #ffccc7",
        background: "linear-gradient(135deg, #fff1f0, #ffffff)",
        borderRadius: 14
      };
    }

    if (e > 20000) {
      return {
        border: "1px solid #b7eb8f",
        background: "linear-gradient(135deg, #f6ffed, #ffffff)",
        borderRadius: 14
      };
    }

    // 0 to 20000 -> blue
    return {
      border: "1px solid #91d5ff",
      background: "linear-gradient(135deg, #e6f7ff, #ffffff)",
      borderRadius: 14
    };
  };

  const getEarnedTextStyle = (earned) => {
    const e = Number(earned || 0);

    if (e < 0) return { color: "#cf1322" }; // red
    if (e > 20000) return { color: "#237804" }; // green
    return { color: "#0958d9" }; // blue
  };

  useEffect(() => {
    if (planId && planId !== "undefined") {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId]);

  const loadData = async () => {
    if (!planId) return;

    try {
      setLoading(true);

      const [assignedRes, availableRes, planRes] = await Promise.all([
        fetchMembersByPlan(planId),
        fetchAvailableMembers(planId),
        api.get(`/api/admin/chits/${planId}`)
      ]);

      setPlan(planRes?.data || null);

      const activeAssigned = (assignedRes.data || []).filter((m) => m.status !== "REMOVED");

      setMembers(activeAssigned);
      setAvailableMembers(availableRes.data || []);

      // ✅ NEW: load summary totals
      loadSummary();
    } catch (err) {
      console.error(err);
      message.error("Failed to load member data.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW: fetch totals for members page
  const loadSummary = async () => {
    if (!planId) return;

    setSummary((p) => ({ ...p, loading: true }));
    try {
      const res = await api.get(`/api/admin/chits/${planId}/members/summary`);
      setSummary((p) => ({
        ...p,
        totalMembers: res?.data?.totalMembers ?? 0,
        totalCollected: res?.data?.totalCollected ?? 0,
        totalDistributed: res?.data?.totalDistributed ?? 0,
        totalEarned: res?.data?.totalEarned ?? 0,
        totalPending: res?.data?.totalPending ?? 0
      }));
    } catch (e) {
      // keep silent but inform
      message.error("Failed to load plan totals");
    } finally {
      setSummary((p) => ({ ...p, loading: false }));
    }
  };

  const handleAssign = async () => {
    if (!selectedMemberId) {
      message.warning("Please select a member first.");
      return;
    }
    try {
      setAssigning(true);
      await assignMemberToPlan(planId, selectedMemberId);
      setSelectedMemberId(null);
      await loadData();
      message.success("Member assigned successfully!");
    } catch {
      message.error("Assignment failed.");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (membershipId) => {
    try {
      await removeMemberFromPlan(planId, membershipId);
      await loadData();
      message.success("Member removed. Access revoked.");
    } catch {
      message.error("Failed to remove member.");
    }
  };

  const memberColumns = [
    {
      title: "Full Name",
      dataIndex: "fullName",
      render: (t) => <Text strong>{t}</Text>
    },
    {
      title: "Phone",
      dataIndex: "phone"
    },
    {
      title: "Status",
      render: (_, r) =>
        r.hasLifted ? <Tag color="volcano">LIFTED</Tag> : <Tag color="green">ACTIVE</Tag>
    },
    {
      title: "Actions",
      align: "right",
      render: (_, r) => (
        <Space>
          <Button
            size="small"
            icon={<HistoryOutlined />}
            onClick={() => navigate(`/admin/memberships/${r.membershipId}/history`)}
          >
            History
          </Button>

          <Popconfirm
            title="Remove this member?"
            description="This will permanently revoke access to this plan."
            okText="Remove"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleRemove(r.membershipId)}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              Remove
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="p-4">
      <Title level={3}>Manage Chit Plan</Title>
      <Text type="secondary">Plan ID: {planId}</Text>

      <Tabs
        type="card"
        defaultActiveKey="1"
        items={[
          {
            key: "1",
            label: (
              <span>
                <TeamOutlined /> Members
              </span>
            ),
            children: (
              <Card className="mt-4">
                {/* ✅ 2) Make all cards look professional (simple) */}
                <Space wrap style={{ width: "100%", marginBottom: 16 }}>
                  <Card
                    style={{
                      minWidth: 230,
                      borderRadius: 14,
                      border: "1px solid #f0f0f0",
                      background: "linear-gradient(135deg, #fafafa, #ffffff)"
                    }}
                    loading={summary.loading}
                    title={
                      <span>
                        <TeamOutlined /> Total Members
                      </span>
                    }
                  >
                    <Title level={4} style={{ margin: 0 }}>
                      {Number(summary.totalMembers || 0).toLocaleString("en-IN")}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Active members in this plan
                    </Text>
                  </Card>

                  <Card
                    style={{
                      minWidth: 230,
                      borderRadius: 14,
                      border: "1px solid #f0f0f0",
                      background: "linear-gradient(135deg, #fff7e6, #ffffff)"
                    }}
                    loading={summary.loading}
                    title={
                      <span>
                        <DollarOutlined /> Total Collected
                      </span>
                    }
                  >
                    <Title level={4} style={{ margin: 0 }}>
                      {formatINR(summary.totalCollected)}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Paid + Partial payments
                    </Text>
                  </Card>

                  <Card
                    style={{
                      minWidth: 230,
                      borderRadius: 14,
                      border: "1px solid #f0f0f0",
                      background: "linear-gradient(135deg, #f9f0ff, #ffffff)"
                    }}
                    loading={summary.loading}
                    title={
                      <span>
                        <SwapOutlined /> Total Distributed
                      </span>
                    }
                  >
                    <Title level={4} style={{ margin: 0 }}>
                      {formatINR(summary.totalDistributed)}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Paid out to lifted members
                    </Text>
                  </Card>

                  {/* ✅ EARNED CARD WITH SMART COLORS */}
                  <Card
                    style={{
                      minWidth: 230,
                      ...getEarnedCardStyle(summary.totalEarned)
                    }}
                    loading={summary.loading}
                    title={
                      <span>
                        <TrophyOutlined /> Total Earned
                      </span>
                    }
                  >
                    <Title
                      level={4}
                      style={{ margin: 0, ...getEarnedTextStyle(summary.totalEarned) }}
                    >
                      {formatINR(summary.totalEarned)}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Collected − Distributed
                    </Text>
                  </Card>

                  <Card
                    style={{
                      minWidth: 230,
                      borderRadius: 14,
                      border: "1px solid #f0f0f0",
                      background: "linear-gradient(135deg, #e6fffb, #ffffff)"
                    }}
                    loading={summary.loading}
                    title={
                      <span>
                        <ClockCircleOutlined /> Total Pending
                      </span>
                    }
                  >
                    <Title level={4} style={{ margin: 0 }}>
                      {formatINR(summary.totalPending)}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Expected − Collected
                    </Text>
                  </Card>
                </Space>

                <Title level={5}>
                  <UserAddOutlined /> Assign Member
                </Title>
                <Space wrap className="mb-4">
                  <Select
                    showSearch
                    style={{ width: 320 }}
                    placeholder="Search member"
                    value={selectedMemberId}
                    onChange={setSelectedMemberId}
                  >
                    {availableMembers.map((m) => (
                      <Option key={m.id} value={m.id}>
                        {m.fullName} — {m.phone}
                      </Option>
                    ))}
                  </Select>
                  <Button type="primary" onClick={handleAssign} loading={assigning}>
                    Assign to Plan
                  </Button>
                </Space>

                <Table
                  dataSource={members}
                  columns={memberColumns}
                  rowKey="membershipId"
                  loading={loading}
                  pagination={{ pageSize: 10 }}
                />
              </Card>
            )
          },
          {
            key: "2",
            label: (
              <span>
                <TrophyOutlined /> Bidding / Auction
              </span>
            ),
            children: (
              <AdminAuctionTab
                planId={planId}
                planType={plan?.planType}
                totalMonths={plan?.totalMonths}
              />
            )
          },
          {
            key: "3",
            label: (
              <span>
                <CalendarOutlined /> General Info
              </span>
            ),
            children: (
              <Card>
                <Title level={5}>
                  <InfoCircleOutlined /> Plan Info
                </Title>
                <Divider />
                <Text type="secondary">
                  Manage members, bidding, and installments using the tabs above.
                </Text>
              </Card>
            )
          }
        ]}
      />
    </div>
  );
};

export default AdminPlanMembers;
