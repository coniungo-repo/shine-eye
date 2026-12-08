declare module "mammoth" {
	interface Result {
		value: string;
		messages: { type: string; message: string }[];
	}
	interface Input {
		arrayBuffer: ArrayBuffer;
	}
	const mammoth: {
		convertToHtml(input: Input): Promise<Result>;
		extractRawText(input: Input): Promise<Result>;
	};
	export default mammoth;
}
