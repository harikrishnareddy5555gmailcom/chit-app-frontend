import React, { useEffect, useState } from 'react';
import { Card, Avatar, Descriptions, Tag, Spin, message, Divider, Button, Modal, Form, Input, Row, Col } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, EditOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import api from '../../api/axios';

const ProfileSettings = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();

    const fetchProfile = async () => {
        try {
            const res = await api.get('/api/member/profile');
            setUser(res.data);
            form.setFieldsValue({
                fullName: res.data.fullName,
                phone: res.data.phone
            });
        } catch (err) {
            message.error("Failed to load profile details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleUpdate = async (values) => {
        try {
            await api.put('/api/member/profile/update', values);
            message.success("Profile updated successfully!");
            setIsModalOpen(false);
            fetchProfile(); 
        } catch (err) {
            message.error("Update failed. Please try again.");
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" tip="Loading Profile..." /></div>;

    return (
        <div style={{ padding: '20px' }}>
            <Row justify="center">
                <Col xs={24} lg={16}>
                    <Card 
                        title="My Account Settings" 
                        className="shadow-md" 
                        style={{ borderRadius: '12px' }}
                        extra={
                            <Button 
                                type="primary" 
                                icon={<EditOutlined />} 
                                onClick={() => setIsModalOpen(true)}
                            >
                                Edit Profile
                            </Button>
                        }
                    >
                        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                            <Avatar 
                                size={120} 
                                icon={<UserOutlined />} 
                                src={user?.profileImageUrl} 
                                style={{ backgroundColor: '#1890ff', border: '4px solid #e6f7ff' }} 
                            />
                            <h2 style={{ marginTop: '15px', marginBottom: '5px' }}>{user?.fullName}</h2>
                            <Tag color="geekblue">{user?.role?.replace('ROLE_', '')}</Tag>
                        </div>

                        <Divider orientation="left">Contact Details</Divider>
                        
                        <Descriptions bordered column={{ xxl: 1, xl: 1, lg: 1, md: 1, sm: 1, xs: 1 }}>
                            <Descriptions.Item label={<span><MailOutlined /> Email Address</span>}>
                                {user?.email}
                            </Descriptions.Item>
                            <Descriptions.Item label={<span><PhoneOutlined /> Phone Number</span>}>
                                {user?.phone || 'Not provided'}
                            </Descriptions.Item>
                            <Descriptions.Item label={<span><SafetyCertificateOutlined /> Verification</span>}>
                                <Tag color="success">Verified Member</Tag>
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>
            </Row>

            {/* Edit Modal */}
            <Modal 
                title="Update Profile Information" 
                open={isModalOpen} 
                onCancel={() => setIsModalOpen(false)} 
                onOk={() => form.submit()}
                okText="Save Changes"
            >
                <Form form={form} layout="vertical" onFinish={handleUpdate}>
                    <Form.Item 
                        name="fullName" 
                        label="Full Name" 
                        rules={[{ required: true, message: 'Please enter your full name' }]}
                    >
                        <Input placeholder="Enter your full name" />
                    </Form.Item>
                    <Form.Item 
                        name="phone" 
                        label="Phone Number" 
                        rules={[{ required: true, message: 'Please enter your phone number' }]}
                    >
                        <Input placeholder="Enter your mobile number" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default ProfileSettings;