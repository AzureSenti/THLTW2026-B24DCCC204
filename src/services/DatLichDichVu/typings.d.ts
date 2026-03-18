declare module DatLichDichVu {
	export interface Service {
		id: string;
		name: string;
		price: number;
		duration: number;
	}

	export interface Staff {
		id: string;
		name: string;
		maxCustomers: number;
		workStart: string;
		workEnd: string;
		rating: number;
	}

	export type ApptStatus = 'Chờ duyệt' | 'Xác nhận' | 'Hoàn thành' | 'Hủy';

	export interface Appointment {
		id: string;
		customerName: string;
		phone: string;
		serviceId: string;
		staffId: string;
		date: string;
		startTime: string;
		endTime: string;
		status: ApptStatus;
	}

	export interface Review {
		id: string;
		appointmentId: string;
		staffId: string;
		customerName: string;
		rating: number;
		comment: string;
		reply?: string;
	}
}
