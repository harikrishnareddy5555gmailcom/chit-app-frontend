import React, { useEffect, useState } from "react";
import { Layout, Menu, Button, Typography, Avatar } from "antd";
import {
  DashboardOutlined,
  HistoryOutlined,
  UserOutlined,
  WalletOutlined,
  LogoutOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation, Outlet, Link } from "react-router-dom";
import ChangePasswordModal from "../../components/ChangePasswordModal";
import api from "../../api/axios"; // ✅ ADD THIS

const { Header, Sider, Content } = Layout;
const { Text, Title } = Typography;

const MemberLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // ✅ Member Name
  const [memberName, setMemberName] = useState("Member");

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ✅ Fetch Logged-in Member Info
  const fetchMemberInfo = async () => {
    try {
      const res = await api.get("/api/auth/me");
      const fullName = res?.data?.fullName;
      if (fullName) setMemberName(fullName);
    } catch (err) {
      console.warn("⚠️ Unable to fetch member info", err?.response?.data || err?.message);

      // fallback: show email prefix if exists
      const email = localStorage.getItem("userId");
      if (email && email.includes("@")) {
        const nameOnly = email.split("@")[0];
        setMemberName(nameOnly.charAt(0).toUpperCase() + nameOnly.slice(1));
      }
    }
  };

  useEffect(() => {
    fetchMemberInfo();
  }, []);

  const menuItems = [
    {
      key: "/member/dashboard",
      icon: <DashboardOutlined />,
      label: <Link to="/member/dashboard">Dashboard</Link>,
    },
    {
      key: "/member/payments",
      icon: <WalletOutlined />,
      label: <Link to="/member/payments">My Payments</Link>,
    },
    {
      key: "/member/history",
      icon: <HistoryOutlined />,
      label: <Link to="/member/history">Passbook / History</Link>,
    },
    {
      key: "/member/profile",
      icon: <UserOutlined />,
      label: <Link to="/member/profile">My Profile</Link>,
    },
    {
      key: "change-password",
      icon: <LockOutlined />,
      label: "Change Password",
      onClick: () => setIsPasswordModalOpen(true),
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{ background: "#001529" }}
      >
        <div
          style={{
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#002140",
          }}
        >
          <Title level={4} style={{ color: "white", margin: 0 }}>
            {collapsed ? "CF" : "ChitFund"}
          </Title>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            padding: "0 24px",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 1px 4px rgba(0,21,41,.08)",
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: "16px", width: 64, height: 64 }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ textAlign: "right", lineHeight: "1.2" }}>
              <Text
                type="secondary"
                style={{ fontSize: "11px", display: "block" }}
              >
                Welcome,
              </Text>
              <Text strong style={{ fontSize: "14px", color: "#1890ff" }}>
                {memberName}
              </Text>
            </div>

            <Avatar style={{ backgroundColor: "#1890ff" }} icon={<UserOutlined />} />

            <Button
              type="primary"
              danger
              ghost
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              size="small"
            >
              Logout
            </Button>
          </div>
        </Header>

        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            background: "#fff",
            borderRadius: "8px",
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      {/* Change Password Modal */}
      <ChangePasswordModal
        visible={isPasswordModalOpen}
        onCancel={() => setIsPasswordModalOpen(false)}
      />
    </Layout>
  );
};

export default MemberLayout;
