// src/components/pages/admin/AdminAuctionControl.jsx

import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import {
  Card,
  Table,
  Button,
  Select,
  InputNumber,
  Space,
  Typography,
  Tag,
  Modal,
  message,
  Alert,
  Row,
  Col,
} from "antd";
import {
  TrophyOutlined,
  UserAddOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const AdminAuctionControl = (props) => {
  // Prefer URL param; fall back to prop if given explicitly
  const params = useParams();
  const planId = params.planId ?? props.planId;

  const [plan, setPlan] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // States for Manual Assignment
  const [manualModal, setManualModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [bidAmount, setBidAmount] = useState(0);

  useEffect(() => {
    // Guard: do not call backend with "undefined"
    if (!planId || planId === "undefined") {
      console.warn("AdminAuctionControl: planId is missing or undefined");
      return;
    }
    loadData();
  }, [planId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, mRes] = await Promise.all([
        api.get(`/api/admin/plans/${planId}`),
        api.get(`/api/admin/plans/${planId}/members`),
      ]);
      setPlan(pRes.data);
      setMembers(mRes.data);

      // Default bid amount based on plan type (if provided)
      setBidAmount(pRes.data.fixedBidAmount || 0);
    } catch (err) {
      console.error("Failed to load auction data", err);
      message.error("Failed to load auction data");
    } finally {
      setLoading(false);
    }
  };

  // 1. MANUAL ASSIGNMENT LOGIC
  const handleManualAssign = async () => {
    if (!selectedMember) return message.warning("Please select a member");

    try {
      await api.post(`/api/admin/plans/${planId}/manual-lift`, {
        memberId: selectedMember,
        amount: bidAmount,
        monthNo: plan.currentMonth,
      });
      message.success("Chit successfully assigned to member!");
      setManualModal(false);
      loadData();
    } catch (err) {
      console.error("Manual assign failed", err);
      message.error(err.response?.data?.message || "Assignment failed");
    }
  };

  // 2. RANDOM AUTO-ASSIGN LOGIC
  const handleAutoAssign = async () => {
    Modal.confirm({
      title: "Auto-Select Winner?",
      content:
        "The system will randomly select a member who hasn't lifted yet for this month.",
      onOk: async () => {
        try {
          await api.post(`/api/admin/plans/${planId}/auto-assign-winner`);
          message.success("System has randomly assigned a winner!");
          loadData();
        } catch (err) {
          console.error("Auto assign failed", err);
          message.error("Auto-assignment failed");
        }
      },
    });
  };

  // Filter members who haven't lifted yet
  const eligibleMembers = members.filter((m) => !m.hasLifted);

  return (
    <div className="p-4">
      <Alert
        message={`Current Auction: Month ${plan?.currentMonth || "-"}`}
        description="Every month must have at least one winner. Use 'Auto-Assign' if no bids are received."
        type="info"
        showIcon
        className="mb-6"
      />

      <Row gutter={16}>
        <Col span={24}>
          <Card
            loading={loading}
            title={
              <Space>
                <TrophyOutlined /> Auction Management
              </Space>
            }
            extra={
              <Space>
                <Button
                  icon={<ThunderboltOutlined />}
                  onClick={handleAutoAssign}
                  disabled={eligibleMembers.length === 0 || loading}
                >
                  Auto-Assign Random
                </Button>
                <Button
                  type="primary"
                  icon={<UserAddOutlined />}
                  onClick={() => setManualModal(true)}
                  disabled={eligibleMembers.length === 0 || loading}
                >
                  Manually Assign Bid
                </Button>
              </Space>
            }
          >
            <Table
              dataSource={members}
              rowKey="id"
              pagination={false}
              columns={[
                { title: "Member Name", dataIndex: "fullName" },
                {
                  title: "Status",
                  render: (_, r) =>
                    r.hasLifted ? (
                      <Tag color="success">
                        LIFTED (Month {r.liftedMonth})
                      </Tag>
                    ) : (
                      <Tag color="default">ELIGIBLE</Tag>
                    ),
                },
                {
                  title: "Balance",
                  render: (_, r) =>
                    `₹${(r.totalPaid || 0).toLocaleString("en-IN")}`,
                },
              ]}
            />
          </Card>
        </Col>
      </Row>

      {/* Manual Assign Modal */}
      <Modal
        title="Manually Assign Winning Bid"
        open={manualModal}
        onOk={handleManualAssign}
        onCancel={() => setManualModal(false)}
        okButtonProps={{ disabled: !selectedMember }}
      >
        <Space direction="vertical" className="w-full">
          <Text>Select Member (only those who haven't lifted):</Text>
          <Select
            className="w-full"
            placeholder="Choose a member"
            onChange={(val) => setSelectedMember(val)}
          >
            {eligibleMembers.map((m) => (
              <Select.Option key={m.id} value={m.id}>
                {m.fullName}
              </Select.Option>
            ))}
          </Select>

          <Text className="mt-4">Confirm Bid/Lift Amount:</Text>
          <InputNumber
            className="w-full"
            formatter={(value) =>
              `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
            }
            parser={(value) => value.replace(/[₹, ]/g, "")}
            value={bidAmount}
            onChange={setBidAmount}
          />
        </Space>
      </Modal>
    </div>
  );
};

export default AdminAuctionControl;
