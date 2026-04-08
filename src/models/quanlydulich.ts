import { useState, useEffect } from 'react';
import { message } from 'antd';

// --- ĐỊNH NGHĨA KIỂU DỮ LIỆU ---
export interface Destination {
	id: string;
	name: string;
	type: 'Biển' | 'Núi' | 'Thành phố';
	image: string;
	rating: number;
	description: string;
	visitTime: number; // Thời gian tham quan (Giờ)
	costFood: number; // Chi phí ăn uống dự kiến
	costAcc: number; // Chi phí lưu trú
	costTrans: number; // Chi phí di chuyển
}

export interface PlanDay {
	day: number;
	destIds: string[]; // Danh sách các điểm đến trong ngày
}

export interface TravelPlan {
	id: string;
	name: string;
	targetBudget: number; // Ngân sách mục tiêu
	days: PlanDay[];
	createdAt: string;
}

// --- DỮ LIỆU MẪU ---
const MOCK_DESTINATIONS: Destination[] = [
	{ id: 'D1', name: 'Vịnh Hạ Long', type: 'Biển', image: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=500&q=60', rating: 4.8, description: 'Di sản thiên nhiên thế giới.', visitTime: 6, costFood: 500000, costAcc: 800000, costTrans: 300000 },
	{ id: 'D2', name: 'Sapa', type: 'Núi', image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=500&q=60', rating: 4.6, description: 'Thị trấn trong sương.', visitTime: 8, costFood: 400000, costAcc: 600000, costTrans: 400000 },
	{ id: 'D3', name: 'Đà Nẵng', type: 'Thành phố', image: 'https://images.unsplash.com/photo-1583417311756-324021272e50?auto=format&fit=crop&w=500&q=60', rating: 4.9, description: 'Thành phố đáng sống.', visitTime: 4, costFood: 600000, costAcc: 1000000, costTrans: 200000 },
	{ id: 'D4', name: 'Phú Quốc', type: 'Biển', image: 'https://images.unsplash.com/photo-1583417311756-324021272e50?auto=format&fit=crop&w=500&q=60', rating: 4.7, description: 'Đảo ngọc xinh đẹp.', visitTime: 12, costFood: 800000, costAcc: 1500000, costTrans: 500000 },
];

export default () => {
	const [destinations, setDestinations] = useState<Destination[]>([]);
	const [plans, setPlans] = useState<TravelPlan[]>([]);

	useEffect(() => {
		const lDest = localStorage.getItem('qldl_dests');
		const lPlans = localStorage.getItem('qldl_plans');
		setDestinations(lDest ? JSON.parse(lDest) : MOCK_DESTINATIONS);
		setPlans(lPlans ? JSON.parse(lPlans) : []);
	}, []);

	const syncLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	// --- QUẢN LÝ ĐIỂM ĐẾN (ADMIN) ---
	const saveDestination = (dest: Destination) => {
		let newData = [...destinations];
		const idx = newData.findIndex(d => d.id === dest.id);
		if (idx > -1) newData[idx] = dest;
		else newData = [{ ...dest, id: `DEST_${Date.now()}` }, ...newData];
		syncLocal('qldl_dests', newData, setDestinations);
		message.success('Lưu điểm đến thành công!');
	};

	const deleteDestination = (id: string) => {
		syncLocal('qldl_dests', destinations.filter(d => d.id !== id), setDestinations);
		message.success('Đã xóa điểm đến!');
	};

	// --- QUẢN LÝ LỊCH TRÌNH ---
	const savePlan = (plan: TravelPlan) => {
		let newData = [...plans];
		const idx = newData.findIndex(p => p.id === plan.id);
		if (idx > -1) newData[idx] = plan;
		else newData = [{ ...plan, id: `PLAN_${Date.now()}`, days: [], createdAt: new Date().toISOString() }, ...newData];
		syncLocal('qldl_plans', newData, setPlans);
		message.success('Đã lưu lịch trình!');
	};

	const deletePlan = (id: string) => {
		syncLocal('qldl_plans', plans.filter(p => p.id !== id), setPlans);
		message.success('Đã xóa lịch trình!');
	};

	// Thêm điểm đến vào ngày cụ thể của lịch trình
	const addDestToPlan = (planId: string, day: number, destId: string) => {
		const newPlans = [...plans];
		const pIdx = newPlans.findIndex(p => p.id === planId);
		if (pIdx === -1) return;

		let dayData = newPlans[pIdx].days.find(d => d.day === day);
		if (!dayData) {
			dayData = { day, destIds: [] };
			newPlans[pIdx].days.push(dayData);
		}

		if (dayData.destIds.includes(destId)) {
			message.warning('Điểm đến này đã có trong ngày này!');
			return;
		}

		dayData.destIds.push(destId);
		syncLocal('qldl_plans', newPlans, setPlans);
		message.success(`Đã thêm vào Ngày ${day}`);
	};

	// Xóa điểm đến khỏi ngày
	const removeDestFromPlan = (planId: string, day: number, destId: string) => {
		const newPlans = [...plans];
		const pIdx = newPlans.findIndex(p => p.id === planId);
		if (pIdx > -1) {
			const dayData = newPlans[pIdx].days.find(d => d.day === day);
			if (dayData) {
				dayData.destIds = dayData.destIds.filter(id => id !== destId);
				syncLocal('qldl_plans', newPlans, setPlans);
			}
		}
	};

	return {
		destinations, plans,
		saveDestination, deleteDestination, savePlan, deletePlan, addDestToPlan, removeDestFromPlan
	};
};
