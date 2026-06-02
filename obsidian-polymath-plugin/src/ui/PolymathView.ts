import { ItemView, WorkspaceLeaf } from 'obsidian';
import type PolymathPlugin from '../main';
import { PILLARS } from '../pillars/definitions';
import type { PillarId } from '../types';
import { PillarPracticeModal } from './PillarPracticeModal';
import { PatternRecognitionModal } from './PatternRecognitionModal';

export const POLYMATH_VIEW_TYPE = 'polymath-foundations-dashboard';

export class PolymathView extends ItemView {
	plugin: PolymathPlugin;

	constructor(leaf: WorkspaceLeaf, plugin: PolymathPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return POLYMATH_VIEW_TYPE;
	}

	getDisplayText(): string {
		return 'Polymath';
	}

	getIcon(): string {
		return 'gem';
	}

	async onOpen(): Promise<void> {
		this.render();
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}

	render(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.addClass('polymath-dashboard');

		const header = containerEl.createDiv({ cls: 'polymath-header' });
		header.createEl('h2', { text: 'Polymath foundations' });
		header.createEl('p', {
			cls: 'polymath-subtitle',
			text: 'Six pillars for breadth with depth—practice one daily.',
		});

		const stats = this.plugin.getPracticeStats();
		const statsEl = containerEl.createDiv({ cls: 'polymath-stats' });
		statsEl.createSpan({
			cls: 'polymath-stat',
			text: `Streak: ${stats.streakDays} day${stats.streakDays === 1 ? '' : 's'}`,
		});
		statsEl.createSpan({
			cls: 'polymath-stat',
			text: `Goal: ${this.plugin.settings.streakGoalDays} days`,
		});
		statsEl.createSpan({
			cls: 'polymath-stat',
			text: `Total sessions: ${stats.totalSessions}`,
		});

		const grid = containerEl.createDiv({ cls: 'polymath-pillar-grid' });
		for (const pillar of PILLARS) {
			this.renderPillarCard(grid, pillar.id);
		}

		const actions = containerEl.createDiv({ cls: 'polymath-actions' });
		const dailyBtn = actions.createEl('button', {
			text: 'Daily rotation (random pillar)',
			cls: 'mod-cta',
		});
		dailyBtn.addEventListener('click', () => {
			void this.plugin.startDailyRotation();
		});

		const patternBtn = actions.createEl('button', {
			text: 'Offline pattern drill',
		});
		patternBtn.addEventListener('click', () => {
			new PatternRecognitionModal(this.app, this.plugin).open();
		});
	}

	private renderPillarCard(parent: HTMLElement, pillarId: PillarId): void {
		const pillar = PILLARS.find((p) => p.id === pillarId);
		if (!pillar) return;

		const card = parent.createDiv({ cls: 'polymath-pillar-card' });
		card.createSpan({ cls: 'polymath-pillar-icon', text: pillar.icon });
		card.createEl('h3', { text: pillar.name });
		card.createEl('p', {
			cls: 'polymath-pillar-tagline',
			text: pillar.tagline,
		});

		const count = this.plugin.getPillarSessionCount(pillarId);
		card.createEl('p', {
			cls: 'polymath-pillar-count',
			text: `${count} session${count === 1 ? '' : 's'}`,
		});

		const row = card.createDiv({ cls: 'polymath-card-buttons' });
		const practiceBtn = row.createEl('button', { text: 'Practice' });
		practiceBtn.addEventListener('click', () => {
			new PillarPracticeModal(this.app, this.plugin, pillarId).open();
		});

		const noteBtn = row.createEl('button', { text: 'New note' });
		noteBtn.addEventListener('click', () => {
			void this.plugin.createPillarNote(pillarId);
		});
	}
}
