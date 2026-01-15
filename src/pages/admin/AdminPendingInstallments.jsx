import React, { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import {
  Table,
  Button,
  Tag,
  Typography,
  Card,
  message,
  Popconfirm,
  Space,
  Statistic,
  Row,
  Col,
  Tooltip,
  Input,
  Alert
} from "antd";
import {
  CheckCircleOutlined,
  MessageOutlined,
  ReloadOutlined,
  SearchOutlined,
  ExclamationCircleOutlined,
  CheckSquareOutlined
} from "@ant-design/icons";

const { Text, Title } = Typography;

const AdminPendingInstallments = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  // ✅ NEW: per-row action loading (prevents double click duplicates)
  const [payingId, setPayingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setSelectedRowKeys([]); // Reset selection on reload
    try {
      const res = await api.get("/api/admin/installments/pending");
      setRows(res.data || []);
    } catch (error) {
      message.error("Failed to load pending installments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange
  };

  const filteredData = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (item) =>
        item.memberName?.toLowerCase().includes(q) ||
        item.chitPlanName?.toLowerCase().includes(q)
    );
  }, [rows, searchText]);

  const totalOutstanding = useMemo(() => {
    return filteredData.reduce((acc, curr) => acc + (curr.remainingAmount ?? curr.amountDue ?? 0), 0);
  }, [filteredData]);

  const handlePaid = async (record) => {
    const installmentId = record.installmentId;
    const remaining = Number(record.remainingAmount ?? (record.amountDue ?? 0) - (record.amountPaid ?? 0));

    if (!installmentId) return message.error("Installment id missing");
    if (!(remaining > 0)) return message.warning("This installment is already fully paid.");

    setPayingId(installmentId);
    try {
      await api.post(`/api/admin/installments/${installmentId}/mark-paid`, null, {
        params: { amount: remaining }
      });
      message.success("Payment confirmed!");
      loadData();
    } catch (error) {
      message.error(error?.response?.data || "Failed to confirm payment.");
    } finally {
      setPayingId(null);
    }
  };

  const handleBulkPaid = async () => {
    if (!selectedRowKeys.length) return;

    setBulkLoading(true);
    try {
      const rowsById = new Map(rows.map((r) => [r.installmentId, r]));

      const promises = selectedRowKeys.map((installmentId) => {
        const r = rowsById.get(installmentId);
        const remaining = Number(r?.remainingAmount ?? (r?.amountDue ?? 0) - (r?.amountPaid ?? 0));
        if (!(remaining > 0)) return Promise.resolve(); // skip already paid
        return api.post(`/api/admin/installments/${installmentId}/mark-paid`, null, {
          params: { amount: remaining }
        });
      });

      await Promise.all(promises);
      message.success(`Successfully verified ${selectedRowKeys.length} payments!`);
      loadData();
    } catch (error) {
      message.error("Some payments failed to verify. Please refresh.");
    } finally {
      setBulkLoading(false);
    }
  };

  const columns = [
    {
      title: "Member",
      dataIndex: "memberName",
      key: "member",
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{text}</Text>
          <Text type="secondary" style={{ fontSize: "11px" }}>
            ID: {record.membershipId}
          </Text>
        </Space>
      )
    },
    {
      title: "Chit Plan",
      dataIndex: "chitPlanName",
      key: "plan",
      render: (text) => <Text style={{ color: "#0958d9" }}>{text}</Text>
    },
    {
      title: "Month",
      dataIndex: "monthNo",
      key: "month",
      render: (m) => (
        <Tag color="blue" style={{ borderRadius: "10px" }}>
          Month {m}
        </Tag>
      )
    },
    {
      title: "Status",
      dataIndex: "paymentStatus",
      key: "status",
      render: (status, record) => {
        const s = String(status || "PENDING").toUpperCase();
        const color =
          s === "REQUESTED" ? "orange" : s === "PARTIAL" ? "purple" : "default";

        return (
          <Space>
            <Tag color={color}>{s}</Tag>

            {record.adminNotes && (
              <Tooltip title={`Admin note: ${record.adminNotes}`}>
                <MessageOutlined style={{ color: "#1677ff" }} />
              </Tooltip>
            )}
          </Space>
        );
      }
    },
    {
      title: "Due / Paid / Remaining",
      key: "amounts",
      render: (_, record) => {
        const due = Number(record.amountDue ?? 0);
        const paid = Number(record.amountPaid ?? 0);
        const remaining = Number(record.remainingAmount ?? Math.max(due - paid, 0));

        return (
          <Space direction="vertical" size={0}>
            <Text type="danger" strong>
              Due: ₹{due.toLocaleString("en-IN")}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Paid: ₹{paid.toLocaleString("en-IN")}
            </Text>
            <Text style={{ fontSize: 12 }}>
              Remaining: <b>₹{remaining.toLocaleString("en-IN")}</b>
            </Text>
          </Space>
        );
      }
    },
    {
      title: "Action",
      key: "action",
      align: "right",
      render: (_, record) => {
        const remaining = Number(record.remainingAmount ?? 0);
        const disabled = !(remaining > 0) || payingId === record.installmentId;

        return (
          <Popconfirm
            title="Mark as Paid (Full Remaining)?"
            onConfirm={() => handlePaid(record)}
            okButtonProps={{ loading: payingId === record.installmentId }}
            disabled={disabled}
          >
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              loading={payingId === record.installmentId}
              disabled={disabled}
              style={{
                backgroundColor: disabled ? "#d9d9d9" : "#52c41a",
                borderColor: disabled ? "#d9d9d9" : "#52c41a"
              }}
            >
              Paid
            </Button>
          </Popconfirm>
        );
      }
    }
  ];

  const hasSelected = selectedRowKeys.length > 0;

  return (
    <div className="p-4 md:p-6" style={{ background: "#f0f2f5", minHeight: "100vh" }}>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} md={16}>
          <Card className="shadow-sm border-0">
            <Statistic
              title="Outstanding Collection (Remaining)"
              value={totalOutstanding}
              prefix="₹"
              valueStyle={{ color: "#cf1322", fontWeight: "bold" }}
            />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="shadow-sm border-0">
            <Statistic title="Total Dues" value={rows.length} prefix={<ExclamationCircleOutlined />} />
          </Card>
        </Col>
      </Row>

      {hasSelected && (
        <Alert
          message={
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>
                <CheckSquareOutlined /> <b>{selectedRowKeys.length}</b> installments selected
              </span>
              <Popconfirm
                title={`Mark ${selectedRowKeys.length} items as paid (full remaining)?`}
                onConfirm={handleBulkPaid}
                disabled={bulkLoading}
              >
                <Button type="primary" danger loading={bulkLoading}>
                  Confirm Bulk Payment
                </Button>
              </Popconfirm>
            </div>
          }
          type="info"
          showIcon={false}
          style={{ marginBottom: 16, borderRadius: 8, border: "1px solid #91d5ff" }}
        />
      )}

      <Card
        title={<Title level={4} style={{ margin: 0 }}>Collection Ledger</Title>}
        className="shadow-md"
        style={{ borderRadius: "12px" }}
        extra={
          <Space>
            <Input
              placeholder="Search..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
            <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>
              Refresh
            </Button>
          </Space>
        }
      >
        <Table
          rowSelection={rowSelection}
          dataSource={filteredData}
          columns={columns}
          rowKey="installmentId"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default AdminPendingInstallments;
