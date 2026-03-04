declare module QuanLyHocTap {
	// Danh mục môn học
	export interface Subject {
		id: string;
		name: string;
		description: string;
	}

	// Lịch học / Tiến độ học tập
	export interface Session {
		id: string;
		subjectId: string; // Khóa ngoại liên kết tới Subject
		date: string; // Ngày giờ học (YYYY-MM-DD)
		duration: number; // Thời lượng học (Phút)
		content: string; // Nội dung đã học
		notes: string; // Ghi chú thêm
	}

	// Mục tiêu học tập hàng tháng
	export interface Goal {
		id: string;
		month: string; // Tháng mục tiêu (YYYY-MM)
		subjectId: string | 'TOTAL'; // ID môn học, hoặc 'TOTAL' nếu là mục tiêu tổng
		targetMinutes: number; // Mục tiêu thời lượng (Phút)
	}
}
