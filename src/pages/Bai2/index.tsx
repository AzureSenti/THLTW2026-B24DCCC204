import React, { useState, useMemo } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Table, Card, Tabs, Statistic, Row, Col, Tag, Button,
	Input, Form, Modal, Select, InputNumber, DatePicker,
	Space, Popconfirm, Slider, Badge, Descriptions, List
} from 'antd';
import {
	ShoppingOutlined, UserOutlined, AppstoreOutlined,
	PlusOutlined, SearchOutlined, EyeOutlined
} from '@ant-design/icons';
import { useModel } from 'umi';
import type { Moment } from 'moment';
import moment from 'moment';

const { Option } = Select;
const { RangePicker } = DatePicker;

// --- COMPONENT 1: DASHBOARD ---
const DashboardTab = ({ products, orders }: { products: any[], orders: any[] }) => {
	const totalRevenue = orders
		.filter(o => o.status === 'Hoàn thành')
		.reduce((sum, o) => sum + o.totalAmount, 0);

	const inventoryValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);

	const statusCount = {
		pending: orders.filter(o => o.status === 'Chờ xử lý').length,
		shipping: orders.filter(o => o.status === 'Đang giao').length,
		completed: orders.filter(o => o.status === 'Hoàn thành').length,
		cancelled: orders.filter(o => o.status === 'Đã hủy').length,
	};

	return (
		<div style={{ marginBottom: 20 }}>
			<Row gutter={16}>
				<Col span={6}>
					<Card>
						<Statistic title="Tổng sản phẩm" value={products.length} prefix={<AppstoreOutlined />} />
					</Card>
				</Col>
				<Col span={6}>
					<Card>
						<Statistic
							title="Giá trị tồn kho"
							value={inventoryValue}
							precision={0}
							formatter={val => val.toLocaleString('vi-VN')}
							suffix="₫"
						/>
					</Card>
				</Col>
				<Col span={6}>
					<Card>
						<Statistic title="Tổng đơn hàng" value={orders.length} prefix={<ShoppingOutlined />} />
					</Card>
				</Col>
				<Col span={6}>
					<Card>
						<Statistic
							title="Doanh thu thực tế"
							value={totalRevenue}
							precision={0}
							formatter={val => val.toLocaleString('vi-VN')}
							valueStyle={{ color: '#3f8600' }}
							suffix="₫"
						/>
					</Card>
				</Col>
			</Row>
			<Row gutter={16} style={{ marginTop: 16 }}>
				<Col span={24}>
					<Card title="Trạng thái đơn hàng">
						<Space size="large">
							<Badge status="warning" text={`Chờ xử lý: ${statusCount.pending}`} />
							<Badge status="processing" text={`Đang giao: ${statusCount.shipping}`} />
							<Badge status="success" text={`Hoàn thành: ${statusCount.completed}`} />
							<Badge status="error" text={`Đã hủy: ${statusCount.cancelled}`} />
						</Space>
					</Card>
				</Col>
			</Row>
		</div>
	);
};

// --- COMPONENT 2: QUẢN LÝ SẢN PHẨM ---
const ProductTab = ({ products, saveProduct }: any) => {
	const [form] = Form.useForm();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingProd, setEditingProd] = useState<any>(null);

	// Filter States
	const [searchText, setSearchText] = useState('');
	const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
	const [priceRange, setPriceRange] = useState<[number, number]>([0, 100000000]);

	// Derived Data (Lọc)
	const filteredData = products.filter((item: any) => {
		const matchName = item.name.toLowerCase().includes(searchText.toLowerCase());
		const matchCat = categoryFilter ? item.category === categoryFilter : true;
		const matchPrice = item.price >= priceRange[0] && item.price <= priceRange[1];
		return matchName && matchCat && matchPrice;
	});

	// Unique Categories cho Filter
	const categories = [...new Set(products.map((p: any) => p.category))];

	const handleEdit = (record: any) => {
		setEditingProd(record);
		form.setFieldsValue(record);
		setIsModalOpen(true);
	};

	const columns = [
		{ title: 'STT', render: (_: any, __: any, idx: number) => idx + 1, width: 60 },
		{
			title: 'Tên sản phẩm', dataIndex: 'name', sorter: (a: any, b: any) => a.name.localeCompare(b.name)
		},
		{ title: 'Danh mục', dataIndex: 'category' },
		{
			title: 'Giá', dataIndex: 'price',
			render: (v: number) => v.toLocaleString('vi-VN'),
			sorter: (a: any, b: any) => a.price - b.price
		},
		{
			title: 'Tồn kho', dataIndex: 'quantity',
			sorter: (a: any, b: any) => a.quantity - b.quantity
		},
		{
			title: 'Trạng thái',
			key: 'status',
			render: (_: any, record: any) => {
				let color = 'green';
				let text = 'Còn hàng';
				if (record.quantity === 0) { color = 'red'; text = 'Hết hàng'; }
				else if (record.quantity <= 10) { color = 'orange'; text = 'Sắp hết'; }
				return <Tag color={color}>{text}</Tag>;
			}
		},
		{
			title: 'Thao tác',
			render: (_: any, record: any) => (
				<Button size="small" icon={<UserOutlined />} onClick={() => handleEdit(record)}>Sửa</Button>
			)
		}
	];

	return (
		<div>
			<Card style={{ marginBottom: 16 }}>
				<Row gutter={16}>
					<Col span={8}>
						<Input placeholder="Tìm tên sản phẩm..." prefix={<SearchOutlined/>} onChange={e => setSearchText(e.target.value)} />
					</Col>
					<Col span={6}>
						<Select style={{ width: '100%' }} placeholder="Chọn danh mục" allowClear onChange={setCategoryFilter}>
							{categories.map((c: any) => <Option key={c} value={c}>{c}</Option>)}
						</Select>
					</Col>
					<Col span={10}>
						<span>Khoảng giá: </span>
						<Slider range defaultValue={[0, 100000000]} max={100000000} step={1000000} onChange={(val: any) => setPriceRange(val)} />
					</Col>
				</Row>
			</Card>

			<Table
				dataSource={filteredData}
				columns={columns}
				rowKey="id"
				pagination={{ pageSize: 5 }}
			/>

			<Modal
				title="Sửa sản phẩm"
				visible={isModalOpen}
				onCancel={() => setIsModalOpen(false)}
				onOk={() => form.submit()}
			>
				<Form form={form} layout="vertical" onFinish={(vals) => {
					saveProduct({ ...editingProd, ...vals });
					setIsModalOpen(false);
				}}>
					<Form.Item label="Tên sản phẩm" name="name" rules={[{ required: true }]}><Input /></Form.Item>
					<Form.Item label="Giá" name="price" rules={[{ required: true }]}><InputNumber style={{width: '100%'}} /></Form.Item>
					<Form.Item label="Số lượng" name="quantity" rules={[{ required: true }]}><InputNumber style={{width: '100%'}} /></Form.Item>
				</Form>
			</Modal>
		</div>
	);
};

// --- COMPONENT 3: QUẢN LÝ ĐƠN HÀNG ---
const OrderTab = ({ orders, products, createOrder, updateOrderStatus }: any) => {
	const [form] = Form.useForm();
	const [isModalCreateOpen, setIsModalCreateOpen] = useState(false);
	const [viewOrder, setViewOrder] = useState<any>(null); // Để xem chi tiết

	// Filters
	const [searchOrder, setSearchOrder] = useState('');
	const [statusFilter, setStatusFilter] = useState<string | null>(null);
	const [dateRange, setDateRange] = useState<any>(null);

	const filteredOrders = orders.filter((o: any) => {
		const matchText = o.customerName.toLowerCase().includes(searchOrder.toLowerCase()) || o.id.toLowerCase().includes(searchOrder.toLowerCase());
		const matchStatus = statusFilter ? o.status === statusFilter : true;
		let matchDate = true;
		if (dateRange) {
			const orderDate = moment(o.createdAt);
			matchDate = orderDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
		}
		return matchText && matchStatus && matchDate;
	});

	const columns = [
		{ title: 'Mã ĐH', dataIndex: 'id' },
		{ title: 'Khách hàng', dataIndex: 'customerName' },
		{ title: 'SL SP', render: (_:any, r:any) => r.products.length, align: 'center' as const },
		{ title: 'Tổng tiền', dataIndex: 'totalAmount', render: (v:number) => v.toLocaleString('vi-VN'), sorter: (a:any, b:any) => a.totalAmount - b.totalAmount },
		{
			title: 'Trạng thái', dataIndex: 'status',
			render: (status: string, record: any) => (
				<Select
					value={status}
					style={{ width: 130 }}
					onChange={(val) => updateOrderStatus(record.id, val)}
					bordered={false}
					className={`status-tag-${status}`} // Bạn có thể thêm CSS cho màu
				>
					<Option value="Chờ xử lý">Chờ xử lý</Option>
					<Option value="Đang giao">Đang giao</Option>
					<Option value="Hoàn thành">Hoàn thành</Option>
					<Option value="Đã hủy">Đã hủy</Option>
				</Select>
			)
		},
		{ title: 'Ngày tạo', dataIndex: 'createdAt', sorter: (a:any, b:any) => moment(a.createdAt).unix() - moment(b.createdAt).unix() },
		{
			title: 'Thao tác',
			render: (_: any, record: any) => (
				<Button icon={<EyeOutlined />} onClick={() => setViewOrder(record)} />
			)
		}
	];

	const handleFinishCreate = (values: any) => {
		createOrder(values);
		setIsModalCreateOpen(false);
		form.resetFields();
	}

	return (
		<div>
			<Card style={{ marginBottom: 16 }}>
				<Row gutter={16}>
					<Col span={6}><Input placeholder="Tìm tên KH, Mã ĐH..." prefix={<SearchOutlined/>} onChange={e => setSearchOrder(e.target.value)} /></Col>
					<Col span={5}>
						<Select placeholder="Trạng thái" style={{width: '100%'}} allowClear onChange={setStatusFilter}>
							<Option value="Chờ xử lý">Chờ xử lý</Option>
							<Option value="Đang giao">Đang giao</Option>
							<Option value="Hoàn thành">Hoàn thành</Option>
							<Option value="Đã hủy">Đã hủy</Option>
						</Select>
					</Col>
					<Col span={8}>
						<RangePicker onChange={(dates) => setDateRange(dates)} />
					</Col>
					<Col span={5} style={{textAlign: 'right'}}>
						<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalCreateOpen(true)}>Tạo đơn hàng</Button>
					</Col>
				</Row>
			</Card>

			<Table dataSource={filteredOrders} columns={columns} rowKey="id" />

			{/* MODAL TẠO ĐƠN */}
			<Modal title="Tạo đơn hàng mới" visible={isModalCreateOpen} onCancel={() => setIsModalCreateOpen(false)} onOk={() => form.submit()} width={700}>
				<Form form={form} layout="vertical" onFinish={handleFinishCreate}>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="customerName" label="Tên khách hàng" rules={[{required: true}]}><Input/></Form.Item></Col>
						<Col span={12}><Form.Item name="phone" label="Số điện thoại" rules={[{required: true, pattern: /^0\d{9,10}$/, message: 'SĐT không hợp lệ'}]}><Input/></Form.Item></Col>
						<Col span={24}><Form.Item name="address" label="Địa chỉ" rules={[{required: true}]}><Input/></Form.Item></Col>
					</Row>
					<Form.List name="items">
						{(fields, { add, remove }) => (
							<>
								{fields.map(({ key, name, ...restField }) => (
									<Row key={key} gutter={8} align="middle" style={{marginBottom: 8}}>
										<Col span={14}>
											<Form.Item {...restField} name={[name, 'productId']} rules={[{ required: true, message: 'Chọn SP' }]} style={{margin: 0}}>
												<Select placeholder="Chọn sản phẩm" showSearch optionFilterProp="label">
													{products.map((p: any) => (
														<Option key={p.id} value={p.id} label={p.name} disabled={p.quantity <= 0}>
															{p.name} - Giá: {p.price.toLocaleString()} (Kho: {p.quantity})
														</Option>
													))}
												</Select>
											</Form.Item>
										</Col>
										<Col span={8}>
											<Form.Item
												{...restField}
												name={[name, 'quantity']}
												rules={[
													{ required: true, message: 'Nhập SL' },
													({ getFieldValue }) => ({
														validator(_, value) {
															const itemId = getFieldValue(['items', name, 'productId']);
															const product = products.find((p:any) => p.id === itemId);
															if (!value || !product || value <= product.quantity) {
																return Promise.resolve();
															}
															return Promise.reject(new Error(`Quá kho (${product.quantity})`));
														},
													}),
												]}
												style={{margin: 0}}
											>
												<InputNumber placeholder="SL" min={1} style={{width: '100%'}}/>
											</Form.Item>
										</Col>
										<Col span={2}><Button danger icon={<DeleteOutlined />} onClick={() => remove(name)} /></Col>
									</Row>
								))}
								<Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>Thêm sản phẩm</Button>
							</>
						)}
					</Form.List>
				</Form>
			</Modal>

			{/* MODAL CHI TIẾT */}
			<Modal title="Chi tiết đơn hàng" visible={!!viewOrder} onCancel={() => setViewOrder(null)} footer={null}>
				{viewOrder && (
					<>
						<Descriptions column={1} bordered size="small">
							<Descriptions.Item label="Khách hàng">{viewOrder.customerName} - {viewOrder.phone}</Descriptions.Item>
							<Descriptions.Item label="Địa chỉ">{viewOrder.address}</Descriptions.Item>
							<Descriptions.Item label="Ngày tạo">{viewOrder.createdAt}</Descriptions.Item>
							<Descriptions.Item label="Trạng thái"><Tag>{viewOrder.status}</Tag></Descriptions.Item>
						</Descriptions>
						<List
							header={<b>Danh sách sản phẩm</b>}
							dataSource={viewOrder.products}
							renderItem={(item: any) => (
								<List.Item>
									<List.Item.Meta title={item.productName} description={`SL: ${item.quantity} x ${item.price.toLocaleString()}đ`} />
									<div>{(item.quantity * item.price).toLocaleString()}đ</div>
								</List.Item>
							)}
						/>
						<div style={{textAlign: 'right', marginTop: 10, fontSize: 16, fontWeight: 'bold'}}>
							Tổng cộng: {viewOrder.totalAmount.toLocaleString()}đ
						</div>
					</>
				)}
			</Modal>
		</div>
	);
};
import { DeleteOutlined } from '@ant-design/icons';

// --- MAIN PAGE ---
const QuanLyKinhDoanhPage = () => {
	const model = useModel('quanlykinhdoanh');
	const { products, orders, saveProduct, createOrder, updateOrderStatus } = model || {};

	return (
		<PageContainer title="Quản lý kinh doanh">
			<Tabs defaultActiveKey="1" type="card">
				<Tabs.TabPane tab="Tổng quan (Dashboard)" key="1">
					<DashboardTab products={products || []} orders={orders || []} />
				</Tabs.TabPane>
				<Tabs.TabPane tab="Quản lý Sản phẩm" key="2">
					<ProductTab products={products || []} saveProduct={saveProduct} />
				</Tabs.TabPane>
				<Tabs.TabPane tab="Quản lý Đơn hàng" key="3">
					<OrderTab
						orders={orders || []}
						products={products || []}
						createOrder={createOrder}
						updateOrderStatus={updateOrderStatus}
					/>
				</Tabs.TabPane>
			</Tabs>
		</PageContainer>
	);
};

export default QuanLyKinhDoanhPage;
