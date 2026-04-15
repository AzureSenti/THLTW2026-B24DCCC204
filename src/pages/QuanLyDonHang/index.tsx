import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Table, Button, Space, Modal, Form, Input, Select,
	DatePicker, Popconfirm, Tag, Row, Col, InputNumber, Typography, Tooltip
} from 'antd';
import { PlusOutlined, EditOutlined, StopOutlined, DeleteOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Title, Text } = Typography;

const QuanLyDonHangPage: React.FC = () => {
	const { orders, customers, products, saveOrder, cancelOrder } = useModel('quanlydonhang') || {};

	const [form] = Form.useForm();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isEditMode, setIsEditMode] = useState(false);

	// States tìm kiếm & lọc
	const [searchText, setSearchText] = useState('');
	const [statusFilter, setStatusFilter] = useState<string>('ALL');

	// --- XỬ LÝ DỮ LIỆU BẢNG (TÌM KIẾM & LỌC) ---
	const filteredOrders = orders?.filter(o => {
		const customerName = customers?.find(c => c.id === o.customerId)?.name || '';
		const matchSearch = o.id.toLowerCase().includes(searchText.toLowerCase()) ||
			customerName.toLowerCase().includes(searchText.toLowerCase());
		const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
		return matchSearch && matchStatus;
	}) || [];

	// --- MÀU SẮC TRẠNG THÁI ---
	const getStatusTag = (status: string) => {
		switch (status) {
			case 'Chờ xác nhận': return <Tag color="warning">{status}</Tag>;
			case 'Đang giao': return <Tag color="processing">{status}</Tag>;
			case 'Hoàn thành': return <Tag color="success">{status}</Tag>;
			case 'Hủy': return <Tag color="error">{status}</Tag>;
			default: return <Tag>{status}</Tag>;
		}
	};

	// --- CẤU HÌNH CỘT ---
	const columns = [
		{ title: 'Mã ĐH', dataIndex: 'id', render: (t: string) => <b>{t}</b> },
		{
			title: 'Khách hàng', dataIndex: 'customerId',
			render: (id: string) => customers?.find(c => c.id === id)?.name || id
		},
		{
			title: 'Ngày đặt', dataIndex: 'orderDate',
			render: (d: string) => moment(d).format('DD/MM/YYYY'),
			sorter: (a: any, b: any) => moment(a.orderDate).unix() - moment(b.orderDate).unix()
		},
		{
			title: 'Tổng tiền', dataIndex: 'totalAmount',
			render: (v: number) => <Text strong style={{ color: '#1890ff' }}>{v?.toLocaleString()} đ</Text>,
			sorter: (a: any, b: any) => a.totalAmount - b.totalAmount
		},
		{ title: 'Trạng thái', dataIndex: 'status', render: getStatusTag },
		{
			title: 'Thao tác', align: 'center' as const, width: 150,
			render: (_: any, record: any) => (
				<Space>
					<Tooltip title="Chỉnh sửa">
						<Button size="small" type="primary" ghost icon={<EditOutlined />} onClick={() => {
							setIsEditMode(true);
							form.setFieldsValue({ ...record, orderDate: moment(record.orderDate) });
							setIsModalOpen(true);
						}} />
					</Tooltip>
					{record.status === 'Chờ xác nhận' ? (
						<Popconfirm title="Bạn có chắc chắn muốn hủy đơn hàng này?" onConfirm={() => cancelOrder(record.id)} okText="Có, hủy đơn" cancelText="Không">
							<Button size="small" danger icon={<StopOutlined />}>Hủy</Button>
						</Popconfirm>
					) : (
						<Tooltip title="Chỉ được hủy khi Chờ xác nhận">
							<Button size="small" disabled icon={<StopOutlined />}>Hủy</Button>
						</Tooltip>
					)}
				</Space>
			)
		}
	];

	// --- XỬ LÝ SUBMIT FORM ---
	const handleFinish = (values: any) => {
		// Tự động tính toán lại tổng tiền từ server side (tránh bị thay đổi ở client)
		const totalAmount = values.items.reduce((sum: number, item: any) => {
			const price = products?.find(p => p.id === item.productId)?.price || 0;
			return sum + (item.quantity * price);
		}, 0);

		const orderData = {
			...values,
			orderDate: values.orderDate.format('YYYY-MM-DD'),
			totalAmount
		};

		if (saveOrder(orderData, isEditMode)) {
			setIsModalOpen(false);
			form.resetFields();
		}
	};

	return (
		<PageContainer title="Quản lý Đơn hàng">
			<Card>
				{/* THANH TÌM KIẾM & LỌC */}
				<Row gutter={16} style={{ marginBottom: 16 }}>
					<Col span={8}>
						<Input.Search placeholder="Tìm theo Mã đơn hoặc Tên khách hàng..." allowClear onChange={e => setSearchText(e.target.value)} />
					</Col>
					<Col span={6}>
						<Select value={statusFilter} onChange={setStatusFilter} style={{ width: '100%' }}>
							<Option value="ALL">Tất cả trạng thái</Option>
							<Option value="Chờ xác nhận">Chờ xác nhận</Option>
							<Option value="Đang giao">Đang giao</Option>
							<Option value="Hoàn thành">Hoàn thành</Option>
							<Option value="Hủy">Đã Hủy</Option>
						</Select>
					</Col>
					<Col span={10} style={{ textAlign: 'right' }}>
						<Button type="primary" icon={<PlusOutlined />} onClick={() => {
							setIsEditMode(false); form.resetFields(); setIsModalOpen(true);
						}}>
							Thêm Đơn hàng
						</Button>
					</Col>
				</Row>

				<Table dataSource={filteredOrders} columns={columns} rowKey="id" pagination={{ pageSize: 10 }} />
			</Card>

			{/* --- MODAL FORM --- */}
			<Modal
				title={isEditMode ? "Chỉnh sửa đơn hàng" : "Tạo đơn hàng mới"}
				visible={isModalOpen}
				onCancel={() => setIsModalOpen(false)}
				onOk={() => form.submit()}
				width={800}
				destroyOnClose
			>
				<Form form={form} layout="vertical" onFinish={handleFinish} initialValues={{ status: 'Chờ xác nhận', items: [{}] }}>
					<Row gutter={16}>
						<Col span={8}>
							<Form.Item
								name="id" label="Mã đơn hàng"
								rules={[
									{ required: true, message: 'Bắt buộc nhập!' },
									// Custom Validation: Không được trùng mã
									({ getFieldValue }) => ({
										validator(_, value) {
											if (!value || isEditMode) return Promise.resolve();
											if (orders?.some(o => o.id === value)) return Promise.reject(new Error('Mã đơn hàng đã tồn tại!'));
											return Promise.resolve();
										},
									})
								]}
							>
								<Input disabled={isEditMode} placeholder="VD: DH001" />
							</Form.Item>
						</Col>
						<Col span={16}>
							<Form.Item name="customerId" label="Khách hàng" rules={[{ required: true, message: 'Chọn khách hàng!' }]}>
								<Select placeholder="-- Chọn khách hàng --" showSearch optionFilterProp="children">
									{customers?.map(c => <Option key={c.id} value={c.id}>{c.name} ({c.phone})</Option>)}
								</Select>
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name="orderDate" label="Ngày đặt hàng" rules={[{ required: true, message: 'Chọn ngày!' }]}>
								<DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
								<Select>
									<Option value="Chờ xác nhận">Chờ xác nhận</Option>
									<Option value="Đang giao">Đang giao</Option>
									<Option value="Hoàn thành">Hoàn thành</Option>
									<Option value="Hủy">Hủy</Option>
								</Select>
							</Form.Item>
						</Col>
					</Row>

					<Card size="small" title="Danh sách Sản phẩm" style={{ background: '#fafafa', marginBottom: 16 }}>
						{/* SỬ DỤNG FORM.LIST CHO PHÉP THÊM NHIỀU SẢN PHẨM */}
						<Form.List name="items">
							{(fields, { add, remove }) => (
								<>
									{fields.map(({ key, name, ...restField }) => (
										<Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
											<Form.Item {...restField} name={[name, 'productId']} rules={[{ required: true, message: 'Chọn SP!' }]}>
												<Select placeholder="Chọn sản phẩm" style={{ width: 350 }} showSearch optionFilterProp="children">
													{products?.map(p => <Option key={p.id} value={p.id}>{p.name} - {p.price.toLocaleString()}đ</Option>)}
												</Select>
											</Form.Item>
											<Form.Item {...restField} name={[name, 'quantity']} rules={[{ required: true, message: 'Nhập SL!' }]}>
												<InputNumber placeholder="Số lượng" min={1} style={{ width: 120 }} />
											</Form.Item>
											{fields.length > 1 && <DeleteOutlined onClick={() => remove(name)} style={{ color: 'red', cursor: 'pointer' }} />}
										</Space>
									))}
									<Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>Thêm sản phẩm</Button>
								</>
							)}
						</Form.List>
					</Card>

					{/* TÍNH TỔNG TIỀN TỰ ĐỘNG (Sử dụng Form.Item shouldUpdate) */}
					<Form.Item shouldUpdate>
						{() => {
							const items = form.getFieldValue('items') || [];
							const total = items.reduce((sum: number, item: any) => {
									if (!item) return sum;

								const price = products?.find(p => p.id === item.productId)?.price || 0;
								return sum + (item.quantity || 0) * price;
							}, 0);
							return (
								<div style={{ textAlign: 'right', background: '#e6f7ff', padding: '10px 20px', borderRadius: 5 }}>
									<Text>Tổng thanh toán: </Text>
									<Title level={3} style={{ color: '#1890ff', margin: 0 }}>{total.toLocaleString()} VNĐ</Title>
								</div>
							);
						}}
					</Form.Item>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyDonHangPage;
