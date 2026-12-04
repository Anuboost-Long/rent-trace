const make = () =>
	'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
		const random = Math.floor(Math.random() * 16);
		return (char === 'x' ? random : (random % 4) + 8).toString(16);
	});

export const Uuid = { make };
