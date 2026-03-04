import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import { Card, Tabs, Table, Button, Space, Modal, Form, Input, Select, InputNumber, DatePicker, Popconfirm, Progress, Typography, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, TrophyOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';
import { Tag } from 'antd';


const { Option } = Select;
const { Text } = Typography;

const QuanLyHocTap: React.FC = () => {
	const {
		subjects, saveSubject, deleteSubject,
		sessions, saveSession, deleteSession,
		goals, saveGoal, deleteGoal
	} = useModel('quanlyhoctap') || {};

	const [formSubject] = Form.useForm();
	const [formSession] = Form.useForm();
	const [formGoal] = Form.useForm();

	const [modalVisible, setModalVisible] = useState<{ subject: boolean, session: boolean, goal: boolean }>({ subject: false, session: false, goal: false });
	const [editingId, setEditingId] = useState<string | null>(null);

	// --- TAB 1: DANH MỤC MÔN HỌC ---
	const subjectColumns = [
		{ title: 'Tên môn học', dataIndex: 'name', key: 'name', render: (text: string) => <b>{text}</b> },
		{ title: 'Mô tả', dataIndex: 'description', key: 'description' },
		{
			title: 'Thao tác', key: 'action', width: 150, align: 'center' as const,
			render: (_: any, record: any) => (
				<Space>
					<Button size="small" icon={<EditOutlined />} onClick={() => {
						setEditingId(record.id);
						formSubject.setFieldsValue(record);
						setModalVisible(v => ({...v, subject: true}));
					}} />
					<Popconfirm title="Xóa môn học này?" onConfirm={() => deleteSubject(record.id)}>
						<Button size="small" danger icon={<DeleteOutlined />} />
					</Popconfirm>
				</Space>
			),
		},
	];

	// --- TAB 2: TIẾN ĐỘ HỌC TẬP (SESSIONS) ---
	const sessionColumns = [
		{
			title: 'Môn học', dataIndex: 'subjectId', key: 'subjectId',
			render: (id: string) => <Tag color="blue">{subjects?.find(s => s.id === id)?.name || 'Không xác định'}</Tag>
		},
		{ title: 'Ngày học', dataIndex: 'date', key: 'date', render: (d: string) => moment(d).format('DD/MM/YYYY') },
		{ title: 'Thời lượng', dataIndex: 'duration', key: 'duration', render: (v: number) => `${v} phút` },
		{ title: 'Nội dung', dataIndex: 'content', key: 'content' },
		{ title: 'Ghi chú', dataIndex: 'notes', key: 'notes' },
		{
			title: 'Thao tác', key: 'action', width: 150, align: 'center' as const,
			render: (_: any, record: any) => (
				<Space>
					<Button size="small" icon={<EditOutlined />} onClick={() => {
						setEditingId(record.id);
						formSession.setFieldsValue({ ...record, date: moment(record.date) });
						setModalVisible(v => ({...v, session: true}));
					}} />
					<Popconfirm title="Xóa tiến độ này?" onConfirm={() => deleteSession(record.id)}>
						<Button size="small" danger icon={<DeleteOutlined />} />
					</Popconfirm>
				</Space>
			),
		},
	];

	// --- TAB 3: MỤC TIÊU & BÁO CÁO (GOALS) ---
	// Hàm cốt lõi: Tính toán số phút đã học cho một mục tiêu cụ thể
	const calculateProgress = (goal: QuanLyHocTap.Goal) => {
		// Lọc các session thuộc về tháng của mục tiêu
		const sessionsInMonth = sessions?.filter(s => moment(s.date).format('YYYY-MM') === goal.month) || [];

		// Nếu mục tiêu là theo môn, lọc tiếp theo môn. Nếu là 'TOTAL', tính tất cả.
		const relevantSessions = goal.subjectId === 'TOTAL'
			? sessionsInMonth
			: sessionsInMonth.filter(s => s.subjectId === goal.subjectId);

		// Tính tổng thời lượng
		const totalMinutesStudied = relevantSessions.reduce((sum, current) => sum + current.duration, 0);
		const percent = Math.min(Math.round((totalMinutesStudied / goal.targetMinutes) * 100), 100);

		return { totalMinutesStudied, percent };
	};

	const goalColumns = [
		{ title: 'Tháng', dataIndex: 'month', key: 'month', render: (text: string) => <b>{text}</b> },
		{
			title: 'Mục tiêu', dataIndex: 'subjectId', key: 'subjectId',
			render: (id: string) => id === 'TOTAL' ? <Text type="danger" strong>Tổng thời gian học</Text> : subjects?.find(s => s.id === id)?.name
		},
		{ title: 'Mục tiêu (Phút)', dataIndex: 'targetMinutes', key: 'targetMinutes', render: (v: number) => `${v} phút` },
		{
			title: 'Tiến độ hoàn thành', key: 'progress',
			render: (_: any, record: any) => {
				const { totalMinutesStudied, percent } = calculateProgress(record);
				return (
					<div style={{ width: 250 }}>
						<Progress percent={percent} status={percent >= 100 ? 'success' : 'active'} />
						<Text type="secondary" style={{ fontSize: 12 }}>Đã học: {totalMinutesStudied} / {record.targetMinutes} phút</Text>
					</div>
				);
			}
		},
		{
			title: 'Thao tác', key: 'action', align: 'center' as const,
			render: (_: any, record: any) => (
				<Popconfirm title="Xóa mục tiêu này?" onConfirm={() => deleteGoal(record.id)}>
					<Button size="small" danger icon={<DeleteOutlined />} />
				</Popconfirm>
			),
		}
	];

	return (
		<PageContainer title="Quản lý Học tập & Tiến độ">
			<Card>
				<Tabs defaultActiveKey="1">
					{/* TAB 1: BÁO CÁO MỤC TIÊU */}
					<Tabs.TabPane tab={<span><TrophyOutlined /> Mục tiêu & Báo cáo</span>} key="1">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => {
								formGoal.resetFields();
								setModalVisible(v => ({...v, goal: true}));
							}}>
								Đặt mục tiêu mới
							</Button>
						</div>
						<Table dataSource={goals} columns={goalColumns} rowKey="id" />
					</Tabs.TabPane>

					{/* TAB 2: TIẾN ĐỘ HỌC */}
					<Tabs.TabPane tab="Nhật ký Lịch học" key="2">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => {
								formSession.resetFields(); setEditingId(null);
								setModalVisible(v => ({...v, session: true}));
							}}>
								Ghi nhận tiến độ học
							</Button>
						</div>
						<Table dataSource={sessions} columns={sessionColumns} rowKey="id" />
					</Tabs.TabPane>

					{/* TAB 3: DANH MỤC MÔN */}
					<Tabs.TabPane tab="Quản lý Môn học" key="3">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => {
								formSubject.resetFields(); setEditingId(null);
								setModalVisible(v => ({...v, subject: true}));
							}}>
								Thêm môn học
							</Button>
						</div>
						<Table dataSource={subjects} columns={subjectColumns} rowKey="id" />
					</Tabs.TabPane>
				</Tabs>
			</Card>

			{/* --- CÁC MODAL NHẬP LIỆU --- */}

			{/* Modal Môn Học */}
			<Modal title={editingId ? "Sửa môn học" : "Thêm môn học"} visible={modalVisible.subject}
						 onCancel={() => setModalVisible(v => ({...v, subject: false}))} onOk={() => formSubject.submit()}>
				<Form form={formSubject} layout="vertical" onFinish={(vals) => { saveSubject({ ...vals, id: editingId }); setModalVisible(v => ({...v, subject: false})); }}>
					<Form.Item name="name" label="Tên môn học" rules={[{ required: true }]}><Input /></Form.Item>
					<Form.Item name="description" label="Mô tả"><Input.TextArea /></Form.Item>
				</Form>
			</Modal>

			{/* Modal Lịch Học */}
			<Modal title={editingId ? "Sửa tiến độ" : "Ghi nhận tiến độ"} visible={modalVisible.session}
						 onCancel={() => setModalVisible(v => ({...v, session: false}))} onOk={() => formSession.submit()}>
				<Form form={formSession} layout="vertical" onFinish={(vals) => {
					saveSession({ ...vals, id: editingId, date: vals.date.format('YYYY-MM-DD') });
					setModalVisible(v => ({...v, session: false}));
				}}>
					<Form.Item name="subjectId" label="Môn học" rules={[{ required: true }]}>
						<Select placeholder="Chọn môn học">
							{subjects?.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
						</Select>
					</Form.Item>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="date" label="Ngày học" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" /></Form.Item></Col>
						<Col span={12}><Form.Item name="duration" label="Thời lượng (Phút)" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
					</Row>
					<Form.Item name="content" label="Nội dung đã học" rules={[{ required: true }]}><Input.TextArea /></Form.Item>
					<Form.Item name="notes" label="Ghi chú"><Input /></Form.Item>
				</Form>
			</Modal>

			{/* Modal Mục Tiêu */}
			<Modal title="Thiết lập Mục tiêu Hàng tháng" visible={modalVisible.goal}
						 onCancel={() => setModalVisible(v => ({...v, goal: false}))} onOk={() => formGoal.submit()}>
				<Form form={formGoal} layout="vertical" onFinish={(vals) => {
					saveGoal({ ...vals, id: editingId, month: vals.month.format('YYYY-MM') });
					setModalVisible(v => ({...v, goal: false}));
				}}>
					<Form.Item name="month" label="Chọn tháng" rules={[{ required: true }]}>
						<DatePicker picker="month" style={{ width: '100%' }} format="MM/YYYY" />
					</Form.Item>
					<Form.Item name="subjectId" label="Áp dụng cho" rules={[{ required: true }]}>
						<Select placeholder="Chọn môn hoặc Tổng">
							<Option value="TOTAL" style={{ fontWeight: 'bold', color: 'red' }}>[ Tất cả các môn ]</Option>
							{subjects?.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
						</Select>
					</Form.Item>
					<Form.Item name="targetMinutes" label="Mục tiêu thời gian (Phút)" rules={[{ required: true }]}>
						<InputNumber min={1} step={30} style={{ width: '100%' }} placeholder="Ví dụ: 1200 phút (20 giờ)" />
					</Form.Item>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyHocTap;
