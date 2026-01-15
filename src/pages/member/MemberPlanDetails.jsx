import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import {
  Card,
  Tag,
  Typography,
  Button,
  Table,
  Statistic,
  Row,
  Col,
  message,
  Modal,
  Input,
  Space,
  Alert
} from "antd";
import {
  TrophyOutlined,
  CalendarOutlined,
  RocketOutlined,
  StopOutlined
} from "@ant-design/icons";

const { Title, Text } = Typography;

const MemberPlanDetails = () => {
  const { planId } = useParams();

  const [plan, setPlan] = useState(null);
  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bidModalVisible, setBidModalVisible] = useState(false);
  const [bidAmount, setBidAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (planId) fetchData();
    // eslint-disable-next-line
  }, [planId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [planRes, instRes] = await Promise.all([
        api.get(`/api/member/plans/${planId}`),
        api.get(`/api/member/plans/${planId}/installments`)
      ]);

      setPlan(planRes.data);
      setInstallments(instRes.data || []);
    } catch (err) {
      message.error("Failed to load plan details");
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // SUBMIT BID / LIFT REQUEST
  // ==========================
  const handleBidSubmit = async () => {
    if (submitting) return;

    if (plan.planType === "AUCTION" && (!bidAmount || isNaN(bidAmount))) {
      message.warning("Enter a valid bid amount");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(`/api/chits/${planId}/bids`, {
        membershipId: plan.membershipId,
        monthNo: plan.currentMonth,
        bidAmount: plan.planType === "AUCTION" ? Number(bidAmount) : null
      });

      message.success("Request submitted successfully");
      setBidModalVisible(false);
      setBidAmount("");
      fetchData();
    } catch (err) {
      message.error(err.response?.data || "Request failed");
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================
  // TABLE COLUMNS
  // ==========================
  const columns = [
    {
      title: "Month",
      dataIndex: "monthNo",
      render: (m) => `Month ${m}`
    },
    {
      title: "Status",
      dataIndex: "paymentStatus",
      render: (s) => (
        <Tag color={s === "PAID" ? "green" : s === "PARTIAL" ? "orange" : "red"}>
          {s}
        </Tag>
      )
    },
    {
      title: "Amount Due",
      render: (_, r) => (
        <Text strong>₹{r.amountDue?.toLocaleString("en-IN")}</Text>
      )
    },
    {
      title: "Paid",
      render: (_, r) => (
        <Text type="success">
          ₹{(r.amountPaid || 0).toLocaleString("en-IN")}
        </Text>
      )
    }
  ];

  if (loading) {
    return <div className="p-10 text-center">Loading plan details...</div>;
  }

  if (!plan) {
    return <Alert type="error" message="Plan not found" />;
  }

  const isRemoved = plan.membershipStatus !== "ACTIVE";

  return (
    <div className="p-4 md:p-8" style={{ background: "#f9f9f9", minHeight: "100vh" }}>
      {/* HEADER */}
      <Card className="mb-6">
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3}>{plan.planName}</Title>
            <Space>
              <Tag color="blue">{plan.planType}</Tag>
              <Tag color="purple">{plan.totalMonths} Months</Tag>
            </Space>
          </Col>
          <Col>
            <Statistic
              title="Current Month"
              value={plan.currentMonth}
              suffix={`/ ${plan.totalMonths}`}
            />
          </Col>
        </Row>
      </Card>

      {/* REMOVED WARNING */}
      {isRemoved && (
        <Alert
          type="warning"
          icon={<StopOutlined />}
          showIcon
          message="You are removed from this plan"
          description="You no longer have access to payments or lift requests for this plan."
          className="mb-6"
        />
      )}

      <Row gutter={[24, 24]}>
        {/* LEFT: BID / LIFT */}
        <Col xs={24} lg={10}>
          <Card title={<><RocketOutlined /> Participation</>} className="h-full">
            {plan.hasLifted ? (
              <div className="text-center p-6">
                <TrophyOutlined style={{ fontSize: 48, color: "#faad14" }} />
                <Title level={4} className="mt-2">Chit Lifted</Title>
                <Text>You lifted the chit in Month {plan.liftedMonth}</Text>
              </div>
            ) : isRemoved ? (
              <Text type="secondary">No actions available</Text>
            ) : (
              <>
                <Statistic
                  title="Eligible Month"
                  value={`Month ${plan.currentMonth}`}
                />

                {plan.planType === "FIXED" && (
                  <Statistic
                    title="Fixed Payout"
                    prefix="₹"
                    value={plan.currentMonthPrize || 0}
                    className="mt-4"
                  />
                )}

                <Button
                  type="primary"
                  block
                  size="large"
                  className="mt-6"
                  onClick={() => setBidModalVisible(true)}
                >
                  {plan.planType === "FIXED" ? "Request Lift" : "Place Auction Bid"}
                </Button>
              </>
            )}
          </Card>
        </Col>

        {/* RIGHT: INSTALLMENTS */}
        <Col xs={24} lg={14}>
          <Card title={<><CalendarOutlined /> Payment Schedule</>}>
            <Table
              dataSource={installments}
              columns={columns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* BID MODAL */}
      <Modal
        title={plan.planType === "FIXED" ? "Confirm Lift Request" : "Enter Bid Amount"}
        open={bidModalVisible}
        onOk={handleBidSubmit}
        onCancel={() => {
          if (!submitting) {
            setBidModalVisible(false);
            setBidAmount("");
          }
        }}
        okButtonProps={{ loading: submitting }}
        destroyOnClose
      >
        {plan.planType === "FIXED" ? (
          <Text>
            Confirm lift request for <b>₹{plan.currentMonthPrize}</b>?
          </Text>
        ) : (
          <>
            <Text>Enter bid amount:</Text>
            <Input
              prefix="₹"
              className="mt-2"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
            />
          </>
        )}
      </Modal>
    </div>
  );
};

export default MemberPlanDetails;
