import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  Table,
  Tag,
  Typography,
  Card,
  Tabs,
  Button,
  Statistic,
  Row,
  Col,
  Space,
  Spin,
  message,
  Tooltip
} from "antd";
import {
  HistoryOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  ReloadOutlined
} from "@ant-design/icons";

const { Text, Title } = Typography;

const MemberHistory = () => {
  const [history, setHistory] = useState({
    payments: [],
    winnings: [],
    totalLifted: 0,
    totalPaid: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/member/my-history");
      if (res.data) {
        setHistory({
          payments: res.data.payments || [],
          winnings: res.data.winnings || [],
          totalPaid: res.data.totalPaid || 0,
          totalLifted: res.data.totalLifted || 0
        });
      }
    } catch (error) {
      message.error("Failed to load your transaction history");
      console.error("History Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const paymentColumns = [
    {
      title: "Date Paid",
      key: "date",
      render: (_, record) => {
        const date = record.paidDate;
        return (
          <Text type="secondary">
            {date ? new Date(date).toLocaleDateString("en-IN") : "N/A"}
          </Text>
        );
      }
    },
    {
      title: "Plan Name",
      key: "plan",
      render: (_, record) => (
        <Text strong>{record.membership?.chitPlan?.name || "General Plan"}</Text>
      )
    },
    {
      title: "Month",
      dataIndex: "monthNo",
      key: "month",
      render: (m) => <Tag color="blue">Month {m}</Tag>
    },
    {
      title: "Amount Paid",
      key: "amount",
      render: (_, record) => (
        <Text strong style={{ color: "#52c41a" }}>
          ₹{(record.amountPaid || 0).toLocaleString("en-IN")}
        </Text>
      )
    },
    {
      title: "Status",
      dataIndex: "paymentStatus",
      key: "status",
      render: (status) => {
        const s = (status || "PENDING").toUpperCase();
        const isPaid = s === "PAID";
        const isPartial = s === "PARTIAL";
        const color = isPaid ? "success" : isPartial ? "purple" : "warning";

        return (
          <Tag icon={isPaid ? <CheckCircleOutlined /> : null} color={color}>
            {s}
          </Tag>
        );
      }
    },

    // ✅ Notes
    {
      title: "Notes",
      key: "notes",
      width: 260,
      ellipsis: { showTitle: false },
      render: (_, record) => {
        const raw = record.adminNotes || record.requestNotes || record.notes;
        const notes = raw == null ? "" : String(raw);

        if (!notes.trim()) {
          return (
            <Text type="secondary" style={{ fontSize: 12 }}>
              —
            </Text>
          );
        }

        return (
          <Tooltip title={notes}>
            <Text style={{ fontSize: 12 }} ellipsis>
              {notes}
            </Text>
          </Tooltip>
        );
      }
    }
  ];

  const winningColumns = [
    {
      title: "Lift Date",
      key: "date",
      render: (_, record) => {
        const date = record.payoutDate || record.bidDate;
        return (
          <Text type="secondary">
            {date ? new Date(date).toLocaleDateString("en-IN") : "N/A"}
          </Text>
        );
      }
    },
    {
      title: "Chit Plan",
      key: "plan",
      render: (_, record) => record.chitPlan?.name || "N/A"
    },
    {
      title: "Month Lifted",
      dataIndex: "monthNo",
      key: "month",
      render: (m) => <Tag color="gold">Month {m}</Tag>
    },
    {
      title: "Prize Received",
      key: "prize",
      render: (_, record) => (
        <Text strong style={{ color: "#fa8c16", fontSize: "16px" }}>
          ₹{(record.prizeAmount || 0).toLocaleString("en-IN")}
        </Text>
      )
    }
  ];

  return (
    <div style={{ padding: "24px", background: "#f5f7fa", minHeight: "100vh" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0 }}>
            <HistoryOutlined /> My Passbook
          </Title>
          <Text type="secondary">Verified record of your payments and wins.</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchHistory} loading={loading}>
            Refresh
          </Button>
        </Space>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "100px" }}>
          <Spin size="large" />
        </div>
      ) : (
        <>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} md={12}>
              <Card styles={{ body: { borderLeft: "5px solid #52c41a" } }}>
                <Statistic
                  title="Total Paid"
                  value={history.totalPaid}
                  prefix="₹"
                  valueStyle={{ color: "#3f8600" }}
                />
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card styles={{ body: { borderLeft: "5px solid #faad14" } }}>
                <Statistic
                  title="Total Lifted"
                  value={history.totalLifted}
                  prefix="₹"
                  valueStyle={{ color: "#d48806" }}
                />
              </Card>
            </Col>
          </Row>

          <Card style={{ borderRadius: "12px" }}>
            <Tabs
              defaultActiveKey="1"
              items={[
                {
                  key: "1",
                  label: (
                    <Space>
                      <FileTextOutlined /> Payment Ledger
                    </Space>
                  ),
                  children: (
                    <Table
                      columns={paymentColumns}
                      dataSource={history.payments}
                      rowKey={(record, idx) => `pay-${record.id ?? idx}`}
                      pagination={{ pageSize: 8 }}
                    />
                  )
                },
                {
                  key: "2",
                  label: (
                    <Space>
                      <SafetyCertificateOutlined /> Lift Records
                    </Space>
                  ),
                  children: (
                    <Table
                      columns={winningColumns}
                      dataSource={history.winnings}
                      rowKey={(record, idx) => `win-${record.id ?? idx}`}
                      pagination={{ pageSize: 8 }}
                    />
                  )
                }
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
};

export default MemberHistory;
