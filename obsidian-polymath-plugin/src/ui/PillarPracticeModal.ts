import { App, Modal, Notice } from 'obsidian';
import type PolymathPlugin from '../main';
import { getPillarById } from '../pillars/definitions';
import type { PillarId } from '../types';
import { pickRandom } from '../utils/random';

export class PillarPracticeModal extends Modal {
	plugin: PolymathPlugin;
	pillarId: PillarId;
	private summary = '';

	constructor(app: App, plugin: PolymathPlugin, pillarId: PillarId) {
		super(app);
		this.plugin = plugin;
		this.pillarId = pillarId;
	}

	onOpen(): void {
		const pillar = getPillarById(this.pillarId);
		const { contentEl, titleEl } = this;
		titleEl.setText(`${pillar.icon} ${pillar.name}`);
		contentEl.empty();
		contentEl.addClass('polymath-modal');

		contentEl.createEl('p', { text: pillar.description });
		contentEl.createEl('h4', { text: 'Guiding prompt' });
		const prompt = pickRandom(pillar.prompts) ?? pillar.prompts[0] ?? '';
		contentEl.createEl('blockquote', { cls: 'polymath-prompt', text: prompt });

		contentEl.createEl('h4', { text: 'Reflection (optional)' });
		const textarea = contentEl.createEl('textarea', {
			cls: 'polymath-textarea',
			attr: { rows: '4', placeholder: 'One insight or commitment…' },
		});
		textarea.addEventListener('input', () => {
			this.summary = textarea.value.trim();
		});

		const btnRow = contentEl.createDiv({ cls: 'polymath-modal-buttons' });
		btnRow.createEl('button', { text: 'Shuffle prompt' }).addEventListener(
			'click',
			() => {
				const next = pickRandom(pillar.prompts) ?? prompt;
				contentEl.querySelector('.polymath-prompt')?.setText(next);
			},
		);

		btnRow
			.createEl('button', { text: 'Create structured note', cls: 'mod-cta' })
			.addEventListener('click', () => {
				void this.finish(true);
			});

		btnRow
			.createEl('button', { text: 'Log session only' })
			.addEventListener('click', () => {
				void this.finish(false);
			});
	}

	private async finish(createNote: boolean): Promise<void> {
		if (createNote) {
			await this.plugin.createPillarNote(this.pillarId);
		}
		await this.plugin.logPractice(this.pillarId, this.summary || 'Practice session');
		new Notice(`Logged: ${getPillarById(this.pillarId).name}`);
		this.close();
		this.plugin.refreshDashboard();
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
