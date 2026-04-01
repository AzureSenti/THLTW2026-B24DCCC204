declare module QuanLyCauLacBo {
	export interface Club {
		id: string;
		avatar: string;
		name: string;
		foundedDate: string;
		description: string;
		leader: string;
		isActive: boolean;
	}

	export type AppStatus = 'Pending' | 'Approved' | 'Rejected';

	export interface Application {
		id: string;
		fullName: string;
		email: string;
		phone: string;
		gender: 'Nam' | 'Nữ' | 'Khác';
		address: string;
		skills: string;
		clubId: string;
		reason: string;
		status: AppStatus;
		rejectReason?: string;
		appliedAt: string;
	}

	export interface ActionHistory {
		id: string;
		applicationId: string;
		action: 'Duyệt' | 'Từ chối' | 'Chuyển CLB';
		adminName: string;
		timestamp: string;
		note: string;
	}
}
