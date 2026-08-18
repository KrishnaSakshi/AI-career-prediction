import React, { useState, useEffect } from 'react';
import { Menu, Target, Wrench, Award, User, LogOut, MessageCircle, Loader2, ArrowRight } from 'lucide-react';
import HighOrderComponent from '../components/HOC';
import { useNavigate } from 'react-router';
import { get, post } from '../api/client';

function CareerPathPlanner({ onMenuClick }) {
  const [planData, setPlanData] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [planRes, profileRes] = await Promise.all([get('/plan'), get('/profile')]);
        if (planRes.has_plan) {
          setPlanData(planRes.plan);
          setProgress(planRes.plan.progress || {
            completed_skills: [],
            completed_tools: [],
            completed_certs: [],
            completed_milestones: [],
            completed_courses: []   // support courses
          });
        }
        if (profileRes.profile) setProfile(profileRes.profile);
      } catch (e) {
        console.error('Error fetching plan:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const toggleProgress = async (type, itemName) => {
    const fieldMap = { skill: 'completed_skills', tool: 'completed_tools', cert: 'completed_certs', course: 'completed_courses' };
    const field = fieldMap[type];
    const isCompleted = progress[field]?.includes(itemName);

    try {
      const res = await post('/plan/progress', { type, item: itemName, completed: !isCompleted });
      setProgress(res.progress);
      window.dispatchEvent(new Event('planUpdated'));   // notify Timeline
    } catch (e) {
      console.error('Progress update error:', e);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><Loader2 className="animate-spin" size={40} /></div>;
  }

  if (!planData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">No Career Plan Yet</h2>
          <p className="text-gray-600 mb-6">Visit Career Guidance to get your ML-powered predictions and generate a plan.</p>
          <button onClick={() => navigate('/career-guidance')} className="px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 flex items-center gap-2 mx-auto">
            <ArrowRight size={20} /> Go to Career Guidance
          </button>
        </div>
      </div>
    );
  }

  const skills = planData.skills_to_develop || [];
  const tools = planData.tools_to_learn || [];
  const certs = planData.certifications || [];
  const userSkills = profile?.skills || [];
  const userTools = profile?.tools || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"><Menu size={20} /></button>
            <h2 className="text-lg font-semibold hidden sm:block">My Plan</h2>
          </div>
        </div>
      </header>

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{planData.title || 'Career Path Planner'}</h1>
          <p className="text-gray-600">{planData.summary || 'Your personalized career development plan'}</p>
        </div>

        {/* You are here */}
        <div className="mb-8 sm:mb-12 relative">
          <div className="flex items-start gap-3 mb-6">
            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-1"><div className="w-3 h-3 rounded-full bg-white"></div></div>
            <h2 className="text-xl sm:text-2xl font-bold">You are here</h2>
          </div>
          <div className="ml-6 sm:ml-12 border-l-2 border-gray-200 pl-4 sm:pl-8 pb-8">
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3 mb-4">
                <User size={24} className="text-blue-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-lg">{profile?.role || 'Student'}</h3>
                  <p className="text-sm text-gray-500">{profile?.industry || 'technology'} - {profile?.experience || '0-1'} years</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2"><Target size={18} className="text-purple-600" /><span className="font-semibold">Skills ({userSkills.length})</span></div>
                  <div className="flex flex-wrap gap-2 ml-6">
                    {userSkills.map((s, i) => <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{s}</span>)}
                    {userSkills.length === 0 && <span className="text-gray-400 text-sm italic">No skills yet</span>}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2"><Wrench size={18} className="text-orange-600" /><span className="font-semibold">Tools ({userTools.length})</span></div>
                  <div className="flex flex-wrap gap-2 ml-6">
                    {userTools.map((t, i) => <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{t}</span>)}
                    {userTools.length === 0 && <span className="text-gray-400 text-sm italic">No tools yet</span>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 mb-6">
            <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1"><div className="w-3 h-3 rounded-full bg-white"></div></div>
            <h2 className="text-xl sm:text-2xl font-bold">Your next step</h2>
          </div>
        </div>

        {/* Three Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {/* Skills */}
          <div>
            <div className="flex items-center gap-2 mb-4"><Target size={20} className="text-purple-600" /><h3 className="text-lg font-semibold">Skills to Develop</h3></div>
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="max-h-80 overflow-y-auto">
                {skills.map((skill, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={progress?.completed_skills?.includes(skill.name) || false}
                      onChange={() => toggleProgress('skill', skill.name)}
                      className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                    />
                    <span className={`flex-1 ${progress?.completed_skills?.includes(skill.name) ? 'line-through text-gray-400' : 'text-gray-800'}`}>{skill.name}</span>
                    {skill.priority && <span className={`text-xs px-2 py-1 rounded ${skill.priority === 'high' ? 'bg-red-100 text-red-700' : skill.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{skill.priority}</span>}
                  </div>
                ))}
                {skills.length === 0 && <p className="p-4 text-gray-400 text-sm italic">No skills in plan</p>}
              </div>
            </div>
          </div>

          {/* Tools */}
          <div>
            <div className="flex items-center gap-2 mb-4"><Wrench size={20} className="text-orange-600" /><h3 className="text-lg font-semibold">Tools to Learn</h3></div>
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="max-h-80 overflow-y-auto">
                {tools.map((tool, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={progress?.completed_tools?.includes(tool.name) || false}
                      onChange={() => toggleProgress('tool', tool.name)}
                      className="w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
                    />
                    <span className={`flex-1 ${progress?.completed_tools?.includes(tool.name) ? 'line-through text-gray-400' : 'text-gray-800'}`}>{tool.name}</span>
                    {tool.purpose && <span className="text-xs text-gray-500">{tool.purpose}</span>}
                  </div>
                ))}
                {tools.length === 0 && <p className="p-4 text-gray-400 text-sm italic">No tools in plan</p>}
              </div>
            </div>
          </div>

          {/* Certs */}
          <div className="md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4"><Award size={20} className="text-yellow-600" /><h3 className="text-lg font-semibold">Certifications</h3></div>
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="max-h-80 overflow-y-auto">
                {certs.map((cert, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={progress?.completed_certs?.includes(cert.name) || false}
                      onChange={() => toggleProgress('cert', cert.name)}
                      className="w-4 h-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500 cursor-pointer flex-shrink-0"
                    />
                    <div className="flex-1">
                      <span className={`text-sm ${progress?.completed_certs?.includes(cert.name) ? 'line-through text-gray-400' : 'text-gray-800'}`}>{cert.name}</span>
                      {cert.provider && <p className="text-xs text-gray-500">{cert.provider} - {cert.timeline}</p>}
                    </div>
                  </div>
                ))}
                {certs.length === 0 && <p className="p-4 text-gray-400 text-sm italic">No certifications in plan</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Courses Section with Checkboxes */}
        {planData.courses && planData.courses.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Award size={20} className="text-indigo-600" />
              <h3 className="text-xl font-bold">Recommended Courses</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {planData.courses.map((course, idx) => (
                <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={progress?.completed_courses?.includes(course.name) || false}
                    onChange={async () => {
                      try {
                        await post('/plan/progress', { type: 'course', item: course.name, completed: !progress?.completed_courses?.includes(course.name) });
                        const updated = await get('/plan');
                        setProgress(updated.plan.progress);
                        window.dispatchEvent(new Event('planUpdated'));
                      } catch (e) { console.error(e); }
                    }}
                    className="mt-1 w-4 h-4 rounded border-gray-300 text-indigo-600"
                  />
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{course.name}</h4>
                    <p className="text-sm text-gray-500 mb-2">{course.platform} - {course.duration}</p>
                    {course.url && <a href={course.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm hover:underline">View Course</a>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <button className="px-6 py-3 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 transition-colors border border-gray-300" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
          <button className="px-6 py-3 rounded-lg font-semibold text-white bg-black hover:bg-gray-800 transition-colors" onClick={() => navigate('/timeline')}>
            View Timeline
          </button>
        </div>
      </div>

      <button onClick={() => navigate('/career-guidance')} className="fixed bottom-6 right-6 w-12 h-12 sm:w-14 sm:h-14 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors z-50">
        <MessageCircle size={20} />
      </button>
    </div>
  );
}

export default HighOrderComponent(CareerPathPlanner);