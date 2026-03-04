import { useState, useEffect } from 'react';
import { message } from 'antd';

const DEFAULT_SUBJECTS: QuanLyHocTap.Subject[] = [
	{ id: 'SUB_1', name: 'Toán', description: 'Đại số và Hình học' },
	{ id: 'SUB_2', name: 'Ngữ Văn', description: 'Văn học Việt Nam' },
	{ id: 'SUB_3', name: 'Tiếng Anh', description: 'IELTS Preparation' },
];

export default () => {
	const [subjects, setSubjects] = useState<QuanLyHocTap.Subject[]>([]);
	const [sessions, setSessions] = useState<QuanLyHocTap.Session[]>([]);
	const [goals, setGoals] = useState<QuanLyHocTap.Goal[]>([]);

	// 1. Load dữ liệu từ LocalStorage khi khởi chạy
	useEffect(() => {
		const localSubjects = localStorage.getItem('qlht_subjects');
		const localSessions = localStorage.getItem('qlht_sessions');
		const localGoals = localStorage.getItem('qlht_goals');

		setSubjects(localSubjects ? JSON.parse(localSubjects) : DEFAULT_SUBJECTS);
		setSessions(localSessions ? JSON.parse(localSessions) : []);
		setGoals(localGoals ? JSON.parse(localGoals) : []);
	}, []);

	// 2. Helper Functions để lưu LocalStorage
	const saveToLocal = (key: string, data: any) => {
		localStorage.setItem(key, JSON.stringify(data));
	};

	// --- LOGIC MÔN HỌC ---
	const saveSubject = (subject: QuanLyHocTap.Subject) => {
		let newData = [...subjects];
		const index = newData.findIndex((s) => s.id === subject.id);
		if (index > -1) {
			newData[index] = subject;
		} else {
			newData = [{ ...subject, id: `SUB_${Date.now()}` }, ...newData];
		}
		setSubjects(newData);
		saveToLocal('qlht_subjects', newData);
		message.success('Đã lưu môn học!');
	};

	const deleteSubject = (id: string) => {
		// Ràng buộc toàn vẹn: Không cho xóa nếu đã có lịch học
		const hasSessions = sessions.some((s) => s.subjectId === id);
		if (hasSessions) {
			message.error('Không thể xóa môn học đã có tiến độ học tập!');
			return;
		}
		const newData = subjects.filter((s) => s.id !== id);
		setSubjects(newData);
		saveToLocal('qlht_subjects', newData);
		message.success('Đã xóa môn học!');
	};

	// --- LOGIC LỊCH HỌC (SESSIONS) ---
	const saveSession = (session: QuanLyHocTap.Session) => {
		let newData = [...sessions];
		const index = newData.findIndex((s) => s.id === session.id);
		if (index > -1) {
			newData[index] = session;
		} else {
			newData = [{ ...session, id: `SES_${Date.now()}` }, ...newData];
		}
		setSessions(newData);
		saveToLocal('qlht_sessions', newData);
		message.success('Đã lưu tiến độ học!');
	};

	const deleteSession = (id: string) => {
		const newData = sessions.filter((s) => s.id !== id);
		setSessions(newData);
		saveToLocal('qlht_sessions', newData);
		message.success('Đã xóa tiến độ!');
	};

	// --- LOGIC MỤC TIÊU (GOALS) ---
	const saveGoal = (goal: QuanLyHocTap.Goal) => {
		let newData = [...goals];
		// Kiểm tra xem tháng này, môn này đã có mục tiêu chưa (Nếu có thì cập nhật)
		const index = newData.findIndex((g) => g.month === goal.month && g.subjectId === goal.subjectId);
		if (index > -1) {
			newData[index] = goal;
		} else {
			newData = [{ ...goal, id: `GOAL_${Date.now()}` }, ...newData];
		}
		setGoals(newData);
		saveToLocal('qlht_goals', newData);
		message.success('Đã thiết lập mục tiêu!');
	};

	const deleteGoal = (id: string) => {
		const newData = goals.filter((g) => g.id !== id);
		setGoals(newData);
		saveToLocal('qlht_goals', newData);
		message.success('Đã xóa mục tiêu!');
	};

	return {
		subjects, saveSubject, deleteSubject,
		sessions, saveSession, deleteSession,
		goals, saveGoal, deleteGoal,
	};
};
