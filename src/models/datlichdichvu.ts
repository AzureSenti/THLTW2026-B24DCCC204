import { useState, useEffect } from 'react';
import { message } from 'antd';
import moment from 'moment';

const MOCK_SERVICES: DatLichDichVu.Service[] = [
	{ id: 'SV1', name: 'Cắt tóc nam tiêu chuẩn', price: 100000, duration: 30 },
	{ id: 'SV2', name: 'Uốn/Nhuộm tóc', price: 500000, duration: 120 },
	{ id: 'SV3', name: 'Gội đầu dưỡng sinh', price: 150000, duration: 45 },
];

const MOCK_STAFF: DatLichDichVu.Staff[] = [
	{ id: 'ST1', name: 'Nguyễn Văn A (Stylist)', maxCustomers: 10, workStart: '09:00', workEnd: '18:00', rating: 5 },
	{ id: 'ST2', name: 'Trần Thị B (Thợ gội)', maxCustomers: 15, workStart: '08:00', workEnd: '17:00', rating: 0 },
];

export default () => {
	const [services, setServices] = useState<DatLichDichVu.Service[]>([]);
	const [staffs, setStaffs] = useState<DatLichDichVu.Staff[]>([]);
	const [appointments, setAppointments] = useState<DatLichDichVu.Appointment[]>([]);
	const [reviews, setReviews] = useState<DatLichDichVu.Review[]>([]);

	useEffect(() => {
		const lServices = localStorage.getItem('dldv_services');
		const lStaffs = localStorage.getItem('dldv_staffs');
		const lAppts = localStorage.getItem('dldv_appts');
		const lReviews = localStorage.getItem('dldv_reviews');

		setServices(lServices ? JSON.parse(lServices) : MOCK_SERVICES);
		setStaffs(lStaffs ? JSON.parse(lStaffs) : MOCK_STAFF);
		setAppointments(lAppts ? JSON.parse(lAppts) : []);
		setReviews(lReviews ? JSON.parse(lReviews) : []);
	}, []);

	const syncLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	const bookAppointment = (data: Omit<DatLichDichVu.Appointment, 'id' | 'endTime' | 'status'>) => {
		const service = services.find(s => s.id === data.serviceId);
		const staff = staffs.find(s => s.id === data.staffId);
		if (!service || !staff) return false;

		const startTimeM = moment(data.startTime, 'HH:mm');
		const endTimeM = startTimeM.clone().add(service.duration, 'minutes');
		const endTime = endTimeM.format('HH:mm');

		if (startTimeM.isBefore(moment(staff.workStart, 'HH:mm')) || endTimeM.isAfter(moment(staff.workEnd, 'HH:mm'))) {
			message.error(`Nhân viên ${staff.name} chỉ làm việc từ ${staff.workStart} đến ${staff.workEnd}`);
			return false;
		}

		const staffApptsToday = appointments.filter(a => a.staffId === staff.id && a.date === data.date && a.status !== 'Hủy');

		if (staffApptsToday.length >= staff.maxCustomers) {
			message.error(`Nhân viên này đã nhận đủ giới hạn ${staff.maxCustomers} khách trong ngày ${data.date}`);
			return false;
		}

		const hasOverlap = staffApptsToday.some(appt => {
			const existingStart = moment(appt.startTime, 'HH:mm');
			const existingEnd = moment(appt.endTime, 'HH:mm');
			return startTimeM.isBefore(existingEnd) && existingStart.isBefore(endTimeM);
		});

		if (hasOverlap) {
			message.error('Lịch hẹn bị trùng với một khách hàng khác của nhân viên này!');
			return false;
		}

		const newAppt: DatLichDichVu.Appointment = {
			...data, id: `APT_${Date.now()}`, endTime, status: 'Chờ duyệt'
		};
		syncLocal('dldv_appts', [newAppt, ...appointments], setAppointments);
		message.success('Đặt lịch thành công!');
		return true;
	};

	const updateApptStatus = (id: string, status: DatLichDichVu.ApptStatus) => {
		const newData = appointments.map(a => a.id === id ? { ...a, status } : a);
		syncLocal('dldv_appts', newData, setAppointments);
		message.success(`Đã chuyển trạng thái thành ${status}`);
	};

	const addReview = (reviewData: DatLichDichVu.Review) => {
		const newReviews = [{ ...reviewData, id: `REV_${Date.now()}` }, ...reviews];
		syncLocal('dldv_reviews', newReviews, setReviews);

		const staffReviews = newReviews.filter(r => r.staffId === reviewData.staffId);
		const avgRating = staffReviews.reduce((sum, r) => sum + r.rating, 0) / staffReviews.length;

		const newStaffs = staffs.map(s => s.id === reviewData.staffId ? { ...s, rating: Number(avgRating.toFixed(1)) } : s);
		syncLocal('dldv_staffs', newStaffs, setStaffs);
		message.success('Cảm ơn bạn đã đánh giá!');
	};

	const replyReview = (reviewId: string, reply: string) => {
		const newReviews = reviews.map(r => r.id === reviewId ? { ...r, reply } : r);
		syncLocal('dldv_reviews', newReviews, setReviews);
	};

	const saveService = (service: DatLichDichVu.Service) => {
		let newData = [...services];
		const index = newData.findIndex(s => s.id === service.id);
		if (index > -1) {
			newData[index] = service;
		} else {
			newData = [{ ...service, id: `SV_${Date.now()}` }, ...newData];
		}
		syncLocal('dldv_services', newData, setServices);
		message.success('Đã lưu thông tin dịch vụ!');
	};

	const deleteService = (id: string) => {
		if (appointments.some(a => a.serviceId === id)) {
			message.error('Không thể xóa dịch vụ đã có khách đặt lịch!');
			return;
		}
		const newData = services.filter(s => s.id !== id);
		syncLocal('dldv_services', newData, setServices);
		message.success('Đã xóa dịch vụ!');
	};

	const saveStaff = (staff: DatLichDichVu.Staff) => {
		let newData = [...staffs];
		const index = newData.findIndex(s => s.id === staff.id);
		if (index > -1) {
			newData[index] = { ...staff, rating: newData[index].rating };
		} else {
			newData = [{ ...staff, id: `ST_${Date.now()}`, rating: 0 }, ...newData];
		}
		syncLocal('dldv_staffs', newData, setStaffs);
		message.success('Đã lưu thông tin nhân viên!');
	};

	const deleteStaff = (id: string) => {
		if (appointments.some(a => a.staffId === id)) {
			message.error('Không thể xóa nhân viên đang có lịch hẹn!');
			return;
		}
		const newData = staffs.filter(s => s.id !== id);
		syncLocal('dldv_staffs', newData, setStaffs);
		message.success('Đã xóa nhân viên!');
	};

	return {
		services, staffs, appointments, reviews,
		bookAppointment, updateApptStatus, addReview, replyReview,
		saveService, deleteService, saveStaff, deleteStaff
	};
};
