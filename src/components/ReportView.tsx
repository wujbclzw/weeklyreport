"use client";

import { useState } from "react";
import LoadingSpinner from "./LoadingSpinner";

interface ReportData {
  period: {
    start: string;
    end: string;
  };
  commits: Array<{
    repo: string;
    message: string;
    date: string;
  }>;
  summary: string;
  markdown: string;
  commitCount: number;
}

export default function ReportView() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/report");

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Please sign in again");
        }
        throw new Error("Failed to fetch report");
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const downloadMarkdown = () => {
    if (!report) return;

    const blob = new Blob([report.markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weekly-report-${report.period.end}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={fetchReport}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-600 mb-4">Click below to generate your weekly report</p>
        <button
          onClick={fetchReport}
          className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors"
        >
          Generate Report
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">
          Weekly Report
        </h2>
        <div className="flex gap-3">
          <button
            onClick={fetchReport}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Refresh
          </button>
          <button
            onClick={downloadMarkdown}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Download .md
          </button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-blue-800">
          <span className="font-semibold">Period:</span>{" "}
          {report.period.start} to {report.period.end}
        </p>
        <p className="text-blue-800">
          <span className="font-semibold">Total Commits:</span>{" "}
          {report.commitCount}
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">AI Summary</h3>
        <p className="text-gray-700 leading-relaxed">{report.summary}</p>
      </div>

      {report.commits.length > 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Repository
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Message
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {report.commits.map((commit, index) => (
                  <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {commit.repo.split("/").pop()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {commit.message}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {commit.date.split("T")[0]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center text-gray-500">
          No commits found for this week
        </div>
      )}
    </div>
  );
}
