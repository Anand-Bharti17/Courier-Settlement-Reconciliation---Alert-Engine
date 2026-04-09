import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Settlements from "./pages/Settlements";
import Logs from "./pages/Logs";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-md">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-blue-600">CleverBooks</h1>
            <p className="text-sm text-gray-500">Reconciliation Engine</p>
          </div>
          <nav className="mt-6 flex flex-col px-4 gap-2">
            <Link to="/" className="p-3 rounded hover:bg-blue-50 text-gray-700">
              Dashboard
            </Link>
            <Link
              to="/settlements"
              className="p-3 rounded hover:bg-blue-50 text-gray-700"
            >
              Settlements
            </Link>
            <Link
              to="/logs"
              className="p-3 rounded hover:bg-blue-50 text-gray-700"
            >
              System Logs
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/settlements" element={<Settlements />} />
            <Route path="/logs" element={<Logs />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
