import { useState, useEffect } from 'react';
import { message } from 'antd';

const INIT_BOARD: QuanLyCongViec.BoardData = {
	'Cần làm': [],
	'Đang làm': [],
	'Hoàn thành': []
};

export default () => {
	const [board, setBoard] = useState<QuanLyCongViec.BoardData>(INIT_BOARD);

	// 1. Tải dữ liệu từ LocalStorage
	useEffect(() => {
		const localData = localStorage.getItem('kanban_board');
		if (localData) {
			setBoard(JSON.parse(localData));
		}
	}, []);

	const syncLocal = (newBoard: QuanLyCongViec.BoardData) => {
		localStorage.setItem('kanban_board', JSON.stringify(newBoard));
		setBoard(newBoard);
	};

	// 2. Thêm hoặc Sửa Task
	const saveTask = (task: QuanLyCongViec.Task, isEdit: boolean) => {
		const newBoard = { ...board };

		if (isEdit) {
			// Tìm cột chứa task hiện tại, xóa nó đi, sau đó thêm task (đã sửa) vào đúng cột status mới
			let foundColumn: QuanLyCongViec.TaskStatus = 'Cần làm';
			let foundIndex = -1;

			for (const status of Object.keys(newBoard) as QuanLyCongViec.TaskStatus[]) {
				const idx = newBoard[status].findIndex(t => t.id === task.id);
				if (idx > -1) {
					foundColumn = status;
					foundIndex = idx;
					break;
				}
			}

			if (foundIndex > -1) {
				newBoard[foundColumn].splice(foundIndex, 1); // Rút task cũ ra
				newBoard[task.status].push(task); // Đẩy task mới vào cột tương ứng
			}
		} else {
			// Thêm mới: Mặc định đẩy vào đầu cột
			newBoard[task.status] = [{ ...task, id: `TASK_${Date.now()}` }, ...newBoard[task.status]];
		}

		syncLocal(newBoard);
		message.success('Đã lưu công việc!');
	};

	// 3. Xóa Task
	const deleteTask = (taskId: string, status: QuanLyCongViec.TaskStatus) => {
		const newBoard = { ...board };
		newBoard[status] = newBoard[status].filter(t => t.id !== taskId);
		syncLocal(newBoard);
		message.success('Đã xóa công việc!');
	};

	// 4. Thuật toán Kéo thả (Drag & Drop Algorithm)
	const moveTask = (
		sourceStatus: QuanLyCongViec.TaskStatus,
		destStatus: QuanLyCongViec.TaskStatus,
		sourceIndex: number,
		destIndex: number
	) => {
		const newBoard = { ...board };
		const sourceList = [...newBoard[sourceStatus]];
		const destList = sourceStatus === destStatus ? sourceList : [...newBoard[destStatus]];

		// Bước 1: Rút phần tử khỏi vị trí cũ
		const [movedTask] = sourceList.splice(sourceIndex, 1);

		// Bước 2: Cập nhật lại status của Task nếu bị kéo sang cột khác
		movedTask.status = destStatus;

		// Bước 3: Chèn phần tử vào vị trí mới
		destList.splice(destIndex, 0, movedTask);

		// Bước 4: Cập nhật lại board
		newBoard[sourceStatus] = sourceList;
		newBoard[destStatus] = destList;

		syncLocal(newBoard);
	};

	// Làm phẳng dữ liệu để phục vụ Dashboard và Table
	const allTasks = Object.values(board).flat();

	return {
		board, allTasks,
		saveTask, deleteTask, moveTask
	};
};
