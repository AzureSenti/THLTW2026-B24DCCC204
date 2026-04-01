import { useState, useEffect } from 'react';
import { message } from 'antd';
import moment from 'moment';

const MOCK_CLUBS: QuanLyCauLacBo.Club[] = [
	{ id: 'C1', avatar: '', name: 'CLB Tin học (IT Club)', foundedDate: '2020-01-01', description: '<b>Nơi giao lưu lập trình</b>', leader: 'Nguyễn Văn A', isActive: true },
	{ id: 'C2', avatar: '', name: 'CLB Âm nhạc (Music Club)', foundedDate: '2021-05-10', description: '<b>Ca hát và biểu diễn</b>', leader: 'Trần Thị B', isActive: true },
];

export default () => {
	const [clubs, setClubs] = useState<QuanLyCauLacBo.Club[]>([]);
	const [applications, setApplications] = useState<QuanLyCauLacBo.Application[]>([]);
	const [histories, setHistories] = useState<QuanLyCauLacBo.ActionHistory[]>([]);

	// 1. Khởi tạo dữ liệu
	useEffect(() => {
		const lClubs = localStorage.getItem('qlclb_clubs');
		const lApps = localStorage.getItem('qlclb_apps');
		const lHist = localStorage.getItem('qlclb_hist');

		setClubs(lClubs ? JSON.parse(lClubs) : MOCK_CLUBS);
		setApplications(lApps ? JSON.parse(lApps) : []);
		setHistories(lHist ? JSON.parse(lHist) : []);
	}, []);

	const syncLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	// --- CRUD CÂU LẠC BỘ ---
	const saveClub = (club: QuanLyCauLacBo.Club) => {
		let newData = [...clubs];
		const idx = newData.findIndex(c => c.id === club.id);
		if (idx > -1) newData[idx] = club;
		else newData = [{ ...club, id: `CLUB_${Date.now()}` }, ...newData];
		syncLocal('qlclb_clubs', newData, setClubs);
		message.success('Đã lưu thông tin CLB!');
	};

	const deleteClub = (id: string) => {
		if (applications.some(a => a.clubId === id)) {
			message.error('Không thể xóa CLB đang có đơn đăng ký/thành viên!');
			return;
		}
		syncLocal('qlclb_clubs', clubs.filter(c => c.id !== id), setClubs);
		message.success('Đã xóa CLB!');
	};

	// --- CRUD ĐƠN ĐĂNG KÝ ---
	const saveApplication = (app: QuanLyCauLacBo.Application) => {
		let newData = [...applications];
		const idx = newData.findIndex(a => a.id === app.id);
		if (idx > -1) newData[idx] = app;
		else newData = [{ ...app, id: `APP_${Date.now()}`, status: 'Pending', appliedAt: new Date().toISOString() }, ...newData];
		syncLocal('qlclb_apps', newData, setApplications);
		message.success('Đã lưu đơn đăng ký!');
	};

	const deleteApplication = (id: string) => {
		syncLocal('qlclb_apps', applications.filter(a => a.id !== id), setApplications);
		message.success('Đã xóa đơn!');
	};

	// --- BULK ACTION: DUYỆT / TỪ CHỐI NHIỀU ĐƠN ---
	const processApplications = (appIds: string[], status: QuanLyCauLacBo.AppStatus, reason: string = '') => {
		let newApps = [...applications];
		let newHistories = [...histories];
		const timestamp = moment().format('HH:mm DD/MM/YYYY');
		const actionName = status === 'Approved' ? 'Duyệt' : 'Từ chối';

		appIds.forEach(id => {
			const idx = newApps.findIndex(a => a.id === id);
			if (idx > -1) {
				newApps[idx].status = status;
				if (status === 'Rejected') newApps[idx].rejectReason = reason;

				// Ghi log lịch sử
				newHistories.unshift({
					id: `HIST_${Date.now()}_${Math.random()}`,
					applicationId: id,
					action: actionName,
					adminName: 'Admin', // Lấy từ user đang đăng nhập thực tế
					timestamp,
					note: status === 'Rejected' ? `Lý do: ${reason}` : 'Đã duyệt đơn'
				});
			}
		});

		syncLocal('qlclb_apps', newApps, setApplications);
		syncLocal('qlclb_hist', newHistories, setHistories);
		message.success(`Đã ${actionName.toLowerCase()} ${appIds.length} đơn!`);
	};

	// --- BULK ACTION: CHUYỂN CLB ---
	const transferMembers = (memberIds: string[], newClubId: string) => {
		let newApps = [...applications];
		let newHistories = [...histories];
		const newClubName = clubs.find(c => c.id === newClubId)?.name;

		memberIds.forEach(id => {
			const idx = newApps.findIndex(a => a.id === id);
			if (idx > -1) {
				const oldClubName = clubs.find(c => c.id === newApps[idx].clubId)?.name;
				newApps[idx].clubId = newClubId;

				newHistories.unshift({
					id: `HIST_${Date.now()}_${Math.random()}`,
					applicationId: id,
					action: 'Chuyển CLB',
					adminName: 'Admin',
					timestamp: moment().format('HH:mm DD/MM/YYYY'),
					note: `Từ [${oldClubName}] sang [${newClubName}]`
				});
			}
		});

		syncLocal('qlclb_apps', newApps, setApplications);
		syncLocal('qlclb_hist', newHistories, setHistories);
		message.success(`Đã chuyển ${memberIds.length} thành viên sang ${newClubName}!`);
	};

	return {
		clubs, applications, histories,
		saveClub, deleteClub, saveApplication, deleteApplication,
		processApplications, transferMembers
	};
};
