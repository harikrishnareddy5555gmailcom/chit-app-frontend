import React, { useEffect, useState } from 'react';
import { Card, Avatar, Descriptions, Tag, Spin, message, Divider, Button, Modal, Form, Input } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, EditOutlined } from '@ant-design/icons';
import api from '../../api/axios';

const Profile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    const fetchProfile = async () => {
        try {
            const res = await api.get('/api/member/profile');
            setUser(res.data);
            form.setFieldsValue(res.data);
        } catch (err) {
            message.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProfile(); }, []);

    const handleUpdate = async (values) => {
        try {
            await api.put('/api/member/profile/update', values);
            message.success("Profile updated!");
            setIsModalOpen(false);
            fetchProfile(); // Refresh data
        } catch (err) {
            message.error("Update failed");
        }
    };

    if (loading) return <div style={{ textAlign: 'center', marginTop: 50 }}><Spin size="large" /></div>;

    return (
        <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
            <Card 
                className="shadow-md" 
                style={{ borderRadius: '12px' }}
                extra={<Button icon={<EditOutlined />} onClick={() => setIsModalOpen(true)}>Edit Profile</Button>}
            >
                <div style={{ textAlign: 'center' }}>
                    <Avatar size={100} icon={<UserOutlined />} src={user?.profileImageUrl} style={{ backgroundColor: '#1890ff' }} />
                    <h2 style={{ marginTop: 10 }}>{user?.fullName}</h2>
                    <Tag color="blue">{user?.role}</Tag>
                </div>

                <Divider />

                <Descriptions bordered column={1}>
                    <Descriptions.Item label={<span><MailOutlined /> Email</span>}>{user?.email}</Descriptions.Item>
                    <Descriptions.Item label={<span><PhoneOutlined /> Phone</span>}>{user?.phone}</Descriptions.Item>
                </Descriptions>
            </Card>

            <Modal 
                title="Edit Profile" 
                open={isModalOpen} 
                onCancel={() => setIsModalOpen(false)} 
                onOk={() => form.submit()}
            >
                <Form form={form} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Profile;