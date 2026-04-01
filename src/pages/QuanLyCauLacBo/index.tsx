import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Tabs, Table, Button, Space, Modal, Form, Input, Select,
	DatePicker, Popconfirm, Tag, Row, Col, Statistic, Avatar,
	Switch, Badge, Timeline, Progress, Typography
} from 'antd';
import {
	PlusOutlined, CheckCircleOutlined, CloseCircleOutlined,
	SwapOutlined, HistoryOutlined
} from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Text } = Typography;

const QuanLyCauLacBo: React.FC = () => {
	const model = useModel('quanlycaulacbo');
	const {
		clubs, applications, histories,
		saveClub, deleteClub, saveApplication, deleteApplication,
		processApplications, transferMembers
	} = model || {};

	const [activeTab, setActiveTab] = useState('1');
	const [filterClubId, setFilterClubId] = useState<string>('ALL');

	// --- FORMS ---
	const [formClub] = Form.useForm();
	const [formApp] = Form.useForm();

	// --- MODALS & STATES ---
	const [modalClub, setModalClub] = useState(false);
	const [modalApp, setModalApp] = useState(false); // Modal tạo đơn đăng ký
	const [modalReject, setModalReject] = useState(false);
	const [modalTransfer, setModalTransfer] = useState(false);
	const [viewHistoryAppId, setViewHistoryAppId] = useState<string | null>(null);

	const [editingId, setEditingId] = useState<string | null>(null);
	const [rejectReason, setRejectReason] = useState('');
	const [transferTargetId, setTransferTargetId] = useState('');

	// Row Selections (Dùng cho Thao tác hàng loạt)
	const [selectedAppIds, setSelectedAppIds] = useState<React.Key[]>([]);
	const [selectedMemberIds, setSelectedMemberIds] = useState<React.Key[]>([]);

	// ================= DASHBOARD & THỐNG KÊ =================
	const DashboardTab = () => (
		<div style={{ marginBottom: 24 }}>
			<Row gutter={16}>
				<Col span={6}><Card><Statistic title="Tổng số Câu lạc bộ" value={clubs?.length || 0} /></Card></Col>
				<Col span={6}><Card><Statistic title="Đơn chờ duyệt" value={applications?.filter(a=>a.status === 'Pending').length || 0} valueStyle={{ color: '#faad14' }} /></Card></Col>
				<Col span={6}><Card><Statistic title="Thành viên chính thức" value={applications?.filter(a=>a.status === 'Approved').length || 0} valueStyle={{ color: '#52c41a' }} /></Card></Col>
				<Col span={6}><Card><Statistic title="Đơn bị từ chối" value={applications?.filter(a=>a.status === 'Rejected').length || 0} valueStyle={{ color: '#ff4d4f' }} /></Card></Col>
			</Row>

			<Card title="Thống kê Tỉ lệ Đơn đăng ký theo từng Câu lạc bộ" style={{ marginTop: 16 }}>
				<Row gutter={[24, 24]}>
					{clubs?.map(club => {
						const appsInClub = applications?.filter(a => a.clubId === club.id) || [];
						const total = appsInClub.length;
						const safeTotal = total > 0 ? total : 1;

						const pending = appsInClub.filter(a => a.status === 'Pending').length;
						const approved = appsInClub.filter(a => a.status === 'Approved').length;
						const rejected = appsInClub.filter(a => a.status === 'Rejected').length;

						return (
							<Col span={8} key={club.id}>
								<Card type="inner" title={<Text strong>{club.name}</Text>} style={{ background: '#fafafa' }}>
									<div style={{ marginBottom: 12 }}>
										<div style={{ display: 'flex', justifyContent: 'space-between' }}>
											<Text type="warning">Chờ duyệt</Text>
											<Text>{pending} đơn</Text>
										</div>
										<Progress percent={total === 0 ? 0 : Math.round((pending / safeTotal) * 100)} strokeColor="#faad14" size="small" />
									</div>

									<div style={{ marginBottom: 12 }}>
										<div style={{ display: 'flex', justifyContent: 'space-between' }}>
											<Text type="success">Đã duyệt</Text>
											<Text>{approved} đơn</Text>
										</div>
										<Progress percent={total === 0 ? 0 : Math.round((approved / safeTotal) * 100)} strokeColor="#52c41a" size="small" />
									</div>

									<div>
										<div style={{ display: 'flex', justifyContent: 'space-between' }}>
											<Text type="danger">Từ chối</Text>
											<Text>{rejected} đơn</Text>
										</div>
										<Progress percent={total === 0 ? 0 : Math.round((rejected / safeTotal) * 100)} strokeColor="#ff4d4f" size="small" />
									</div>
								</Card>
							</Col>
						);
					})}
				</Row>
			</Card>
		</div>
	);

	// ================= CẤU HÌNH CỘT =================
	const clubColumns = [
		{ title: 'Ảnh', dataIndex: 'avatar', render: (v: string) => <Avatar src={v || 'https://joeschmoe.io/api/v1/random'} size="large" /> },
		{ title: 'Tên CLB', dataIndex: 'name', render: (t: string) => <b>{t}</b>, sorter: (a: any, b: any) => a.name.localeCompare(b.name) },
		{ title: 'Ngày TL', dataIndex: 'foundedDate' },
		{ title: 'Chủ nhiệm', dataIndex: 'leader' },
		{ title: 'Hoạt động', dataIndex: 'isActive', render: (v: boolean) => <Badge status={v ? 'success' : 'error'} text={v ? 'Đang HĐ' : 'Dừng'} /> },
		{
			title: 'Thao tác', align: 'center' as const,
			render: (_: any, r: any) => (
				<Space>
					<Button size="small" type="dashed" onClick={() => { setFilterClubId(r.id); setActiveTab('4'); }}>Xem TV</Button>
					<Button size="small" onClick={() => { setEditingId(r.id); formClub.setFieldsValue({...r, foundedDate: moment(r.foundedDate)}); setModalClub(true); }}>Sửa</Button>
					<Popconfirm title="Xóa CLB này?" onConfirm={() => deleteClub(r.id)}>
						<Button size="small" danger>Xóa</Button>
					</Popconfirm>
				</Space>
			)
		}
	];

	const appColumns = [
		{ title: 'Họ tên', dataIndex: 'fullName', render: (t: string, r: any) => <div><b>{t}</b><br/><span style={{fontSize:12}}>{r.email}</span></div> },
		{ title: 'SĐT', dataIndex: 'phone' },
		{ title: 'Câu lạc bộ', dataIndex: 'clubId', render: (id: string) => clubs?.find(c => c.id === id)?.name },
		{ title: 'Lý do/Sở trường', render: (_: any, r: any) => <div style={{maxWidth: 200}}><i>{r.reason}</i><br/><Tag>{r.skills}</Tag></div> },
		{
			title: 'Trạng thái', dataIndex: 'status',
			render: (s: string, r: any) => (
				<>
					{s === 'Pending' && <Tag color="warning">Chờ duyệt</Tag>}
					{s === 'Approved' && <Tag color="success">Đã duyệt</Tag>}
					{s === 'Rejected' && <Tag color="error">Từ chối</Tag>}
					{r.rejectReason && <div style={{fontSize: 11, color: 'red', marginTop: 4}}>{r.rejectReason}</div>}
				</>
			)
		},
		{
			title: 'Thao tác', align: 'center' as const,
			render: (_: any, r: any) => (
				<Space>
					<Button size="small" icon={<HistoryOutlined />} onClick={() => setViewHistoryAppId(r.id)}>Lịch sử</Button>
					<Popconfirm title="Xóa đơn này?" onConfirm={() => deleteApplication(r.id)}>
						<Button size="small" danger>Xóa</Button>
					</Popconfirm>
				</Space>
			)
		}
	];

	// ================= RENDER GIAO DIỆN =================
	return (
		<PageContainer title="Quản lý Câu lạc bộ & Thành viên">
			<Card>
				<Tabs activeKey={activeTab} onChange={setActiveTab} type="card">

					<Tabs.TabPane tab="Dashboard & Thống kê" key="1"><DashboardTab /></Tabs.TabPane>

					{/* TAB: CÂU LẠC BỘ */}
					<Tabs.TabPane tab="Danh sách CLB" key="2">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => { formClub.resetFields(); setEditingId(null); setModalClub(true); }}>Thêm CLB</Button>
						</div>
						<Table dataSource={clubs} columns={clubColumns} rowKey="id" />
					</Tabs.TabPane>

					{/* TAB: ĐƠN ĐĂNG KÝ (PENDING/ALL) */}
					<Tabs.TabPane tab="Quản lý Đơn đăng ký" key="3">
						<div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#e6f7ff', padding: 12, borderRadius: 8 }}>
							<div>
								<b>Thao tác hàng loạt: </b>
								<span style={{ marginLeft: 8 }}>Đã chọn <strong style={{color:'red'}}>{selectedAppIds.length}</strong> đơn</span>
							</div>
							<Space>
								<Button type="primary" icon={<CheckCircleOutlined />} disabled={selectedAppIds.length === 0}
												onClick={() => { processApplications(selectedAppIds as string[], 'Approved'); setSelectedAppIds([]); }}>
									Duyệt các đơn đã chọn
								</Button>
								<Button danger type="primary" icon={<CloseCircleOutlined />} disabled={selectedAppIds.length === 0}
												onClick={() => setModalReject(true)}>
									Từ chối các đơn đã chọn
								</Button>
								<Button onClick={() => { formApp.resetFields(); setModalApp(true); }}>+ Tạo đơn thủ công</Button>
							</Space>
						</div>
						<Table
							dataSource={applications}
							columns={appColumns}
							rowKey="id"
							rowSelection={{ selectedRowKeys: selectedAppIds, onChange: setSelectedAppIds }}
						/>
					</Tabs.TabPane>

					{/* TAB: THÀNH VIÊN CLB (ĐÃ APPROVED) */}
					<Tabs.TabPane tab="Thành viên CLB" key="4">
						<div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
							<Select value={filterClubId} style={{ width: 300 }} onChange={setFilterClubId}>
								<Option value="ALL">-- Tất cả Câu lạc bộ --</Option>
								{clubs?.map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
							</Select>
							<Button type="primary" icon={<SwapOutlined />} disabled={selectedMemberIds.length === 0} onClick={() => setModalTransfer(true)}>
								Chuyển CLB cho {selectedMemberIds.length} thành viên
							</Button>
						</div>
						<Table
							dataSource={applications?.filter(a => a.status === 'Approved' && (filterClubId === 'ALL' || a.clubId === filterClubId))}
							columns={appColumns.filter(c => c.dataIndex !== 'status')} // Ẩn cột trạng thái
							rowKey="id"
							rowSelection={{ selectedRowKeys: selectedMemberIds, onChange: setSelectedMemberIds }}
						/>
					</Tabs.TabPane>
				</Tabs>
			</Card>

			{/* ================= MODALS ================= */}

			{/* Modal: Thêm/Sửa CLB */}
			<Modal title={editingId ? "Sửa CLB" : "Thêm CLB"} visible={modalClub} onCancel={() => setModalClub(false)} onOk={() => formClub.submit()} width={600}>
				<Form form={formClub} layout="vertical" onFinish={v => { saveClub({...v, id: editingId, foundedDate: v.foundedDate.format('YYYY-MM-DD')}); setModalClub(false); }}>
					<Row gutter={16}>
						<Col span={16}><Form.Item name="name" label="Tên CLB" rules={[{required:true}]}><Input/></Form.Item></Col>
						<Col span={8}><Form.Item name="isActive" label="Trạng thái HĐ" valuePropName="checked" initialValue={true}><Switch checkedChildren="Có" unCheckedChildren="Không" /></Form.Item></Col>
						<Col span={12}><Form.Item name="leader" label="Chủ nhiệm" rules={[{required:true}]}><Input/></Form.Item></Col>
						<Col span={12}><Form.Item name="foundedDate" label="Ngày thành lập" rules={[{required:true}]}><DatePicker style={{width:'100%'}} format="DD/MM/YYYY" /></Form.Item></Col>
						<Col span={24}><Form.Item name="avatar" label="Link Ảnh đại diện"><Input placeholder="Nhập đường dẫn URL ảnh (nếu có)"/></Form.Item></Col>
						<Col span={24}><Form.Item name="description" label="Mô tả (Hỗ trợ thẻ HTML)"><Input.TextArea rows={4}/></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			{/* Modal: Tạo đơn đăng ký tham gia CLB */}
			<Modal title="Tạo đơn đăng ký tham gia CLB" visible={modalApp} onCancel={() => setModalApp(false)} onOk={() => formApp.submit()} width={700} okText="Gửi đơn đăng ký">
				<Form form={formApp} layout="vertical" onFinish={(values) => { saveApplication(values); setModalApp(false); }}>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}><Input placeholder="VD: Nguyễn Văn A" /></Form.Item></Col>
						<Col span={12}><Form.Item name="email" label="Email liên hệ" rules={[{ required: true, type: 'email', message: 'Email không hợp lệ!' }]}><Input placeholder="VD: nguyenvana@gmail.com" /></Form.Item></Col>
						<Col span={12}><Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Vui lòng nhập SĐT!' }]}><Input placeholder="VD: 0912345678" /></Form.Item></Col>
						<Col span={12}>
							<Form.Item name="gender" label="Giới tính" rules={[{ required: true, message: 'Vui lòng chọn giới tính!' }]}>
								<Select placeholder="Chọn giới tính">
									<Option value="Nam">Nam</Option>
									<Option value="Nữ">Nữ</Option>
									<Option value="Khác">Khác</Option>
								</Select>
							</Form.Item>
						</Col>
						<Col span={24}><Form.Item name="address" label="Địa chỉ hiện tại" rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}><Input placeholder="VD: Quận 1, TP.HCM" /></Form.Item></Col>
						<Col span={24}>
							<Form.Item name="clubId" label="Câu lạc bộ muốn tham gia" rules={[{ required: true, message: 'Vui lòng chọn CLB!' }]}>
								<Select placeholder="-- Chọn một Câu lạc bộ --" showSearch optionFilterProp="children">
									{clubs?.filter(c => c.isActive).map(c => (
										<Option key={c.id} value={c.id}>{c.name}</Option>
									))}
								</Select>
							</Form.Item>
						</Col>
						<Col span={24}><Form.Item name="skills" label="Sở trường / Năng khiếu" rules={[{ required: true, message: 'Vui lòng nhập sở trường!' }]}><Input.TextArea rows={2} placeholder="VD: Hát, Đánh đàn guitar, Lập trình React..." /></Form.Item></Col>
						<Col span={24}><Form.Item name="reason" label="Lý do muốn tham gia" rules={[{ required: true, message: 'Vui lòng nhập lý do!' }]}><Input.TextArea rows={3} placeholder="Mô tả lý do bạn muốn tham gia câu lạc bộ này..." /></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			{/* Modal: Từ chối hàng loạt */}
			<Modal title="Từ chối đơn đăng ký" visible={modalReject} onCancel={() => setModalReject(false)}
						 onOk={() => {
							 if(!rejectReason.trim()) return alert('Bắt buộc nhập lý do!');
							 processApplications(selectedAppIds as string[], 'Rejected', rejectReason);
							 setSelectedAppIds([]); setModalReject(false); setRejectReason('');
						 }}>
				<p>Bạn đang từ chối <b>{selectedAppIds.length}</b> đơn đăng ký. Vui lòng nhập lý do:</p>
				<Input.TextArea rows={3} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Nhập lý do từ chối (Bắt buộc)..." />
			</Modal>

			{/* Modal: Chuyển CLB hàng loạt */}
			<Modal title="Chuyển Câu Lạc Bộ" visible={modalTransfer} onCancel={() => setModalTransfer(false)}
						 onOk={() => {
							 if(!transferTargetId) return alert('Vui lòng chọn CLB đích!');
							 transferMembers(selectedMemberIds as string[], transferTargetId);
							 setSelectedMemberIds([]); setModalTransfer(false); setTransferTargetId('');
						 }}>
				<p>Chuyển <b>{selectedMemberIds.length}</b> thành viên sang CLB mới:</p>
				<Select style={{width: '100%'}} value={transferTargetId} onChange={setTransferTargetId} placeholder="Chọn CLB đích">
					{clubs?.filter(c => c.isActive).map(c => <Option key={c.id} value={c.id}>{c.name}</Option>)}
				</Select>
			</Modal>

			{/* Modal: Lịch sử thao tác */}
			<Modal title="Lịch sử thao tác" visible={!!viewHistoryAppId} onCancel={() => setViewHistoryAppId(null)} footer={null}>
				<Timeline>
					{histories?.filter(h => h.applicationId === viewHistoryAppId).map(h => (
						<Timeline.Item key={h.id} color={h.action === 'Từ chối' ? 'red' : h.action === 'Duyệt' ? 'green' : 'blue'}>
							<p style={{ margin: 0 }}><b>{h.action}</b> bởi {h.adminName} lúc {h.timestamp}</p>
							<p style={{ margin: 0, color: 'gray' }}>{h.note}</p>
						</Timeline.Item>
					))}
					<Timeline.Item color="gray">
						<p>Nộp đơn đăng ký lúc {moment(applications?.find(a => a.id === viewHistoryAppId)?.appliedAt).format('HH:mm DD/MM/YYYY')}</p>
					</Timeline.Item>
				</Timeline>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyCauLacBo;
