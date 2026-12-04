const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FormValidation = {
	isEmail: (value: string) => EMAIL.test(value.trim()),
	isFilled: (value: string) => value.trim() !== ''
};
