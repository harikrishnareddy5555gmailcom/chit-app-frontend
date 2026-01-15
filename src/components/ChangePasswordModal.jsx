import React, { useState } from 'react';
import { Modal, Form, Input, message, Button, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios'; 

const { Text } = Typography;

const ChangePasswordModal = ({ visible, onCancel }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const response = await api.post('/api/auth/change-password', {
                oldPassword: values.oldPassword,
                newPassword: values.newPassword
            });
            
            message.success("Password updated! Logging out...");
            
            // Wait 1.5 seconds so user can read the message
            setTimeout(() => {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                form.resetFields();
                onCancel();
                navigate('/login');
            }, 1500);

        } catch (error) {
            const errorData = error.response?.data;
            const msg = typeof errorData === 'object' ? errorData.error : errorData;
            message.error(msg || "Update failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={<Text strong style={{ fontSize: '18px' }}>Change Account Password</Text>}
            open={visible} 
            onCancel={onCancel}
            footer={null}
            destroyOnClose
            centered
        >
            <Form form={form} layout="vertical" onFinish={onFinish} style={{ marginTop: '20px' }}>
                
                <Form.Item 
                    label="Current Password" 
                    name="oldPassword" 
                    rules={[{ required: true, message: 'Please enter current password' }]}
                >
                    <Input.Password 
                        placeholder="Enter current password" 
                        visibilityToggle={{ visible: true }} // Adds the eye icon
                    />
                </Form.Item>

                <Form.Item 
                    label="New Password" 
                    name="newPassword" 
                    rules={[
                        { required: true, message: 'Please enter a new password' },
                        { min: 6, message: 'Password must be at least 6 characters' }
                    ]}
                >
                    <Input.Password 
                        placeholder="Enter new password" 
                        visibilityToggle={{ visible: true }} 
                    />
                </Form.Item>

                <Form.Item 
                    label="Confirm New Password" 
                    name="confirm" 
                    dependencies={['newPassword']}
                    rules={[
                        { required: true, message: 'Please confirm your password' },
                        ({ getFieldValue }) => ({
                            validator(_, value) {
                                if (!value || getFieldValue('newPassword') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject(new Error('The two passwords do not match!'));
                            },
                        }),
                    ]}
                >
                    <Input.Password 
                        placeholder="Confirm new password" 
                        visibilityToggle={{ visible: true }}
                    />
                </Form.Item>

                <div style={{ display: 'flex', justifyContent: 'end', gap: '10px', marginTop: '30px' }}>
                    <Button onClick={onCancel} disabled={loading}>
                        Cancel
                    </Button>
                    <Button type="primary" htmlType="submit" loading={loading} danger>
                        Update & Logout
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};

export default ChangePasswordModal;