import { ToastProvider } from "./components/Toast";
import { AnalyticsProvider } from "./components/AnalyticsProvider";
import { AuthGate } from "./routes/ProtectedRoute";
import { DashboardLayout } from "./templates/DashboardLayout";
export default function App() {
	return <ToastProvider><AuthGate><AnalyticsProvider><DashboardLayout /></AnalyticsProvider></AuthGate></ToastProvider>;
}
