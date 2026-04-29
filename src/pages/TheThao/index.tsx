import React, { useState } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Tabs, Table, Button, Space, Modal, Form, Input, Select, DatePicker,
	Popconfirm, Tag, Row, Col, Statistic, Progress, Drawer, Segmented, InputNumber,
	Timeline, Typography, Divider
} from 'antd';
import {
	FireOutlined, CalendarOutlined, TrophyOutlined, RiseOutlined,
	PlusOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

const FitnessApp: React.FC = () => {
	const model = useModel('thethao');
	const {
		workouts, metrics, goals, exercises,
		saveWorkout, deleteWorkout, saveMetric, deleteMetric,
		saveGoal, deleteGoal, updateGoalProgress, saveExercise, deleteExercise
	} = model || {};

	const [activeTab, setActiveTab] = useState('1');

	// Forms
	const [formWorkout] = Form.useForm();
	const [formMetric] = Form.useForm();
	const [formGoal] = Form.useForm();
	const [formEx] = Form.useForm();

	// Modals & Drawers
	const [modalWorkout, setModalWorkout] = useState(false);
	const [modalMetric, setModalMetric] = useState(false);
	const [drawerGoal, setDrawerGoal] = useState(false);
	const [modalEx, setModalEx] = useState(false);
	const [viewEx, setViewEx] = useState<any>(null); // Xem chi tiết bài tập
	const [editingId, setEditingId] = useState<string | null>(null);

	// Filters
	const [workoutSearch, setWorkoutSearch] = useState('');
	const [workoutTypeF, setWorkoutTypeF] = useState('ALL');
	const [goalStatusF, setGoalStatusF] = useState<string>('Tất cả');

	// ================= TAB 1: DASHBOARD =================
	const DashboardTab = () => {
		const currentMonth = moment().format('YYYY-MM');
		const workoutsThisMonth = workouts?.filter(w => w.date.startsWith(currentMonth)) || [];
		const totalCal = workoutsThisMonth.reduce((sum, w) => sum + w.calories, 0);
		const completedGoals = goals?.filter(g => g.status === 'Đã đạt').length || 0;
		const goalPercent = goals?.length ? Math.round((completedGoals / goals.length) * 100) : 0;

		return (
			<div>
				<Row gutter={16}>
					<Col xs={12} md={6}><Card><Statistic title="Buổi tập tháng này" value={workoutsThisMonth.length} prefix={<CalendarOutlined style={{color:'#1890ff'}}/>} /></Card></Col>
					<Col xs={12} md={6}><Card><Statistic title="Calo đã đốt" value={totalCal} prefix={<FireOutlined style={{color:'#ff4d4f'}}/>} suffix="kcal" /></Card></Col>
					<Col xs={12} md={6}><Card><Statistic title="Ngày tập liên tiếp" value={3} prefix={<RiseOutlined style={{color:'#52c41a'}}/>} suffix="ngày" /></Card></Col>
					<Col xs={12} md={6}><Card><Statistic title="Mục tiêu hoàn thành" value={goalPercent} prefix={<TrophyOutlined style={{color:'#faad14'}}/>} suffix="%" /></Card></Col>
				</Row>

				<Row gutter={16} style={{ marginTop: 16 }}>
					<Col xs={24} md={12}>
						<Card title="Cân nặng gần đây">
							<Table
								dataSource={metrics?.sort((a,b)=>moment(b.date).unix() - moment(a.date).unix()).slice(0,5)}
								pagination={false} size="small" rowKey="id"
								columns={[{title:'Ngày', dataIndex:'date'}, {title:'Cân nặng', render: (_,r)=><Text strong>{r.weight} kg</Text>}]}
							/>
						</Card>
					</Col>
					<Col xs={24} md={12}>
						<Card title="5 Buổi tập gần nhất">
							<Timeline>
								{workouts?.sort((a,b)=>moment(b.date).unix() - moment(a.date).unix()).slice(0,5).map(w => (
									<Timeline.Item key={w.id} color={w.status === 'Hoàn thành' ? 'green' : 'red'}>
										<Text strong>{w.name}</Text> <Text type="secondary">({w.date})</Text><br/>
										Đốt {w.calories} kcal trong {w.duration} phút.
									</Timeline.Item>
								))}
							</Timeline>
						</Card>
					</Col>
				</Row>
			</div>
		);
	};

	// ================= TAB 2: NHẬT KÝ TẬP LUYỆN =================
	const workoutData = workouts?.filter(w =>
		w.name.toLowerCase().includes(workoutSearch.toLowerCase()) &&
		(workoutTypeF === 'ALL' || w.type === workoutTypeF)
	);

	const WorkoutTab = () => (
		<div>
			<Row gutter={16} style={{ marginBottom: 16 }}>
				<Col span={8}><Input.Search placeholder="Tìm tên bài tập..." allowClear onSearch={setWorkoutSearch} onChange={e=>setWorkoutSearch(e.target.value)}/></Col>
				<Col span={6}>
					<Select value={workoutTypeF} onChange={setWorkoutTypeF} style={{width:'100%'}}>
						<Option value="ALL">Tất cả loại bài tập</Option>
						{['Cardio', 'Strength', 'Yoga', 'HIIT', 'Other'].map(t => <Option key={t} value={t}>{t}</Option>)}
					</Select>
				</Col>
				<Col span={10} style={{textAlign: 'right'}}>
					<Button type="primary" icon={<PlusOutlined />} onClick={()=>{formWorkout.resetFields(); setEditingId(null); setModalWorkout(true);}}>Thêm Buổi tập</Button>
				</Col>
			</Row>
			<Table dataSource={workoutData} rowKey="id" columns={[
				{ title: 'Ngày', dataIndex: 'date' },
				{ title: 'Bài tập', dataIndex: 'name', render: t => <b>{t}</b> },
				{ title: 'Loại', dataIndex: 'type', render: t => <Tag color="blue">{t}</Tag> },
				{ title: 'Thời lượng', dataIndex: 'duration', render: v => `${v} phút` },
				{ title: 'Calo', dataIndex: 'calories', render: v => <Text type="danger">{v} kcal</Text> },
				{ title: 'Trạng thái', dataIndex: 'status', render: v => <Tag color={v==='Hoàn thành'?'success':'error'}>{v}</Tag> },
				{ title: 'Thao tác', render: (_, r) => (
						<Space>
							<Button size="small" onClick={()=>{setEditingId(r.id); formWorkout.setFieldsValue({...r, date: moment(r.date)}); setModalWorkout(true);}}>Sửa</Button>
							<Popconfirm title="Xóa?" onConfirm={()=>deleteWorkout(r.id)}><Button size="small" danger>Xóa</Button></Popconfirm>
						</Space>
					)}
			]}/>
		</div>
	);

	// ================= TAB 3: NHẬT KÝ CHỈ SỐ SỨC KHỎE (BMI Logic) =================
	const MetricTab = () => (
		<div>
			<div style={{ marginBottom: 16, textAlign: 'right' }}>
				<Button type="primary" icon={<PlusOutlined />} onClick={()=>{formMetric.resetFields(); setEditingId(null); setModalMetric(true);}}>Cập nhật Chỉ số</Button>
			</div>
			<Table dataSource={metrics} rowKey="id" columns={[
				{ title: 'Ngày', dataIndex: 'date' },
				{ title: 'Cân nặng / Chiều cao', render: (_,r) => `${r.weight} kg / ${r.height} cm` },
				{ title: 'BMI', render: (_, r) => {
						const bmi = (r.weight / Math.pow(r.height/100, 2)).toFixed(1);
						const numBmi = Number(bmi);
						let color = 'red'; let text = 'Béo phì';
						if(numBmi < 18.5) { color = 'blue'; text = 'Thiếu cân'; }
						else if(numBmi < 25) { color = 'green'; text = 'Bình thường'; }
						else if(numBmi < 30) { color = 'gold'; text = 'Thừa cân'; }
						return <Tag color={color}>{bmi} ({text})</Tag>;
					}},
				{ title: 'Nhịp tim nghỉ', dataIndex: 'restingHR', render: v => `${v} bpm` },
				{ title: 'Giấc ngủ', dataIndex: 'sleepHours', render: v => `${v} giờ` },
				{ title: 'Thao tác', render: (_, r) => (
						<Space>
							<Button size="small" onClick={()=>{setEditingId(r.id); formMetric.setFieldsValue({...r, date: moment(r.date)}); setModalMetric(true);}}>Sửa</Button>
							<Popconfirm title="Xóa?" onConfirm={()=>deleteMetric(r.id)}><Button size="small" danger>Xóa</Button></Popconfirm>
						</Space>
					)}
			]}/>
		</div>
	);

	// ================= TAB 4: QUẢN LÝ MỤC TIÊU =================
	const GoalTab = () => (
		<div>
			<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
				<Segmented options={['Tất cả', 'Đang thực hiện', 'Đã đạt', 'Đã hủy']} value={goalStatusF} onChange={setGoalStatusF as any} />
				<Button type="primary" icon={<PlusOutlined />} onClick={()=>{formGoal.resetFields(); setEditingId(null); setDrawerGoal(true);}}>Thêm Mục tiêu</Button>
			</div>
			<Row gutter={[16, 16]}>
				{goals?.filter(g => goalStatusF === 'Tất cả' || g.status === goalStatusF).map(g => {
					const percent = Math.min(Math.round((g.currentValue / g.targetValue) * 100), 100);
					return (
						<Col xs={24} md={12} lg={8} key={g.id}>
							<Card title={g.name} extra={<Tag color={g.status==='Đã đạt'?'success':g.status==='Đã hủy'?'error':'processing'}>{g.status}</Tag>}>
								<Text type="secondary">Loại: {g.type}</Text><br/>
								<Text type="secondary">Hạn chót: {g.deadline}</Text>
								<div style={{ margin: '15px 0' }}>
									<Progress percent={percent} status={percent >= 100 ? 'success' : 'active'} />
									<div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
										<Text>Hiện tại: {g.currentValue}</Text>
										<Text strong>Mục tiêu: {g.targetValue}</Text>
									</div>
								</div>
								<Divider style={{ margin: '12px 0' }} />
								<Space>
									<InputNumber size="small" defaultValue={g.currentValue} onBlur={(e) => updateGoalProgress(g.id, Number(e.target.value))} />
									<Text type="secondary" style={{fontSize: 12}}>Cập nhật (nhấn ra ngoài)</Text>
									<Popconfirm title="Xóa?" onConfirm={()=>deleteGoal(r.id)}><Button size="small" type="text" danger icon={<DeleteOutlined/>}/></Popconfirm>
								</Space>
							</Card>
						</Col>
					)
				})}
			</Row>
		</div>
	);

	// ================= TAB 5: THƯ VIỆN BÀI TẬP =================
	const ExTab = () => (
		<div>
			<div style={{ marginBottom: 16, textAlign: 'right' }}>
				<Button type="primary" icon={<PlusOutlined />} onClick={()=>{formEx.resetFields(); setEditingId(null); setModalEx(true);}}>Thêm Bài tập</Button>
			</div>
			<Row gutter={[16, 16]}>
				{exercises?.map(e => (
					<Col xs={24} md={12} lg={8} key={e.id}>
						<Card hoverable actions={[
							<Button type="link" onClick={()=>setViewEx(e)}>Xem Hướng dẫn</Button>,
							<Button type="link" onClick={()=>{setEditingId(e.id); formEx.setFieldsValue(e); setModalEx(true);}}>Sửa</Button>
						]}>
							<Card.Meta
								title={e.name}
								description={
									<div>
										<Tag color="geekblue">{e.muscleGroup}</Tag>
										<Tag color={e.difficulty==='Khó'?'red':e.difficulty==='Dễ'?'green':'orange'}>{e.difficulty}</Tag>
										<Paragraph ellipsis={{rows: 2}} style={{marginTop: 8}}>{e.description}</Paragraph>
										<Text type="danger"><FireOutlined/> ~{e.avgCalPerHour} kcal/h</Text>
									</div>
								}
							/>
						</Card>
					</Col>
				))}
			</Row>
		</div>
	);

	return (
		<PageContainer title="Ứng dụng Fitness & Sức khỏe">
			<Card>
				<Tabs activeKey={activeTab} onChange={setActiveTab}>
					<Tabs.TabPane tab="Dashboard" key="1"><DashboardTab /></Tabs.TabPane>
					<Tabs.TabPane tab="Nhật ký Tập luyện" key="2"><WorkoutTab /></Tabs.TabPane>
					<Tabs.TabPane tab="Chỉ số Sức khỏe" key="3"><MetricTab /></Tabs.TabPane>
					<Tabs.TabPane tab="Quản lý Mục tiêu" key="4"><GoalTab /></Tabs.TabPane>
					<Tabs.TabPane tab="Thư viện Bài tập" key="5"><ExTab /></Tabs.TabPane>
				</Tabs>
			</Card>

			{/* MODAL: BUỔI TẬP */}
			<Modal title="Nhật ký Tập luyện" visible={modalWorkout} onCancel={()=>setModalWorkout(false)} onOk={()=>formWorkout.submit()}>
				<Form form={formWorkout} layout="vertical" onFinish={v => { saveWorkout({...v, id: editingId, date: v.date.format('YYYY-MM-DD')}); setModalWorkout(false); }}>
					<Row gutter={16}>
						<Col span={12}><Form.Item name="date" label="Ngày tập" rules={[{required:true}]}><DatePicker style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="type" label="Loại" rules={[{required:true}]}><Select>{['Cardio', 'Strength', 'Yoga', 'HIIT', 'Other'].map(t=><Option key={t} value={t}>{t}</Option>)}</Select></Form.Item></Col>
						<Col span={24}><Form.Item name="name" label="Tên bài tập" rules={[{required:true}]}><Input/></Form.Item></Col>
						<Col span={12}><Form.Item name="duration" label="Thời lượng (Phút)" rules={[{required:true}]}><InputNumber style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="calories" label="Calo đốt (kcal)" rules={[{required:true}]}><InputNumber style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="status" label="Trạng thái" initialValue="Hoàn thành"><Select><Option value="Hoàn thành">Hoàn thành</Option><Option value="Bỏ lỡ">Bỏ lỡ</Option></Select></Form.Item></Col>
						<Col span={24}><Form.Item name="notes" label="Ghi chú"><Input.TextArea rows={2}/></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			{/* MODAL: CHỈ SỐ SỨC KHỎE */}
			<Modal title="Cập nhật Chỉ số Sức khỏe" visible={modalMetric} onCancel={()=>setModalMetric(false)} onOk={()=>formMetric.submit()}>
				<Form form={formMetric} layout="vertical" onFinish={v => { saveMetric({...v, id: editingId, date: v.date.format('YYYY-MM-DD')}); setModalMetric(false); }}>
					<Row gutter={16}>
						<Col span={24}><Form.Item name="date" label="Ngày ghi nhận" rules={[{required:true}]}><DatePicker style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="weight" label="Cân nặng (kg)" rules={[{required:true}]}><InputNumber style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="height" label="Chiều cao (cm)" rules={[{required:true}]}><InputNumber style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="restingHR" label="Nhịp tim nghỉ (bpm)"><InputNumber style={{width:'100%'}}/></Form.Item></Col>
						<Col span={12}><Form.Item name="sleepHours" label="Giờ ngủ (h)"><InputNumber style={{width:'100%'}}/></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			{/* DRAWER: THÊM MỤC TIÊU */}
			<Drawer
				title="Thiết lập Mục tiêu"
				width={400}
				visible={drawerGoal}
				onClose={() => setDrawerGoal(false)}
				// Chuyển nút lưu vào footer để luôn hiển thị ở đáy Drawer
				footer={
					<div style={{ textAlign: 'right' }}>
						<Button onClick={() => setDrawerGoal(false)} style={{ marginRight: 8 }}>
							Hủy
						</Button>
						<Button type="primary" onClick={() => formGoal.submit()}>
							Lưu Mục tiêu
						</Button>
					</div>
				}
			>
				<Form form={formGoal} layout="vertical" onFinish={v => {
					saveGoal({ ...v, id: editingId, deadline: v.deadline.format('YYYY-MM-DD') });
					setDrawerGoal(false);
				}}>
					<Form.Item name="name" label="Tên mục tiêu" rules={[{ required: true, message: 'Vui lòng nhập tên mục tiêu!' }]}>
						<Input placeholder="VD: Giảm cân tháng 5" />
					</Form.Item>

					<Form.Item name="type" label="Loại mục tiêu" rules={[{ required: true }]}>
						<Select placeholder="Chọn loại">
							{['Giảm cân', 'Tăng cơ', 'Cải thiện sức bền', 'Khác'].map(t => <Option key={t} value={t}>{t}</Option>)}
						</Select>
					</Form.Item>

					<Row gutter={16}>
						<Col span={12}>
							<Form.Item name="targetValue" label="Con số mục tiêu" rules={[{ required: true }]}>
								<InputNumber style={{ width: '100%' }} placeholder="VD: 65" />
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name="currentValue" label="Hiện tại" rules={[{ required: true }]}>
								<InputNumber style={{ width: '100%' }} placeholder="VD: 70" />
							</Form.Item>
						</Col>
					</Row>

					<Form.Item name="deadline" label="Hạn chót (Deadline)" rules={[{ required: true }]}>
						<DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
					</Form.Item>

					<Form.Item name="status" label="Trạng thái" initialValue="Đang thực hiện">
						<Select>
							<Option value="Đang thực hiện">Đang thực hiện</Option>
							<Option value="Đã đạt">Đã đạt</Option>
							<Option value="Đã hủy">Đã hủy</Option>
						</Select>
					</Form.Item>
				</Form>
			</Drawer>

			{/* MODAL: THƯ VIỆN BÀI TẬP */}
			<Modal title="Bài tập" visible={modalEx} onCancel={()=>setModalEx(false)} onOk={()=>formEx.submit()}>
				<Form form={formEx} layout="vertical" onFinish={v => { saveExercise({...v, id: editingId}); setModalEx(false); }}>
					<Row gutter={16}>
						<Col span={16}><Form.Item name="name" label="Tên bài tập" rules={[{required:true}]}><Input/></Form.Item></Col>
						<Col span={8}><Form.Item name="difficulty" label="Độ khó" rules={[{required:true}]}><Select>{['Dễ', 'Trung bình', 'Khó'].map(t=><Option key={t} value={t}>{t}</Option>)}</Select></Form.Item></Col>
						<Col span={12}><Form.Item name="muscleGroup" label="Nhóm cơ" rules={[{required:true}]}><Select>{['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body'].map(t=><Option key={t} value={t}>{t}</Option>)}</Select></Form.Item></Col>
						<Col span={12}><Form.Item name="avgCalPerHour" label="Calo/Giờ" rules={[{required:true}]}><InputNumber style={{width:'100%'}}/></Form.Item></Col>
						<Col span={24}><Form.Item name="description" label="Mô tả ngắn"><Input/></Form.Item></Col>
						<Col span={24}><Form.Item name="instructions" label="Hướng dẫn chi tiết (xuống dòng)"><Input.TextArea rows={4}/></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			{/* MODAL: XEM CHI TIẾT BÀI TẬP */}
			<Modal title={viewEx?.name} visible={!!viewEx} footer={null} onCancel={()=>setViewEx(null)}>
				<Tag color="geekblue">{viewEx?.muscleGroup}</Tag>
				<Tag color="orange">{viewEx?.difficulty}</Tag>
				<Divider />
				<Text strong>Hướng dẫn thực hiện:</Text>
				<div style={{ whiteSpace: 'pre-wrap', marginTop: 10, background: '#f5f5f5', padding: 15, borderRadius: 8 }}>
					{viewEx?.instructions}
				</div>
			</Modal>

		</PageContainer>
	);
};

export default FitnessApp;
