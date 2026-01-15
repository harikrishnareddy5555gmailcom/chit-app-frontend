import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import {
  Table,
  Button,
  Tag,
  Typography,
  Card,
  message,
  Row,
  Col,
  Empty,
  Modal,
  Input,
  Space,
  Alert
} from "antd";
import {
  WalletOutlined,
  SendOutlined,
  ClockCircleOutlined,
  StopOutlined
} from "@ant-design/icons";

const { Text, Title } = Typography;
const { TextArea } = Input;

const MemberPayments = () => {
  const [pendingItems, setPendingItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/member/installments/pending");
      setPendingItems(res.data || []);
    } catch (error) {
      message.error("Failed to load pending payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitPayment = async () => {
    if (!notes.trim()) {
      return message.warning("Please enter transaction details.");
    }

    if (!selectedInstallment) return;

    try {
      setSubmitting(true);

      await api.post(
        `/api/member/installments/${selectedInstallment.id}/request-payment`,
        { notes }
      );

      message.success("Payment request sent to admin");
      setIsModalOpen(false);
      setNotes("");
      setSelectedInstallment(null);
      loadData();
    } catch (error) {
      message.error(error.response?.data || "Failed to send request");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: "Plan Name",
      render: (_, record) => (
        <Text strong>
          {record.membership?.chitPlan?.name ||
            record.membership?.chitPlan?.planName ||
            "Chit Plan"}
        </Text>
      )
    },
    {
      title: "Month",
      dataIndex: "monthNo",
      render: (m) => <Tag color="blue">Month {m}</Tag>
    },
    {
      title: "Amount Due",
      render: (_, r) => (
        <Text type="danger" strong>
          ₹{r.amountDue?.toLocaleString("en-IN")}
        </Text>
      )
    },
    {
      title: "Paid",
      render: (_, r) => (
        <Text type="success">
          ₹{(r.amountPaid || 0).toLocaleString("en-IN")}
        </Text>
      )
    },
    {
      title: "Remaining",
      render: (_, r) => {
        const remaining = (r.amountDue || 0) - (r.amountPaid || 0);
        return (
          <Text strong={remaining > 0} type={remaining > 0 ? "warning" : "secondary"}>
            ₹{remaining > 0 ? remaining.toLocaleString("en-IN") : "0"}
          </Text>
        );
      }
    },
    {
      title: "Status",
      dataIndex: "paymentStatus",
      render: (status) => {
        if (status === "PAID") return <Tag color="green">PAID</Tag>;
        if (status === "REQUESTED")
          return <Tag color="orange">AWAITING APPROVAL</Tag>;
        if (status === "PARTIAL")
          return <Tag color="gold">PARTIAL</Tag>;
        return <Tag color="red">PENDING</Tag>;
      }
    },
    {
      title: "Action",
      align: "right",
      render: (_, record) => {
        const membershipStatus = record.membership?.status;

        if (membershipStatus !== "ACTIVE") {
          return (
            <Text type="secondary">
              <StopOutlined /> Removed
            </Text>
          );
        }

        if (record.paymentStatus === "PAID") {
          return <Text type="secondary">Completed</Text>;
        }

        if (record.paymentStatus === "REQUESTED") {
          return <Text type="secondary" italic>Awaiting admin approval</Text>;
        }

        return (
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={() => {
              setSelectedInstallment(record);
              setIsModalOpen(true);
            }}
          >
            Confirm Paid
          </Button>
        );
      }
    }
  ];

  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "90vh" }}>
      <Card style={{ marginBottom: 24, borderRadius: 12 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              <WalletOutlined /> My Pending Payments
            </Title>
          </Col>
          <Col>
            <Button icon={<ClockCircleOutlined />} onClick={loadData}>
              Refresh
            </Button>
          </Col>
        </Row>
      </Card>

      <Table
        dataSource={pendingItems}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={false}
        locale={{ emptyText: <Empty description="All dues cleared 🎉" /> }}
      />

      <Modal
        title="Submit Payment Details"
        open={isModalOpen}
        onOk={handleSubmitPayment}
        onCancel={() => {
          if (!submitting) {
            setIsModalOpen(false);
            setNotes("");
            setSelectedInstallment(null);
          }
        }}
        okText="Submit Request"
        okButtonProps={{ loading: submitting }}
        destroyOnClose
      >
        {selectedInstallment && (
          <Alert
            type="info"
            showIcon
            message={`Paying remaining amount for Month ${selectedInstallment.monthNo}`}
            description={`Remaining: ₹${(
              (selectedInstallment.amountDue || 0) -
              (selectedInstallment.amountPaid || 0)
            ).toLocaleString("en-IN")}`}
            className="mb-3"
          />
        )}

        <Text strong>Transaction ID / Notes:</Text>
        <TextArea
          rows={4}
          placeholder="Enter UPI Ref / Bank Txn / Cash details"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default MemberPayments;
