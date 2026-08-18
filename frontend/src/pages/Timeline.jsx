import React, { useState, useEffect } from 'react';
import { Calendar, Menu, LogOut, RefreshCw, BarChart3, ChevronRight, Loader2 } from 'lucide-react';
import HighOrderComponent from '../components/HOC';
import { get } from '../api/client';
import { useNavigate } from 'react-router';

function Timeline({ onMenuClick }) {
  const [planData, setPlanData] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await get('/plan');
        if (res.has_plan) {
          setPlanData(res.plan);
          setProgress(res.plan.progress || {});
        }
      } catch (e) {
        console.error('Timeline fetch error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, []);



  

  const phases = planData?.timeline_phases || [];
  const hasTimeline = phases.length > 0;

  const colorMap = ['blue', 'purple', 'green', 'orange'];

  // Calculate progress per phase
  // const getPhaseProgress = (phase) => {
  //   if (!progress || !phase.tasks) return 0;
  //   const allCompleted = [
  //     ...(progress.completed_skills || []),
  //     ...(progress.completed_tools || []),
  //     ...(progress.completed_certs || []),
  //     ...(progress.completed_milestones || []),
  //   ];
  //   const completed = phase.tasks.filter(t => allCompleted.some(c => t.toLowerCase().includes(c.toLowerCase()))).length;
  //   return phase.tasks.length > 0 ? Math.round((completed / phase.tasks.length) * 100) : 0;
  // };


  const getPhaseProgress = (phase) => {
  if (!phase.tasks || phase.tasks.length === 0) return 0;

  const completedSet = new Set([
    ...(progress.completed_skills || []).map(s => s.toLowerCase().trim()),
    ...(progress.completed_tools || []).map(t => t.toLowerCase().trim()),
    ...(progress.completed_certs || []).map(c => c.toLowerCase().trim()),
    ...(progress.completed_milestones || []).map(m => m.toLowerCase().trim()),
    ...(progress.completed_courses || []).map(c => c.toLowerCase().trim()),
  ]);

  let completedTasks = 0;
  for (let task of phase.tasks) {
    const taskLower = task.toLowerCase().trim();
    const isCompleted = [...completedSet].some(item =>
      taskLower.includes(item) || item.includes(taskLower)
    );
    if (isCompleted) completedTasks++;
  }
  return Math.round((completedTasks / phase.tasks.length) * 100);
};

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"><Menu className="w-5 h-5 text-gray-700" /></button>
            <h1 className="text-xl font-semibold text-gray-900">My Timeline</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Learning Timeline</h2>
          <p className="text-gray-600">AI-optimized timeline for your career development journey</p>
        </div>

        {!hasTimeline && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
            <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Calendar className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">No Learning Timeline Found</h3>
              <p className="text-gray-600 mb-8">Create a career plan first to generate your personalized learning timeline.</p>
              <button onClick={() => navigate('/career-guidance')} className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center gap-2">
                <ChevronRight className="w-5 h-5" /> Go to Career Guidance
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-4 mt-8">
          <button onClick={() => navigate('/career-guidance')} className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <RefreshCw className="w-5 h-5" /> Update Career Plan
          </button>
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <BarChart3 className="w-5 h-5" /> View Dashboard
          </button>
        </div>

        {hasTimeline && (
          <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Your Career Development Journey</h3>
            <div className="space-y-4">
              {phases.map((phase, idx) => (
                <TimelineItem
                  key={idx}
                  title={phase.title}
                  duration={phase.duration}
                  progress={getPhaseProgress(phase)}
                  color={colorMap[idx % colorMap.length]}
                  tasks={phase.tasks || []}
                  focus={phase.focus}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function TimelineItem({ title, duration, progress, color, tasks, focus }) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-700 border-blue-300',
    purple: 'bg-purple-100 text-purple-700 border-purple-300',
    green: 'bg-green-100 text-green-700 border-green-300',
    orange: 'bg-orange-100 text-orange-700 border-orange-300'
  };
  const barColors = { blue: 'bg-blue-500', purple: 'bg-purple-500', green: 'bg-green-500', orange: 'bg-orange-500' };

  return (
    <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-1">{title}</h4>
          <p className="text-sm text-gray-600">{duration}</p>
          {focus && <p className="text-sm text-gray-500 mt-1">Focus: {focus}</p>}
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${colorClasses[color]}`}>
          {progress}% Complete
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
        <div className={`h-2 rounded-full ${barColors[color]} transition-all duration-500`} style={{ width: `${progress}%` }} />
      </div>
      <div className="space-y-2">
        {tasks.map((task, idx) => (
          <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            {task}
          </div>
        ))}
      </div>
    </div>
  );
}

export default HighOrderComponent(Timeline);
