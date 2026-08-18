import React, { useState, useEffect } from 'react';
import { Menu, Search, ChevronDown, Filter, Briefcase, Target, Star, CheckCircle, TrendingUp, MapPin, Building2, ExternalLink, Users, Loader2, ArrowRight } from 'lucide-react';
import HighOrderComponent from '../components/HOC';
import { get } from '../api/client';
import { useNavigate } from 'react-router';

function MyJobs({ onMenuClick }) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [jobsData, setJobsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const data = await get('/jobs');
        setJobsData(data);
      } catch (e) {
        console.error('Jobs fetch error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><Loader2 className="animate-spin" size={40} /></div>;
  }

  const stats = jobsData?.stats || { total: 0, career_plan_matches: 0, high_skill_matches: 0 };
  const allJobs = jobsData?.jobs || [];

  if (allJobs.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-4">No Jobs Yet</h2>
          <p className="text-gray-600 mb-6">Generate a career plan first to get personalized job recommendations.</p>
          <button onClick={() => navigate('/career-guidance')} className="px-6 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 flex items-center gap-2 mx-auto">
            <ArrowRight size={20} /> Go to Career Guidance
          </button>
        </div>
      </div>
    );
  }

  // Filter jobs
  const filteredJobs = allJobs.filter(job => {
    const matchesSearch = !searchQuery || job.title.toLowerCase().includes(searchQuery.toLowerCase()) || job.company.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeTab === 'career') return matchesSearch && job.match >= 70;
    if (activeTab === 'high') return matchesSearch && job.match >= 80;
    return matchesSearch;
  });

  const statCards = [
    { label: 'Career Plan Matches', value: stats.career_plan_matches, icon: Target, color: 'text-purple-600', bgColor: 'bg-purple-50' },
    { label: 'Growth Opportunities', value: allJobs.length, icon: Star, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { label: 'Total Opportunities', value: stats.total, icon: TrendingUp, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    { label: 'High Skill Matches', value: stats.high_skill_matches, icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-50' }
  ];

  const tabs = [
    { id: 'all', label: 'All Jobs', count: allJobs.length, icon: Briefcase },
    { id: 'career', label: 'Career Plan', count: stats.career_plan_matches, icon: Target },
    { id: 'skill', label: 'Skill Match', count: allJobs.length, icon: Star },
    { id: 'high', label: 'High Match', count: stats.high_skill_matches, icon: CheckCircle }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"><Menu size={20} /></button>
          <h2 className="text-lg font-semibold">My Jobs</h2>
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Jobs</h1>
            <p className="text-gray-600">Real job opportunities matched to your career plan and skills</p>
          </div>
          <button
            onClick={async () => {
              setLoading(true);
              try {
                const data = await get('/jobs?refresh=true');
                setJobsData(data);
              } catch (e) { console.error(e); }
              finally { setLoading(false); }
            }}
            className="px-4 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 flex items-center gap-2"
          >
            Refresh Jobs
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {statCards.map((stat, idx) => (
            <div key={idx} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-3 rounded-lg ${stat.bgColor}`}><stat.icon size={24} className={stat.color} /></div>
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-2">
          <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
          <p className="text-green-800 text-sm">Jobs are matched based on your current skills and career plan</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4"><Filter size={20} /><h3 className="text-lg font-semibold">Filters</h3></div>
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search jobs..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <button onClick={() => setSearchQuery('')} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium">Clear</button>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6 border-b border-gray-200 overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>
              <tab.icon size={18} /> {tab.label} <span className="ml-1 text-sm">({tab.count})</span>
            </button>
          ))}
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Star size={24} className="text-green-600" />
            <h2 className="text-2xl font-bold">Matched Jobs</h2>
            <span className="text-green-600 font-semibold ml-2">{filteredJobs.length} jobs</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <div key={job.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-semibold text-lg pr-2">{job.title}</h3>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap">{job.match}%</span>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    {job.employer_logo ? <img src={job.employer_logo} alt="" className="w-5 h-5 rounded object-contain" /> : <Building2 size={16} />}
                    <span>{job.company}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 text-sm"><MapPin size={16} /><span>{job.location}</span></div>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">{job.type}</span>
                  {job.experience && <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">{job.experience}</span>}
                  {job.salary && <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">{job.salary}</span>}
                </div>
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">{job.description}</p>
                {job.matchingSkills && (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-green-600 mb-2">Matching Skills</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.matchingSkills.map((skill, idx) => (
                        <span key={idx} className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">{skill}</span>
                      ))}
                    </div>
                    {job.matchNote && <p className="text-sm text-blue-700 bg-blue-50 p-3 rounded-lg">{job.matchNote}</p>}
                  </div>
                )}
                {job.apply_link ? (
                  <a
                    href={job.apply_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
                  >
                    Apply Now <ExternalLink size={18} />
                  </a>
                ) : (
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(job.title + ' ' + job.company + ' apply')}&ibp=htl;jobs`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
                  >
                    Apply Now <ExternalLink size={18} />
                  </a>
                )}
                {job.source && (
                  <p className="text-xs text-gray-400 text-center mt-2">via {job.source}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HighOrderComponent(MyJobs);
