import { useState, useEffect } from 'react';
import { message } from 'antd';

export default () => {
	const [books, setBooks] = useState<QuanLyVanBang.DiplomaBook[]>([]);
	const [decisions, setDecisions] = useState<QuanLyVanBang.Decision[]>([]);
	const [fields, setFields] = useState<QuanLyVanBang.CustomField[]>([]);
	const [diplomas, setDiplomas] = useState<QuanLyVanBang.Diploma[]>([]);

	useEffect(() => {
		setBooks(JSON.parse(localStorage.getItem('qlvb_books') || '[]'));
		setDecisions(JSON.parse(localStorage.getItem('qlvb_decs') || '[]'));
		setFields(JSON.parse(localStorage.getItem('qlvb_fields') || '[]'));
		setDiplomas(JSON.parse(localStorage.getItem('qlvb_dips') || '[]'));
	}, []);

	const syncLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	const saveBook = (b: any) => syncLocal('qlvb_books', [{...b, id: b.id || `B_${Date.now()}`, currentEntryNumber: b.currentEntryNumber || 1}, ...books.filter(i => i.id !== b.id)], setBooks);
	const saveDecision = (d: any) => syncLocal('qlvb_decs', [{...d, id: d.id || `D_${Date.now()}`, lookupCount: d.lookupCount || 0}, ...decisions.filter(i => i.id !== d.id)], setDecisions);
	const saveField = (f: any) => syncLocal('qlvb_fields', [{...f, id: f.id || `F_${Date.now()}`}, ...fields.filter(i => i.id !== f.id)], setFields);

	const saveDiploma = (diplomaData: any) => {
		let newDiplomas = [...diplomas];
		let newBooks = [...books];

		if (!diplomaData.id) {
			const decision = decisions.find(d => d.id === diplomaData.decisionId);
			const bookIndex = newBooks.findIndex(b => b.id === decision?.bookId);

			if (bookIndex === -1) {
				message.error('Không tìm thấy Sổ văn bằng hợp lệ!');
				return false;
			}

			const currentEntryNo = newBooks[bookIndex].currentEntryNumber;
			newBooks[bookIndex].currentEntryNumber += 1; // Cập nhật sổ

			const newDip = {
				...diplomaData,
				id: `DIP_${Date.now()}`,
				entryNo: currentEntryNo
			};
			newDiplomas = [newDip, ...newDiplomas];

			syncLocal('qlvb_books', newBooks, setBooks);
		} else {
			const idx = newDiplomas.findIndex(d => d.id === diplomaData.id);
			newDiplomas[idx] = { ...newDiplomas[idx], ...diplomaData };
		}

		syncLocal('qlvb_dips', newDiplomas, setDiplomas);
		message.success('Đã lưu thông tin văn bằng!');
		return true;
	};

	const lookupDiploma = (searchParams: any) => {
		const validParams = Object.values(searchParams).filter(val => val !== undefined && val !== null && val !== '');
		if (validParams.length < 2) {
			message.error('Vui lòng nhập ít nhất 2 thông tin để tra cứu!');
			return null;
		}

		const result = diplomas.find(dip => {
			let isMatch = true;
			if (searchParams.diplomaNo && dip.diplomaNo !== searchParams.diplomaNo) isMatch = false;
			if (searchParams.entryNo && dip.entryNo !== Number(searchParams.entryNo)) isMatch = false;
			if (searchParams.studentId && dip.studentId !== searchParams.studentId) isMatch = false;
			if (searchParams.fullName && !dip.fullName.toLowerCase().includes(searchParams.fullName.toLowerCase())) isMatch = false;
			if (searchParams.dob && dip.dob !== searchParams.dob.format('YYYY-MM-DD')) isMatch = false;
			return isMatch;
		});

		if (result) {
			const decIndex = decisions.findIndex(d => d.id === result.decisionId);
			if (decIndex > -1) {
				const newDecs = [...decisions];
				newDecs[decIndex].lookupCount += 1;
				syncLocal('qlvb_decs', newDecs, setDecisions);
			}
			message.success('Tìm thấy 1 văn bằng hợp lệ!');
		} else {
			message.warning('Không tìm thấy văn bằng nào khớp với thông tin!');
		}

		return result;
	};

	return {
		books, decisions, fields, diplomas,
		saveBook, saveDecision, saveField, saveDiploma, lookupDiploma
	};
};
