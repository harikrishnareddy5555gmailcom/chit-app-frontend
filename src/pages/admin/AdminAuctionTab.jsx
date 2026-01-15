import React, { useState, useEffect, useMemo } from "react";
import api from "../../api/axios";
import {
  Table,
  Button,
  Tag,
  message,
  Typography,
  Space,
  Card,
  Statistic,
  Row,
  Col,
  Select,
  Modal,
  InputNumber,
  Switch,
  Divider,
  Checkbox,
  Empty,
  Tooltip
} from "antd";
import {
  TrophyOutlined,
  UserAddOutlined,
  AlertOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LockOutlined,
  UnlockOutlined,
  SettingOutlined
} from "@ant-design/icons";

const { Text } = Typography;
const { Option } = Select;

const AdminAuctionTab = ({ planId, planType, totalMonths }) => {
  const [overview, setOverview] = useState({});
  const [history, setHistory] = useState([]);
  const [eligibleMembers, setEligibleMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lockedMonths, setLockedMonths] = useState({});

  const [manualAssign, setManualAssign] = useState({
    membershipId: null,
    monthNo: null,
    bidAmount: 0
  });

  // ✅ Fixed-plan month lock modal states
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [lockedMonthsList, setLockedMonthsList] = useState([]);

  // ✅ Prevent double click actions (per action)
  const [approvingBidId, setApprovingBidId] = useState(null);
  const [rejectingBidId, setRejectingBidId] = useState(null);
  const [assigning, setAssigning] = useState(false);
  const [randomAssigning, setRandomAssigning] = useState(false);

  const isFixedPlan = String(planType).toUpperCase() === "FIXED";

  const totalMonthsSafe = useMemo(() => Number(totalMonths) || 0, [totalMonths]);

  useEffect(() => {
    if (planId) {
      loadAll();
      fetchLockedMonths();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId]);

  // ✅ Load current locked months (for modal + switches)
  const fetchLockedMonths = async () => {
    try {
      const res = await api.get(`/api/admin/chits/${planId}/locked-months`);
      const list = res.data || [];
      setLockedMonthsList(list);

      const map = {};
      list.forEach((m) => {
        map[m] = true;
      });
      setLockedMonths(map);
    } catch (e) {
      // Keep silent to avoid breaking UI if endpoint not ready
      // message.error("Failed to load locked months");
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/admin/chits/${planId}/bids/overview`);
      setOverview(res.data || {});
      setHistory(
        Object.values(res.data || {})
          .flat()
          .filter((b) => b.status === "APPROVED")
      );

      const members = await api.get(
        `/api/admin/chits/${planId}/available-for-lift`
      );
      setEligibleMembers(members.data || []);
    } catch (e) {
      message.error("Failed to load bidding data");
    } finally {
      setLoading(false);
    }
  };

  const toggleLock = async (monthNo, lock) => {
    try {
      await api.post(
        `/api/admin/chits/${planId}/toggle-lock/${monthNo}?lock=${lock}`
      );
      message.success(`Month ${monthNo} ${lock ? "locked" : "unlocked"}`);
      setLockedMonths((prev) => ({ ...prev, [monthNo]: lock }));

      setLockedMonthsList((prev) => {
        const n = Number(monthNo);
        if (lock) return prev.includes(n) ? prev : [...prev, n].sort((a, b) => a - b);
        return prev.filter((x) => x !== n);
      });
    } catch {
      message.error("Failed to update lock status");
    }
  };

  const approveBid = async (bidId) => {
    try {
      await api.post(`/api/admin/bids/${bidId}/approve`);
      message.success("Bid approved");
      loadAll();
      fetchLockedMonths();
    } catch {
      message.error("Approval failed");
    }
  };

  const rejectBid = async (bidId) => {
    try {
      await api.post(`/api/admin/bids/${bidId}/reject`);
      message.success("Bid rejected");
      loadAll();
      fetchLockedMonths();
    } catch {
      message.error("Rejection failed");
    }
  };

  const submitAssignment = async (mId, mNo, amt) => {
    try {
      setLoading(true);
      await api.post(`/api/admin/auctions/manual-assign`, {
        planId: Number(planId),
        membershipId: mId,
        monthNo: Number(mNo),
        bidAmount: Number(amt),
        prizeAmount: isFixedPlan ? Number(amt) : 0
      });
      message.success(`Month ${mNo} assigned successfully`);
      setManualAssign({ membershipId: null, monthNo: null, bidAmount: 0 });
      loadAll();
      fetchLockedMonths();
    } catch {
      message.error("Manual assignment failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRandomAssign = () => {
    if (!manualAssign.monthNo) {
      return message.warning("Select month number first");
    }
    if (!eligibleMembers.length) {
      return message.warning("No eligible members");
    }
    const random =
      eligibleMembers[Math.floor(Math.random() * eligibleMembers.length)];
    Modal.confirm({
      title: `Confirm Random Assign for Month ${manualAssign.monthNo}`,
      content: `Selected Member: ${random.memberName}`,
      onOk: () =>
        submitAssignment(
          random.membershipId,
          manualAssign.monthNo,
          manualAssign.bidAmount
        )
    });
  };

  // ✅ Batch lock save
  const saveBatchLocks = async () => {
    try {
      await api.post(
        `/api/admin/chits/${planId}/lock-months`,
        lockedMonthsList
      );
      message.success("Month locks updated");
      setLockModalOpen(false);

      fetchLockedMonths();
      loadAll();
    } catch (e) {
      message.error("Failed to update month locks");
    }
  };

  const totalMonthsWithRequests = Object.keys(overview || {}).length;

  const anyMonthCards = totalMonthsWithRequests > 0;

  return (
    <div style={{ padding: 12 }}>
      <Row gutter={[16, 16]} style={{ marginBottom: 12 }}>
        <Col xs={24} md={12}>
          <Card bordered={false}>
            <Statistic
              title="Total Months With Requests"
              value={totalMonthsWithRequests}
              prefix={<AlertOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card bordered={false}>
            <Statistic
              title="Winners"
              value={history.length}
              prefix={<TrophyOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* ✅ Fixed plan lock button (safe condition) */}
      {isFixedPlan && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 12,
            flexWrap: "wrap"
          }}
        >
          <Space size={8} wrap>
            <Tag color="blue">Fixed Plan</Tag>
            <Text type="secondary">
              Total months: {totalMonthsSafe || "-"}
            </Text>
          </Space>

          <Tooltip title="Lock months so members cannot request lift">
            <Button
              type="dashed"
              icon={<SettingOutlined />}
              onClick={() => setLockModalOpen(true)}
              disabled={!totalMonthsSafe}
            >
              Lock / Unlock Months
            </Button>
          </Tooltip>
        </div>
      )}

      {/* ✅ Lock modal (checkbox UX) */}
      <Modal
        title="Lock Months (Fixed Plan)"
        open={lockModalOpen}
        onCancel={() => setLockModalOpen(false)}
        onOk={saveBatchLocks}
        okText="Save"
      >
        {!totalMonthsSafe ? (
          <Empty
            description="Total months not available yet. Please wait for plan to load."
          />
        ) : (
          <>
            <Checkbox.Group
              value={lockedMonthsList}
              onChange={(vals) => setLockedMonthsList(vals)}
              style={{ display: "flex", flexWrap: "wrap", gap: 10 }}
            >
              {Array.from({ length: totalMonthsSafe }).map((_, i) => (
                <Checkbox key={i + 1} value={i + 1}>
                  Month {i + 1}
                </Checkbox>
              ))}
            </Checkbox.Group>

            <div style={{ marginTop: 12, color: "#888" }}>
              Note: Checked months are locked (members cannot request lift).
            </div>
          </>
        )}
      </Modal>

      {!anyMonthCards ? (
        <Card bordered={false}>
          <Empty description="No bid requests yet." />
        </Card>
      ) : (
        Object.entries(overview).map(([month, bids]) => (
          <Card
            key={month}
            style={{ marginBottom: 12 }}
            bordered={false}
            title={
              <Space>
                <Text strong>Month {month}</Text>
                {isFixedPlan && (
                  <Switch
                    checked={!lockedMonths[month]}
                    checkedChildren={<UnlockOutlined />}
                    unCheckedChildren={<LockOutlined />}
                    onChange={(checked) => toggleLock(month, !checked)}
                  />
                )}
              </Space>
            }
            extra={
              <Text type="secondary">
                Requests: {Array.isArray(bids) ? bids.length : 0}
              </Text>
            }
          >
            <Table
              dataSource={bids}
              rowKey="bidId"
              pagination={false}
              loading={loading}
              size="middle"
              columns={[
                { title: "Member", dataIndex: "memberName" },
                { title: "Phone", dataIndex: "phone" },
                {
                  title: "Requested At",
                  dataIndex: "requestedAt",
                  render: (t) => (t ? new Date(t).toLocaleString() : "-")
                },
                {
                  title: "Amount",
                  dataIndex: "amount",
                  align: "right",
                  render: (a) => <Text>₹{a}</Text>
                },
                {
                  title: "Status",
                  dataIndex: "status",
                  render: (s) =>
                    s === "PENDING" ? (
                      <Tag color="orange">PENDING</Tag>
                    ) : s === "APPROVED" ? (
                      <Tag color="green">APPROVED</Tag>
                    ) : (
                      <Tag color="red">REJECTED</Tag>
                    )
                },
                {
                  title: "Action",
                  render: (_, r) =>
                    r.status === "PENDING" && (
                      <Space>
                        <Button
                          type="primary"
                          icon={<CheckCircleOutlined />}
                          loading={approvingBidId === r.bidId}
                          disabled={
                            approvingBidId === r.bidId ||
                            rejectingBidId === r.bidId
                          }
                          onClick={async () => {
                            setApprovingBidId(r.bidId);
                            try {
                              await approveBid(r.bidId);
                            } finally {
                              setApprovingBidId(null);
                            }
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          danger
                          icon={<CloseCircleOutlined />}
                          loading={rejectingBidId === r.bidId}
                          disabled={
                            rejectingBidId === r.bidId ||
                            approvingBidId === r.bidId
                          }
                          onClick={async () => {
                            setRejectingBidId(r.bidId);
                            try {
                              await rejectBid(r.bidId);
                            } finally {
                              setRejectingBidId(null);
                            }
                          }}
                        >
                          Reject
                        </Button>
                      </Space>
                    )
                }
              ]}
            />
          </Card>
        ))
      )}

      <Divider />

      <Card
        bordered={false}
        title={
          <Space>
            <UserAddOutlined />
            <Text strong>Manual / Random Assignment</Text>
          </Space>
        }
      >
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={8}>
            <Select
              placeholder="Select Member"
              style={{ width: "100%" }}
              value={manualAssign.membershipId}
              onChange={(v) =>
                setManualAssign({ ...manualAssign, membershipId: v })
              }
              allowClear
              showSearch
              optionFilterProp="children"
            >
              {eligibleMembers.map((m) => (
                <Option key={m.membershipId} value={m.membershipId}>
                  {m.memberName}
                </Option>
              ))}
            </Select>
          </Col>

          <Col xs={24} md={4}>
            <InputNumber
              min={1}
              placeholder="Month"
              style={{ width: "100%" }}
              value={manualAssign.monthNo}
              onChange={(v) => setManualAssign({ ...manualAssign, monthNo: v })}
            />
          </Col>

          <Col xs={24} md={6}>
            <InputNumber
              min={0}
              placeholder="Amount"
              style={{ width: "100%" }}
              value={manualAssign.bidAmount}
              onChange={(v) =>
                setManualAssign({ ...manualAssign, bidAmount: v })
              }
            />
          </Col>

          <Col xs={24} md={6}>
            <Button
              type="primary"
              block
              loading={assigning}
              disabled={
                assigning ||
                !manualAssign.membershipId ||
                !manualAssign.monthNo
              }
              onClick={async () => {
                setAssigning(true);
                try {
                  await submitAssignment(
                    manualAssign.membershipId,
                    manualAssign.monthNo,
                    manualAssign.bidAmount
                  );
                } finally {
                  setAssigning(false);
                }
              }}
            >
              Assign
            </Button>
          </Col>
        </Row>

        <div style={{ marginTop: 12, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Button
            type="dashed"
            icon={<ThunderboltOutlined />}
            loading={randomAssigning}
            disabled={randomAssigning || !manualAssign.monthNo}
            onClick={async () => {
              setRandomAssigning(true);
              try {
                await handleRandomAssign();
              } finally {
                setRandomAssigning(false);
              }
            }}
          >
            Random Assign
          </Button>

          <Button
            onClick={loadAll}
            loading={loading}
            icon={<ThunderboltOutlined />}
            type="default"
          >
            Refresh
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default AdminAuctionTab;
