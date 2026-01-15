import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import AppLayout from "../../layouts/AppLayout";
import api from "../../api/axios";
import {
  Table,
  Tag,
  Button,
  Space,
  Modal,
  InputNumber,
  message,
  Typography,
  Input,
  Card
} from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  SaveOutlined,
  ReloadOutlined
} from "@ant-design/icons";

const { Text, Title } = Typography;

const AdminMemberHistory = () => {
  const { membershipId } = useParams();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ NEW: admin private note (stored in chit_memberships.admin_history_note)
  const [adminNote, setAdminNote] = useState({
    loading: false,
    saving: false,
    note: "",
    updatedAt: null
  });

  const [payModal, setPayModal] = useState({
    open: false,
    installmentId: null,
    amount: 0,
    adminNotes: "",
    // ✅ NEW: paid date (allows past payments entry)
    paidDate: new Date().toISOString().slice(0, 10)
  });

  const [markingPaid, setMarkingPaid] = useState(false);

  useEffect(() => {
    if (!membershipId) return;
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [membershipId]);

  const loadAll = async () => {
    await Promise.all([loadData(), loadAdminNote()]);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/admin/memberships/${membershipId}/installments`);
      setRows(res.data || []);
    } catch {
      message.error("Failed to load installment history");
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW: load admin private note
  const loadAdminNote = async () => {
    if (!membershipId) return;
    setAdminNote((p) => ({ ...p, loading: true }));
    try {
      const res = await api.get(`/api/admin/memberships/${membershipId}/admin-note`);
      setAdminNote((p) => ({
        ...p,
        note: res?.data?.note ?? "",
        updatedAt: res?.data?.updatedAt ?? null
      }));
    } catch (e) {
      // keep silent but inform
      message.error("Failed to load admin note");
    } finally {
      setAdminNote((p) => ({ ...p, loading: false }));
    }
  };

  // ✅ NEW: save admin private note
  const saveAdminNote = async () => {
    if (!membershipId) return;

    setAdminNote((p) => ({ ...p, saving: true }));
    try {
      const res = await api.put(`/api/admin/memberships/${membershipId}/admin-note`, {
        note: adminNote.note
      });

      setAdminNote((p) => ({
        ...p,
        updatedAt: res?.data?.updatedAt ?? p.updatedAt
      }));

      message.success("Admin note saved");
    } catch (e) {
      const data = e?.response?.data;
      const errMsg =
        typeof data === "string" ? data : data?.message || data?.error || "Failed to save admin note";
      message.error(errMsg);
    } finally {
      setAdminNote((p) => ({ ...p, saving: false }));
    }
  };

  const withComputed = useMemo(() => {
    return (rows || []).map((r) => {
      const due = Number(r.amountDue ?? 0);
      const paid = Number(r.amountPaid ?? 0);
      const remaining = Math.max(due - paid, 0);
      return { ...r, _due: due, _paid: paid, _remaining: remaining };
    });
  }, [rows]);

  const openPayModal = (record) => {
    const remaining = Number(record._remaining ?? 0);

    setPayModal({
      open: true,
      installmentId: record.id,
      amount: remaining > 0 ? remaining : 0,
      adminNotes: record.adminNotes || "",
      // ✅ NEW: default paidDate = today
      paidDate: new Date().toISOString().slice(0, 10)
    });
  };

  const confirmMarkPaid = async () => {
    if (!payModal.installmentId) return message.error("Installment not selected");
    if (!(Number(payModal.amount) > 0)) return message.warning("Enter amount greater than 0");

    setMarkingPaid(true);
    try {
      await api.post(`/api/admin/installments/${payModal.installmentId}/mark-paid`, null, {
        params: {
          amount: payModal.amount,
          adminNotes: payModal.adminNotes,
          // ✅ NEW: send paidDate to backend
          paidDate: payModal.paidDate
        }
      });

      message.success("Payment updated successfully.");
      setPayModal({
        open: false,
        installmentId: null,
        amount: 0,
        adminNotes: "",
        paidDate: new Date().toISOString().slice(0, 10)
      });
      loadData();
    } catch (e) {
      const data = e?.response?.data;
      const errMsg =
        typeof data === "string" ? data : data?.message || data?.error || "Failed to update payment";
      message.error(errMsg);
    } finally {
      setMarkingPaid(false);
    }
  };

  const columns = [
    {
      title: "Month",
      dataIndex: "monthNo",
      render: (m) => <Text strong>Month {m}</Text>
    },
    {
      title: "Due Date",
      dataIndex: "dueDate"
    },
    {
      title: "Amount Due",
      dataIndex: "_due",
      render: (a) => <Text>₹{Number(a || 0).toLocaleString("en-IN")}</Text>
    },
    {
      title: "Amount Paid",
      dataIndex: "_paid",
      render: (a) => <Text type="success">₹{Number(a || 0).toLocaleString("en-IN")}</Text>
    },
    {
      title: "Remaining",
      dataIndex: "_remaining",
      render: (a) => (
        <Text type={Number(a) > 0 ? "danger" : "secondary"}>
          ₹{Number(a || 0).toLocaleString("en-IN")}
        </Text>
      )
    },
    {
      title: "Status",
      dataIndex: "paymentStatus",
      render: (s) => {
        const status = String(s || "PENDING").toUpperCase();

        if (status === "PAID") {
          return (
            <Tag color="green" icon={<FileDoneOutlined />}>
              PAID
            </Tag>
          );
        }

        if (status === "REQUESTED") {
          return (
            <Tag color="orange" icon={<ClockCircleOutlined />}>
              REQUESTED
            </Tag>
          );
        }

        if (status === "PARTIAL") {
          return <Tag color="purple">PARTIAL</Tag>;
        }

        return <Tag color="red">PENDING</Tag>;
      }
    },
    {
      title: "Admin Notes",
      dataIndex: "adminNotes",
      render: (t) =>
        t ? (
          <Text style={{ fontSize: 12 }} ellipsis={{ tooltip: t }}>
            {t}
          </Text>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            —
          </Text>
        )
    },
    {
      title: "Action",
      align: "right",
      render: (_, r) => {
        const remaining = Number(r._remaining ?? 0);
        const status = String(r.paymentStatus || "PENDING").toUpperCase();

        if (status === "PAID" || !(remaining > 0)) return null;

        return (
          <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => openPayModal(r)}>
            Add Payment
          </Button>
        );
      }
    }
  ];

  return (
    <AppLayout title="Member Installment History">
      <Space style={{ width: "100%", justifyContent: "space-between" }}>
        <Title level={4} style={{ margin: 0 }}>
          Installment History
        </Title>

        <Button icon={<ReloadOutlined />} onClick={loadAll} loading={loading || adminNote.loading}>
          Refresh
        </Button>
      </Space>

      {/* ✅ NEW: Admin Private Note (membership-level) */}
      <Card
        style={{ marginTop: 16 }}
        title="Admin Private Note (only visible to admin)"
        extra={
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={saveAdminNote}
            loading={adminNote.saving}
            disabled={adminNote.loading}
          >
            Save Note
          </Button>
        }
      >
        <Space direction="vertical" style={{ width: "100%" }}>
          <Input.TextArea
            rows={6}
            placeholder="Write private note about this member for this plan (very long text allowed)..."
            value={adminNote.note}
            onChange={(e) => setAdminNote((p) => ({ ...p, note: e.target.value }))}
            disabled={adminNote.loading}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            Last updated:{" "}
            {adminNote.updatedAt ? new Date(adminNote.updatedAt).toLocaleString("en-IN") : "N/A"}
          </Text>
        </Space>
      </Card>

      <Table
        style={{ marginTop: 16 }}
        columns={columns}
        dataSource={withComputed}
        rowKey="id"
        loading={loading}
        pagination={false}
      />

      <Modal
        open={payModal.open}
        title="Add Payment (Full / Partial)"
        onCancel={() =>
          setPayModal({
            open: false,
            installmentId: null,
            amount: 0,
            adminNotes: "",
            paidDate: new Date().toISOString().slice(0, 10)
          })
        }
        onOk={confirmMarkPaid}
        okText="Save Payment"
        okButtonProps={{ loading: markingPaid, disabled: markingPaid }}
        cancelButtonProps={{ disabled: markingPaid }}
      >
        <Space direction="vertical" style={{ width: "100%" }}>
          <Text>Enter paid amount:</Text>
          <InputNumber
            min={0}
            style={{ width: "100%" }}
            value={payModal.amount}
            onChange={(v) => setPayModal((p) => ({ ...p, amount: v }))}
          />

          <Text>Payment Date:</Text>
          <Input
            type="date"
            value={payModal.paidDate}
            onChange={(e) => setPayModal((p) => ({ ...p, paidDate: e.target.value }))}
          />

          <Text>Admin notes (optional):</Text>
          <Input.TextArea
            rows={3}
            placeholder="Example: Collected cash, will pay remaining next week..."
            value={payModal.adminNotes}
            onChange={(e) => setPayModal((p) => ({ ...p, adminNotes: e.target.value }))}
          />

          <Text type="secondary">
            Full payment will generate receipt and send Email & SMS. Partial payment will send Email &
            SMS with remaining balance.
          </Text>
        </Space>
      </Modal>
    </AppLayout>
  );
};

export default AdminMemberHistory;
