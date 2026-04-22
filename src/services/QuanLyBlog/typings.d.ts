declare module QuanLyBlog {
	export interface Tag {
		id: string;
		name: string;
		color: string;
	}

	export type PostStatus = 'Nháp' | 'Đã đăng';

	export interface Post {
		id: string;
		title: string;
		slug: string;
		summary: string;
		content: string; // Lưu Markdown
		coverImage: string;
		tags: string[]; // Lưu mảng ID của Tag
		author: string;
		views: number;
		status: PostStatus;
		createdAt: string;
	}

	export interface Profile {
		name: string;
		avatar: string;
		bio: string;
		skills: string[];
		socialLinks: { platform: string; url: string }[];
	}
}
