import React, { useState, useEffect, useCallback, useMemo } from "react";
import api from "../../api/axios";
import {
  Table,
  Tag,
  Button,
  Card,
  Typography,
  Space,
  Statistic,
  Row,
  Col,
  Modal,
  Input,
  message,
  Tooltip
} from "antd";
import {
  SendOutlined,
  WalletOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined
} from "@ant-design/icons";

const { Text } = Typography;
const { TextArea } = Input;

const MemberInstallmentTable = ({ membershipId, planType }) => {
  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [paymentNotes, setPaymentNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isFixed = String(planType || "").toUpperCase() === "FIXED";

  const fetchInstallments = useCallback(async () => {
    if (!membershipId) return;
    setLoading(true);
    try {
      const res = await api.get(`/api/member/memberships/${membershipId}/my-installments`);
      setInstallments(res.data || []);
    } catch (error) {
      console.error(error);
      message.error("Failed to load installments");
    } finally {
      setLoading(false);
    }
  }, [membershipId]);

  useEffect(() => {
    fetchInstallments();
  }, [fetchInstallments]);

  const computedInstallments = useMemo(() => {
    return (installments || []).map((i) => {
      const due = Number(i.amountDue ?? 0);
      const paid = Number(i.amountPaid ?? 0);
      const remaining = Math.max(due - paid, 0);
      const status = String(i.paymentStatus || "PENDING").toUpperCase();
      return { ...i, _due: due, _paid: paid, _remaining: remaining, _status: status };
    });
  }, [installments]);

  const totalPaid = useMemo(
    () => computedInstallments.reduce((sum, i) => sum + (i._paid || 0), 0),
    [computedInstallments]
  );

  const totalPendingAmt = useMemo(
    () => computedInstallments.reduce((sum, i) => sum + (i._remaining || 0), 0),
    [computedInstallments]
  );

  const pendingCount = useMemo(
    () => computedInstallments.filter((i) => i._remaining > 0).length,
    [computedInstallments]
  );

  const openSubmitModal = (record) => {
    setSelected(record);
    setPaymentNotes("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setSelected(null);
    setPaymentNotes("");
  };

  const submitPayment = async () => {
    if (!selected?.id) return message.error("Installment not selected");
    if (!paymentNotes.trim()) return message.warning("Enter Transaction ID / Notes");

    setSubmitting(true);
    try {
      await api.post(`/api/member/installments/${selected.id}/request-payment`, {
        notes: paymentNotes
      });
      message.success("Payment submitted for approval!");
      closeModal();
      fetchInstallments();
    } catch (e) {
      const data = e?.response?.data;
      const errMsg =
        typeof data === "string"
          ? data
          : data?.message || data?.error || "Submission failed.";

      message.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: "Month",
      dataIndex: "monthNo",
      key: "month",
      render: (val) => <Text strong>Month {val}</Text>
    },
    { title: "Due Date", dataIndex: "dueDate", key: "date" },

    ...(!isFixed
      ? [
          {
            title: "Dividend (Profit)",
            dataIndex: "dividendEarned",
            key: "dividend",
            render: (val) => (
              <Text type="success">₹{Number(val || 0).toLocaleString("en-IN")}</Text>
            )
          }
        ]
      : []),

    {
      title: "Due / Paid / Remaining",
      key: "amounts",
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text type="danger" strong>
            Due: ₹{r._due.toLocaleString("en-IN")}
          </Text>
          <Text type="success" style={{ fontSize: 12 }}>
            Paid: ₹{r._paid.toLocaleString("en-IN")}
          </Text>
          <Text style={{ fontSize: 12 }}>
            Remaining: <b>₹{r._remaining.toLocaleString("en-IN")}</b>
          </Text>
        </Space>
      )
    },

    {
      title: "Notes",
      key: "notes",
      width: 220,
      ellipsis: { showTitle: false },
      render: (_, r) => {
        const raw = r.adminNotes || r.requestNotes;
        const notes = raw == null ? "" : String(raw);

        if (!notes.trim()) return <Text type="secondary">—</Text>;

        return (
          <Tooltip title={notes}>
            <Text ellipsis style={{ fontSize: 12 }}>
              {notes}
            </Text>
          </Tooltip>
        );
      }
    },

    {
      title: "Status / Action",
      key: "status",
      render: (_, record) => {
        const status = record._status;

        if (status === "PAID" || record._remaining === 0) {
          return (
            <Tag color="green" icon={<CheckCircleOutlined />}>
              PAID
            </Tag>
          );
        }

        if (status === "REQUESTED") {
          return <Tag color="orange">AWAITING APPROVAL</Tag>;
        }

        if (status === "PARTIAL") {
          return (
            <Space>
              <Tag color="purple">PARTIAL</Tag>
              <Button
                type="primary"
                size="small"
                icon={<SendOutlined />}
                onClick={() => openSubmitModal(record)}
              >
                Submit Payment
              </Button>
            </Space>
          );
        }

        return (
          <Button
            type="primary"
            size="small"
            icon={<SendOutlined />}
            onClick={() => openSubmitModal(record)}
          >
            Submit Payment
          </Button>
        );
      }
    }
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: "24px" }}>
        <Col xs={24} sm={8}>
          <Card style={{ background: "#e6f7ff", border: "none" }}>
            <Statistic
              title="Total Paid"
              value={totalPaid}
              prefix="₹"
              valueStyle={{ color: "#0050b3" }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card style={{ background: "#fff7e6", border: "none" }}>
            <Statistic
              title="Total Pending Amount"
              value={totalPendingAmt}
              prefix="₹"
              valueStyle={{ color: "#d46b08" }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card style={{ background: "#f9f0ff", border: "none" }}>
            <Statistic
              title="Pending Installments"
              value={pendingCount}
              suffix={`/ ${computedInstallments.length}`}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#531dab" }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <WalletOutlined />
            Your Payment Schedule
          </Space>
        }
        bodyStyle={{ padding: 0 }}
      >
        <Table
          dataSource={computedInstallments}
          columns={columns}
          rowKey={(r, idx) => r.id ?? `${membershipId}-${idx}`}
          loading={loading}
          pagination={false}
          scroll={{ x: true }}
        />
      </Card>

      <Modal
        title={`Submit Payment${selected?.monthNo ? ` (Month ${selected.monthNo})` : ""}`}
        open={isModalOpen}
        onCancel={closeModal}
        confirmLoading={submitting}
        onOk={submitPayment}
        okText="Submit"
        okButtonProps={{ disabled: submitting || !paymentNotes.trim() }}
        cancelButtonProps={{ disabled: submitting }}
      >
        <Space direction="vertical" style={{ width: "100%" }}>
          <Text type="secondary">
            Enter UPI Transaction ID / Reference / Notes for admin approval.
          </Text>
          <TextArea
            rows={4}
            placeholder="GPay / PhonePe / Transaction ID..."
            value={paymentNotes}
            onChange={(e) => setPaymentNotes(e.target.value)}
          />
        </Space>
      </Modal>
    </div>
  );
};

export default MemberInstallmentTable;
