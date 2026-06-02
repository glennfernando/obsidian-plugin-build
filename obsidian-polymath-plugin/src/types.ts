export type PillarId =
	| 'cognitive-leverage'
	| 'cognitive-optimization'
	| 'smart-elimination'
	| 'skill-stacking'
	| 'habit-stacking'
	| 'offline-pattern-recognition';

export interface PillarDefinition {
	id: PillarId;
	name: string;
	tagline: string;
	icon: string;
	description: string;
	prompts: string[];
	templateSections: string[];
}

export interface PracticeLogEntry {
	pillarId: PillarId;
	timestamp: number;
	summary: string;
}

export interface PatternSessionResult {
	trigger: string;
	ideas: string[];
	connection: string;
	timestamp: number;
}
