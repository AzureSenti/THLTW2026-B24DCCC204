import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Tabs, Table, Button, Space, Modal, Form, Input, Select,
	DatePicker, Popconfirm, Tag, Row, Col, Statistic, Typography
} from 'antd';
import {
	PlusOutlined, EditOutlined, DeleteOutlined,
	CheckCircleOutlined, ClockCircleOutlined, UnorderedListOutlined
} from '@ant-design/icons';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Title, Text, Paragraph } = Typography;

// Định nghĩa màu sắc cho Mức độ ưu tiên
const priorityColors = { 'Cao': 'red', 'Trung bình': 'orange', 'Thấp': 'blue' };

const QuanLyCongViecPage: React.FC = () => {
	const model = useModel('quanlycongviec');
	const { board, allTasks, saveTask, deleteTask, moveTask } = model || {};

	const [activeTab, setActiveTab] = useState('1');

	// States cho Form
	const [form] = Form.useForm();
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);

	// States lọc Table
	const [searchText, setSearchText] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');

	// --- XỬ LÝ SỰ KIỆN KÉO THẢ (DRAG END) ---
	const handleDragEnd = (result: DropResult) => {
		const { source, destination } = result;
		// Nếu thả ra ngoài khu vực cho phép, hủy bỏ
		if (!destination) return;
		// Nếu thả về đúng vị trí cũ, hủy bỏ
		if (source.droppableId === destination.droppableId && source.index === destination.index) return;

		moveTask(
			source.droppableId as QuanLyCongViec.TaskStatus,
			destination.droppableId as QuanLyCongViec.TaskStatus,
			source.index,
			destination.index
		);
	};

	// --- TAB 1: DASHBOARD ---
	const DashboardTab = () => {
		const total = allTasks?.length || 0;
		const completed = allTasks?.filter(t => t.status === 'Hoàn thành').length || 0;
		const overdue = allTasks?.filter(t => t.status !== 'Hoàn thành' && moment(t.deadline).isBefore(moment(), 'day')).length || 0;

		return (
			<Row gutter={16} style={{ marginBottom: 24 }}>
				<Col span={8}><Card><Statistic title="Tổng số Công việc" value={total} prefix={<UnorderedListOutlined style={{color:'#1890ff'}}/>} /></Card></Col>
				<Col span={8}><Card><Statistic title="Đã hoàn thành" value={completed} prefix={<CheckCircleOutlined style={{color:'#52c41a'}}/>} /></Card></Col>
				<Col span={8}><Card><Statistic title="Quá hạn (Overdue)" value={overdue} valueStyle={{color: '#ff4d4f'}} prefix={<ClockCircleOutlined />} /></Card></Col>
			</Row>
		);
	};

	// --- TAB 2: KANBAN BOARD ---
	const KanbanTab = () => (
		<DragDropContext onDragEnd={handleDragEnd}>
			<Row gutter={16}>
				{(Object.keys(board || {}) as QuanLyCongViec.TaskStatus[]).map((status) => (
					<Col span={8} key={status}>
						<div style={{ background: '#f0f2f5', padding: 16, borderRadius: 8, minHeight: 500 }}>
							<Title level={4} style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
								{status} <Tag shape="round">{board[status].length}</Tag>
							</Title>

							<Droppable droppableId={status}>
								{(provided, snapshot) => (
									<div
										ref={provided.innerRef}
										{...provided.droppableProps}
										style={{ minHeight: 400, transition: 'background-color 0.2s ease', backgroundColor: snapshot.isDraggingOver ? '#e6f7ff' : 'transparent' }}
									>
										{board[status].map((task, index) => (
											<Draggable key={task.id} draggableId={task.id} index={index}>
												{(provided, snapshot) => (
													<div
														ref={provided.innerRef}
														{...provided.draggableProps}
														{...provided.dragHandleProps}
														style={{
															...provided.draggableProps.style,
															marginBottom: 16,
															opacity: snapshot.isDragging ? 0.8 : 1
														}}
													>
														<Card
															size="small"
															hoverable
															title={<Text strong ellipsis style={{ width: 180 }}>{task.name}</Text>}
															extra={<Button type="text" icon={<EditOutlined/>} onClick={() => { setEditingId(task.id); form.setFieldsValue({...task, deadline: moment(task.deadline)}); setIsModalVisible(true); }}/>}
														>
															<Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ fontSize: 13, marginBottom: 8 }}>{task.description}</Paragraph>
															<div style={{ marginBottom: 8 }}>
																<Tag color={(priorityColors as any)[task.priority]}>{task.priority}</Tag>
																{task.tags?.map(t => <Tag key={t}>{t}</Tag>)}
															</div>
															<Text style={{ fontSize: 12, color: moment(task.deadline).isBefore(moment(), 'day') && task.status !== 'Hoàn thành' ? 'red' : 'gray' }}>
																<ClockCircleOutlined /> {task.deadline}
															</Text>
														</Card>
													</div>
												)}
											</Draggable>
										))}
										{provided.placeholder}
									</div>
								)}
							</Droppable>
						</div>
					</Col>
				))}
			</Row>
		</DragDropContext>
	);

	// --- TAB 3: DANH SÁCH (TABLE) ---
	const filteredTasks = allTasks?.filter(t => {
		const matchName = t.name.toLowerCase().includes(searchText.toLowerCase());
		const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
		return matchName && matchStatus;
	});

	const ListTab = () => (
		<div>
			<Row gutter={16} style={{ marginBottom: 16 }}>
				<Col span={8}><Input.Search placeholder="Tìm theo tên công việc..." allowClear onChange={e => setSearchText(e.target.value)} /></Col>
				<Col span={6}>
					<Select value={statusFilter} onChange={setStatusFilter} style={{ width: '100%' }}>
						<Option value="ALL">Tất cả trạng thái</Option>
						<Option value="Cần làm">Cần làm</Option>
						<Option value="Đang làm">Đang làm</Option>
						<Option value="Hoàn thành">Hoàn thành</Option>
					</Select>
				</Col>
			</Row>
			<Table
				dataSource={filteredTasks}
				rowKey="id"
				columns={[
					{ title: 'Tên Task', dataIndex: 'name', render: t => <b>{t}</b> },
					{ title: 'Deadline', dataIndex: 'deadline', sorter: (a, b) => moment(a.deadline).unix() - moment(b.deadline).unix() },
					{ title: 'Ưu tiên', dataIndex: 'priority', render: p => <Tag color={(priorityColors as any)[p]}>{p}</Tag> },
					{ title: 'Trạng thái', dataIndex: 'status', render: s => <Tag color={s === 'Hoàn thành' ? 'success' : 'default'}>{s}</Tag> },
					{ title: 'Tags', dataIndex: 'tags', render: tags => tags?.map((t: string) => <Tag key={t}>{t}</Tag>) },
					{ title: 'Thao tác', align: 'center', render: (_, r) => (
							<Space>
								<Button size="small" onClick={() => { setEditingId(r.id); form.setFieldsValue({...r, deadline: moment(r.deadline)}); setIsModalVisible(true); }}>Sửa</Button>
								<Popconfirm title="Xóa task này?" onConfirm={() => deleteTask(r.id, r.status)}><Button size="small" danger>Xóa</Button></Popconfirm>
							</Space>
						)}
				]}
			/>
		</div>
	);

	return (
		<PageContainer title="Ứng dụng Theo dõi Công việc Cá nhân">
			<Card>
				<DashboardTab />

				<div style={{ marginBottom: 16, textAlign: 'right' }}>
					<Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setEditingId(null); setIsModalVisible(true); }}>
						Thêm Công việc mới
					</Button>
				</div>

				<Tabs activeKey={activeTab} onChange={setActiveTab} type="card">
					<Tabs.TabPane tab="Kanban Board" key="1"><KanbanTab /></Tabs.TabPane>
					<Tabs.TabPane tab="Danh sách (Table)" key="2"><ListTab /></Tabs.TabPane>
				</Tabs>
			</Card>

			{/* --- MODAL FORM --- */}
			<Modal
				title={editingId ? "Sửa Công việc" : "Thêm Công việc"}
				visible={isModalVisible}
				onCancel={() => setIsModalVisible(false)}
				onOk={() => form.submit()}
			>
				<Form form={form} layout="vertical" onFinish={(v) => { saveTask({...v, id: editingId, deadline: v.deadline.format('YYYY-MM-DD')}, !!editingId); setIsModalVisible(false); }} initialValues={{ status: 'Cần làm', priority: 'Trung bình' }}>
					<Form.Item name="name" label="Tên công việc" rules={[{ required: true }]}><Input /></Form.Item>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}><Select><Option value="Cần làm">Cần làm</Option><Option value="Đang làm">Đang làm</Option><Option value="Hoàn thành">Hoàn thành</Option></Select></Form.Item></Col>
						<Col span={12}><Form.Item name="priority" label="Mức độ ưu tiên" rules={[{ required: true }]}><Select><Option value="Cao">Cao</Option><Option value="Trung bình">Trung bình</Option><Option value="Thấp">Thấp</Option></Select></Form.Item></Col>
						<Col span={12}><Form.Item name="deadline" label="Hạn chót (Deadline)" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" /></Form.Item></Col>
						<Col span={12}><Form.Item name="tags" label="Gắn thẻ (Tags)"><Select mode="tags" placeholder="Nhập tag và ấn Enter" /></Form.Item></Col>
						<Col span={24}><Form.Item name="description" label="Mô tả công việc"><Input.TextArea rows={3} /></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyCongViecPage;
