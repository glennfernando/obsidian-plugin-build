export function pickRandom<T>(items: readonly T[]): T | undefined {
	if (items.length === 0) return undefined;
	const index = Math.floor(Math.random() * items.length);
	return items[index];
}

export function pickRandomMany<T>(
	items: readonly T[],
	count: number,
): T[] {
	if (count <= 0 || items.length === 0) return [];
	const pool = [...items];
	const result: T[] = [];
	const n = Math.min(count, pool.length);
	for (let i = 0; i < n; i++) {
		const idx = Math.floor(Math.random() * pool.length);
		const picked = pool.splice(idx, 1)[0];
		if (picked !== undefined) result.push(picked);
	}
	return result;
}

export function formatDateStamp(date = new Date()): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
}
