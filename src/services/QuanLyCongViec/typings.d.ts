declare module QuanLyCongViec {
	export type TaskStatus = 'Cần làm' | 'Đang làm' | 'Hoàn thành';
	export type TaskPriority = 'Cao' | 'Trung bình' | 'Thấp';

	export interface Task {
		id: string;
		name: string;
		description: string;
		deadline: string; // Định dạng YYYY-MM-DD
		priority: TaskPriority;
		status: TaskStatus;
		tags: string[];
	}

	// Cấu trúc Dictionary (Key-Value) giúp truy xuất các cột Kanban với độ phức tạp O(1)
	export type BoardData = Record<TaskStatus, Task[]>;
}
