import { useEffect, useState } from 'react';

/** The value, delayed until it stops changing for a moment, so typing does not fire a request per key. */
export default function useDebounced<T>(value: T, delay = 350) {
	const [settled, setSettled] = useState(value);
	useEffect(() => {
		const timer = setTimeout(() => setSettled(value), delay);
		return () => clearTimeout(timer);
	}, [value, delay]);
	return settled;
}
