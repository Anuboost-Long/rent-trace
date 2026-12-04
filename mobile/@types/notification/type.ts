export type AppNotification = {
	id: number;
	kind: string;
	subject_id: number | null;
	title: string;
	body: string;
	created_at: string;
	read_at: string | null;
};

export type NotificationPage = {
	count: number;
	page: number;
	page_size: number;
	total_pages: number;
	results: AppNotification[];
};
