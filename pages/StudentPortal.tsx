import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import { db } from '../services/db';
import { Course } from '../types';
import toast from 'react-hot-toast';

interface CourseWithStatus extends Course {
  feedbackSubmitted: boolean;
}

const StudentPortal = () => {
  const { session } = useContext(AuthContext);
  const [courses, setCourses] = useState<CourseWithStatus[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<CourseWithStatus | null>(null);
  
  // Form State
  const [ratings, setRatings] = useState<number[]>([5,5,5,5,5,5,5]);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (session) {
      setCourses(db.getStudentCourses(session.id));
    }
  }, [session]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !session) return;

    try {
      db.submitFeedback(session.id, selectedCourse.course_id, {
        q1: ratings[0], q2: ratings[1], q3: ratings[2], q4: ratings[3],
        q5: ratings[4], q6: ratings[5], q7: ratings[6],
        comments: comment
      });
      toast.success("Feedback submitted successfully!");
      setCourses(db.getStudentCourses(session.id)); // Refresh status
      setSelectedCourse(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to submit feedback");
    }
  };

  const questions = [
    "Course content was organized and well-planned.",
    "The instructor was knowledgeable about the subject.",
    "Assignments and exams covered the course material.",
    "The instructor was accessible outside of class.",
    "Grading was fair and transparent.",
    "The pace of the course was appropriate.",
    "Overall, I would recommend this course."
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
        <p className="text-gray-500 mt-2">Manage your enrollments and submit course evaluations.</p>
      </header>

      {/* Course List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course.course_id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col justify-between h-full">
            <div>
               <div className="flex justify-between items-start mb-4">
                 <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded-md">{course.course_id}</span>
                 {course.feedbackSubmitted ? (
                    <span className="flex items-center text-green-600 text-xs font-semibold gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        Submitted
                    </span>
                 ) : (
                    <span className="text-amber-500 text-xs font-semibold">Pending</span>
                 )}
               </div>
               <h3 className="text-xl font-bold text-gray-800 mb-1">{course.c_name}</h3>
               <p className="text-sm text-gray-500">Semester {course.semester} • {course.credits} Credits</p>
            </div>
            
            <button
              onClick={() => setSelectedCourse(course)}
              disabled={course.feedbackSubmitted}
              className={`mt-6 w-full py-3 rounded-xl font-semibold transition-all ${
                  course.feedbackSubmitted 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20'
              }`}
            >
              {course.feedbackSubmitted ? 'Evaluation Complete' : 'Give Feedback'}
            </button>
          </div>
        ))}
      </div>

      {/* Feedback Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-[fadeIn_0.2s_ease-out]">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Evaluate {selectedCourse.c_name}</h2>
                    <p className="text-sm text-gray-500">Your feedback is anonymous and encrypted.</p>
                </div>
                <button onClick={() => setSelectedCourse(null)} className="text-gray-400 hover:text-gray-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {questions.map((q, idx) => (
                    <div key={idx} className="space-y-3">
                        <div className="flex justify-between">
                            <label className="text-sm font-medium text-gray-800">{idx + 1}. {q}</label>
                            <span className="text-sm font-bold text-purple-600">{ratings[idx]}/9</span>
                        </div>
                        <div className="flex justify-between gap-1">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((val) => (
                                <button
                                    key={val}
                                    type="button"
                                    onClick={() => {
                                        const newRatings = [...ratings];
                                        newRatings[idx] = val;
                                        setRatings(newRatings);
                                    }}
                                    className={`w-full h-10 rounded-lg text-sm font-semibold transition-all ${
                                        ratings[idx] === val 
                                        ? 'bg-purple-600 text-white shadow-md transform scale-105' 
                                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                    }`}
                                >
                                    {val}
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 px-1">
                            <span>Strongly Disagree</span>
                            <span>Strongly Agree</span>
                        </div>
                    </div>
                ))}

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Additional Comments</label>
                    <textarea 
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:border-purple-500 outline-none min-h-[100px]"
                        placeholder="Share your thoughts..."
                    ></textarea>
                </div>

                <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setSelectedCourse(null)} className="w-1/3 py-3 rounded-xl font-semibold text-gray-600 hover:bg-gray-100 transition-colors">Cancel</button>
                    <button type="submit" className="w-2/3 py-3 rounded-xl font-semibold bg-gray-900 text-white hover:bg-gray-800 transition-colors shadow-xl shadow-gray-900/10">Submit Evaluation</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPortal;