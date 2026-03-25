declare module QuanLyVanBang {
	export interface DiplomaBook {
		id: string;
		year: number;
		currentEntryNumber: number;
	}

	export interface Decision {
		id: string;
		bookId: string;
		decisionNo: string;
		date: string;
		summary: string;
		lookupCount: number;
	}

	export type FieldType = 'String' | 'Number' | 'Date';
	export interface CustomField {
		id: string;
		name: string;
		type: FieldType;
	}

	export interface Diploma {
		id: string;
		decisionId: string;
		entryNo: number;
		diplomaNo: string;
		studentId: string;
		fullName: string;
		dob: string;
		customData: Record<string, any>;
	}
}
