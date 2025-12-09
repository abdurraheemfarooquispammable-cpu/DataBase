import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { db } from '../services/db';
import { analyzeFeedback } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import toast from 'react-hot-toast';

const InstructorPortal = () => {
  const { session } = useContext(AuthContext);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      const data = db.getInstructorStats(session.id);
      setCourses(data);
      if (data.length > 0) setSelectedCourseId(data[0].course_id);
    }
  }, [session]);

  const currentCourse = courses.find(c => c.course_id === selectedCourseId);

  const chartData = currentCourse?.qAverages.map((avg: string, idx: number) => ({
    name: `Q${idx + 1}`,
    score: parseFloat(avg),
  })) || [];

  const handleAiAnalysis = async () => {
    if (!currentCourse) return;
    setAiLoading(true);
    const comments = currentCourse.comments.map((c: any) => c.text);
    const result = await analyzeFeedback(currentCourse.c_name, comments, currentCourse.averageRating);
    setAiAnalysis(result);
    setAiLoading(false);
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">Instructor Dashboard</h1>
            <p className="text-gray-500 mt-2">Analyze course performance and student sentiment.</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 flex overflow-x-auto max-w-md">
            {courses.map(c => (
                <button
                    key={c.course_id}
                    onClick={() => { setSelectedCourseId(c.course_id); setAiAnalysis(null); }}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                        selectedCourseId === c.course_id 
                        ? 'bg-gray-900 text-white shadow' 
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                >
                    {c.course_id}
                </button>
            ))}
        </div>
      </header>

      {currentCourse && (
        <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500">Average Rating</p>
                    <div className="flex items-end gap-2 mt-2">
                        <span className="text-4xl font-bold text-gray-900">{currentCourse.averageRating}</span>
                        <span className="text-gray-400 mb-1">/ 9.0</span>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500">Total Responses</p>
                    <div className="flex items-end gap-2 mt-2">
                        <span className="text-4xl font-bold text-indigo-600">{currentCourse.responseCount}</span>
                        <span className="text-gray-400 mb-1">Students</span>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-600 to-indigo-600 p-6 rounded-2xl shadow-lg shadow-purple-500/20 text-white relative overflow-hidden">
                    <p className="text-sm font-medium text-purple-100 relative z-10">AI Insights</p>
                    <button 
                        onClick={handleAiAnalysis}
                        disabled={aiLoading}
                        className="mt-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 relative z-10"
                    >
                        {aiLoading ? (
                             <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        )}
                        Generate Report
                    </button>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl translate-x-10 -translate-y-10"></div>
                </div>
            </div>

            {/* AI Result Area */}
            {aiAnalysis && (
                <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl animate-[fadeIn_0.5s_ease-out]">
                    <div className="prose prose-indigo max-w-none">
                        <div className="flex gap-3 mb-2">
                             <div className="w-8 h-8 rounded-lg bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold">AI</div>
                             <h3 className="text-lg font-bold text-indigo-900 mt-1">Gemini Analysis</h3>
                        </div>
                        <p className="text-indigo-800 whitespace-pre-line">{aiAnalysis}</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-6">Question Breakdown</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                <YAxis hide domain={[0, 9]} />
                                <Tooltip 
                                    cursor={{fill: '#f3f4f6'}}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                                    {chartData.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={entry.score > 7 ? '#4f46e5' : entry.score > 4 ? '#8b5cf6' : '#f43f5e'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Comments */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-h-[400px] overflow-y-auto">
                    <h3 className="font-bold text-gray-800 mb-6">Student Comments</h3>
                    <div className="space-y-4">
                        {currentCourse.comments.length === 0 ? (
                            <p className="text-gray-400 italic">No comments yet.</p>
                        ) : (
                            currentCourse.comments.map((c: any, i: number) => (
                                <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <p className="text-gray-700 text-sm mb-2">"{c.text}"</p>
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-1 text-purple-600 bg-purple-50 px-2 py-1 rounded">
                                             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                                             <span className="font-mono">{c.maskedId}</span>
                                        </div>
                                        <span className="text-gray-400">{c.date}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
      )}
    </div>
  );
};

export default InstructorPortal;