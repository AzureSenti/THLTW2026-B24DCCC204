import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import { Card, Tabs, Table, Button, Modal, Form, Input, Select, DatePicker, InputNumber, Row, Col, Descriptions, Typography, Tag } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Title, Text } = Typography;

const QuanLyVanBangPage: React.FC = () => {
	const {
		books, decisions, fields, diplomas,
		saveBook, saveDecision, saveField, saveDiploma, lookupDiploma
	} = useModel('quanlyvanbang') || {};

	const [formBook] = Form.useForm();
	const [formDec] = Form.useForm();
	const [formField] = Form.useForm();
	const [formDip] = Form.useForm();
	const [formLookup] = Form.useForm();

	const [modalType, setModalType] = useState<string | null>(null);
	const [lookupResult, setLookupResult] = useState<any>(null);

	const renderCustomFields = () => {
		return fields?.map(f => {
			let inputControl;
			if (f.type === 'Number') inputControl = <InputNumber style={{width: '100%'}} />;
			else if (f.type === 'Date') inputControl = <DatePicker style={{width: '100%'}} format="DD/MM/YYYY" />;
			else inputControl = <Input />;

			return (
				<Col span={12} key={f.id}>
					<Form.Item name={['customData', f.id]} label={f.name}>
						{inputControl}
					</Form.Item>
				</Col>
			);
		});
	};

	return (
		<PageContainer title="Quản lý Hệ thống Văn bằng Tốt nghiệp">
			<Card>
				<Tabs defaultActiveKey="4">

					<Tabs.TabPane tab="Sổ VB & Quyết định" key="1">
						<Row gutter={24}>
							<Col span={10}>
								<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
									<b>Danh sách Sổ văn bằng</b>
									<Button size="small" type="primary" onClick={() => { formBook.resetFields(); setModalType('book'); }}>Thêm Sổ</Button>
								</div>
								<Table dataSource={books} size="small" columns={[
									{ title: 'Năm', dataIndex: 'year' },
									{ title: 'Số vào sổ kế tiếp', dataIndex: 'currentEntryNumber', render: v => <Tag color="blue">{v}</Tag> }
								]} rowKey="id" />
							</Col>
							<Col span={14}>
								<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
									<b>Danh sách Quyết định Tốt nghiệp</b>
									<Button size="small" type="primary" onClick={() => { formDec.resetFields(); setModalType('dec'); }}>Thêm Quyết định</Button>
								</div>
								<Table dataSource={decisions} size="small" columns={[
									{ title: 'Số QĐ', dataIndex: 'decisionNo' },
									{ title: 'Sổ VB', dataIndex: 'bookId', render: id => books?.find(b => b.id === id)?.year },
									{ title: 'Lượt tra cứu', dataIndex: 'lookupCount', render: v => <Tag color="green">{v}</Tag> }
								]} rowKey="id" />
							</Col>
						</Row>
					</Tabs.TabPane>

					<Tabs.TabPane tab="Cấu hình Phụ lục VB" key="2">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" onClick={() => { formField.resetFields(); setModalType('field'); }}>Thêm Trường thông tin</Button>
						</div>
						<Table dataSource={fields} columns={[
							{ title: 'Tên trường', dataIndex: 'name' },
							{ title: 'Kiểu dữ liệu', dataIndex: 'type', render: t => <Tag>{t}</Tag> }
						]} rowKey="id" />
					</Tabs.TabPane>

					<Tabs.TabPane tab="Quản lý Văn bằng" key="3">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" onClick={() => { formDip.resetFields(); setModalType('dip'); }}>Cấp Văn bằng mới</Button>
						</div>
						<Table dataSource={diplomas} columns={[
							{ title: 'Số vào sổ', dataIndex: 'entryNo', render: v => <b style={{color: 'red'}}>{v}</b> },
							{ title: 'Số hiệu VB', dataIndex: 'diplomaNo' },
							{ title: 'Mã SV', dataIndex: 'studentId' },
							{ title: 'Họ tên', dataIndex: 'fullName' },
							{ title: 'Quyết định', dataIndex: 'decisionId', render: id => decisions?.find(d => d.id === id)?.decisionNo }
						]} rowKey="id" />
					</Tabs.TabPane>

					<Tabs.TabPane tab="Tra cứu Văn bằng (Công khai)" key="4">
						<Card style={{ background: '#fafafa', marginBottom: 24 }}>
							<Form form={formLookup} layout="vertical" onFinish={(vals) => setLookupResult(lookupDiploma(vals))}>
								<Row gutter={16}>
									<Col span={8}><Form.Item name="diplomaNo" label="Số hiệu văn bằng"><Input /></Form.Item></Col>
									<Col span={8}><Form.Item name="entryNo" label="Số vào sổ"><InputNumber style={{width: '100%'}} /></Form.Item></Col>
									<Col span={8}><Form.Item name="studentId" label="Mã sinh viên"><Input /></Form.Item></Col>
									<Col span={8}><Form.Item name="fullName" label="Họ và tên"><Input /></Form.Item></Col>
									<Col span={8}><Form.Item name="dob" label="Ngày sinh"><DatePicker style={{width: '100%'}} format="DD/MM/YYYY" /></Form.Item></Col>
									<Col span={8}>
										<Button type="primary" htmlType="submit" icon={<SearchOutlined />} style={{ marginTop: 30, width: '100%' }}>
											Tra cứu ngay (Nhập ít nhất 2 trường)
										</Button>
									</Col>
								</Row>
							</Form>
						</Card>

						{lookupResult && (
							<Card title={<Title level={4}>Kết quả xác thực Văn bằng</Title>} bordered>
								<Descriptions bordered column={2}>
									<Descriptions.Item label="Số hiệu Văn bằng">{lookupResult.diplomaNo}</Descriptions.Item>
									<Descriptions.Item label="Số vào sổ gốc"><Text type="danger" strong>{lookupResult.entryNo}</Text></Descriptions.Item>
									<Descriptions.Item label="Sinh viên">{lookupResult.fullName} ({lookupResult.studentId})</Descriptions.Item>
									<Descriptions.Item label="Ngày sinh">{lookupResult.dob}</Descriptions.Item>
									<Descriptions.Item label="Quyết định TN" span={2}>
										{decisions?.find(d => d.id === lookupResult.decisionId)?.decisionNo}
										(Ngày: {decisions?.find(d => d.id === lookupResult.decisionId)?.date})
									</Descriptions.Item>

									{fields?.map(f => {
										const rawValue = lookupResult.customData?.[f.id];
										const displayValue = f.type === 'Date' && rawValue ? moment(rawValue).format('DD/MM/YYYY') : rawValue;
										return <Descriptions.Item key={f.id} label={f.name}>{displayValue || 'N/A'}</Descriptions.Item>;
									})}
								</Descriptions>
							</Card>
						)}
					</Tabs.TabPane>
				</Tabs>
			</Card>

			<Modal title="Thêm Sổ VB" visible={modalType === 'book'} onCancel={() => setModalType(null)} onOk={() => formBook.submit()}>
				<Form form={formBook} onFinish={(v) => { saveBook(v); setModalType(null); }}><Form.Item name="year" label="Năm" rules={[{required:true}]}><InputNumber style={{width: '100%'}} /></Form.Item></Form>
			</Modal>

			<Modal title="Thêm Quyết định" visible={modalType === 'dec'} onCancel={() => setModalType(null)} onOk={() => formDec.submit()}>
				<Form form={formDec} layout="vertical" onFinish={(v) => { saveDecision({...v, date: v.date.format('YYYY-MM-DD')}); setModalType(null); }}>
					<Form.Item name="bookId" label="Sổ VB" rules={[{required:true}]}><Select>{books?.map(b => <Option key={b.id} value={b.id}>Năm {b.year}</Option>)}</Select></Form.Item>
					<Form.Item name="decisionNo" label="Số QĐ" rules={[{required:true}]}><Input /></Form.Item>
					<Form.Item name="date" label="Ngày ban hành" rules={[{required:true}]}><DatePicker style={{width: '100%'}} /></Form.Item>
				</Form>
			</Modal>

			<Modal title="Cấu hình Trường dữ liệu" visible={modalType === 'field'} onCancel={() => setModalType(null)} onOk={() => formField.submit()}>
				<Form form={formField} layout="vertical" onFinish={(v) => { saveField(v); setModalType(null); }}>
					<Form.Item name="name" label="Tên trường (VD: Điểm TB)" rules={[{required:true}]}><Input /></Form.Item>
					<Form.Item name="type" label="Kiểu dữ liệu" rules={[{required:true}]}><Select><Option value="String">Văn bản (String)</Option><Option value="Number">Số (Number)</Option><Option value="Date">Ngày tháng (Date)</Option></Select></Form.Item>
				</Form>
			</Modal>

			<Modal title="Cấp Văn bằng mới" visible={modalType === 'dip'} onCancel={() => setModalType(null)} onOk={() => formDip.submit()} width={800}>
				<Form form={formDip} layout="vertical" onFinish={(v) => {
					const formattedData = { ...v, dob: v.dob.format('YYYY-MM-DD') };
					if (saveDiploma(formattedData)) setModalType(null);
				}}>
					<Row gutter={16}>
						<Col span={24}><Form.Item name="decisionId" label="Quyết định tốt nghiệp" rules={[{required:true}]}><Select>{decisions?.map(d => <Option key={d.id} value={d.id}>{d.decisionNo}</Option>)}</Select></Form.Item></Col>

						<Col span={12}><Form.Item name="diplomaNo" label="Số hiệu VB" rules={[{required:true}]}><Input /></Form.Item></Col>
						<Col span={12}><Form.Item name="studentId" label="Mã Sinh viên" rules={[{required:true}]}><Input /></Form.Item></Col>
						<Col span={12}><Form.Item name="fullName" label="Họ Tên" rules={[{required:true}]}><Input /></Form.Item></Col>
						<Col span={12}><Form.Item name="dob" label="Ngày sinh" rules={[{required:true}]}><DatePicker style={{width:'100%'}} format="DD/MM/YYYY"/></Form.Item></Col>

						<Col span={24}><hr style={{ margin: '10px 0', borderTop: '1px dashed #ccc' }}/><Text type="secondary">Các trường cấu hình bổ sung:</Text></Col>
						{renderCustomFields()}
					</Row>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyVanBangPage;
