declare module TheThao {
	export interface Workout {
		id: string;
		date: string; // YYYY-MM-DD
		type: 'Cardio' | 'Strength' | 'Yoga' | 'HIIT' | 'Other';
		name: string; // Tên bài tập
		duration: number; // Phút
		calories: number;
		notes: string;
		status: 'Hoàn thành' | 'Bỏ lỡ';
	}

	export interface Metric {
		id: string;
		date: string;
		weight: number; // kg
		height: number; // cm
		restingHR: number; // bpm
		sleepHours: number;
	}

	export interface Goal {
		id: string;
		name: string;
		type: 'Giảm cân' | 'Tăng cơ' | 'Cải thiện sức bền' | 'Khác';
		targetValue: number;
		currentValue: number;
		deadline: string;
		status: 'Đang thực hiện' | 'Đã đạt' | 'Đã hủy';
	}

	export interface Exercise {
		id: string;
		name: string;
		muscleGroup: 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'Full Body';
		difficulty: 'Dễ' | 'Trung bình' | 'Khó';
		description: string;
		instructions: string; // Chi tiết thực hiện
		avgCalPerHour: number;
	}
}
