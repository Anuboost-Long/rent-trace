// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const RAW_TOUCHABLES = [
	'Pressable',
	'TouchableOpacity',
	'TouchableHighlight',
	'TouchableWithoutFeedback',
	'TouchableNativeFeedback'
];

module.exports = defineConfig([
	expoConfig,
	{
		ignores: ['dist/*']
	},
	{
		files: ['**/*.{ts,tsx}'],
		ignores: ['components/button/touchable.tsx'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: RAW_TOUCHABLES.map((name) => ({
						name: 'react-native',
						importNames: [name],
						message:
							'Use Touchable from components/button/touchable so every press shows feedback and busy taps are ignored.'
					}))
				}
			]
		}
	}
]);
