import { App, PluginSettingTab, Setting } from 'obsidian';
import type PolymathPlugin from './main';
import { DEFAULT_PATTERN_TRIGGERS } from './pillars/definitions';

export interface PolymathSettings {
	practiceFolder: string;
	ideaSourceFolders: string;
	patternTriggers: string;
	showDashboardOnLoad: boolean;
	dailyReminderEnabled: boolean;
	dailyReminderHour: number;
	streakGoalDays: number;
}

export const DEFAULT_SETTINGS: PolymathSettings = {
	practiceFolder: 'Polymath',
	ideaSourceFolders: '',
	patternTriggers: DEFAULT_PATTERN_TRIGGERS.join('\n'),
	showDashboardOnLoad: false,
	dailyReminderEnabled: false,
	dailyReminderHour: 9,
	streakGoalDays: 7,
};

export class PolymathSettingTab extends PluginSettingTab {
	plugin: PolymathPlugin;

	constructor(app: App, plugin: PolymathPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl).setName('Practice setup').setHeading();
		containerEl.createEl('p', {
			text: 'Configure where practice notes are stored and how offline pattern drills pick ideas.',
		});

		new Setting(containerEl)
			.setName('Practice folder')
			.setDesc('Folder for generated practice and pattern logs.')
			.addText((text) =>
				text
					.setPlaceholder('Polymath')
					.setValue(this.plugin.settings.practiceFolder)
					.onChange(async (value) => {
						this.plugin.settings.practiceFolder =
							value.trim() || DEFAULT_SETTINGS.practiceFolder;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Idea source folders')
			.setDesc(
				'Comma-separated paths for pattern recognition (empty = entire vault).',
			)
			.addText((text) =>
				text
					.setPlaceholder('Notes/ideas, projects/research')
					.setValue(this.plugin.settings.ideaSourceFolders)
					.onChange(async (value) => {
						this.plugin.settings.ideaSourceFolders = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Pattern triggers')
			.setDesc('One offline trigger activity per line.')
			.addTextArea((area) =>
				area
					.setPlaceholder('During a walk, connect the ideas…')
					.setValue(this.plugin.settings.patternTriggers)
					.onChange(async (value) => {
						this.plugin.settings.patternTriggers = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Open dashboard on startup')
			.setDesc('Show the polymath sidebar when Obsidian loads.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.showDashboardOnLoad)
					.onChange(async (value) => {
						this.plugin.settings.showDashboardOnLoad = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName('Daily practice reminder')
			.setDesc('Local notice once per day—no network, no telemetry.')
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.dailyReminderEnabled)
					.onChange(async (value) => {
						this.plugin.settings.dailyReminderEnabled = value;
						await this.plugin.saveSettings();
						this.plugin.refreshReminder();
					}),
			);

		new Setting(containerEl)
			.setName('Reminder hour')
			.setDesc('Hour of day (0–23) for the reminder.')
			.addSlider((slider) =>
				slider
					.setLimits(0, 23, 1)
					.setValue(this.plugin.settings.dailyReminderHour)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.dailyReminderHour = value;
						await this.plugin.saveSettings();
						this.plugin.refreshReminder();
					}),
			);

		new Setting(containerEl)
			.setName('Streak goal (days)')
			.setDesc('Target consecutive practice days shown on the dashboard.')
			.addSlider((slider) =>
				slider
					.setLimits(3, 30, 1)
					.setValue(this.plugin.settings.streakGoalDays)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.streakGoalDays = value;
						await this.plugin.saveSettings();
						this.plugin.refreshDashboard();
					}),
			);
	}
}

export function parseFolderList(raw: string): string[] {
	return raw
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
}

export function parseTriggerList(raw: string): string[] {
	return raw
		.split('\n')
		.map((s) => s.trim())
		.filter(Boolean);
}
