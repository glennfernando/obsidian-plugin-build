import { App, TFile, normalizePath } from 'obsidian';
import type { PillarDefinition } from '../types';
import { formatDateStamp } from './random';

export async function ensureFolder(app: App, folderPath: string): Promise<void> {
	const normalized = normalizePath(folderPath);
	const parts = normalized.split('/').filter(Boolean);
	let current = '';
	for (const part of parts) {
		current = current ? `${current}/${part}` : part;
		if (!app.vault.getAbstractFileByPath(current)) {
			await app.vault.createFolder(current);
		}
	}
}

export async function collectNoteBasenames(
	app: App,
	folderPaths: string[],
): Promise<string[]> {
	const names = new Set<string>();
	for (const folder of folderPaths) {
		const normalized = normalizePath(folder);
		const abstract = app.vault.getAbstractFileByPath(normalized);
		if (!abstract) continue;
		const files = app.vault.getMarkdownFiles();
		for (const file of files) {
			if (file.path.startsWith(normalized + '/') || file.path === normalized) {
				names.add(file.basename);
			}
		}
	}
	if (names.size === 0) {
		for (const file of app.vault.getMarkdownFiles()) {
			names.add(file.basename);
		}
	}
	return [...names].sort((a, b) => a.localeCompare(b));
}

export function buildPillarNoteContent(
	pillar: PillarDefinition,
	extraFrontmatter?: Record<string, string>,
): string {
	const fm: Record<string, string> = {
		pillar: pillar.id,
		type: 'polymath-practice',
		created: formatDateStamp(),
		...extraFrontmatter,
	};
	const fmLines = Object.entries(fm)
		.map(([k, v]) => `${k}: "${v.replace(/"/g, '\\"')}"`)
		.join('\n');
	const body = pillar.templateSections.join('\n');
	return `---\n${fmLines}\n---\n\n# ${pillar.name} — ${formatDateStamp()}\n\n> ${pillar.tagline}\n\n${body}\n`;
}

export async function createPillarPracticeNote(
	app: App,
	folderPath: string,
	pillar: PillarDefinition,
	extraFrontmatter?: Record<string, string>,
): Promise<TFile> {
	await ensureFolder(app, folderPath);
	const fileName = `${formatDateStamp()} — ${pillar.name}.md`;
	const path = normalizePath(`${folderPath}/${fileName}`);
	const content = buildPillarNoteContent(pillar, extraFrontmatter);
	const existing = app.vault.getAbstractFileByPath(path);
	if (existing instanceof TFile) {
		return existing;
	}
	return app.vault.create(path, content);
}

export async function appendPatternSession(
	app: App,
	folderPath: string,
	data: {
		trigger: string;
		ideas: string[];
		connection: string;
	},
): Promise<TFile> {
	await ensureFolder(app, folderPath);
	const path = normalizePath(`${folderPath}/Pattern sessions.md`);
	const section = [
		`\n## ${formatDateStamp()} ${new Date().toLocaleTimeString()}`,
		`**Trigger:** ${data.trigger}`,
		'',
		'**Ideas:**',
		...data.ideas.map((i) => `- ${i}`),
		'',
		'**Connection:**',
		data.connection,
		'',
	].join('\n');

	const existing = app.vault.getAbstractFileByPath(path);
	if (existing instanceof TFile) {
		await app.vault.append(existing, section);
		return existing;
	}
	const initial =
		'---\ntype: polymath-pattern-log\n---\n\n# Offline pattern recognition log\n' +
		section;
	return app.vault.create(path, initial);
}
