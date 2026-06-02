import type PolymathPlugin from '../main';
import { PILLARS, getPillarById } from '../pillars/definitions';
import type { PillarId } from '../types';
import { PillarPracticeModal } from '../ui/PillarPracticeModal';
import { PatternRecognitionModal } from '../ui/PatternRecognitionModal';
import { POLYMATH_VIEW_TYPE } from '../ui/PolymathView';

export function registerCommands(plugin: PolymathPlugin): void {
	plugin.addCommand({
		id: 'open-polymath-dashboard',
		name: 'Open polymath dashboard',
		callback: () => {
			void plugin.activateDashboard();
		},
	});

	plugin.addCommand({
		id: 'daily-pillar-rotation',
		name: 'Start daily pillar rotation',
		callback: () => {
			void plugin.startDailyRotation();
		},
	});

	plugin.addCommand({
		id: 'offline-pattern-drill',
		name: 'Start offline pattern recognition drill',
		callback: () => {
			new PatternRecognitionModal(plugin.app, plugin).open();
		},
	});

	for (const pillar of PILLARS) {
		registerPillarCommands(plugin, pillar.id);
	}
}

function registerPillarCommands(plugin: PolymathPlugin, pillarId: PillarId): void {
	const pillar = getPillarById(pillarId);
	const slug = pillarId;

	plugin.addCommand({
		id: `practice-${slug}`,
		name: `Polymath: Practice ${pillar.name}`,
		callback: () => {
			new PillarPracticeModal(plugin.app, plugin, pillarId).open();
		},
	});

	plugin.addCommand({
		id: `note-${slug}`,
		name: `Polymath: New ${pillar.name} note`,
		callback: () => {
			void plugin.createPillarNote(pillarId);
		},
	});
}

export async function openDashboard(plugin: PolymathPlugin): Promise<void> {
	const { workspace } = plugin.app;
	let leaf = workspace.getLeavesOfType(POLYMATH_VIEW_TYPE)[0];
	if (!leaf) {
		const newLeaf = workspace.getRightLeaf(false);
		if (!newLeaf) return;
		await newLeaf.setViewState({
			type: POLYMATH_VIEW_TYPE,
			active: true,
		});
		void workspace.revealLeaf(newLeaf);
		return;
	}
	void workspace.revealLeaf(leaf);
}
