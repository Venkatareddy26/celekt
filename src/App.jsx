import { ToastProvider } from "./components/Toast";
import { AnalyticsProvider } from "./components/AnalyticsProvider";
import { AuthGate } from "./routes/ProtectedRoute";
import { DashboardLayout } from "./templates/DashboardLayout";
import { DemoProvider } from './demo/DemoProvider';
export default function App() {
	if(import.meta.env.VITE_DEMO_MODE !== 'false') return <ToastProvider><DemoProvider><DashboardLayout /></DemoProvider></ToastProvider>;
	return <ToastProvider><AuthGate><AnalyticsProvider><DashboardLayout /></AnalyticsProvider></AuthGate></ToastProvider>;
}
