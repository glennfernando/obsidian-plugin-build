import { App, Modal, Notice } from 'obsidian';
import type PolymathPlugin from '../main';
import { parseFolderList, parseTriggerList } from '../settings';
import { pickRandom, pickRandomMany } from '../utils/random';
import { collectNoteBasenames, appendPatternSession } from '../utils/vault';

export class PatternRecognitionModal extends Modal {
	plugin: PolymathPlugin;
	private trigger = '';
	private ideas: string[] = [];
	private connection = '';

	constructor(app: App, plugin: PolymathPlugin) {
		super(app);
		this.plugin = plugin;
	}

	onOpen(): void {
		const { contentEl, titleEl } = this;
		titleEl.setText('🔀 Offline pattern recognition');
		contentEl.empty();
		contentEl.addClass('polymath-modal');

		contentEl.createEl('p', {
			text: 'Step away from the screen. Use the random trigger to force a link between unrelated ideas.',
		});

		void this.rollDrill(contentEl);
	}

	private async rollDrill(container: HTMLElement): Promise<void> {
		const triggers = parseTriggerList(this.plugin.settings.patternTriggers);
		const folders = parseFolderList(this.plugin.settings.ideaSourceFolders);
		const basenames = await collectNoteBasenames(this.app, folders);

		this.trigger = pickRandom(triggers) ?? 'Take a 10-minute walk and connect the ideas.';
		const ideaCount = basenames.length >= 3 ? 3 : 2;
		const picked = pickRandomMany(basenames, ideaCount);
		this.ideas =
			picked.length >= 2
				? picked
				: [
						'[[First idea — link or rename]]',
						'[[Second idea — link or rename]]',
					];

		const existing = container.querySelector('.polymath-drill-result');
		existing?.remove();

		const block = container.createDiv({ cls: 'polymath-drill-result' });
		block.createEl('h4', { text: 'Your trigger' });
		block.createEl('blockquote', {
			cls: 'polymath-prompt polymath-trigger',
			text: this.trigger,
		});

		block.createEl('h4', { text: 'Ideas to connect' });
		const list = block.createEl('ul');
		for (const idea of this.ideas) {
			const li = list.createEl('li');
			if (idea.startsWith('[[')) {
				li.setText(idea);
			} else {
				li.createEl('a', {
					text: idea,
					href: idea,
					cls: 'internal-link',
					attr: { 'data-href': idea },
				});
			}
		}

		block.createEl('h4', { text: 'Connection (after the activity)' });
		const textarea = block.createEl('textarea', {
			cls: 'polymath-textarea',
			attr: {
				rows: '5',
				placeholder:
					'What structure, metaphor, or mechanism links these ideas?',
			},
		});
		textarea.addEventListener('input', () => {
			this.connection = textarea.value.trim();
		});

		const btnRow = block.createDiv({ cls: 'polymath-modal-buttons' });
		btnRow.createEl('button', { text: 'Reroll' }).addEventListener('click', () => {
			void this.rollDrill(container);
		});
		btnRow
			.createEl('button', { text: 'Save to pattern log', cls: 'mod-cta' })
			.addEventListener('click', () => {
				void this.save();
			});
	}

	private async save(): Promise<void> {
		if (!this.connection) {
			new Notice('Write your connection before saving.');
			return;
		}
		const folder = this.plugin.settings.practiceFolder;
		await appendPatternSession(this.app, folder, {
			trigger: this.trigger,
			ideas: this.ideas,
			connection: this.connection,
		});
		await this.plugin.logPractice(
			'offline-pattern-recognition',
			this.connection.slice(0, 120),
		);
		new Notice('Pattern session saved.');
		this.plugin.refreshDashboard();
		this.close();
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
