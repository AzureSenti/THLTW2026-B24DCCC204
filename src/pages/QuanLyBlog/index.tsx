import React, { useState, useEffect } from 'react';
import { PageContainer } from '@ant-design/pro-layout';
import {
	Card, Tabs, Table, Button, Space, Modal, Form, Input, Select,
	Popconfirm, Tag, Row, Col, Typography, List, Avatar, Divider
} from 'antd';
import {
	PlusOutlined, EditOutlined, DeleteOutlined, LeftOutlined,
	SearchOutlined, ReadOutlined,EyeOutlined
} from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';

const { Option } = Select;
const { Title, Text, Paragraph } = Typography;

const QuanLyBlogPage: React.FC = () => {
	const {
		tags, posts, profile,
		savePost, deletePost, incrementView, saveTag, deleteTag
	} = useModel('quanlyblog') || {};

	// States Giao diện Public
	const [activeTab, setActiveTab] = useState('1');
	const [viewingPost, setViewingPost] = useState<any>(null); // Lưu bài viết đang xem chi tiết

	// States Tìm kiếm & Lọc (Debounce)
	const [searchInput, setSearchInput] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);

	// States Admin Modals
	const [formPost] = Form.useForm();
	const [formTag] = Form.useForm();
	const [modalPost, setModalPost] = useState(false);
	const [modalTag, setModalTag] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);

	// --- LOGIC DEBOUNCE TÌM KIẾM 300ms ---
	useEffect(() => {
		const timerId = setTimeout(() => {
			setDebouncedSearch(searchInput);
		}, 300);
		return () => clearTimeout(timerId); // Cleanup nếu user tiếp tục gõ
	}, [searchInput]);

	// --- TAB 1: TRANG CHỦ (DANH SÁCH BÀI VIẾT) ---
	const publicPosts = posts?.filter(p => p.status === 'Đã đăng') || [];
	const filteredPublicPosts = publicPosts.filter(p => {
		const matchSearch = p.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
			p.summary.toLowerCase().includes(debouncedSearch.toLowerCase());
		const matchTag = selectedTagFilter ? p.tags.includes(selectedTagFilter) : true;
		return matchSearch && matchTag;
	});

	const handleReadPost = (post: any) => {
		incrementView(post.id); // Tăng view
		setViewingPost({ ...post, views: post.views + 1 }); // Hiển thị UI với view mới
	};

	const BlogHome = () => (
		<div>
			<Row gutter={16} style={{ marginBottom: 24 }}>
				<Col span={12}>
					<Input
						prefix={<SearchOutlined />}
						placeholder="Tìm kiếm bài viết (Debounce 300ms)..."
						value={searchInput}
						onChange={(e) => setSearchInput(e.target.value)}
						allowClear
					/>
				</Col>
				<Col span={12}>
					<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
						<Tag
							color={!selectedTagFilter ? 'blue' : 'default'}
							style={{ cursor: 'pointer' }}
							onClick={() => setSelectedTagFilter(null)}
						>
							Tất cả
						</Tag>
						{tags?.map(t => (
							<Tag
								key={t.id}
								color={selectedTagFilter === t.id ? t.color : 'default'}
								style={{ cursor: 'pointer' }}
								onClick={() => setSelectedTagFilter(t.id)}
							>
								{t.name}
							</Tag>
						))}
					</div>
				</Col>
			</Row>

			<List
				grid={{ gutter: 16, xs: 1, sm: 2, md: 3 }}
				pagination={{ pageSize: 9, position: 'bottom', align: 'center' }}
				dataSource={filteredPublicPosts}
				renderItem={item => (
					<List.Item>
						<Card
							hoverable
							cover={<img alt={item.title} src={item.coverImage || 'https://via.placeholder.com/300x150'} style={{ height: 180, objectFit: 'cover' }} />}
							onClick={() => handleReadPost(item)}
						>
							<div style={{ marginBottom: 8 }}>
								{item.tags.map((tId: string) => {
									const t = tags?.find(tag => tag.id === tId);
									return t ? <Tag color={t.color} key={t.id}>{t.name}</Tag> : null;
								})}
							</div>
							<Title level={5} ellipsis={{ rows: 2 }}>{item.title}</Title>
							<Paragraph type="secondary" ellipsis={{ rows: 2 }}>{item.summary}</Paragraph>
							<div style={{ display: 'flex', justifyContent: 'space-between', color: 'gray', fontSize: 12 }}>
								<span>{item.createdAt} • {item.author}</span>
								<span><EyeOutlined /> {item.views} views</span>
							</div>
						</Card>
					</List.Item>
				)}
			/>
		</div>
	);

	// --- TRANG CHI TIẾT BÀI VIẾT ---
	const PostDetail = () => {
		// Tìm bài viết liên quan (Có chung ít nhất 1 thẻ, trừ bài hiện tại)
		const relatedPosts = publicPosts.filter(p =>
			p.id !== viewingPost.id && p.tags.some((t: string) => viewingPost.tags.includes(t))
		).slice(0, 3); // Lấy tối đa 3 bài

		return (
			<div style={{ maxWidth: 800, margin: '0 auto' }}>
				<Button icon={<LeftOutlined />} onClick={() => setViewingPost(null)} style={{ marginBottom: 16 }}>Quay lại Trang chủ</Button>
				<img src={viewingPost.coverImage} alt="Cover" style={{ width: '100%', height: 300, objectFit: 'cover', borderRadius: 8, marginBottom: 24 }} />

				<Title>{viewingPost.title}</Title>
				<Space style={{ marginBottom: 24 }}>
					<Avatar src={profile?.avatar} />
					<Text strong>{viewingPost.author}</Text>
					<Text type="secondary">| {viewingPost.createdAt} | <EyeOutlined /> {viewingPost.views} lượt xem</Text>
				</Space>

				<div style={{ marginBottom: 24 }}>
					{viewingPost.tags.map((tId: string) => {
						const t = tags?.find(tag => tag.id === tId);
						return t ? <Tag color={t.color} key={t.id}>{t.name}</Tag> : null;
					})}
				</div>

				{/* Giả lập Render Markdown bằng thẻ div giữ nguyên khoảng trắng (pre-wrap) */}
				<div style={{ fontSize: 16, lineHeight: '1.8', whiteSpace: 'pre-wrap', background: '#fff', padding: 24, borderRadius: 8 }}>
					{viewingPost.content}
				</div>

				{relatedPosts.length > 0 && (
					<div style={{ marginTop: 40 }}>
						<Divider orientation="left">Bài viết liên quan</Divider>
						<List
							grid={{ gutter: 16, column: 3 }}
							dataSource={relatedPosts}
							renderItem={item => (
								<List.Item>
									<Card hoverable size="small" onClick={() => { setViewingPost(null); setTimeout(() => handleReadPost(item), 0); }}>
										<Text strong ellipsis>{item.title}</Text>
									</Card>
								</List.Item>
							)}
						/>
					</div>
				)}
			</div>
		);
	};

	// --- TAB 2: TRANG GIỚI THIỆU ---
	const AboutTab = () => (
		<Card style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
			<Avatar src={profile?.avatar} size={120} style={{ marginBottom: 16 }} />
			<Title level={3}>{profile?.name}</Title>
			<Paragraph style={{ fontSize: 16 }}>{profile?.bio}</Paragraph>
			<Divider>Kỹ năng</Divider>
			<Space wrap justify="center">
				{profile?.skills.map((s: string) => <Tag color="cyan" key={s}>{s}</Tag>)}
			</Space>
		</Card>
	);

	// --- TAB 3: QUẢN LÝ BÀI VIẾT (ADMIN) ---
	const postColumns = [
		{ title: 'Tiêu đề', dataIndex: 'title', width: 300, ellipsis: true },
		{
			title: 'Trạng thái', dataIndex: 'status',
			render: (s: string) => <Tag color={s === 'Đã đăng' ? 'success' : 'default'}>{s}</Tag>,
			filters: [{ text: 'Đã đăng', value: 'Đã đăng' }, { text: 'Nháp', value: 'Nháp' }],
			onFilter: (value: any, record: any) => record.status === value,
		},
		{ title: 'Lượt xem', dataIndex: 'views', render: (v: number) => <><EyeOutlined /> {v}</> },
		{ title: 'Ngày tạo', dataIndex: 'createdAt' },
		{
			title: 'Thao tác', align: 'center' as const,
			render: (_: any, r: any) => (
				<Space>
					<Button size="small" onClick={() => { setEditingId(r.id); formPost.setFieldsValue(r); setModalPost(true); }}>Sửa</Button>
					<Popconfirm title="Xóa bài viết này?" onConfirm={() => deletePost(r.id)}>
						<Button size="small" danger>Xóa</Button>
					</Popconfirm>
				</Space>
			)
		}
	];

	// --- TAB 4: QUẢN LÝ THẺ (ADMIN) ---
	const tagColumns = [
		{ title: 'Tên Thẻ', dataIndex: 'name', render: (t: string, r: any) => <Tag color={r.color}>{t}</Tag> },
		{ title: 'Màu sắc', dataIndex: 'color' },
		{
			title: 'Số bài viết sử dụng',
			render: (_: any, r: any) => {
				// Tính toán Derived State: Số bài viết chứa ID của Thẻ này
				const count = posts?.filter(p => p.tags.includes(r.id)).length || 0;
				return <Tag color="blue">{count} bài viết</Tag>;
			}
		},
		{
			title: 'Thao tác', align: 'center' as const, width: 150,
			render: (_: any, r: any) => (
				<Space>
					<Button size="small" onClick={() => { setEditingId(r.id); formTag.setFieldsValue(r); setModalTag(true); }}>Sửa</Button>
					<Popconfirm title="Xóa thẻ này?" onConfirm={() => deleteTag(r.id)}>
						<Button size="small" danger>Xóa</Button>
					</Popconfirm>
				</Space>
			)
		}
	];

	return (
		<PageContainer title="My Personal Blog">
			<Card>
				<Tabs activeKey={activeTab} onChange={(k) => { setActiveTab(k); setViewingPost(null); }}>
					<Tabs.TabPane tab={<span><ReadOutlined /> Trang chủ (Blog)</span>} key="1">
						{viewingPost ? <PostDetail /> : <BlogHome />}
					</Tabs.TabPane>
					<Tabs.TabPane tab="Giới thiệu" key="2">
						<AboutTab />
					</Tabs.TabPane>
					<Tabs.TabPane tab="Quản lý Bài viết" key="3">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => { formPost.resetFields(); setEditingId(null); setModalPost(true); }}>Viết bài mới</Button>
						</div>
						<Table dataSource={posts} columns={postColumns} rowKey="id" />
					</Tabs.TabPane>
					<Tabs.TabPane tab="Quản lý Thẻ (Tags)" key="4">
						<div style={{ marginBottom: 16, textAlign: 'right' }}>
							<Button type="primary" icon={<PlusOutlined />} onClick={() => { formTag.resetFields(); setEditingId(null); setModalTag(true); }}>Thêm thẻ mới</Button>
						</div>
						<Table dataSource={tags} columns={tagColumns} rowKey="id" pagination={false} />
					</Tabs.TabPane>
				</Tabs>
			</Card>

			{/* --- MODAL QUẢN LÝ BÀI VIẾT --- */}
			<Modal title={editingId ? "Sửa bài viết" : "Viết bài mới"} visible={modalPost} onCancel={() => setModalPost(false)} onOk={() => formPost.submit()} width={800}>
				<Form form={formPost} layout="vertical" onFinish={(v) => { savePost({...v, id: editingId, author: profile?.name}); setModalPost(false); }}>
					<Row gutter={16}>
						<Col span={16}><Form.Item name="title" label="Tiêu đề bài viết" rules={[{required: true}]}><Input /></Form.Item></Col>
						<Col span={8}><Form.Item name="status" label="Trạng thái" initialValue="Nháp" rules={[{required: true}]}><Select><Option value="Nháp">Bản Nháp</Option><Option value="Đã đăng">Xuất bản</Option></Select></Form.Item></Col>
						<Col span={12}><Form.Item name="slug" label="Đường dẫn (Slug)" rules={[{required: true}]}><Input placeholder="VD: huong-dan-react" /></Form.Item></Col>
						<Col span={12}>
							<Form.Item name="tags" label="Gắn thẻ (Tags)" rules={[{required: true}]}>
								<Select mode="multiple" placeholder="Chọn các thẻ liên quan">
									{tags?.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
								</Select>
							</Form.Item>
						</Col>
						<Col span={24}><Form.Item name="coverImage" label="Link Ảnh đại diện"><Input placeholder="https://..."/></Form.Item></Col>
						<Col span={24}><Form.Item name="summary" label="Tóm tắt ngắn" rules={[{required: true}]}><Input.TextArea rows={2} /></Form.Item></Col>
						<Col span={24}><Form.Item name="content" label="Nội dung bài viết (Hỗ trợ Markdown)" rules={[{required: true}]}><Input.TextArea rows={10} style={{ fontFamily: 'monospace' }} placeholder="Nhập nội dung Markdown ở đây..."/></Form.Item></Col>
					</Row>
				</Form>
			</Modal>

			{/* --- MODAL QUẢN LÝ THẺ --- */}
			<Modal title={editingId ? "Sửa Thẻ" : "Thêm Thẻ mới"} visible={modalTag} onCancel={() => setModalTag(false)} onOk={() => formTag.submit()}>
				<Form form={formTag} layout="vertical" onFinish={(v) => { saveTag({...v, id: editingId}); setModalTag(false); }}>
					<Form.Item name="name" label="Tên Thẻ" rules={[{required: true}]}><Input /></Form.Item>
					<Form.Item name="color" label="Màu sắc" rules={[{required: true}]}>
						<Select>
							<Option value="blue">Xanh dương (Blue)</Option>
							<Option value="green">Xanh lá (Green)</Option>
							<Option value="gold">Vàng (Gold)</Option>
							<Option value="red">Đỏ (Red)</Option>
							<Option value="cyan">Lục lam (Cyan)</Option>
							<Option value="magenta">Đỏ sẫm (Magenta)</Option>
						</Select>
					</Form.Item>
				</Form>
			</Modal>

		</PageContainer>
	);
};

export default QuanLyBlogPage;
