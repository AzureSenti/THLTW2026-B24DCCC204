import { useState, useEffect } from 'react';
import { message } from 'antd';

// Dữ liệu mẫu (Danh sách có sẵn)
const MOCK_CUSTOMERS: QuanLyDonHang.Customer[] = [
	{ id: 'KH01', name: 'Nguyễn Văn A', phone: '0901234567' },
	{ id: 'KH02', name: 'Trần Thị B', phone: '0987654321' },
	{ id: 'KH03', name: 'Lê Hoàng C', phone: '0911222333' },
];

const MOCK_PRODUCTS: QuanLyDonHang.Product[] = [
	{ id: 'SP01', name: 'Laptop Dell XPS', price: 25000000 },
	{ id: 'SP02', name: 'iPhone 15 Pro', price: 30000000 },
	{ id: 'SP03', name: 'Tai nghe AirPods', price: 5000000 },
	{ id: 'SP04', name: 'Chuột Logitech', price: 2000000 },
];

export default () => {
	const [orders, setOrders] = useState<QuanLyDonHang.Order[]>([]);
	const customers = MOCK_CUSTOMERS;
	const products = MOCK_PRODUCTS;

	useEffect(() => {
		const localData = localStorage.getItem('qldh_orders');
		if (localData) setOrders(JSON.parse(localData));
	}, []);

	const syncLocal = (data: QuanLyDonHang.Order[]) => {
		localStorage.setItem('qldh_orders', JSON.stringify(data));
		setOrders(data);
	};

	// --- LOGIC LƯU ĐƠN HÀNG ---
	const saveOrder = (orderData: QuanLyDonHang.Order, isEdit: boolean) => {
		let newOrders = [...orders];

		if (!isEdit) {
			newOrders = [orderData, ...newOrders];
		} else {
			const idx = newOrders.findIndex(o => o.id === orderData.id);
			if (idx > -1) newOrders[idx] = orderData;
		}

		syncLocal(newOrders);
		message.success('Đã lưu đơn hàng thành công!');
		return true;
	};

	// --- LOGIC HỦY ĐƠN HÀNG (CÓ ĐIỀU KIỆN) ---
	const cancelOrder = (id: string) => {
		const newOrders = [...orders];
		const idx = newOrders.findIndex(o => o.id === id);

		if (idx > -1) {
			if (newOrders[idx].status !== 'Chờ xác nhận') {
				message.error('Chỉ được phép hủy đơn hàng ở trạng thái "Chờ xác nhận"!');
				return;
			}
			newOrders[idx].status = 'Hủy';
			syncLocal(newOrders);
			message.success(`Đã hủy đơn hàng ${id}!`);
		}
	};

	return {
		orders, customers, products,
		saveOrder, cancelOrder
	};
};
