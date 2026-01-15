import React, { useState, useEffect } from 'react';
import { Card, Select, Button, Space, Typography, message, Row, Col } from 'antd';
import { FilePdfOutlined, FileExcelOutlined, DownloadOutlined } from '@ant-design/icons';
import api from '../../api/axios';

const { Title, Text } = Typography;
const { Option } = Select;

const AdminReports = () => {
    const [plans, setPlans] = useState([]);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(1);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Fetch plans to populate the dropdown
        api.get('/api/admin/plans')
            .then(res => setPlans(res.data))
            .catch(() => message.error("Failed to load plans"));
    }, []);

    const handleDownload = async (type) => {
        if (!selectedPlan) return message.warning("Please select a plan first");
        
        setLoading(true);
        try {
            const response = await api.get(
                `/api/admin/reports/plan/${selectedPlan.id}/month/${selectedMonth}/${type}`,
                { responseType: 'blob' }
            );

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const extension = type === 'pdf' ? 'pdf' : 'xlsx';
            link.setAttribute('download', `Report_${selectedPlan.name}_Month${selectedMonth}.${extension}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            message.success(`${type.toUpperCase()} Report downloaded successfully`);
        } catch (err) {
            message.error("Failed to generate report. Ensure data exists for this month.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '24px' }}>
            <Title level={2}>Financial Reports</Title>
            <Text type="secondary">Generate monthly settlement reports for active chit plans.</Text>

            <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
                <Col span={24}>
                    <Card title="Report Configuration" className="shadow-sm">
                        <Space size="large" wrap>
                            <div>
                                <div style={{ marginBottom: 8 }}>Select Chit Plan:</div>
                                <Select 
                                    style={{ width: 300 }} 
                                    placeholder="Choose a plan"
                                    onChange={(value) => {
                                        const plan = plans.find(p => p.id === value);
                                        setSelectedPlan(plan);
                                        setSelectedMonth(1); // Reset month on plan change
                                    }}
                                >
                                    {plans.map(plan => (
                                        <Option key={plan.id} value={plan.id}>{plan.name}</Option>
                                    ))}
                                </Select>
                            </div>

                            <div>
                                <div style={{ marginBottom: 8 }}>Select Month:</div>
                                <Select 
                                    style={{ width: 120 }} 
                                    value={selectedMonth}
                                    disabled={!selectedPlan}
                                    onChange={(value) => setSelectedMonth(value)}
                                >
                                    {selectedPlan && Array.from({ length: selectedPlan.totalMonths }, (_, i) => i + 1).map(m => (
                                        <Option key={m} value={m}>Month {m}</Option>
                                    ))}
                                </Select>
                            </div>

                            <div style={{ marginTop: 24 }}>
                                <Space>
                                    <Button 
                                        type="primary" 
                                        danger 
                                        icon={<FilePdfOutlined />} 
                                        onClick={() => handleDownload('pdf')}
                                        loading={loading}
                                    >
                                        Download PDF
                                    </Button>
                                    <Button 
                                        type="primary" 
                                        style={{ backgroundColor: '#217346', borderColor: '#217346' }}
                                        icon={<FileExcelOutlined />} 
                                        onClick={() => handleDownload('excel')}
                                        loading={loading}
                                    >
                                        Download Excel
                                    </Button>
                                </Space>
                            </div>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default AdminReports;