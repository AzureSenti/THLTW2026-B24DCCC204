import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import { MinusCircleOutlined } from '@ant-design/icons';
import { Card, Tabs, Table, Button, Space, Modal, Form, Input, Select, InputNumber, Row, Col, Typography, Tag } from 'antd';
import { PlusOutlined, SettingOutlined } from '@ant-design/icons';
import { useModel } from 'umi';

const { Option } = Select;
const { Title, Text } = Typography;

const NganHangCauHoiPage: React.FC = () => {
	const model = useModel('nganhangcauhoi');
	const { blocks, subjects, questions, exams, saveQuestion, generateExam } = model || {};

	const [formQ] = Form.useForm();
	const [formExam] = Form.useForm();
	const [modalQ, setModalQ] = useState(false);
	const [modalExam, setModalExam] = useState(false);
	const [viewExam, setViewExam] = useState<any>(null); // State xem chi tiết đề

	// Filter cho Ngân hàng câu hỏi
	const [filterSub, setFilterSub] = useState<string>();
	const [filterDiff, setFilterDiff] = useState<string>();

	// Dữ liệu câu hỏi sau khi lọc
	const filteredQuestions = questions?.filter(q => {
		return (!filterSub || q.subjectId === filterSub) && (!filterDiff || q.difficulty === filterDiff);
	}) || [];

	const diffColors = { 'Dễ': 'green', 'Trung bình': 'blue', 'Khó': 'orange', 'Rất khó': 'red' };

	return (
		<PageContainer title="Hệ thống Quản lý Ngân hàng Câu hỏi & Đề thi">
			<Card>
				<Tabs defaultActiveKey="2">

					{/* TAB 1: DANH MỤC (Lược giản hiển thị để tập trung tính năng chính) */}
					<Tabs.TabPane tab="Danh mục chung" key="1">
						<Row gutter={16}>
							<Col span={12}>
								<Table title={() => <b>Khối kiến thức</b>} dataSource={blocks} columns={[{ title: 'Tên khối', dataIndex: 'name' }]} rowKey="id" pagination={false} />
							</Col>
							<Col span={12}>
								<Table title={() => <b>Môn học</b>} dataSource={subjects} columns={[{ title: 'Mã môn', dataIndex: 'code' }, { title: 'Tên môn', dataIndex: 'name' }]} rowKey="id" pagination={false} />
							</Col>
						</Row>
					</Tabs.TabPane>

					{/* TAB 2: QUẢN LÝ CÂU HỎI */}
					<Tabs.TabPane tab="Ngân hàng Câu hỏi" key="2">
						<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
							<Space>
								<Select placeholder="Lọc theo môn" allowClear style={{ width: 200 }} onChange={setFilterSub}>
									{subjects?.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
								</Select>
								<Select placeholder="Lọc độ khó" allowClear style={{ width: 150 }} onChange={setFilterDiff}>
									{Object.keys(diffColors).map(d => <Option key={d} value={d}>{d}</Option>)}
								</Select>
							</Space>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => { formQ.resetFields(); setModalQ(true); }}>Thêm câu hỏi</Button>
						</div>
						<Table
							dataSource={filteredQuestions}
							rowKey="id"
							columns={[
								{ title: 'Mã CH', dataIndex: 'code', width: 100 },
								{ title: 'Môn học', dataIndex: 'subjectId', render: id => subjects?.find(s => s.id === id)?.name },
								{ title: 'Khối kiến thức', dataIndex: 'blockId', render: id => blocks?.find(b => b.id === id)?.name },
								{ title: 'Nội dung', dataIndex: 'content', width: '40%' },
								{ title: 'Độ khó', dataIndex: 'difficulty', render: d => <Tag color={(diffColors as any)[d]}>{d}</Tag> }
							]}
						/>
					</Tabs.TabPane>

					{/* TAB 3: QUẢN LÝ & TẠO ĐỀ THI */}
					<Tabs.TabPane tab="Quản lý Đề thi" key="3">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<SettingOutlined />} onClick={() => { formExam.resetFields(); setModalExam(true); }}>
								Tạo đề thi mới theo cấu trúc
							</Button>
						</div>
						<Table
							dataSource={exams}
							rowKey="id"
							columns={[
								{ title: 'Tên đề thi', dataIndex: 'name', render: t => <b>{t}</b> },
								{ title: 'Môn học', dataIndex: 'subjectId', render: id => subjects?.find(s => s.id === id)?.name },
								{ title: 'Ngày tạo', dataIndex: 'createdAt' },
								{ title: 'Số lượng câu hỏi', render: (_, r) => r.questionIds.length },
								{ title: 'Thao tác', render: (_, r) => <Button size="small" onClick={() => setViewExam(r)}>Xem chi tiết</Button> }
							]}
						/>
					</Tabs.TabPane>
				</Tabs>
			</Card>

			{/* --- MODAL THÊM CÂU HỎI --- */}
			<Modal title="Thêm câu hỏi mới" visible={modalQ} onCancel={() => setModalQ(false)} onOk={() => formQ.submit()}>
				<Form form={formQ} layout="vertical" onFinish={(vals) => { saveQuestion(vals); setModalQ(false); }}>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="code" label="Mã câu hỏi" rules={[{ required: true }]}><Input /></Form.Item></Col>
						<Col span={12}>
							<Form.Item name="subjectId" label="Môn học" rules={[{ required: true }]}>
								<Select>{subjects?.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}</Select>
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name="blockId" label="Khối kiến thức" rules={[{ required: true }]}>
								<Select>{blocks?.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}</Select>
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name="difficulty" label="Mức độ khó" rules={[{ required: true }]}>
								<Select>{Object.keys(diffColors).map(d => <Option key={d} value={d}>{d}</Option>)}</Select>
							</Form.Item>
						</Col>
					</Row>
					<Form.Item name="content" label="Nội dung câu hỏi" rules={[{ required: true }]}><Input.TextArea rows={4} /></Form.Item>
				</Form>
			</Modal>

			{/* --- MODAL TẠO ĐỀ THI (SỬ DỤNG FORM.LIST) --- */}
			<Modal title="Tạo Đề Thi Theo Cấu Trúc" visible={modalExam} onCancel={() => setModalExam(false)} onOk={() => formExam.submit()} width={700} okText="Sinh đề thi tự động">
				<Form form={formExam} layout="vertical" onFinish={(vals) => {
					const res = generateExam(vals.name, vals.subjectId, vals.requirements, vals.saveStruct);
					if (res) setModalExam(false); // Chỉ đóng nếu sinh đề thành công
				}}>
					<Form.Item name="name" label="Tên đề thi" rules={[{ required: true }]}><Input placeholder="VD: Đề thi cuối kỳ CSDL Kì 1" /></Form.Item>
					<Form.Item name="subjectId" label="Chọn môn học" rules={[{ required: true }]}>
						<Select>{subjects?.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}</Select>
					</Form.Item>

					<Card title="Cấu trúc ma trận đề thi" size="small" style={{ background: '#fafafa' }}>
						<Form.List name="requirements" initialValue={[{}]}>
							{(fields, { add, remove }) => (
								<>
									{fields.map(({ key, name, ...restField }) => (
										<Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
											<Form.Item {...restField} name={[name, 'blockId']} rules={[{ required: true, message: 'Chọn khối' }]}>
												<Select placeholder="Khối kiến thức" style={{ width: 200 }}>{blocks?.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}</Select>
											</Form.Item>
											<Form.Item {...restField} name={[name, 'difficulty']} rules={[{ required: true, message: 'Chọn độ khó' }]}>
												<Select placeholder="Độ khó" style={{ width: 130 }}>{Object.keys(diffColors).map(d => <Option key={d} value={d}>{d}</Option>)}</Select>
											</Form.Item>
											<Form.Item {...restField} name={[name, 'count']} rules={[{ required: true, message: 'Nhập SL' }]}>
												<InputNumber placeholder="Số lượng" min={1} style={{ width: 100 }} />
											</Form.Item>
											<MinusCircleOutlined onClick={() => remove(name)} style={{ color: 'red' }} />
										</Space>
									))}
									<Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>Thêm tiêu chí</Button>
								</>
							)}
						</Form.List>
					</Card>
				</Form>
			</Modal>

			{/* --- MODAL XEM CHI TIẾT ĐỀ THI ĐÃ TẠO --- */}
			<Modal title={`Chi tiết: ${viewExam?.name}`} visible={!!viewExam} onCancel={() => setViewExam(null)} footer={null} width={800}>
				{viewExam && (
					<div>
						<Title level={4} style={{ textAlign: 'center' }}>ĐỀ THI MÔN: {subjects?.find(s => s.id === viewExam.subjectId)?.name}</Title>
						<hr />
						{viewExam.questionIds.map((qId: string, index: number) => {
							const q = questions?.find(item => item.id === qId);
							return (
								<div key={qId} style={{ marginBottom: 16 }}>
									<b>Câu {index + 1}:</b> ({q?.difficulty} - {blocks?.find(b => b.id === q?.blockId)?.name}) <br/>
									<Text>{q?.content}</Text>
								</div>
							);
						})}
					</div>
				)}
			</Modal>

		</PageContainer>
	);
};
export default NganHangCauHoiPage;
