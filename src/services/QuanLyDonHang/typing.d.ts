declare module QuanLyDonHang {
	export interface Customer {
		id: string;
		name: string;
		phone: string;
	}

	export interface Product {
		id: string;
		name: string;
		price: number;
	}

	export type OrderStatus = 'Chờ xác nhận' | 'Đang giao' | 'Hoàn thành' | 'Hủy';

	export interface OrderItem {
		productId: string;
		quantity: number;
	}

	export interface Order {
		id: string;
		customerId: string;
		orderDate: string;
		items: OrderItem[];
		totalAmount: number;
		status: OrderStatus;
	}
}
