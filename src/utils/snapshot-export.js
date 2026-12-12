import { downloadCsv } from './utils.js';
export function exportDailyFootfallCsv(report, selection) {
  if (!report?.customer_analytics?.available) return;
  const rows = (report.daily || []).map(day => {
    const m = day.metrics, gender = m.gender, t = day.store_timings;
    return [day.date, report.store_id, selection.camera, day.group_in, day.group_out, day.walk_in, day.walk_out, day.live_occupancy,
      m.converted, m.non_converted, m.conversion_percentage, m.stay_count, m.stay_percentage, m.bounce_count, m.bounce_percentage, m.average_visit_duration_seconds,
      gender.male, gender.female, gender.unknown, gender.male_percentage, gender.female_percentage, gender.unknown_percentage,
      t?.opened_at, t?.closed_at, t?.late_opening_minutes, t?.early_closing_minutes, report.policy?.employees_excluded];
  });
  downloadCsv(`celkon-${selection.camera}-${report.period.from_date}-to-${report.period.to_date}-customer-report.csv`, [
    'Date', 'Store', 'Camera', 'Group IN', 'Group OUT', 'Walk-IN', 'Walk-OUT', 'Occupancy at period end', 'Converted groups', 'Non-converted groups', 'Conversion %',
    'Stay count (groups)', 'Stay %', 'Bounce count (groups)', 'Bounce %', 'Average group visit duration (seconds)', 'Male', 'Female', 'Unknown', 'Male %', 'Female %', 'Unknown %',
    'Opening time (UTC)', 'Closing time (UTC)', 'Late opening (minutes)', 'Early closing (minutes)', 'Employees and guards excluded'
  ], rows);
}
