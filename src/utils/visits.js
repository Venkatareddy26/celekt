/** Stay, bounce and unresolved visits share the same entered-visit denominator. */
export function summarizeVisits(entered, stayed, bounced) {
	if (![
		entered,
		stayed,
		bounced
	].every((count) => Number.isSafeInteger(count) && count >= 0) || stayed + bounced > entered) {
		throw new RangeError("Visit counts must be nonnegative integers and resolved visits cannot exceed entries.");
	}
	const pending = entered - stayed - bounced;
	const rate = (count) => entered === 0 ? null : count / entered * 100;
	return {
		entered,
		stayed,
		bounced,
		pending,
		resolved: stayed + bounced,
		stayRate: rate(stayed),
		bounceRate: rate(bounced),
		pendingRate: rate(pending)
	};
}
export function visitRateLabel(rate) {
	return rate === null ? "N/A" : `${rate.toFixed(1)}%`;
}
