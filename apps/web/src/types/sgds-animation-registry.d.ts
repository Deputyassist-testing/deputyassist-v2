// The SGDS package ships this module without its own type declarations.
declare module "sgds-animation-registry" {
	export function setDefaultAnimation(
		name: string,
		animation: {
			keyframes: Keyframe[];
			options: KeyframeAnimationOptions;
		},
	): void;
}
