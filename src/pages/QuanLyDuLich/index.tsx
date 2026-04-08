import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Tabs, Row, Col, Typography, Input, Select, Rate, Button,
	Tag, Empty, Alert, Progress, Modal, Form, InputNumber, Table,
	Space, Popconfirm, List, Divider, Statistic,
} from 'antd';
import {
	EnvironmentOutlined, WalletOutlined, DashboardOutlined,
	PlusOutlined, DeleteOutlined, ClockCircleOutlined
} from '@ant-design/icons';
import { useModel } from 'umi';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Meta } = Card;

const QuanLyDuLichPage: React.FC = () => {
	const model = useModel('quanlydulich');
	const { destinations, plans, saveDestination, deleteDestination, savePlan, deletePlan, addDestToPlan, removeDestFromPlan } = model || {};

	// States
	const [filterType, setFilterType] = useState<string>('ALL');
	const [filterRating, setFilterRating] = useState<number>(0);
	const [searchName, setSearchName] = useState<string>('');
	const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

	// Forms & Modals
	const [formDest] = Form.useForm();
	const [formPlan] = Form.useForm();
	const [modalDest, setModalDest] = useState(false);
	const [modalPlan, setModalPlan] = useState(false);
	const [editingDestId, setEditingDestId] = useState<string | null>(null);

	// --- TAB 1: KHÁM PHÁ (RESPONSIVE GRID) ---
	const filteredDests = destinations?.filter(d => {
		const matchType = filterType === 'ALL' || d.type === filterType;
		const matchRating = d.rating >= filterType;
		const matchName = d.name.toLowerCase().includes(searchName.toLowerCase());
		return matchType && matchRating && matchName;
	}) || [];

	const ExploreTab = () => (
		<div>
			<Card style={{ marginBottom: 16 }}>
				<Row gutter={[16, 16]}>
					<Col xs={24} sm={12} md={8}>
						<Input.Search placeholder="Tìm điểm đến..." allowClear onSearch={setSearchName} onChange={e => setSearchName(e.target.value)} />
					</Col>
					<Col xs={12} sm={6} md={4}>
						<Select value={filterType} onChange={setFilterType} style={{ width: '100%' }}>
							<Option value="ALL">Tất cả loại hình</Option>
							<Option value="Biển">Du lịch Biển</Option>
							<Option value="Núi">Khám phá Núi</Option>
							<Option value="Thành phố">City Tour</Option>
						</Select>
					</Col>
				</Row>
			</Card>

			{/* Grid Responsive: xs (mobile) 1 cột, sm (tablet) 2 cột, lg (desktop) 4 cột */}
			<Row gutter={[16, 16]}>
				{filteredDests.map(dest => (
					<Col xs={24} sm={12} md={8} lg={6} key={dest.id}>
						<Card
							hoverable
							cover={<img alt={dest.name} src={dest.image} style={{ height: 200, objectFit: 'cover' }} />}
							actions={[
								<Button type="link" onClick={() => {
									if(!selectedPlanId) return alert('Vui lòng chọn hoặc tạo Lịch trình ở tab Lịch trình trước!');
									const day = prompt('Bạn muốn thêm vào Ngày thứ mấy? (VD: 1, 2, 3)', '1');
									if (day) addDestToPlan(selectedPlanId, Number(day), dest.id);
								}}>
									<PlusOutlined /> Thêm vào Lịch trình
								</Button>
							]}
						>
							<Meta
								title={dest.name}
								description={
									<div>
										<Tag color={dest.type === 'Biển' ? 'blue' : dest.type === 'Núi' ? 'green' : 'orange'}>{dest.type}</Tag>
										<Rate disabled defaultValue={dest.rating} style={{ fontSize: 12 }} />
										<Paragraph ellipsis={{ rows: 2 }} style={{ marginTop: 8, fontSize: 13 }}>{dest.description}</Paragraph>
										<div style={{ fontSize: 12, color: 'gray' }}><ClockCircleOutlined /> Tham quan: {dest.visitTime} giờ</div>
									</div>
								}
							/>
						</Card>
					</Col>
				))}
			</Row>
		</div>
	);

	// --- TAB 2 & 3: LỊCH TRÌNH VÀ NGÂN SÁCH ---
	const PlannerTab = () => {
		const activePlan = plans?.find(p => p.id === selectedPlanId);

		// Tính toán ngân sách
		let totalFood = 0, totalAcc = 0, totalTrans = 0, totalTime = 0;
		activePlan?.days.forEach(day => {
			day.destIds.forEach(id => {
				const d = destinations?.find(x => x.id === id);
				if (d) {
					totalFood += d.costFood; totalAcc += d.costAcc; totalTrans += d.costTrans; totalTime += d.visitTime;
				}
			});
		});
		const totalCost = totalFood + totalAcc + totalTrans;
		const isOverBudget = totalCost > (activePlan?.targetBudget || 0);

		return (
			<Row gutter={[24, 24]}>
				<Col xs={24} md={8}>
					<Card title="Danh sách Lịch trình của bạn" extra={<Button type="primary" size="small" onClick={() => { formPlan.resetFields(); setModalPlan(true); }}>+ Tạo mới</Button>}>
						<List
							dataSource={plans}
							renderItem={item => (
								<List.Item
									actions={[<Popconfirm title="Xóa?" onConfirm={() => deletePlan(item.id)}><DeleteOutlined style={{color:'red'}}/></Popconfirm>]}
									style={{ background: selectedPlanId === item.id ? '#e6f7ff' : 'transparent', cursor: 'pointer', padding: '10px' }}
									onClick={() => setSelectedPlanId(item.id)}
								>
									<List.Item.Meta title={item.name} description={`Ngân sách: ${item.targetBudget.toLocaleString()}đ`} />
								</List.Item>
							)}
						/>
					</Card>
				</Col>

				<Col xs={24} md={16}>
					{!activePlan ? <Empty description="Chọn một lịch trình để bắt đầu lên kế hoạch" /> : (
						<div>
							{/* QUẢN LÝ NGÂN SÁCH (Phần 3 của yêu cầu) */}
							<Card title="Quản lý Ngân sách & Thời gian" style={{ marginBottom: 16 }}>
								{isOverBudget && <Alert message="CẢNH BÁO: Lịch trình đã vượt quá Ngân sách mục tiêu!" type="error" showIcon style={{ marginBottom: 16 }} />}
								<Row gutter={16} align="middle">
									<Col xs={24} sm={12}>
										<Statistic title="Tổng chi phí dự kiến" value={totalCost} suffix={`/ ${activePlan.targetBudget.toLocaleString()} VNĐ`} valueStyle={{ color: isOverBudget ? 'red' : 'green' }} />
										<Statistic title="Tổng thời gian tham quan" value={totalTime} suffix="Giờ" style={{ marginTop: 16 }} />
									</Col>
									<Col xs={24} sm={12}>
										<Text type="secondary">Phân bổ ngân sách:</Text>
										<div style={{ marginTop: 8 }}>
											<span style={{display: 'inline-block', width: 80}}>Ăn uống:</span>
											<Progress percent={totalCost===0 ? 0 : Math.round((totalFood/totalCost)*100)} strokeColor="#faad14" style={{ width: 'calc(100% - 90px)' }} />
										</div>
										<div>
											<span style={{display: 'inline-block', width: 80}}>Lưu trú:</span>
											<Progress percent={totalCost===0 ? 0 : Math.round((totalAcc/totalCost)*100)} strokeColor="#52c41a" style={{ width: 'calc(100% - 90px)' }} />
										</div>
										<div>
											<span style={{display: 'inline-block', width: 80}}>Di chuyển:</span>
											<Progress percent={totalCost===0 ? 0 : Math.round((totalTrans/totalCost)*100)} strokeColor="#1890ff" style={{ width: 'calc(100% - 90px)' }} />
										</div>
									</Col>
								</Row>
							</Card>

							{/* CHI TIẾT LỊCH TRÌNH */}
							<Card title="Chi tiết Lịch trình theo ngày">
								{activePlan.days.sort((a,b)=>a.day - b.day).map(day => (
									<div key={day.day} style={{ marginBottom: 16 }}>
										<Title level={5}>Ngày {day.day}</Title>
										<List
											bordered
											dataSource={day.destIds}
											renderItem={id => {
												const d = destinations?.find(x => x.id === id);
												if (!d) return <></>;
												return (
													<List.Item actions={[<Button danger size="small" onClick={() => removeDestFromPlan(activePlan.id, day.day, id)}>Xóa</Button>]}>
														<List.Item.Meta
															avatar={<Avatar src={d.image} shape="square" />}
															title={d.name}
															description={`Tham quan: ${d.visitTime}h | Chi phí: ${(d.costFood+d.costAcc+d.costTrans).toLocaleString()}đ`}
														/>
													</List.Item>
												)
											}}
										/>
									</div>
								))}
								{activePlan.days.length === 0 && <Text type="secondary">Lịch trình chưa có điểm đến nào. Hãy qua tab "Khám phá" để thêm.</Text>}
							</Card>
						</div>
					)}
				</Col>
			</Row>
		);
	};

	// --- TAB 4: ADMIN QUẢN TRỊ ---
	const AdminTab = () => {
		// Thống kê cơ bản cho Admin
		const totalDest = destinations?.length || 0;
		const totalPlans = plans?.length || 0;

		return (
			<div>
				<Row gutter={16} style={{ marginBottom: 16 }}>
					<Col span={12}><Card><Statistic title="Tổng số Điểm đến" value={totalDest} /></Card></Col>
					<Col span={12}><Card><Statistic title="Tổng số Lịch trình đã tạo" value={totalPlans} /></Card></Col>
				</Row>

				<Card title="Quản lý Điểm đến" extra={<Button type="primary" onClick={() => { formDest.resetFields(); setEditingDestId(null); setModalDest(true); }}>+ Thêm điểm đến</Button>}>
					<Table
						dataSource={destinations}
						rowKey="id"
						scroll={{ x: 800 }} // Hỗ trợ scroll ngang trên mobile
						columns={[
							{ title: 'Tên địa điểm', dataIndex: 'name', fixed: 'left', width: 150 },
							{ title: 'Loại', dataIndex: 'type', render: t => <Tag>{t}</Tag> },
							{ title: 'Thời gian (h)', dataIndex: 'visitTime' },
							{ title: 'Ăn uống', dataIndex: 'costFood', render: v => v.toLocaleString() },
							{ title: 'Lưu trú', dataIndex: 'costAcc', render: v => v.toLocaleString() },
							{ title: 'Di chuyển', dataIndex: 'costTrans', render: v => v.toLocaleString() },
							{ title: 'Thao tác', fixed: 'right', width: 120, render: (_, r) => (
									<Space>
										<Button size="small" onClick={() => { setEditingDestId(r.id); formDest.setFieldsValue(r); setModalDest(true); }}>Sửa</Button>
										<Popconfirm title="Xóa?" onConfirm={() => deleteDestination(r.id)}><Button size="small" danger>Xóa</Button></Popconfirm>
									</Space>
								)}
						]}
					/>
				</Card>
			</div>
		);
	};

	return (
		<PageContainer title="Ứng dụng Lập Kế Hoạch Du Lịch">
			<Tabs defaultActiveKey="1" type="card">
				<Tabs.TabPane tab={<span><EnvironmentOutlined /> Khám phá</span>} key="1"><ExploreTab /></Tabs.TabPane>
				<Tabs.TabPane tab={<span><WalletOutlined /> Lịch trình & Ngân sách</span>} key="2"><PlannerTab /></Tabs.TabPane>
				<Tabs.TabPane tab={<span><DashboardOutlined /> Quản trị Admin</span>} key="3"><AdminTab /></Tabs.TabPane>
			</Tabs>

			{/* MODAL: TẠO LỊCH TRÌNH */}
			<Modal title="Tạo Lịch trình mới" visible={modalPlan} onCancel={() => setModalPlan(false)} onOk={() => formPlan.submit()}>
				<Form form={formPlan} layout="vertical" onFinish={v => { savePlan(v); setModalPlan(false); }}>
					<Form.Item name="name" label="Tên chuyến đi" rules={[{ required: true }]}><Input placeholder="VD: Khám phá Tây Bắc 4N3Đ" /></Form.Item>
					<Form.Item name="targetBudget" label="Ngân sách tối đa (VNĐ)" rules={[{ required: true }]}><InputNumber style={{width: '100%'}} step={100000} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} /></Form.Item>
				</Form>
			</Modal>

			{/* MODAL: QUẢN LÝ ĐIỂM ĐẾN (ADMIN) */}
			<Modal title={editingDestId ? "Sửa điểm đến" : "Thêm điểm đến"} visible={modalDest} onCancel={() => setModalDest(false)} onOk={() => formDest.submit()} width={700}>
				<Form form={formDest} layout="vertical" onFinish={v => { saveDestination({...v, id: editingDestId}); setModalDest(false); }}>
					<Row gutter={16}>
						<Col span={16}><Form.Item name="name" label="Tên địa điểm" rules={[{ required: true }]}><Input /></Form.Item></Col>
						<Col span={8}><Form.Item name="type" label="Loại hình" rules={[{ required: true }]}><Select><Option value="Biển">Biển</Option><Option value="Núi">Núi</Option><Option value="Thành phố">Thành phố</Option></Select></Form.Item></Col>
						<Col span={24}><Form.Item name="image" label="Link hình ảnh (URL)" rules={[{ required: true }]}><Input placeholder="https://..." /></Form.Item></Col>
						<Col span={6}><Form.Item name="rating" label="Đánh giá (1-5)" rules={[{ required: true }]}><InputNumber min={1} max={5} step={0.1} style={{width:'100%'}}/></Form.Item></Col>
						<Col span={6}><Form.Item name="visitTime" label="Thời gian tham quan (h)" rules={[{ required: true }]}><InputNumber min={1} style={{width:'100%'}}/></Form.Item></Col>
						<Col span={24}><Divider orientation="left" plain>Định mức Chi phí (VNĐ)</Divider></Col>
						<Col span={8}><Form.Item name="costFood" label="Ăn uống" rules={[{ required: true }]}><InputNumber style={{width:'100%'}} step={50000}/></Form.Item></Col>
						<Col span={8}><Form.Item name="costAcc" label="Lưu trú" rules={[{ required: true }]}><InputNumber style={{width:'100%'}} step={50000}/></Form.Item></Col>
						<Col span={8}><Form.Item name="costTrans" label="Di chuyển" rules={[{ required: true }]}><InputNumber style={{width:'100%'}} step={50000}/></Form.Item></Col>
						<Col span={24}><Form.Item name="description" label="Mô tả chi tiết"><Input.TextArea rows={3}/></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyDuLichPage;
