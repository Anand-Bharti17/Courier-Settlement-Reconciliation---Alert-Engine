import { useState, useEffect } from "react";
import api from "../api";

export default function Logs() {
  const [jobs, setJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("jobs"); // 'jobs' or 'notifications'

  useEffect(() => {
    fetchJobs();
    fetchNotifications();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get("/jobs");
      setJobs(res.data);
    } catch (err) {
      console.error("Failed to fetch jobs", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow min-h-[80vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">System Logs</h2>
        <div className="flex bg-gray-100 rounded p-1">
          <button
            onClick={() => setActiveTab("jobs")}
            className={`px-4 py-2 rounded text-sm font-medium ${activeTab === "jobs" ? "bg-white shadow text-blue-600" : "text-gray-500"}`}
          >
            Reconciliation Jobs
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`px-4 py-2 rounded text-sm font-medium ${activeTab === "notifications" ? "bg-white shadow text-blue-600" : "text-gray-500"}`}
          >
            Notification Worker
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        {activeTab === "jobs" ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 border-b">Job ID</th>
                <th className="p-3 border-b">Start Time</th>
                <th className="p-3 border-b">Records Processed</th>
                <th className="p-3 border-b">Discrepancies Found</th>
                <th className="p-3 border-b">Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b text-sm font-medium text-gray-700">
                    {job.jobId}
                  </td>
                  <td className="p-3 border-b text-sm text-gray-500">
                    {new Date(job.startTime).toLocaleString()}
                  </td>
                  <td className="p-3 border-b text-sm">
                    {job.recordsProcessed}
                  </td>
                  <td className="p-3 border-b text-sm">
                    {job.discrepanciesFound}
                  </td>
                  <td className="p-3 border-b">
                    <span
                      className={`px-2 py-1 rounded text-xs font-bold ${job.status === "COMPLETED" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                      {job.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 border-b">AWB Number</th>
                <th className="p-3 border-b">Merchant ID</th>
                <th className="p-3 border-b">Attempts</th>
                <th className="p-3 border-b">Last Attempt</th>
                <th className="p-3 border-b">Status</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((notif) => (
                <tr key={notif._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b text-sm font-medium text-gray-700">
                    {notif.awbNumber}
                  </td>
                  <td className="p-3 border-b text-sm text-gray-500">
                    {notif.merchantId}
                  </td>
                  <td className="p-3 border-b text-sm">{notif.attempts} / 4</td>
                  <td className="p-3 border-b text-sm text-gray-500">
                    {new Date(notif.lastAttemptAt).toLocaleString()}
                  </td>
                  <td className="p-3 border-b">
                    <span
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        notif.status === "SENT"
                          ? "bg-green-100 text-green-700"
                          : notif.status === "FAILED"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {notif.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
