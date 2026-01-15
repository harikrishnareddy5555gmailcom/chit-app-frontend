import React, { useEffect, useState } from 'react';
import { Card, Avatar, Descriptions, Tag, Divider, Row, Col } from 'antd';
import { UserOutlined, MailOutlined, CrownOutlined } from '@ant-design/icons';
import api from '../../api/axios';

const AdminProfile = () => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        api.get('/api/member/profile').then(res => setUser(res.data));
    }, []);

    return (
        <div style={{ padding: '24px' }}>
            <Row justify="center">
                <Col span={18}>
                    <Card title="Administrator Profile" bordered={false} className="shadow-sm">
                        <div style={{ textAlign: 'center' }}>
                            <Avatar size={100} icon={<UserOutlined />} style={{ backgroundColor: '#87d068' }} />
                            <h2 style={{ margin: '10px 0' }}>{user?.fullName}</h2>
                            <Tag color="gold" icon={<CrownOutlined />}>SYSTEM ADMIN</Tag>
                        </div>
                        <Divider />
                        <Descriptions bordered column={1}>
                            <Descriptions.Item label="Admin Email">{user?.email}</Descriptions.Item>
                            <Descriptions.Item label="Contact Number">{user?.phone}</Descriptions.Item>
                            <Descriptions.Item label="Access Level">Full Permissions</Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default AdminProfile;