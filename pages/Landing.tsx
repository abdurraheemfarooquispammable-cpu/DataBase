import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-white overflow-hidden flex flex-col">
      {/* Navbar for Landing */}
      <nav className="absolute top-0 w-full p-8 flex justify-between items-center z-20">
         <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#5d3fd3] rounded-xl flex items-center justify-center text-white text-2xl font-bold">
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10v6"/><path d="M22 16a6 6 0 0 1-12 0v-3"/><path d="M2 16a6 6 0 0 0 12 0v-3"/></svg>
            </div>
            <span className="text-2xl font-bold text-[#1f1f38]">CoursePulse</span>
         </div>
         <button onClick={() => navigate('/login')} className="bg-[#111122] text-white px-8 py-3 rounded-full font-semibold hover:shadow-xl transition-all hover:scale-105">
           Enter Portal
         </button>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center max-w-7xl mx-auto w-full px-6 pt-20">
        
        {/* Left Text */}
        <div className="lg:w-1/2 space-y-8 z-10 text-center lg:text-left">
          <h1 className="text-6xl lg:text-8xl font-black text-[#1f1f38] leading-tight tracking-tighter">
            Elevate Academic <br />
            <span className="text-[#6d28d9]">Feedback.</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-lg mx-auto lg:mx-0 leading-relaxed font-medium">
            A state-of-the-art centralized platform for course evaluations. 
            Empowering students, instructors, and administrators with real-time insights and anonymous reporting.
          </p>
          <div>
            <button 
              onClick={() => navigate('/login')}
              className="group relative px-8 py-4 bg-[#6d28d9] text-white text-lg font-bold rounded-xl shadow-lg shadow-purple-500/30 overflow-hidden hover:shadow-purple-500/50 transition-all"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]"></div>
              Get Started <span className="ml-2">→</span>
            </button>
          </div>
        </div>

        {/* Right Visuals (Cards) */}
        <div className="lg:w-1/2 relative mt-16 lg:mt-0 flex justify-center perspective-1000">
          
          <div className="relative bg-white rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] p-8 w-full max-w-md border border-gray-100 animate-[float_6s_ease-in-out_infinite]">
            {/* Top Row Cards */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-2xl">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                </div>
                <h3 className="font-bold text-gray-800">Analytics</h3>
                <p className="text-xs text-gray-500 mt-1">Real-time rating distribution tracking.</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl">
                <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                </div>
                <h3 className="font-bold text-gray-800">Secure</h3>
                <p className="text-xs text-gray-500 mt-1">Anonymized feedback via SQL triggers.</p>
              </div>
            </div>

            {/* Bottom Large Card */}
            <div className="bg-[#6d28d9] rounded-2xl p-6 text-white shadow-xl shadow-purple-600/20">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Student Feedback</h3>
                <span className="bg-white/20 px-2 py-1 rounded text-xs font-medium">Live</span>
              </div>
              <div className="w-full bg-purple-800 rounded-full h-2 mb-2 overflow-hidden">
                <div className="bg-white h-full rounded-full" style={{ width: '75%' }}></div>
              </div>
              <div className="flex justify-between text-sm opacity-90">
                <span>Response Rate</span>
                <span>75%</span>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute -z-10 top-[-20%] right-[-10%] w-[500px] h-[500px] bg-gradient-to-br from-purple-200 to-transparent rounded-full blur-3xl opacity-50"></div>
          <div className="absolute -z-10 bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-blue-100 rounded-full blur-3xl opacity-50"></div>
        </div>
      </div>
    </div>
  );
};

export default Landing;