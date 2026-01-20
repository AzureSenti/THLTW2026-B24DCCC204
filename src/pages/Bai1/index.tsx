import React, { useEffect, useState } from 'react';
import {
	Button,
	Form,
	Input,
	Modal,
	Table,
	InputNumber,
	Popconfirm,
	message,
	Space,
	Card
} from 'antd';
import { PageContainer } from '@ant-design/pro-layout';
import { useModel } from 'umi';
import type { IColumn } from '@/components/Table/typing';
import { DeleteOutlined, PlusOutlined, SearchOutlined, EditOutlined } from '@ant-design/icons';

const Bai1 = () => {
	// 1. Kết nối với Model
	// Lưu ý: Nếu báo lỗi ở dòng này, hãy kiểm tra file src/models/quanlysanpham.ts đã có chưa
	const model = useModel('bai1');

	// Xử lý an toàn: Nếu model chưa load được hoặc null thì lấy giá trị mặc định
	const data = model?.data || [];
	const getDataProduct = model?.getDataProduct || (() => {});
	const saveProduct = model?.saveProduct || (() => {});
	const deleteProduct = model?.deleteProduct || (() => {});

	const [visible, setVisible] = useState<boolean>(false);
	const [searchText, setSearchText] = useState<string>('');
	const [form] = Form.useForm();

	// Gọi dữ liệu khi vào trang
	useEffect(() => {
		getDataProduct();
	}, []);

	// 2. Cấu hình cột cho bảng
	const columns: IColumn<QuanLySanPham.Record>[] = [
		{
			title: 'STT',
			key: 'index',
			width: 60,
			align: 'center',
			render: (_: any, __: any, index: number) => index + 1,
		},
		{
			title: 'Tên sản phẩm',
			dataIndex: 'name',
			key: 'name',
			width: 60,
			render: (text) => <b>{text}</b>,
		},
		{
			title: 'Giá (VNĐ)',
			dataIndex: 'price',
			key: 'price',
			width: 60,

			align: 'right',
			render: (val) => val ? val.toLocaleString('vi-VN') : '0',
		},
		{
			title: 'Số lượng',
			dataIndex: 'quantity',
			key: 'quantity',
			width: 60,

			align: 'center',
		},
		{
			title: 'Thao tác',
			align: 'center',
			width: 150,
			render: (_: any, record: QuanLySanPham.Record) => (
				<Space>
					<Popconfirm
						title="Bạn có chắc chắn muốn xóa sản phẩm này?"
						onConfirm={() => {
							deleteProduct(record.id);
							message.success('Đã xóa thành công');
						}}
						okText="Xóa"
						cancelText="Hủy"
					>
						<Button type="primary" danger icon={<DeleteOutlined />} size="small">
							Xóa
						</Button>
					</Popconfirm>
				</Space>
			),
		},
	];

	// 3. Xử lý tìm kiếm (Lọc dữ liệu cục bộ)
	// Sử dụng ?. để tránh lỗi nếu data bị null
	const filteredData = data?.filter((item: QuanLySanPham.Record) =>
		item?.name?.toLowerCase().includes(searchText.toLowerCase())
	) || [];

	// Xử lý khi Submit Form
	const handleFinish = (values: any) => {
		const newProduct = {
			...values,
			id: Math.floor(Math.random() * 1000000) // Tạo ID ngẫu nhiên
		};
		saveProduct(newProduct);
		message.success('Thêm mới thành công!');
		setVisible(false);
		form.resetFields();
	};

	return (
		<PageContainer title="Quản lý sản phẩm">
			<Card>
				{/* Thanh công cụ */}
				<div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
					<Input
						placeholder="Tìm kiếm theo tên sản phẩm..."
						prefix={<SearchOutlined />}
						style={{ width: 300 }}
						allowClear
						onChange={(e) => setSearchText(e.target.value)}
					/>
					<Button
						type="primary"
						icon={<PlusOutlined />}
						onClick={() => setVisible(true)}
					>
						Thêm mới
					</Button>
				</div>

				{/* Bảng dữ liệu */}
				<Table
					dataSource={filteredData}
					columns={columns}
					rowKey="id"
					pagination={{ pageSize: 5 }}
					bordered
				/>

				{/* Modal Thêm mới */}
				<Modal
					title="Thêm sản phẩm mới"
					visible={visible}
					onOk={() => form.submit()} // Bấm OK của Modal sẽ trigger submit Form
					onCancel={() => {
						setVisible(false);
						form.resetFields();
					}}
					destroyOnClose
					okText="Lưu lại"
					cancelText="Hủy bỏ"
				>
					<Form
						form={form}
						layout="vertical"
						onFinish={handleFinish}
					>
						<Form.Item
							label="Tên sản phẩm"
							name="name"
							rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
						>
							<Input placeholder="Nhập tên sản phẩm" />
						</Form.Item>

						<Form.Item
							label="Giá bán (VNĐ)"
							name="price"
							rules={[
								{ required: true, message: 'Vui lòng nhập giá!' },
								{ type: 'number', min: 1000, message: 'Giá phải lớn hơn 1.000đ' }
							]}
						>
							<InputNumber
								style={{ width: '100%' }}
								formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
								parser={value => value!.replace(/\$\s?|(,*)/g, '')}
								placeholder="Ví dụ: 200,000"
							/>
						</Form.Item>

						<Form.Item
							label="Số lượng tồn kho"
							name="quantity"
							rules={[
								{ required: true, message: 'Vui lòng nhập số lượng!' },
								{ type: 'number', min: 1, message: 'Số lượng phải lớn hơn 0' }
							]}
						>
							<InputNumber style={{ width: '100%' }} placeholder="Nhập số lượng" />
						</Form.Item>
					</Form>
				</Modal>
			</Card>
		</PageContainer>
	);
};

export default Bai1;
