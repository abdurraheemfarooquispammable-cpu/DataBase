import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { AuthContext } from '../App';
import { Role } from '../types';
import toast from 'react-hot-toast';

const Login = () => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.STUDENT);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    if (role === Role.STUDENT) {
      const student = db.getStudent(userId);
      if (student) {
        login({ id: student.student_id, role: Role.STUDENT, name: student.s_name });
        toast.success(`Welcome back, ${student.s_name}!`);
        navigate('/student');
        return;
      }
    } else if (role === Role.INSTRUCTOR) {
      const instructor = db.getInstructor(userId, password);
      if (instructor) {
        login({ id: instructor.instructor_id, role: Role.INSTRUCTOR, name: instructor.i_name });
        toast.success(`Welcome, Professor.`);
        navigate('/instructor');
        return;
      }
    } else if (role === Role.ADMIN) {
        if(userId === 'admin' && password === 'admin') {
            login({ id: 'admin', role: Role.ADMIN, name: 'System Administrator' });
            toast.success('Admin Dashboard Accessed');
            navigate('/admin');
            return;
        }
    }

    toast.error('Invalid credentials. Try "S1000" (Student) or "I200"/"password123" (Instructor).');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border border-gray-100">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
        <p className="text-gray-500 mb-8">Please sign in to access your portal.</p>

        {/* Role Toggles */}
        <div className="grid grid-cols-3 gap-2 bg-gray-100 p-1 rounded-xl mb-8">
          {[Role.STUDENT, Role.INSTRUCTOR, Role.ADMIN].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`py-2 text-sm font-medium rounded-lg transition-all ${
                role === r 
                ? 'bg-white text-purple-700 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {role === Role.STUDENT ? 'Student ID' : role === Role.INSTRUCTOR ? 'Instructor ID' : 'Admin ID'}
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
              placeholder={role === Role.STUDENT ? 'e.g. S1000' : 'e.g. I200'}
            />
          </div>

          {role !== Role.STUDENT && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors shadow-lg shadow-gray-900/20"
          >
            Sign In
          </button>
        </form>
        
        <div className="mt-6 text-center text-xs text-gray-400">
            Student: S1000 | Instructor: I200 (pass: password123) | Admin: admin (pass: admin)
        </div>
      </div>
    </div>
  );
};

export default Login;