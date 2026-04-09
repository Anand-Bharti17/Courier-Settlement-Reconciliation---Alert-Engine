import { useState, useEffect } from "react";
import api from "../api";

export default function Settlements() {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState(""); // '' means all

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    const url = filter ? `/settlements?status=${filter}` : "/settlements";
    const res = await api.get(url);
    setData(res.data);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Settlement Records</h2>

        {/* Status Filters */}
        <div className="flex gap-2">
          {["", "DISCREPANCY", "MATCHED", "PENDING_REVIEW"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1 rounded text-sm ${filter === status ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            >
              {status || "ALL"}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 border-b">AWB Number</th>
              <th className="p-3 border-b">Batch ID</th>
              <th className="p-3 border-b">Expected COD</th>
              <th className="p-3 border-b">Settled COD</th>
              <th className="p-3 border-b">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row._id} className="hover:bg-gray-50">
                <td className="p-3 border-b font-medium">{row.awbNumber}</td>
                <td className="p-3 border-b text-gray-500">{row.batchId}</td>
                <td className="p-3 border-b">-</td>{" "}
                {/* Join with order data to show this */}
                <td className="p-3 border-b">₹{row.settledCodAmount}</td>
                <td className="p-3 border-b">
                  <span
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      row.status === "MATCHED"
                        ? "bg-green-100 text-green-700"
                        : row.status === "DISCREPANCY"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {row.status}
                  </span>
                  {row.discrepancyTypes?.length > 0 && (
                    <p className="text-xs text-red-500 mt-1">
                      {row.discrepancyTypes.join(", ")}
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
