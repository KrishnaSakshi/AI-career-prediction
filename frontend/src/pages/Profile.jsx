import React, { useState, useEffect } from 'react';
import { Menu, LogOut, Edit2, User, Briefcase, GraduationCap, Globe, X, Loader2, Save } from 'lucide-react';
import HighOrderComponent from '../components/HOC';
import { get, post } from '../api/client';

function MyProfile({ onMenuClick }) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [email, setEmail] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newTool, setNewTool] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await get('/profile');
        setProfile(data.profile);
        setEmail(data.email || '');
      } catch (e) {
        console.error('Profile fetch error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const updateField = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const updateEducation = (field, value) => {
    setProfile(prev => ({ ...prev, education: { ...prev.education, [field]: value } }));
  };

  const updateLinks = (field, value) => {
    setProfile(prev => ({ ...prev, links: { ...prev.links, [field]: value } }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (index) => {
    setProfile(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));
  };

  const addTool = () => {
    if (newTool.trim() && !profile.tools.includes(newTool.trim())) {
      setProfile(prev => ({ ...prev, tools: [...prev.tools, newTool.trim()] }));
      setNewTool('');
    }
  };

  const removeTool = (index) => {
    setProfile(prev => ({ ...prev, tools: prev.tools.filter((_, i) => i !== index) }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await post('/profile', { profile });
      setIsEditing(false);
      setMessage('Profile saved successfully!');
      localStorage.setItem('user_name', `${profile.firstName} ${profile.lastName}`.trim());
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      console.error('Save error:', e);
      setMessage('Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><Loader2 className="animate-spin" size={40} /></div>;
  }

  if (!profile) return null;

  const p = profile;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"><Menu className="w-5 h-5 text-gray-700" /></button>
            <h1 className="text-xl font-semibold text-gray-900">My Profile</h1>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-blue-400 rounded-full flex items-center justify-center text-white text-3xl font-semibold">
              {(p.firstName || 'U')[0]}
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{p.firstName} {p.lastName}</h2>
              <p className="text-lg text-gray-600">{p.role || 'Student'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {isEditing && (
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-400">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span className="font-medium">Save</span>
              </button>
            )}
            <button onClick={() => setIsEditing(!isEditing)} className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Edit2 className="w-4 h-4" />
              <span className="font-medium">{isEditing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.includes('success') ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}>
            {message}
          </div>
        )}

        {/* Personal Information */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-6"><User className="w-5 h-5 text-gray-700" /><h3 className="text-xl font-bold text-gray-900">Personal Information</h3></div>
          <div className="grid grid-cols-2 gap-6">
            <div><label className="block text-sm font-medium text-gray-900 mb-2">First Name</label><input type="text" value={p.firstName} onChange={e => updateField('firstName', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Last Name</label><input type="text" value={p.lastName} onChange={e => updateField('lastName', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Email</label><input type="email" value={email} disabled className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Phone</label><input type="tel" value={p.phone} onChange={e => updateField('phone', e.target.value)} placeholder="Enter phone number" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Country</label><input type="text" value={p.country} onChange={e => updateField('country', e.target.value)} placeholder="Your country" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">City</label><input type="text" value={p.city} onChange={e => updateField('city', e.target.value)} placeholder="Your city" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Date of Birth</label><input type="text" value={p.dob} onChange={e => updateField('dob', e.target.value)} placeholder="dd-mm-yyyy" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Nationality</label><input type="text" value={p.nationality} onChange={e => updateField('nationality', e.target.value)} placeholder="Your nationality" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
          </div>
          <div className="mt-6"><label className="block text-sm font-medium text-gray-900 mb-2">Professional Bio</label><textarea rows={4} value={p.bio} onChange={e => updateField('bio', e.target.value)} placeholder="Brief description about yourself" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60 resize-none" /></div>
        </div>

        {/* Professional Information */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-6"><Briefcase className="w-5 h-5 text-gray-700" /><h3 className="text-xl font-bold text-gray-900">Professional Information</h3></div>
          <div className="grid grid-cols-2 gap-6">
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Current Role</label><input type="text" value={p.role} onChange={e => updateField('role', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Industry</label><input type="text" value={p.industry} onChange={e => updateField('industry', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">Years of Experience</label><select value={p.experience} onChange={e => updateField('experience', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60"><option value="0-1">0-1 years</option><option value="1-3">1-3 years</option><option value="3-5">3-5 years</option><option value="5+">5+ years</option></select></div>
          </div>
        </div>

        {/* Education */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-6"><GraduationCap className="w-5 h-5 text-gray-700" /><h3 className="text-xl font-bold text-gray-900">Education</h3></div>
          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <div className="grid grid-cols-2 gap-6">
              <div><label className="block text-sm font-medium text-gray-900 mb-2">Institution</label><input type="text" value={p.education?.institution || ''} onChange={e => updateEducation('institution', e.target.value)} placeholder="University/College name" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 disabled:opacity-60" /></div>
              <div><label className="block text-sm font-medium text-gray-900 mb-2">Degree</label><input type="text" value={p.education?.degree || ''} onChange={e => updateEducation('degree', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 disabled:opacity-60" /></div>
              <div><label className="block text-sm font-medium text-gray-900 mb-2">Field of Study</label><input type="text" value={p.education?.field || ''} onChange={e => updateEducation('field', e.target.value)} placeholder="Computer Science, etc." disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 disabled:opacity-60" /></div>
              <div><label className="block text-sm font-medium text-gray-900 mb-2">Start Year</label><input type="text" value={p.education?.startYear || ''} onChange={e => updateEducation('startYear', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 disabled:opacity-60" /></div>
              <div><label className="block text-sm font-medium text-gray-900 mb-2">End Year</label><input type="text" value={p.education?.endYear || ''} onChange={e => updateEducation('endYear', e.target.value)} disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 disabled:opacity-60" /></div>
            </div>
          </div>
        </div>

        {/* Online Presence */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-6"><Globe className="w-5 h-5 text-gray-700" /><h3 className="text-xl font-bold text-gray-900">Online Presence</h3></div>
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div><label className="block text-sm font-medium text-gray-900 mb-2">LinkedIn URL</label><input type="url" value={p.links?.linkedin || ''} onChange={e => updateLinks('linkedin', e.target.value)} placeholder="https://linkedin.com/in/username" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
            <div><label className="block text-sm font-medium text-gray-900 mb-2">GitHub URL</label><input type="url" value={p.links?.github || ''} onChange={e => updateLinks('github', e.target.value)} placeholder="https://github.com/username" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-900 mb-2">Portfolio URL</label><input type="url" value={p.links?.portfolio || ''} onChange={e => updateLinks('portfolio', e.target.value)} placeholder="https://yourportfolio.com" disabled={!isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 disabled:opacity-60" /></div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Skills</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {(p.skills || []).map((skill, index) => (
              <span key={index} className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center gap-2">
                {skill}
                {isEditing && <button onClick={() => removeSkill(index)} className="hover:text-red-600"><X className="w-4 h-4" /></button>}
              </span>
            ))}
            {(p.skills || []).length === 0 && <span className="text-gray-400 italic">No skills added</span>}
          </div>
          {isEditing && (
            <div className="flex gap-2">
              <input type="text" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addSkill()} placeholder="Add a skill" className="flex-1 px-4 py-2 border border-gray-300 rounded-lg" />
              <button onClick={addSkill} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
            </div>
          )}
        </div>

        {/* Tools */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Tools & Technologies</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {(p.tools || []).map((tool, index) => (
              <span key={index} className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg font-medium flex items-center gap-2">
                {tool}
                {isEditing && <button onClick={() => removeTool(index)} className="hover:text-red-600"><X className="w-4 h-4" /></button>}
              </span>
            ))}
            {(p.tools || []).length === 0 && <span className="text-gray-400 italic">No tools added</span>}
          </div>
          {isEditing && (
            <div className="flex gap-2">
              <input type="text" value={newTool} onChange={(e) => setNewTool(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && addTool()} placeholder="Add a tool" className="flex-1 px-4 py-2 border border-gray-300 rounded-lg" />
              <button onClick={addTool} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add</button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default HighOrderComponent(MyProfile);
