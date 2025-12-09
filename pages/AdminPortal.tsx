import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Student, Log } from '../types';

const AdminPortal = () => {
  const [activeTab, setActiveTab] = useState<'students' | 'logs'>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    setStudents(db.getAllStudents());
    setLogs(db.getLogs());
  }, []);

  const refresh = () => {
    setStudents(db.getAllStudents());
    setLogs(db.getLogs());
  }

  const handleReset = () => {
    if(confirm("Are you sure? This will wipe the local SQLite DB and reload.")) {
        db.reset();
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Console</h1>
            <p className="text-gray-500 text-sm mt-1">System Status: <span className="text-green-600 font-semibold">Online (SQLite Mode)</span></p>
        </div>
        <div className="flex gap-2">
            <button onClick={refresh} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </button>
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button 
                    onClick={() => setActiveTab('students')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'students' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}
                >
                    Students
                </button>
                <button 
                    onClick={() => setActiveTab('logs')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'logs' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}
                >
                    System Logs
                </button>
            </div>
        </div>
      </header>

      {activeTab === 'students' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="p-4 font-semibold text-gray-700">Student ID</th>
                            <th className="p-4 font-semibold text-gray-700">Name</th>
                            <th className="p-4 font-semibold text-gray-700">Email</th>
                            <th className="p-4 font-semibold text-gray-700">Program</th>
                            <th className="p-4 font-semibold text-gray-700">Enrolled On</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {students.slice(0, 10).map((s) => (
                            <tr key={s.student_id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-mono text-purple-600">{s.student_id}</td>
                                <td className="p-4 text-gray-900 font-medium">{s.s_name}</td>
                                <td className="p-4 text-gray-500">{s.email}</td>
                                <td className="p-4 text-gray-500">{s.program}</td>
                                <td className="p-4 text-gray-500">{s.enrolled_on}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-between items-center">
                <span className="text-xs text-gray-400">Showing first 10 records of {students.length} students.</span>
                <button onClick={handleReset} className="text-xs text-red-500 hover:text-red-700 font-semibold">Reset Database</button>
            </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-900 mb-4">Activity Audit Trail (Trigger Logs)</h3>
            <div className="space-y-4">
                {logs.length === 0 ? <p className="text-gray-500">No logs generated yet.</p> : 
                 logs.map((log) => (
                    <div key={log.log_id} className="flex gap-4 items-start pb-4 border-b border-gray-50 last:border-0">
                        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${log.action === 'FEEDBACK_SUBMITTED' ? 'bg-purple-500' : 'bg-green-500'}`}></div>
                        <div>
                            <p className="text-gray-800 font-medium text-sm">{log.action}</p>
                            <p className="text-gray-500 text-xs">{log.details}</p>
                            <p className="text-gray-400 text-[10px] mt-1 font-mono">{new Date(log.timestamp + 'Z').toLocaleString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortal;