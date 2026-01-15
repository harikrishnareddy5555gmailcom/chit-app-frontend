import React, { useState, useMemo } from 'react';
import api from '../../api/axios'; 
import { Button, Modal, Form, InputNumber, Select, message, Descriptions, Divider, Typography, Tag } from 'antd';
import { InfoCircleOutlined, SendOutlined } from '@ant-design/icons';

const { Text } = Typography;

const MemberAuctionRequest = ({ planId, membershipId, planType, fixedBidChart, currentMonth, onSuccess }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    // ✅ Parse chart to map Month -> Amount
    const bidMap = useMemo(() => {
        if (!fixedBidChart) return {};
        const map = {};
        fixedBidChart.split(',').forEach(item => {
            if (item.includes(':')) {
                const [month, amount] = item.split(':');
                map[month.trim()] = amount.trim();
            }
        });
        return map;
    }, [fixedBidChart]);

    const handleRequest = async (values) => {
        setLoading(true);
        try {
            // ✅ Payload logic: FIXED takes targetMonth + chart value, AUCTION takes currentMonth + input value
            const payload = {
                membershipId: membershipId,
                monthNo: planType === 'FIXED' ? parseInt(values.targetMonth) : (currentMonth || 1), 
                bidAmount: planType === 'FIXED' ? parseFloat(bidMap[values.targetMonth]) : values.bidAmount
            };
            
            // ✅ Hits the bid endpoint
            await api.post(`/api/chits/${planId}/bids`, payload);
            
            message.success("Your request to lift the chit has been submitted successfully!");
            setIsModalOpen(false);
            form.resetFields();
            
            if (onSuccess) onSuccess();
            
        } catch (error) {
            console.error("Bid Request Error:", error);
            const errorMsg = error.response?.data || "Failed to submit request. Please try again.";
            message.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Button 
                type="primary" 
                danger={planType !== 'FIXED'} 
                icon={<SendOutlined />}
                onClick={() => setIsModalOpen(true)}
                style={{ fontWeight: '500', borderRadius: '6px' }}
            >
                {planType === 'FIXED' ? "Request to Lift Chit" : `Bid for Month ${currentMonth || 1}`}
            </Button>

            <Modal
                title={planType === 'FIXED' ? "Fixed Plan: Select Month to Lift" : "Auction Plan: Place Your Bid"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={() => form.submit()}
                confirmLoading={loading}
                okText="Submit Request"
                cancelText="Cancel"
                width={planType === 'FIXED' ? 550 : 450}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleRequest}>
                    {planType === 'FIXED' ? (
                        <>
                            {/* --- FIXED PLAN UI --- */}
                            <div style={{ background: '#f9f0ff', padding: '12px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #d3adf7' }}>
                                <Text>
                                    <InfoCircleOutlined style={{ color: '#722ed1', marginRight: '8px' }} />
                                    This is a <strong>Fixed Plan</strong>. Please select which month you want to lift. The prize amount is fixed by the administrator.
                                </Text>
                            </div>
                            
                            <Form.Item 
                                name="targetMonth" 
                                label="Select Month to Lift" 
                                rules={[{ required: true, message: 'Please select a month' }]}
                            >
                                <Select placeholder="Choose an available month from the chart">
                                    {Object.entries(bidMap).map(([month, amount]) => (
                                        <Select.Option key={month} value={month}>
                                            Month {month}
                                        </Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>

                            <Form.Item shouldUpdate={(prev, curr) => prev.targetMonth !== curr.targetMonth} noStyle>
                                {({ getFieldValue }) => {
                                    const month = getFieldValue('targetMonth');
                                    return month ? (
                                        <div style={{ marginTop: '16px' }}>
                                            <Descriptions bordered size="small" column={1}>
                                                <Descriptions.Item label="Selected Month">Month {month}</Descriptions.Item>
                                                <Descriptions.Item label="Fixed Prize Amount">
                                                    <Text strong style={{ color: '#52c41a', fontSize: '18px' }}>
                                                        ₹{Number(bidMap[month]).toLocaleString('en-IN')}
                                                    </Text>
                                                </Descriptions.Item>
                                            </Descriptions>
                                            <Alert 
                                                style={{ marginTop: 12 }}
                                                type="warning"
                                                showIcon
                                                message="Note: Once requested, the admin must approve the disbursement."
                                            />
                                        </div>
                                    ) : null;
                                }}
                            </Form.Item>
                        </>
                    ) : (
                        <>
                            {/* --- AUCTION PLAN UI --- */}
                            <div style={{ background: '#fff7e6', padding: '12px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #ffd591' }}>
                                <Text>
                                    <InfoCircleOutlined style={{ color: '#fa8c16', marginRight: '8px' }} />
                                    Bidding for <strong>Month {currentMonth}</strong>. Enter the prize amount you are willing to take (Bid).
                                </Text>
                            </div>

                            <Form.Item 
                                name="bidAmount" 
                                label="Your Bid Amount (Requested Prize)" 
                                rules={[
                                    { required: true, message: 'Please enter your bid' },
                                    { type: 'number', min: 1, message: 'Must be a valid amount' }
                                ]}
                            >
                                <InputNumber 
                                    style={{ width: '100%' }} 
                                    placeholder="Enter amount" 
                                    formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    parser={value => value.replace(/₹\s?|(,*)/g, '')}
                                />
                            </Form.Item>
                            <Text type="secondary" italic>Note: Higher bids (lower prize requests) have a higher chance of winning the auction.</Text>
                        </>
                    )}
                </Form>
            </Modal>
        </>
    );
};

export default MemberAuctionRequest;