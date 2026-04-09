import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "../api";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  // Bonus: Chart Data Mockup (You would normally fetch this grouped by courier)
  const chartData = [
    { name: "Delhivery", disputes: 12 },
    { name: "Shiprocket", disputes: 7 },
    { name: "Bluedart", disputes: 3 },
  ];

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/settlements/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(`✅ Success: ${res.data.recordsInserted} records uploaded!`);
      setFile(null);
    } catch (err) {
      setMessage(`❌ Error: ${err.response?.data?.error || "Upload failed"}`);
    } finally {
      setUploading(false);
    }
  };

  const triggerJob = async () => {
    try {
      await api.post("/jobs/trigger");
      alert("Reconciliation job triggered successfully! Check logs.");
    } catch (err) {
      alert("Failed to trigger job.");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Overview & Actions</h2>

      {/* Bonus: Summary Cards */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
          <h3 className="text-gray-500 text-sm">Total Discrepancy Value</h3>
          <p className="text-3xl font-bold text-gray-800">₹4,250</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
          <h3 className="text-gray-500 text-sm">Pending Reviews</h3>
          <p className="text-3xl font-bold text-gray-800">19</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500 flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm">Manual Reconciler</h3>
            <p className="text-sm mt-1 text-gray-400">Force run the engine</p>
          </div>
          <button
            onClick={triggerJob}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Run Job
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Upload Form */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-bold mb-4">Upload Settlement Batch (CSV)</h3>
          <form onSubmit={handleUpload} className="space-y-4">
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700"
            />
            <button
              disabled={!file || uploading}
              className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </form>
          {message && <p className="mt-4 text-sm font-medium">{message}</p>}
        </div>

        {/* Bonus: Courier Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-bold mb-4">Disputes by Courier</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="disputes" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
