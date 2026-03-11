import { useState, useEffect } from 'react';
import { message } from 'antd';

const MOCK_BLOCKS = [{ id: 'B1', name: 'Tổng quan' }, { id: 'B2', name: 'Chuyên sâu' }];
const MOCK_SUBJECTS = [{ id: 'S1', code: 'INT1306', name: 'Cơ sở dữ liệu', credits: 3 }];
const MOCK_QUESTIONS: NganHangCauHoi.Question[] = [
	{ id: 'Q1', code: 'CSDL_01', subjectId: 'S1', blockId: 'B1', difficulty: 'Dễ', content: 'Thực thể là gì?' },
	{ id: 'Q2', code: 'CSDL_02', subjectId: 'S1', blockId: 'B1', difficulty: 'Dễ', content: 'Thuộc tính là gì?' },
	{ id: 'Q3', code: 'CSDL_03', subjectId: 'S1', blockId: 'B1', difficulty: 'Trung bình', content: 'Phân biệt Khóa chính và Khóa ngoại?' },
	{ id: 'Q4', code: 'CSDL_04', subjectId: 'S1', blockId: 'B2', difficulty: 'Khó', content: 'Trình bày dạng chuẩn 3NF?' },
	{ id: 'Q5', code: 'CSDL_05', subjectId: 'S1', blockId: 'B2', difficulty: 'Rất khó', content: 'Viết trigger kiểm tra ràng buộc...' },
];

export default () => {
	const [blocks, setBlocks] = useState<NganHangCauHoi.KnowledgeBlock[]>([]);
	const [subjects, setSubjects] = useState<NganHangCauHoi.Subject[]>([]);
	const [questions, setQuestions] = useState<NganHangCauHoi.Question[]>([]);
	const [structures, setStructures] = useState<NganHangCauHoi.ExamStructure[]>([]);
	const [exams, setExams] = useState<NganHangCauHoi.Exam[]>([]);

	// 1. Load dữ liệu
	useEffect(() => {
		const lBlocks = localStorage.getItem('nhch_blocks');
		const lSubjects = localStorage.getItem('nhch_subjects');
		const lQuestions = localStorage.getItem('nhch_questions');
		const lStructures = localStorage.getItem('nhch_structures');
		const lExams = localStorage.getItem('nhch_exams');

		setBlocks(lBlocks ? JSON.parse(lBlocks) : MOCK_BLOCKS);
		setSubjects(lSubjects ? JSON.parse(lSubjects) : MOCK_SUBJECTS);
		setQuestions(lQuestions ? JSON.parse(lQuestions) : MOCK_QUESTIONS);
		setStructures(lStructures ? JSON.parse(lStructures) : []);
		setExams(lExams ? JSON.parse(lExams) : []);
	}, []);

	const saveToLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	const saveQuestion = (q: NganHangCauHoi.Question) => {
		let newData = [...questions];
		const idx = newData.findIndex(item => item.id === q.id);
		if (idx > -1) newData[idx] = q;
		else newData = [{ ...q, id: `Q_${Date.now()}` }, ...newData];
		saveToLocal('nhch_questions', newData, setQuestions);
		message.success('Đã lưu câu hỏi!');
	};

	const saveBlock = (b: any) => saveToLocal('nhch_blocks', [{...b, id: b.id || `B_${Date.now()}`}, ...blocks.filter(i => i.id !== b.id)], setBlocks);
	const saveSubject = (s: any) => saveToLocal('nhch_subjects', [{...s, id: s.id || `S_${Date.now()}`}, ...subjects.filter(i => i.id !== s.id)], setSubjects);

	// --- THUẬT TOÁN SINH ĐỀ THI TỰ ĐỘNG ---
	const generateExam = (examName: string, subjectId: string, requirements: NganHangCauHoi.ExamRequirement[], saveStructure: boolean) => {
		let selectedQuestionIds: string[] = [];

		// Bước 1: Duyệt qua từng yêu cầu trong cấu trúc đề
		for (const req of requirements) {
			// Lọc ra tập câu hỏi thỏa mãn: Cùng môn + Cùng khối KT + Cùng độ khó
			const availableQs = questions.filter(
				q => q.subjectId === subjectId && q.blockId === req.blockId && q.difficulty === req.difficulty
			);

			// Bước 2: Kiểm tra ràng buộc (Constraint Check)
			if (availableQs.length < req.count) {
				const blockName = blocks.find(b => b.id === req.blockId)?.name;
				message.error(`Lỗi: Không đủ câu hỏi cho [${blockName} - ${req.difficulty}]. Yêu cầu: ${req.count}, Kho có: ${availableQs.length}`);
				return null; // Dừng việc tạo đề ngay lập tức
			}

			// Bước 3: Lấy mẫu ngẫu nhiên (Fisher-Yates Shuffle rút gọn)
			const shuffled = [...availableQs].sort(() => 0.5 - Math.random());
			const pickedIds = shuffled.slice(0, req.count).map(q => q.id);

			selectedQuestionIds.push(...pickedIds);
		}

		// Bước 4: Lưu cấu trúc (Nếu user yêu cầu)
		const structId = `STRUCT_${Date.now()}`;
		if (saveStructure) {
			const newStruct = { id: structId, name: `Cấu trúc: ${examName}`, subjectId, requirements };
			saveToLocal('nhch_structures', [newStruct, ...structures], setStructures);
		}

		// Bước 5: Lưu đề thi
		const newExam: NganHangCauHoi.Exam = {
			id: `EXAM_${Date.now()}`,
			name: examName,
			subjectId,
			structureId: structId,
			questionIds: selectedQuestionIds,
			createdAt: new Date().toLocaleString()
		};
		saveToLocal('nhch_exams', [newExam, ...exams], setExams);
		message.success('Đã tạo đề thi thành công!');
		return newExam;
	};

	return {
		blocks, subjects, questions, structures, exams,
		saveBlock, saveSubject, saveQuestion, generateExam
	};
};
