import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  Lightbulb,
  Target,
  TrendingUp,
  Minus,
  Plus,
  ArrowRight,
  LogOut,
  Loader2
} from 'lucide-react';
import * as Chart from 'chart.js';
import HighOrderComponent from '../components/HOC';
import { get, post } from '../api/client';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

Chart.Chart.register(
  Chart.ArcElement,
  Chart.DoughnutController,
  Chart.RadarController,
  Chart.RadialLinearScale,
  Chart.PointElement,
  Chart.LineElement,
  Chart.Filler,
  Chart.Tooltip,
  Chart.Legend
);

function Dashboard({ onMenuClick }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const skillsChartRef = useRef(null);
  const toolsChartRef = useRef(null);
  const certsChartRef = useRef(null);
  const careerFitChartRef = useRef(null);

  const skillsChartInstance = useRef(null);
  const toolsChartInstance = useRef(null);
  const certsChartInstance = useRef(null);
  const careerFitChartInstance = useRef(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await get('/dashboard');
        setData(res);
      } catch (e) {
        console.error('Dashboard fetch error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Build charts when data loads
  useEffect(() => {
    if (!data || !data.has_plan) return;

    const buildChart = (ref, instance, type, labels, values, colors) => {
      if (!ref.current) return;
      if (instance.current) instance.current.destroy();
      const ctx = ref.current.getContext('2d');
      instance.current = new Chart.Chart(ctx, {
        type,
        data: {
          labels,
          datasets: [{
            ...(type === 'radar' ? { label: 'Role Match %' } : {}),
            data: values,
            backgroundColor: type === 'radar' ? 'rgba(239, 68, 68, 0.2)' : colors,
            borderColor: type === 'radar' ? 'rgba(239, 68, 68, 1)' : undefined,
            borderWidth: type === 'radar' ? 2 : 0,
            pointBackgroundColor: type === 'radar' ? 'rgba(239, 68, 68, 1)' : undefined,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          ...(type === 'doughnut' ? { cutout: '70%' } : {}),
          ...(type === 'radar' ? { scales: { r: { beginAtZero: true, max: 100, ticks: { stepSize: 25 } } } } : {}),
          plugins: { legend: { display: false }, tooltip: { enabled: true } }
        }
      });
    };

    buildChart(skillsChartRef, skillsChartInstance, 'doughnut',
      ['Acquired', 'Recommended'],
      [data.skills.acquired, data.skills.recommended],
      ['#14b8a6', '#f59e0b']
    );

    buildChart(toolsChartRef, toolsChartInstance, 'doughnut',
      ['Mastered', 'Recommended'],
      [data.tools.mastered || 1, data.tools.recommended],
      ['#334155', '#94a3b8']
    );

    buildChart(certsChartRef, certsChartInstance, 'doughnut',
      ['Earned', 'Recommended'],
      [data.certifications.earned || 1, data.certifications.recommended],
      ['#334155', '#94a3b8']
    );

    if (data.careerFit?.roles?.length > 0) {
      buildChart(careerFitChartRef, careerFitChartInstance, 'radar',
        data.careerFit.roles.map(r => r.name),
        data.careerFit.roles.map(r => r.match),
        null
      );
    }

    return () => {
      [skillsChartInstance, toolsChartInstance, certsChartInstance, careerFitChartInstance].forEach(i => {
        if (i.current) i.current.destroy();
      });
    };
  }, [data]);

  // const handleMarkKnown = async (type, itemName) => {
  //   try {
  //     const res = await post('/plan/progress', { type, item: itemName, completed: true });
  //     // Refresh dashboard
  //     const updated = await get('/dashboard');
  //     setData(updated);
  //   } catch (e) {
  //     console.error('Progress update error:', e);
  //   }
  // };

  const handleMarkKnown = async (type, itemName) => {
  try {
    await post('/plan/progress', { type, item: itemName, completed: true });
    const updated = await get('/dashboard');
    setData(updated);
    window.dispatchEvent(new Event('planUpdated'));   // ← ADD THIS
  } catch (e) {
    console.error('Progress update error:', e);
  }
};

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin" size={40} />
      </div>
    );
  }

  if (!data || !data.has_plan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">No Career Plan Yet</h2>
          <p className="text-gray-600 mb-6">Visit Career Guidance to get ML-powered career predictions and generate your personalized roadmap.</p>
          <button
            onClick={() => navigate('/career-guidance')}
            className="px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 flex items-center gap-2 mx-auto"
          >
            <ArrowRight size={20} />
            Go to Career Guidance
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-semibold hidden sm:block">You vs Market</h2>
          </div>
          <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg flex items-center gap-2 transition-colors">
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {data.user.name}! Here's your career development overview.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <button onClick={() => navigate('/career-guidance')} className="w-full sm:w-auto px-4 py-2 bg-purple-50 text-purple-600 rounded-lg flex items-center gap-2 hover:bg-purple-100 transition-colors">
                <Lightbulb size={18} />
                <span className="text-sm">Looking for a more focused suggestion?</span>
              </button>
              <span className="text-xs sm:text-sm text-gray-500">Last updated: {data.user.lastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Overall Readiness */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-600 rounded-lg p-6 mb-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Target size={24} />
              <h2 className="text-lg sm:text-xl font-semibold">Skills, Tools & Certifications Analysis</h2>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-3xl font-bold">{data.overallReadiness}%</div>
              <div className="text-sm opacity-90">Overall Career Readiness</div>
            </div>
          </div>
          <div className="bg-slate-500 rounded-full h-2 mb-2">
            <div className="bg-teal-400 h-2 rounded-full transition-all duration-500" style={{ width: `${data.overallReadiness}%` }}></div>
          </div>
          <p className="text-sm opacity-90">Your progress across skills, tools, and certifications for your target role</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {/* Skills */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><Target size={20} /><span className="font-semibold">Skills Analysis</span></div>
                <div className="text-right"><div className="text-2xl font-bold">{data.skills.coverage}%</div><div className="text-xs opacity-90">Coverage</div></div>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-semibold text-lg mb-1">Skills Analysis</h3>
              <p className="text-sm text-gray-500 mb-6">Coverage for your career path</p>
              <div className="flex items-center justify-center mb-6 relative">
                <canvas ref={skillsChartRef} width="180" height="180"></canvas>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-3xl font-bold text-gray-900">{data.skills.coverage}%</div>
                  <div className="text-sm text-gray-600">Coverage</div>
                </div>
              </div>
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2"><span className="font-semibold">{data.skills.acquired} of {data.skills.total} skills acquired</span><TrendingUp size={16} /></div>
                <p className="text-sm text-gray-500">{data.skills.recommended} skills recommended</p>
              </div>
              <div className="mb-4">
                <h4 className="font-semibold mb-3">Skills</h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {data.skills.items.map((skill, idx) => (
                    <SkillItem key={idx} skill={skill} onMark={() => handleMarkKnown('skill', skill.name)} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Tools */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-cyan-500 p-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><span className="text-xl">*</span><span className="font-semibold">Tools Analysis</span></div>
                <div className="text-right"><div className="text-2xl font-bold">{data.tools.coverage}%</div><div className="text-xs opacity-90">Coverage</div></div>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-semibold text-lg mb-1">Tools Analysis</h3>
              <p className="text-sm text-gray-500 mb-6">Coverage for your career path</p>
              <div className="flex items-center justify-center mb-6 relative">
                <canvas ref={toolsChartRef} width="180" height="180"></canvas>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-3xl font-bold text-gray-900">{data.tools.coverage}%</div>
                  <div className="text-sm text-gray-600">Coverage</div>
                </div>
              </div>
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2"><span className="font-semibold">{data.tools.mastered} of {data.tools.total} tools mastered</span><TrendingUp size={16} /></div>
                <p className="text-sm text-gray-500">{data.tools.recommended} tools recommended</p>
              </div>
              <div className="mb-4">
                <h4 className="font-semibold mb-3">Tools</h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {data.tools.items.map((tool, idx) => (
                    <ToolItem key={idx} tool={tool} onMark={() => handleMarkKnown('tool', tool.name)} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Certs */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><span className="text-xl">*</span><span className="font-semibold">Certifications</span></div>
                <div className="text-right"><div className="text-2xl font-bold">{data.certifications.coverage}%</div><div className="text-xs opacity-90">Coverage</div></div>
              </div>
            </div>
            <div className="p-6">
              <h3 className="font-semibold text-lg mb-1">Certifications Analysis</h3>
              <p className="text-sm text-gray-500 mb-6">Coverage for your career path</p>
              <div className="flex items-center justify-center mb-6 relative">
                <canvas ref={certsChartRef} width="180" height="180"></canvas>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="text-3xl font-bold text-gray-900">{data.certifications.coverage}%</div>
                  <div className="text-sm text-gray-600">Coverage</div>
                </div>
              </div>
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2"><span className="font-semibold">{data.certifications.earned} of {data.certifications.total} earned</span><TrendingUp size={16} /></div>
                <p className="text-sm text-gray-500">{data.certifications.recommended} certifications recommended</p>
              </div>
              <div className="mb-4">
                <h4 className="font-semibold mb-3">Certifications</h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {data.certifications.items.map((cert, idx) => (
                    <CertItem key={idx} cert={cert} onMark={() => handleMarkKnown('cert', cert.name)} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Career Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-purple-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-6">Career Fit Analysis</h3>
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold text-center mb-4">Role Compatibility</h4>
              <p className="text-sm text-gray-600 text-center mb-4">Skills match across target roles</p>
              <div className="w-full h-64">
                <canvas ref={careerFitChartRef}></canvas>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-r from-purple-600 to-purple-500 rounded-lg p-6 text-white mb-4">
              <div className="flex items-center gap-2"><Target size={24} /><h3 className="text-xl font-semibold">Career Recommendations</h3></div>
            </div>
            <div className="space-y-4">
              {data.careerRecommendations.map((career, idx) => (
                <div key={idx} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                    <h4 className="font-semibold text-lg">{career.title}</h4>
                    <div className="text-left sm:text-right">
                      <div className="text-2xl font-bold text-green-600">{career.match}%</div>
                      <div className="text-sm text-gray-500">Match</div>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full mb-3">
                    <div className="h-2 bg-black rounded-full transition-all duration-500" style={{ width: `${career.match}%` }}></div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{career.description}</p>
                  <div className="mb-3">
                    <span className="text-sm font-semibold text-green-600">Skills You Have ({career.skillsYouHave.length})</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {career.skillsYouHave.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm">{skill}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-orange-600">Skills Needed ({career.skillsNeeded.length})</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {career.skillsNeeded.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function SkillItem({ skill, onMark }) {
  return (
    <div className="border border-gray-200 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">{skill.name}</span>
      </div>
      <div className="flex gap-2">
        <button onClick={onMark} className={`px-3 py-1 text-sm rounded transition-colors ${skill.status === 'known' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
          {skill.status === 'known' ? 'Known' : 'I Know This'}
        </button>
      </div>
    </div>
  );
}

function ToolItem({ tool, onMark }) {
  return (
    <div className="border border-gray-200 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">{tool.name}</span>
      </div>
      <div className="flex gap-2">
        <button onClick={onMark} className={`px-3 py-1 text-sm rounded transition-colors ${tool.status === 'known' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
          {tool.status === 'known' ? 'Mastered' : 'I Know This'}
        </button>
      </div>
    </div>
  );
}

function CertItem({ cert, onMark }) {
  return (
    <div className="border border-gray-200 rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-sm">{cert.name}</span>
      </div>
      <div className="flex gap-2">
        <button onClick={onMark} className={`px-3 py-1 text-sm rounded transition-colors ${cert.status === 'known' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
          {cert.status === 'known' ? 'Completed' : 'I Have This'}
        </button>
      </div>
    </div>
  );
}

export default HighOrderComponent(Dashboard);
