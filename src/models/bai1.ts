import { useState, useCallback } from 'react';

const initialData = [
	{ id: 1, name: 'Laptop Dell XPS 13', price: 25000000, quantity: 10 },
	{ id: 2, name: 'iPhone 15 Pro Max', price: 30000000, quantity: 15 },
	{ id: 3, name: 'Samsung Galaxy S24', price: 22000000, quantity: 20 },
	{ id: 4, name: 'iPad Air M2', price: 18000000, quantity: 12 },
	{ id: 5, name: 'MacBook Air M3', price: 28000000, quantity: 8 },
];

export default () => {
	const [data, setData] = useState<QuanLySanPham.Record[]>([]);

	const getDataProduct = useCallback(() => {
		const dataLocalString = localStorage.getItem('product_data');

		if (!dataLocalString) {
			localStorage.setItem('product_data', JSON.stringify(initialData));
			setData(initialData);
		} else {
			setData(JSON.parse(dataLocalString));
		}
	}, []);

	const saveProduct = (product: QuanLySanPham.Record) => {
		const dataLocal: QuanLySanPham.Record[] = JSON.parse(localStorage.getItem('product_data') || '[]');

		const newData = [product, ...dataLocal];

		localStorage.setItem('product_data', JSON.stringify(newData));
		getDataProduct();
	};

	const deleteProduct = (id: number) => {
		const dataLocal: QuanLySanPham.Record[] = JSON.parse(localStorage.getItem('product_data') || '[]');
		const newData = dataLocal.filter((item) => item.id !== id);

		localStorage.setItem('product_data', JSON.stringify(newData));
		getDataProduct();
	};

	return {
		data,
		getDataProduct,
		saveProduct,
		deleteProduct,
	};
};
