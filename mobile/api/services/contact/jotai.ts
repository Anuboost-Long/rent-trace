import { ContactRequest } from '@/@types/contact/type';
import { atom } from 'jotai';

type ContactAtomProp = {
	loading: boolean;
	requests: ContactRequest[];
};

export const ContactAtom = atom<ContactAtomProp>({ loading: false, requests: [] });
