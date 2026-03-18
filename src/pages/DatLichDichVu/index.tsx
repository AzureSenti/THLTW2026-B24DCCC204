import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Tabs, Table, Button, Space, Modal, Form, Input, Select,
	DatePicker, TimePicker, Popconfirm, Tag, Row, Col, Statistic,
	Rate, List, Avatar, InputNumber, Typography
} from 'antd';
import {
	PlusOutlined, UserOutlined, CalendarOutlined, StarOutlined,
	EditOutlined, DeleteOutlined
} from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Text } = Typography;

const DatLichDichVuPage: React.FC = () => {
	const model = useModel('datlichdichvu');
	const {
		services, staffs, appointments, reviews,
		bookAppointment, updateApptStatus, addReview, replyReview,
		saveService, deleteService, saveStaff, deleteStaff
	} = model || {};

	const [formAppt] = Form.useForm();
	const [formReview] = Form.useForm();
	const [formService] = Form.useForm();
	const [formStaff] = Form.useForm();

	const [modalAppt, setModalAppt] = useState(false);
	const [modalReview, setModalReview] = useState<any>(null);
	const [modalVisible, setModalVisible] = useState<{service: boolean, staff: boolean}>({service: false, staff: false});
	const [editingId, setEditingId] = useState<string | null>(null);

	const completedAppts = appointments?.filter(a => a.status === 'Hoàn thành') || [];
	const totalRevenue = completedAppts.reduce((sum, appt) => {
		const s = services?.find(srv => srv.id === appt.serviceId);
		return sum + (s?.price || 0);
	}, 0);

	const DashboardTab = () => (
		<div style={{ marginBottom: 24 }}>
			<Row gutter={16}>
				<Col span={8}>
					<Card>
						<Statistic
							title="Tổng lịch hẹn hôm nay"
							value={appointments?.filter(a => a.date === moment().format('YYYY-MM-DD')).length || 0}
							prefix={<CalendarOutlined />}
						/>
					</Card>
				</Col>
				<Col span={8}>
					<Card>
						<Statistic
							title="Doanh thu (Đã hoàn thành)"
							value={totalRevenue}
							formatter={v => v.toLocaleString()}
							suffix="VNĐ"
						/>
					</Card>
				</Col>
				<Col span={8}>
					<Card>
						<Statistic
							title="Nhân viên xuất sắc nhất"
							value={staffs?.sort((a, b) => b.rating - a.rating)[0]?.name || 'Chưa có dữ liệu'}
							prefix={<StarOutlined style={{ color: '#fadb14' }} />}
						/>
					</Card>
				</Col>
			</Row>
		</div>
	);

	const apptColumns = [
		{
			title: 'Khách hàng',
			dataIndex: 'customerName',
			render: (t: string, r: any) => <b>{t}<br/><span style={{fontSize: 12, fontWeight: 'normal'}}>{r.phone}</span></b>
		},
		{
			title: 'Dịch vụ',
			dataIndex: 'serviceId',
			render: (id: string) => services?.find(s => s.id === id)?.name
		},
		{
			title: 'Nhân viên',
			dataIndex: 'staffId',
			render: (id: string) => staffs?.find(s => s.id === id)?.name
		},
		{
			title: 'Thời gian',
			render: (_: any, r: any) => <span>{moment(r.date).format('DD/MM/YYYY')} <br/> <Tag color="blue">{r.startTime} - {r.endTime}</Tag></span>
		},
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			render: (status: string, r: any) => (
				<Select
					value={status}
					style={{ width: 130 }}
					onChange={(val) => updateApptStatus(r.id, val)}
					bordered={false}
					className={`status-${status === 'Hủy' ? 'error' : 'success'}`}
				>
					<Option value="Chờ duyệt">Chờ duyệt</Option>
					<Option value="Xác nhận">Xác nhận</Option>
					<Option value="Hoàn thành">Hoàn thành</Option>
					<Option value="Hủy">Hủy</Option>
				</Select>
			)
		},
		{
			title: 'Đánh giá',
			align: 'center' as const,
			render: (_: any, r: any) => {
				if (r.status !== 'Hoàn thành') return <Text type="secondary">Chưa HT</Text>;
				const isReviewed = reviews?.find(rev => rev.appointmentId === r.id);
				if (isReviewed) return <Tag color="gold"><StarOutlined/> Đã ĐG</Tag>;
				return <Button size="small" type="dashed" onClick={() => setModalReview(r)}>Đánh giá</Button>;
			}
		}
	];

	const serviceColumns = [
		{ title: 'Tên dịch vụ', dataIndex: 'name', render: (t: string) => <b>{t}</b> },
		{ title: 'Mức giá', dataIndex: 'price', render: (v: number) => `${v?.toLocaleString()} VNĐ` },
		{ title: 'Thời gian thực hiện', dataIndex: 'duration', render: (v: number) => `${v} phút` },
		{
			title: 'Thao tác', align: 'center' as const, width: 150,
			render: (_: any, r: any) => (
				<Space>
					<Button size="small" icon={<EditOutlined />} onClick={() => {
						setEditingId(r.id);
						formService.setFieldsValue(r);
						setModalVisible(v => ({...v, service: true}));
					}} />
					<Popconfirm title="Xóa dịch vụ này?" onConfirm={() => deleteService(r.id)}>
						<Button size="small" danger icon={<DeleteOutlined />} />
					</Popconfirm>
				</Space>
			)
		}
	];

	const staffColumns = [
		{ title: 'Tên nhân viên', dataIndex: 'name', render: (t: string) => <b>{t}</b> },
		{ title: 'Giờ làm việc', render: (_: any, r: any) => <Tag color="cyan">{r.workStart} - {r.workEnd}</Tag> },
		{ title: 'Giới hạn khách/ngày', dataIndex: 'maxCustomers', align: 'center' as const },
		{ title: 'Đánh giá', dataIndex: 'rating', render: (v: number) => <><StarOutlined style={{color: '#fadb14'}}/> {v}</> },
		{
			title: 'Thao tác', align: 'center' as const, width: 150,
			render: (_: any, r: any) => (
				<Space>
					<Button size="small" icon={<EditOutlined />} onClick={() => {
						setEditingId(r.id);
						formStaff.setFieldsValue({
							...r,
							workStart: moment(r.workStart, 'HH:mm'),
							workEnd: moment(r.workEnd, 'HH:mm')
						});
						setModalVisible(v => ({...v, staff: true}));
					}} />
					<Popconfirm title="Xóa nhân viên này?" onConfirm={() => deleteStaff(r.id)}>
						<Button size="small" danger icon={<DeleteOutlined />} />
					</Popconfirm>
				</Space>
			)
		}
	];

	const ReviewTab = () => (
		<List
			itemLayout="vertical"
			dataSource={reviews}
			renderItem={item => (
				<List.Item>
					<List.Item.Meta
						avatar={<Avatar icon={<UserOutlined />} />}
						title={<span>{item.customerName} <Rate disabled defaultValue={item.rating} style={{ fontSize: 14, marginLeft: 10 }} /></span>}
						description={<span>Nhân viên phục vụ: <b>{staffs?.find(s => s.id === item.staffId)?.name}</b></span>}
					/>
					<div style={{ marginLeft: 48 }}>
						<p><i>{item.comment}</i></p>
						{item.reply ? (
							<div style={{ background: '#f5f5f5', padding: '10px', borderRadius: 5, marginTop: 10 }}>
								<b>Phản hồi từ cửa hàng:</b> {item.reply}
							</div>
						) : (
							<Button size="small" onClick={() => {
								const reply = prompt('Nhập phản hồi của bạn tới khách hàng:');
								if(reply) replyReview(item.id, reply);
							}}>Phản hồi khách hàng</Button>
						)}
					</div>
				</List.Item>
			)}
		/>
	);

	return (
		<PageContainer title="Quản lý Đặt Lịch & Dịch vụ">
			<Card>
				<DashboardTab />

				<Tabs defaultActiveKey="1" type="card">

					<Tabs.TabPane tab="Quản lý Lịch hẹn" key="1">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => { formAppt.resetFields(); setModalAppt(true); }}>
								Tạo lịch hẹn mới
							</Button>
						</div>
						<Table dataSource={appointments} columns={apptColumns} rowKey="id" />
					</Tabs.TabPane>

					<Tabs.TabPane tab="Cấu hình Dịch vụ" key="2">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => {
								formService.resetFields(); setEditingId(null); setModalVisible(v => ({...v, service: true}));
							}}>Thêm dịch vụ mới</Button>
						</div>
						<Table dataSource={services} columns={serviceColumns} rowKey="id" />
					</Tabs.TabPane>

					<Tabs.TabPane tab="Quản lý Nhân viên" key="3">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => {
								formStaff.resetFields(); setEditingId(null); setModalVisible(v => ({...v, staff: true}));
							}}>Thêm nhân viên mới</Button>
						</div>
						<Table dataSource={staffs} columns={staffColumns} rowKey="id" />
					</Tabs.TabPane>

					<Tabs.TabPane tab="Phản hồi & Đánh giá" key="4">
						<ReviewTab />
					</Tabs.TabPane>

				</Tabs>
			</Card>


			<Modal title="Đặt lịch hẹn" visible={modalAppt} onCancel={() => setModalAppt(false)} onOk={() => formAppt.submit()} width={600}>
				<Form form={formAppt} layout="vertical" onFinish={(vals) => {
					const success = bookAppointment({
						...vals,
						date: vals.date.format('YYYY-MM-DD'),
						startTime: vals.startTime.format('HH:mm')
					});
					if (success) setModalAppt(false);
				}}>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="customerName" label="Tên khách hàng" rules={[{required: true}]}><Input placeholder="Nhập tên khách..."/></Form.Item></Col>
						<Col span={12}><Form.Item name="phone" label="Số điện thoại" rules={[{required: true}]}><Input placeholder="Nhập SĐT..."/></Form.Item></Col>
						<Col span={24}>
							<Form.Item name="serviceId" label="Dịch vụ" rules={[{required: true}]}>
								<Select placeholder="Chọn dịch vụ">{services?.map(s => <Option key={s.id} value={s.id}>{s.name} - Giá: {s.price.toLocaleString()}đ (Thời gian: {s.duration} phút)</Option>)}</Select>
							</Form.Item>
						</Col>
						<Col span={24}>
							<Form.Item name="staffId" label="Nhân viên phục vụ" rules={[{required: true}]}>
								<Select placeholder="Chọn nhân viên">{staffs?.map(s => <Option key={s.id} value={s.id}>{s.name} (Giờ làm việc: {s.workStart} - {s.workEnd})</Option>)}</Select>
							</Form.Item>
						</Col>
						<Col span={12}><Form.Item name="date" label="Ngày hẹn" rules={[{required: true}]}><DatePicker style={{width: '100%'}} format="DD/MM/YYYY" /></Form.Item></Col>
						<Col span={12}><Form.Item name="startTime" label="Giờ bắt đầu" rules={[{required: true}]}><TimePicker format="HH:mm" style={{width: '100%'}} minuteStep={15} /></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			<Modal title={editingId ? "Sửa thông tin dịch vụ" : "Thêm dịch vụ mới"} visible={modalVisible.service}
						 onCancel={() => setModalVisible(v => ({...v, service: false}))} onOk={() => formService.submit()}>
				<Form form={formService} layout="vertical" onFinish={(vals) => {
					saveService({ ...vals, id: editingId });
					setModalVisible(v => ({...v, service: false}));
				}}>
					<Form.Item name="name" label="Tên dịch vụ" rules={[{ required: true }]}><Input placeholder="VD: Cắt tóc nam tiêu chuẩn" /></Form.Item>
					<Row gutter={16}>
						<Col span={12}>
							<Form.Item name="price" label="Mức giá (VNĐ)" rules={[{ required: true }]}>
								<InputNumber style={{width: '100%'}} step={10000} formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} placeholder="VD: 100,000" />
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name="duration" label="Thời gian thực hiện (Phút)" rules={[{ required: true }]}>
								<InputNumber min={5} style={{width: '100%'}} placeholder="VD: 30" />
							</Form.Item>
						</Col>
					</Row>
				</Form>
			</Modal>

			<Modal title={editingId ? "Sửa thông tin nhân viên" : "Thêm nhân viên mới"} visible={modalVisible.staff}
						 onCancel={() => setModalVisible(v => ({...v, staff: false}))} onOk={() => formStaff.submit()}>
				<Form form={formStaff} layout="vertical" onFinish={(vals) => {
					saveStaff({
						...vals,
						id: editingId,
						workStart: vals.workStart.format('HH:mm'),
						workEnd: vals.workEnd.format('HH:mm')
					});
					setModalVisible(v => ({...v, staff: false}));
				}}>
					<Form.Item name="name" label="Tên nhân viên (và Chuyên môn)" rules={[{ required: true }]}><Input placeholder="VD: Nguyễn Văn A (Stylist)" /></Form.Item>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="workStart" label="Giờ bắt đầu làm việc" rules={[{ required: true }]}><TimePicker format="HH:mm" style={{width: '100%'}} minuteStep={15} /></Form.Item></Col>
						<Col span={12}><Form.Item name="workEnd" label="Giờ kết thúc ca làm" rules={[{ required: true }]}><TimePicker format="HH:mm" style={{width: '100%'}} minuteStep={15} /></Form.Item></Col>
						<Col span={24}>
							<Form.Item name="maxCustomers" label="Giới hạn phục vụ tối đa (Số khách / Ngày)" rules={[{ required: true }]}>
								<InputNumber min={1} style={{width: '100%'}} placeholder="VD: 10" />
							</Form.Item>
						</Col>
					</Row>
				</Form>
			</Modal>

			<Modal title="Đánh giá chất lượng dịch vụ" visible={!!modalReview} onCancel={() => setModalReview(null)} onOk={() => formReview.submit()} okText="Gửi đánh giá">
				<Form form={formReview} layout="vertical" onFinish={(vals) => {
					addReview({
						appointmentId: modalReview.id,
						staffId: modalReview.staffId,
						customerName: modalReview.customerName,
						...vals
					});
					setModalReview(null);
					formReview.resetFields();
				}}>
					<div style={{ padding: '10px 15px', background: '#e6f7ff', borderRadius: 8, marginBottom: 16 }}>
						<Text>Khách hàng: <b>{modalReview?.customerName}</b></Text><br/>
						<Text>Đánh giá nhân viên: <b>{staffs?.find(s => s.id === modalReview?.staffId)?.name}</b></Text>
					</div>
					<Form.Item name="rating" label="Mức độ hài lòng" rules={[{required: true}]}><Rate style={{ fontSize: 24 }} /></Form.Item>
					<Form.Item name="comment" label="Nhận xét chi tiết" rules={[{required: true}]}><Input.TextArea rows={4} placeholder="Xin hãy chia sẻ trải nghiệm của bạn..."/></Form.Item>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default DatLichDichVuPage;
