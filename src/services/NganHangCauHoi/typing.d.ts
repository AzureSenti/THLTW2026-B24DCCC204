declare module NganHangCauHoi {
	export interface KnowledgeBlock {
		id: string;
		name: string;
	}

	export interface Subject {
		id: string;
		code: string;
		name: string;
		credits: number;
	}

	export type Difficulty = 'Dễ' | 'Trung bình' | 'Khó' | 'Rất khó';

	export interface Question {
		id: string;
		code: string;
		subjectId: string;
		blockId: string;
		difficulty: Difficulty;
		content: string;
	}

	export interface ExamRequirement {
		blockId: string;
		difficulty: Difficulty;
		count: number;
	}

	export interface ExamStructure {
		id: string;
		name: string;
		subjectId: string;
		requirements: ExamRequirement[];
	}

	export interface Exam {
		id: string;
		name: string;
		subjectId: string;
		structureId: string;
		questionIds: string[];
		createdAt: string;
	}
}
