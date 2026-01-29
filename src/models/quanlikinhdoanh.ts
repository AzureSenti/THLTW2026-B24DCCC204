import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';

// Dữ liệu mẫu
const initProducts: QuanLyKinhDoanh.Product[] = [
	{ id: 1, name: 'Laptop Dell XPS 13', category: 'Laptop', price: 25000000, quantity: 15 },
	{ id: 2, name: 'iPhone 15 Pro Max', category: 'Điện thoại', price: 30000000, quantity: 8 },
	{ id: 3, name: 'Samsung Galaxy S24', category: 'Điện thoại', price: 22000000, quantity: 20 },
	{ id: 4, name: 'iPad Air M2', category: 'Máy tính bảng', price: 18000000, quantity: 5 },
	{ id: 5, name: 'MacBook Air M3', category: 'Laptop', price: 28000000, quantity: 12 },
	{ id: 6, name: 'AirPods Pro 2', category: 'Phụ kiện', price: 6000000, quantity: 0 },
	{ id: 7, name: 'Samsung Galaxy Tab S9', category: 'Máy tính bảng', price: 15000000, quantity: 7 },
	{ id: 8, name: 'Logitech MX Master 3', category: 'Phụ kiện', price: 2500000, quantity: 25 },
];

const initOrders: QuanLyKinhDoanh.Order[] = [
	{
		id: 'DH001',
		customerName: 'Nguyễn Văn A',
		phone: '0912345678',
		address: '123 Nguyễn Huệ, Q1, TP.HCM',
		products: [{ productId: 1, productName: 'Laptop Dell XPS 13', quantity: 1, price: 25000000 }],
		totalAmount: 25000000,
		status: 'Chờ xử lý',
		createdAt: '2024-01-15'
	}
];

export default () => {
	const [products, setProducts] = useState<QuanLyKinhDoanh.Product[]>([]);
	const [orders, setOrders] = useState<QuanLyKinhDoanh.Order[]>([]);

	// 1. Khởi tạo dữ liệu từ LocalStorage
	useEffect(() => {
		const localProd = localStorage.getItem('qlkd_products');
		const localOrd = localStorage.getItem('qlkd_orders');

		setProducts(localProd ? JSON.parse(localProd) : initProducts);
		setOrders(localOrd ? JSON.parse(localOrd) : initOrders);
	}, []);

	// 2. Helper lưu LocalStorage
	const syncStorage = (newProds: any, newOrders: any) => {
		localStorage.setItem('qlkd_products', JSON.stringify(newProds));
		localStorage.setItem('qlkd_orders', JSON.stringify(newOrders));
		setProducts(newProds);
		setOrders(newOrders);
	};

	// --- LOGIC SẢN PHẨM ---
	const saveProduct = (product: QuanLyKinhDoanh.Product) => {
		let newProds = [...products];
		const index = newProds.findIndex(p => p.id === product.id);

		if (index > -1) {
			newProds[index] = product; // Cập nhật
		} else {
			newProds = [{...product, id: Date.now()}, ...newProds]; // Thêm mới
		}
		syncStorage(newProds, orders);
	};

	const deleteProduct = (id: number) => {
		const newProds = products.filter(p => p.id !== id);
		syncStorage(newProds, orders);
	}

	// --- LOGIC ĐƠN HÀNG ---
	const createOrder = (orderValues: any) => {
		// orderValues gồm: info khách hàng và mảng products (id, quantity)
		// Cần tính toán lại chi tiết sản phẩm để lưu snapshot giá tại thời điểm mua
		let totalAmount = 0;
		const orderItems: QuanLyKinhDoanh.OrderItem[] = orderValues.items.map((item: any) => {
			const prod = products.find(p => p.id === item.productId);
			if(!prod) return null;
			totalAmount += prod.price * item.quantity;
			return {
				productId: prod.id,
				productName: prod.name,
				quantity: item.quantity,
				price: prod.price
			};
		}).filter(Boolean);

		const newOrder: QuanLyKinhDoanh.Order = {
			id: `DH${Math.floor(Math.random() * 10000)}`,
			customerName: orderValues.customerName,
			phone: orderValues.phone,
			address: orderValues.address,
			products: orderItems,
			totalAmount,
			status: 'Chờ xử lý',
			createdAt: new Date().toISOString().split('T')[0]
		};

		const newOrders = [newOrder, ...orders];
		syncStorage(products, newOrders);
		message.success('Tạo đơn hàng thành công!');
	};

	const updateOrderStatus = (orderId: string, newStatus: QuanLyKinhDoanh.Order['status']) => {
		const orderIndex = orders.findIndex(o => o.id === orderId);
		if (orderIndex === -1) return;

		const currentOrder = orders[orderIndex];
		const oldStatus = currentOrder.status;
		const newProds = [...products];

		// LOGIC TRỪ/CỘNG KHO
		// 1. Nếu chuyển sang Hoàn thành -> Trừ kho
		if (newStatus === 'Hoàn thành' && oldStatus !== 'Hoàn thành') {
			let isEnoughStock = true;
			currentOrder.products.forEach(item => {
				const pIndex = newProds.findIndex(p => p.id === item.productId);
				if (pIndex > -1) {
					if (newProds[pIndex].quantity < item.quantity) isEnoughStock = false;
					newProds[pIndex].quantity -= item.quantity;
				}
			});
			if(!isEnoughStock) {
				message.error('Không đủ tồn kho để hoàn thành đơn này!');
				return; // Hủy thao tác
			}
		}

		// 2. Nếu chuyển từ Hoàn thành sang Đã hủy -> Cộng lại kho (Hoàn tác)
		if (newStatus === 'Đã hủy' && oldStatus === 'Hoàn thành') {
			currentOrder.products.forEach(item => {
				const pIndex = newProds.findIndex(p => p.id === item.productId);
				if (pIndex > -1) {
					newProds[pIndex].quantity += item.quantity;
				}
			});
		}

		const newOrders = [...orders];
		newOrders[orderIndex].status = newStatus;

		syncStorage(newProds, newOrders);
		message.success(`Đã cập nhật trạng thái đơn ${orderId}`);
	};

	return { products, orders, saveProduct, deleteProduct, createOrder, updateOrderStatus };
};
