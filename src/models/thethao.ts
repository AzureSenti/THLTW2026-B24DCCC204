import { useState, useEffect } from 'react';
import { message } from 'antd';

export default () => {
	const [workouts, setWorkouts] = useState<TheThao.Workout[]>([]);
	const [metrics, setMetrics] = useState<TheThao.Metric[]>([]);
	const [goals, setGoals] = useState<TheThao.Goal[]>([]);
	const [exercises, setExercises] = useState<TheThao.Exercise[]>([]);

	useEffect(() => {
		const lWorkouts = localStorage.getItem('fit_workouts');
		const lMetrics = localStorage.getItem('fit_metrics');
		const lGoals = localStorage.getItem('fit_goals');
		const lExs = localStorage.getItem('fit_exercises');

		setWorkouts(lWorkouts ? JSON.parse(lWorkouts) : [
			{ id: 'W1', date: new Date().toISOString().split('T')[0], type: 'Cardio', name: 'Chạy bộ công viên', duration: 45, calories: 400, notes: 'Chạy bền 5km', status: 'Hoàn thành' }
		]);
		setMetrics(lMetrics ? JSON.parse(lMetrics) : [
			{ id: 'M1', date: new Date().toISOString().split('T')[0], weight: 70, height: 175, restingHR: 65, sleepHours: 7.5 }
		]);
		setGoals(lGoals ? JSON.parse(lGoals) : [
			{ id: 'G1', name: 'Giảm mỡ bụng', type: 'Giảm cân', targetValue: 65, currentValue: 70, deadline: '2025-12-31', status: 'Đang thực hiện' }
		]);
		setExercises(lExs ? JSON.parse(lExs) : [
			{ id: 'E1', name: 'Push-up (Hít đất)', muscleGroup: 'Chest', difficulty: 'Trung bình', description: 'Bài tập cơ ngực cơ bản', instructions: '1. Nằm sấp...\n2. Hạ người...\n3. Đẩy lên...', avgCalPerHour: 300 }
		]);
	}, []);

	const syncLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	// Generic Save & Delete (Rút gọn code)
	const saveItem = (item: any, key: string, state: any[], setter: any) => {
		let newData = [...state];
		const idx = newData.findIndex((i: any) => i.id === item.id);
		if (idx > -1) newData[idx] = item;
		else newData = [{ ...item, id: `ID_${Date.now()}` }, ...newData];
		syncLocal(key, newData, setter);
		message.success('Đã lưu dữ liệu!');
	};

	const deleteItem = (id: string, key: string, state: any[], setter: any) => {
		syncLocal(key, state.filter((i: any) => i.id !== id), setter);
		message.success('Đã xóa!');
	};

	// Cập nhật giá trị hiện tại của Mục tiêu (Inline Edit)
	const updateGoalProgress = (id: string, newValue: number) => {
		const newGoals = goals.map(g => g.id === id ? { ...g, currentValue: newValue } : g);
		syncLocal('fit_goals', newGoals, setGoals);
		message.success('Đã cập nhật tiến độ!');
	};

	return {
		workouts, metrics, goals, exercises,
		saveWorkout: (v: any) => saveItem(v, 'fit_workouts', workouts, setWorkouts),
		deleteWorkout: (id: string) => deleteItem(id, 'fit_workouts', workouts, setWorkouts),
		saveMetric: (v: any) => saveItem(v, 'fit_metrics', metrics, setMetrics),
		deleteMetric: (id: string) => deleteItem(id, 'fit_metrics', metrics, setMetrics),
		saveGoal: (v: any) => saveItem(v, 'fit_goals', goals, setGoals),
		deleteGoal: (id: string) => deleteItem(id, 'fit_goals', goals, setGoals),
		updateGoalProgress,
		saveExercise: (v: any) => saveItem(v, 'fit_exercises', exercises, setExercises),
		deleteExercise: (id: string) => deleteItem(id, 'fit_exercises', exercises, setExercises),
	};
};
