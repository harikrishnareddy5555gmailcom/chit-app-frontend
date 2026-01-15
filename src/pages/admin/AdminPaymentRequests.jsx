import React, { useEffect, useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import {
  fetchPaymentRequests,
  approvePayment,
  rejectPayment,
} from "../../api/adminPaymentApi";
import {
  Table,
  Button,
  Tag,
  Space,
  Typography,
  Card,
  message,
  Popconfirm,
  Tooltip,
  Input,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  ReloadOutlined,
  FileSearchOutlined,
} from "@ant-design/icons";

const { Text, Title } = Typography;

const AdminPaymentRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await fetchPaymentRequests();
      // Only show "REQUESTED" payments that need admin eyes
      const filtered = (res.data || []).filter(
        (r) => r.paymentStatus === "REQUESTED" || r.paymentStatus === "PENDING"
      );
      setRequests(filtered);
    } catch (err) {
      message.error("Failed to load payment requests");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (installmentId, amount) => {
    setProcessingId(installmentId);
    try {
      await approvePayment(installmentId, amount);
      message.success("Payment approved! Member balance updated.");
      loadRequests();
    } catch (err) {
      message.error("Failed to approve payment");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (installmentId) => {
    setProcessingId(installmentId);
    try {
      await rejectPayment(installmentId);
      message.warning("Payment request rejected.");
      loadRequests();
    } catch (err) {
      message.error("Failed to reject payment");
    } finally {
      setProcessingId(null);
    }
  };

  // Filter logic for search
  const filteredData = requests.filter(
    (item) =>
      item.memberName?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.chitPlanName?.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: "Member Details",
      key: "member",
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text strong>{r.memberName || "Unknown Member"}</Text>
          <Text type="secondary" style={{ fontSize: "11px" }}>
            ID: {r.membershipId}
          </Text>
        </Space>
      ),
    },
    {
      title: "Plan / Month",
      key: "planInfo",
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text style={{ color: "#1677ff", fontWeight: 500 }}>
            {r.chitPlanName}
          </Text>
          <Tag
            color="geekblue"
            style={{ fontSize: "10px", lineHeight: "16px" }}
          >
            Month {r.monthNo}
          </Tag>
        </Space>
      ),
    },
    {
      title: "Amount Paid",
      dataIndex: "amountDue",
      key: "amountDue",
      render: (amt) => (
        <Text strong style={{ color: "#52c41a", fontSize: "16px" }}>
          ₹{amt?.toLocaleString("en-IN")}
        </Text>
      ),
    },
    {
      title: "Verification Info",
      key: "verification",
      render: (_, r) => (
        <Space direction="vertical" size={2}>
          {r.transactionId ? (
            <Tag icon={<FileSearchOutlined />} color="processing">
              Ref: {r.transactionId}
            </Tag>
          ) : (
            <Text type="secondary" italic style={{ fontSize: "11px" }}>
              No Ref ID
            </Text>
          )}
          <Tooltip title={r.notes || "No notes provided"}>
            <Text
              type="secondary"
              ellipsis
              style={{ maxWidth: 150, fontSize: "11px" }}
            >
              {r.notes || "—"}
            </Text>
          </Tooltip>
        </Space>
      ),
    },
    {
      title: "Submission Date",
      dataIndex: "requestedAt",
      key: "requestedAt",
      render: (date) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: "12px" }}>
            {date ? new Date(date).toLocaleDateString("en-IN") : "N/A"}
          </Text>
          <Text type="secondary" style={{ fontSize: "10px" }}>
            {date
              ? new Date(date).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : ""}
          </Text>
        </Space>
      ),
    },
    {
      title: "Actions",
      key: "action",
      align: "right",
      render: (_, r) => (
        <Space size="middle">
          <Popconfirm
            title="Confirm Approval"
            description={`Are you sure you verified ₹${(
              r.amountDue || 0
            ).toLocaleString("en-IN")} for ${r.memberName}?`}
            onConfirm={() => handleApprove(r.id, r.amountDue)}
            okText="Verify & Approve"
            cancelText="Cancel"
          >
            <Button
              type="primary"
              size="middle"
              style={{ background: "#52c41a", borderColor: "#52c41a" }}
              icon={<CheckCircleOutlined />}
              loading={processingId === r.id}
            >
              Approve
            </Button>
          </Popconfirm>

          <Popconfirm
            title="Reject Payment"
            description="Is the receipt invalid or amount incorrect?"
            onConfirm={() => handleReject(r.id)}
            okButtonProps={{ danger: true }}
          >
            <Button
              danger
              size="middle"
              icon={<CloseCircleOutlined />}
              disabled={processingId === r.id}
            >
              Reject
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <AppLayout title="Payment Approvals">
      <div
        className="p-2 md:p-6"
        style={{ background: "#f0f2f5", minHeight: "90vh" }}
      >
        {/* Header Section */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <Title level={2} style={{ margin: 0 }}>
              <span
                style={{
                  marginRight: "10px",
                  color: "#52c41a",
                  fontWeight: 900,
                }}
              >
                ₹
              </span>
              Payment Approvals
            </Title>
            <Text type="secondary">
              Review and verify payment receipts submitted by members.
            </Text>
          </div>
          <Space>
            <Input
              placeholder="Search by member or plan..."
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Button icon={<ReloadOutlined />} onClick={loadRequests} loading={loading}>
              Refresh
            </Button>
          </Space>
        </div>

        {/* Summary Mini-Card */}
        <div style={{ marginBottom: "16px" }}>
          <Tag
            color="orange"
            style={{ padding: "4px 12px", borderRadius: "4px" }}
          >
            <ClockCircleOutlined /> {requests.length} PAYMENTS AWAITING VERIFICATION
          </Tag>
        </div>

        <Card bordered={false} className="shadow-sm" style={{ borderRadius: "12px" }}>
          <Table
            columns={columns}
            dataSource={filteredData}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            locale={{ emptyText: "No pending payments to review. All caught up!" }}
          />
        </Card>
      </div>
    </AppLayout>
  );
};

export default AdminPaymentRequests;
