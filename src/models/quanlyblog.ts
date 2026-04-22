import { useState, useEffect } from 'react';
import { message } from 'antd';
import moment from 'moment';

const MOCK_TAGS: QuanLyBlog.Tag[] = [
	{ id: 'T1', name: 'ReactJS', color: 'blue' },
	{ id: 'T2', name: 'JavaScript', color: 'gold' },
	{ id: 'T3', name: 'Lập trình', color: 'green' },
];

const MOCK_POSTS: QuanLyBlog.Post[] = [
	{
		id: 'P1', title: 'Hướng dẫn Hooks cơ bản', slug: 'huong-dan-hooks',
		summary: 'Tìm hiểu useState và useEffect trong React.',
		content: '### React Hooks là gì?\n\nHooks là những hàm cho phép bạn "móc" vào các tính năng state và lifecycle của React từ các function component.\n\n* Không cần dùng class\n* Dễ dàng tái sử dụng logic',
		coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=500&q=60',
		tags: ['T1', 'T3'], author: 'Admin', views: 150, status: 'Đã đăng', createdAt: '2023-10-01'
	},
	{
		id: 'P2', title: 'Tối ưu hiệu năng JS', slug: 'toi-uu-js',
		summary: 'Các mẹo giúp code JavaScript chạy nhanh hơn.',
		content: '### Tối ưu JavaScript\n\n1. Hạn chế sử dụng biến toàn cục.\n2. Sử dụng Debounce và Throttle cho các sự kiện liên tục.',
		coverImage: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?auto=format&fit=crop&w=500&q=60',
		tags: ['T2', 'T3'], author: 'Admin', views: 320, status: 'Đã đăng', createdAt: '2023-10-05'
	},
];

const MOCK_PROFILE: QuanLyBlog.Profile = {
	name: 'Dev Coder',
	avatar: 'https://joeschmoe.io/api/v1/jedi',
	bio: 'Xin chào, tôi là một lập trình viên đam mê công nghệ và chia sẻ kiến thức.',
	skills: ['React', 'Node.js', 'TypeScript', 'Ant Design'],
	socialLinks: [{ platform: 'GitHub', url: 'https://github.com' }, { platform: 'LinkedIn', url: 'https://linkedin.com' }]
};

export default () => {
	const [tags, setTags] = useState<QuanLyBlog.Tag[]>([]);
	const [posts, setPosts] = useState<QuanLyBlog.Post[]>([]);
	const [profile, setProfile] = useState<QuanLyBlog.Profile>(MOCK_PROFILE);

	useEffect(() => {
		const lTags = localStorage.getItem('blog_tags');
		const lPosts = localStorage.getItem('blog_posts');
		setTags(lTags ? JSON.parse(lTags) : MOCK_TAGS);
		setPosts(lPosts ? JSON.parse(lPosts) : MOCK_POSTS);
	}, []);

	const syncLocal = (key: string, data: any, setter: any) => {
		localStorage.setItem(key, JSON.stringify(data));
		setter(data);
	};

	// --- QUẢN LÝ BÀI VIẾT ---
	const savePost = (post: QuanLyBlog.Post) => {
		let newData = [...posts];
		const idx = newData.findIndex(p => p.id === post.id);
		if (idx > -1) {
			newData[idx] = { ...post, views: newData[idx].views }; // Giữ nguyên view khi sửa
		} else {
			newData = [{ ...post, id: `P_${Date.now()}`, views: 0, createdAt: moment().format('YYYY-MM-DD') }, ...newData];
		}
		syncLocal('blog_posts', newData, setPosts);
		message.success('Đã lưu bài viết!');
	};

	const deletePost = (id: string) => {
		syncLocal('blog_posts', posts.filter(p => p.id !== id), setPosts);
		message.success('Đã xóa bài viết!');
	};

	const incrementView = (id: string) => {
		const newData = posts.map(p => p.id === id ? { ...p, views: p.views + 1 } : p);
		syncLocal('blog_posts', newData, setPosts);
	};

	// --- QUẢN LÝ THẺ (TAG) ---
	const saveTag = (tag: QuanLyBlog.Tag) => {
		let newData = [...tags];
		const idx = newData.findIndex(t => t.id === tag.id);
		if (idx > -1) newData[idx] = tag;
		else newData = [{ ...tag, id: `T_${Date.now()}` }, ...newData];
		syncLocal('blog_tags', newData, setTags);
		message.success('Đã lưu Thẻ!');
	};

	const deleteTag = (id: string) => {
		if (posts.some(p => p.tags.includes(id))) {
			message.error('Không thể xóa thẻ đang được sử dụng trong bài viết!');
			return;
		}
		syncLocal('blog_tags', tags.filter(t => t.id !== id), setTags);
		message.success('Đã xóa thẻ!');
	};

	return {
		tags, posts, profile,
		savePost, deletePost, incrementView,
		saveTag, deleteTag
	};
};
