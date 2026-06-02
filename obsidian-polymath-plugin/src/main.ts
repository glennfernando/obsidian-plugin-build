import { Notice, Plugin } from 'obsidian';
import { registerCommands, openDashboard } from './commands';
import {
	DEFAULT_SETTINGS,
	PolymathSettings,
	PolymathSettingTab,
} from './settings';
import { getPillarById } from './pillars/definitions';
import { PILLARS } from './pillars/definitions';
import type { PillarId, PracticeLogEntry } from './types';
import { PolymathView, POLYMATH_VIEW_TYPE } from './ui/PolymathView';
import { PillarPracticeModal } from './ui/PillarPracticeModal';
import { pickRandom } from './utils/random';
import { createPillarPracticeNote } from './utils/vault';

interface PluginData {
	practiceLog: PracticeLogEntry[];
	lastReminderDate?: string;
}

type PersistedData = PolymathSettings & PluginData;

export default class PolymathPlugin extends Plugin {
	settings!: PolymathSettings;
	private data: PluginData = { practiceLog: [] };
	private reminderIntervalId: number | null = null;

	async onload(): Promise<void> {
		await this.loadAll();

		this.registerView(POLYMATH_VIEW_TYPE, (leaf) => new PolymathView(leaf, this));

		this.addRibbonIcon('gem', 'Polymath foundations', () => {
			void this.activateDashboard();
		});

		registerCommands(this);
		this.addSettingTab(new PolymathSettingTab(this.app, this));
		this.refreshReminder();

		if (this.settings.showDashboardOnLoad) {
			this.app.workspace.onLayoutReady(() => {
				void this.activateDashboard();
			});
		}
	}

	onunload(): void {
		this.clearReminder();
	}

	async loadAll(): Promise<void> {
		const stored = (await this.loadData()) as Partial<PersistedData> | null;
		this.settings = Object.assign({}, DEFAULT_SETTINGS, stored ?? {});
		this.data.practiceLog = stored?.practiceLog ?? [];
		this.data.lastReminderDate = stored?.lastReminderDate;
	}

	async saveSettings(): Promise<void> {
		await this.saveAll();
	}

	private async saveAll(): Promise<void> {
		const payload: PersistedData = {
			...this.settings,
			practiceLog: this.data.practiceLog,
			lastReminderDate: this.data.lastReminderDate,
		};
		await this.saveData(payload);
	}

	async logPractice(pillarId: PillarId, summary: string): Promise<void> {
		this.data.practiceLog.push({
			pillarId,
			timestamp: Date.now(),
			summary,
		});
		if (this.data.practiceLog.length > 500) {
			this.data.practiceLog = this.data.practiceLog.slice(-500);
		}
		await this.saveAll();
	}

	getPillarSessionCount(pillarId: PillarId): number {
		return this.data.practiceLog.filter((e) => e.pillarId === pillarId).length;
	}

	getPracticeStats(): { streakDays: number; totalSessions: number } {
		const totalSessions = this.data.practiceLog.length;
		const streakDays = computeStreak(this.data.practiceLog);
		return { streakDays, totalSessions };
	}

	async createPillarNote(pillarId: PillarId): Promise<void> {
		const pillar = getPillarById(pillarId);
		const file = await createPillarPracticeNote(
			this.app,
			this.settings.practiceFolder,
			pillar,
		);
		await this.logPractice(pillarId, `Created note: ${file.basename}`);
		const leaf = this.app.workspace.getLeaf(false);
		await leaf.openFile(file);
		new Notice(`Created ${file.basename}`);
		this.refreshDashboard();
	}

	async activateDashboard(): Promise<void> {
		await openDashboard(this);
		this.refreshDashboard();
	}

	refreshDashboard(): void {
		for (const leaf of this.app.workspace.getLeavesOfType(POLYMATH_VIEW_TYPE)) {
			const view = leaf.view;
			if (view instanceof PolymathView) {
				view.render();
			}
		}
	}

	async startDailyRotation(): Promise<void> {
		const pillar = pickRandom(PILLARS);
		if (!pillar) return;
		new Notice(`Today’s pillar: ${pillar.name}`);
		new PillarPracticeModal(this.app, this, pillar.id).open();
	}

	refreshReminder(): void {
		this.clearReminder();
		if (!this.settings.dailyReminderEnabled) return;

		this.reminderIntervalId = window.setInterval(() => {
			const now = new Date();
			if (now.getHours() !== this.settings.dailyReminderHour) return;
			const today = now.toISOString().slice(0, 10);
			if (this.data.lastReminderDate === today) return;
			this.data.lastReminderDate = today;
			void this.saveAll();
			new Notice('Polymath: time for a short practice session.');
		}, 60_000);
		this.registerInterval(this.reminderIntervalId);
	}

	private clearReminder(): void {
		if (this.reminderIntervalId !== null) {
			window.clearInterval(this.reminderIntervalId);
			this.reminderIntervalId = null;
		}
	}
}

function computeStreak(log: PracticeLogEntry[]): number {
	if (log.length === 0) return 0;
	const days = new Set(
		log.map((e) => new Date(e.timestamp).toISOString().slice(0, 10)),
	);
	let streak = 0;
	const cursor = new Date();
	cursor.setHours(0, 0, 0, 0);
	for (;;) {
		const key = cursor.toISOString().slice(0, 10);
		if (!days.has(key)) break;
		streak++;
		cursor.setDate(cursor.getDate() - 1);
	}
	return streak;
}
