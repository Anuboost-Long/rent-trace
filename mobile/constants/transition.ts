/** Each kind of navigation moves the way people expect it to: tabs cross-fade, pushed screens slide in from the side, modals slide up. */
export const TabTransition = {
	animation: 'fade',
	animationDuration: 220
} as const;

export const PushTransition = {
	animation: 'slide_from_right'
} as const;
