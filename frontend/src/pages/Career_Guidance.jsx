import React, { useState, useRef, useEffect } from 'react';
import { Send, Download, Loader2, MessageSquare, Plus, X, TrendingUp, ArrowRight } from 'lucide-react';
import HighOrderComponent from '../components/HOC';
import { post, get } from '../api/client';
import { useNavigate } from 'react-router';

function Career_Guidance() {
  const [mode, setMode] = useState('interest');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your AI career guidance counselor. I can help you with career planning, skill development, job search strategies, and creating actionable career plans. What would you like to discuss today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [planData, setPlanData] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [experienceLevel, setExperienceLevel] = useState('Beginner');

  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load existing chat history
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await get('/chat/history');
        if (data.messages && data.messages.length > 0) {
          setMessages([
            { role: 'assistant', content: 'Hello! I\'m your AI career guidance counselor. I can help you with career planning, skill development, job search strategies, and creating actionable career plans. What would you like to discuss today?' },
            ...data.messages,
          ]);
        }
      } catch (e) {
        // No history yet, that's fine
      }
    };
    loadHistory();
  }, []);

  // Chat: send message via backend
  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const data = await post('/chat', { message: input });
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Step 1: ML Prediction
  const handlePredict = async () => {
    if (skills.length === 0 && interests.length === 0) return;
    setLoading(true);
    setPredictions(null);

    try {
      const data = await post('/predict', {
        skills,
        interests,
        experience_level: experienceLevel,
      });
      setPredictions(data.predictions);
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Failed to get career predictions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Generate Plan using predictions + Gemini
  const handleGeneratePlan = async () => {
    setLoading(true);

    try {
      if (mode === 'interest' && predictions) {
        const data = await post('/generate-plan', {
          predictions,
          skills,
          interests,
          experience_level: experienceLevel,
        });
        setPlanData(data.plan);
      } else if (mode === 'ai') {
        // For AI chat mode, send the conversation context to generate plan
        const chatSummary = messages
          .filter(m => m.role === 'user')
          .map(m => m.content)
          .join('. ');

        // First try to extract skills/interests from conversation
        const data = await post('/generate-plan', {
          predictions: predictions || [{ career: 'Software Engineer', confidence: 50 }],
          skills: skills.length > 0 ? skills : ['Programming'],
          interests: interests.length > 0 ? interests : ['Technology'],
          experience_level: experienceLevel,
        });
        setPlanData(data.plan);
      }
    } catch (error) {
      console.error('Error generating plan:', error);
      alert('Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPlan = () => {
    if (!planData) return;

    const dataStr = JSON.stringify(planData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'career-plan.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const addInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests([...interests, interestInput.trim()]);
      setInterestInput('');
    }
  };

  const removeInterest = (interestToRemove) => {
    setInterests(interests.filter(interest => interest !== interestToRemove));
  };

  const handleSkillKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  const handleInterestKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addInterest();
    }
  };

  const canPredict = skills.length > 0 && interests.length > 0;
  const canGeneratePlan = mode === 'ai'
    ? messages.length >= 3
    : predictions !== null;

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      <section className="px-8 py-8 bg-gradient-to-b from-gray-50 to-white flex-shrink-0">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-2">
            AI-Powered Career Guidance
          </h1>
          <p className="text-lg text-gray-600 mb-4">
            Get personalized career advice and create actionable plans to achieve your professional goals
          </p>

          <div className="flex justify-center gap-4">
            <button
              onClick={() => setMode('ai')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                mode === 'ai'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Talk to AI
            </button>
            <button
              onClick={() => setMode('interest')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                mode === 'interest'
                  ? 'bg-black text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Skills & Interests
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-8 flex-1 overflow-hidden flex flex-col pb-4">
        <div className="grid grid-cols-3 gap-8 flex-1 overflow-hidden">
          <div className="col-span-2 flex flex-col overflow-hidden">
            {mode === 'ai' ? (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col h-full">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center">
                      <MessageSquare size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">Career Counselor AI</h3>
                      <p className="text-sm text-gray-600">Your personal career guidance assistant</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                        msg.role === 'user'
                          ? 'bg-black text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-2xl px-5 py-3">
                        <Loader2 className="animate-spin" size={20} />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="border-t border-gray-200 p-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your career question..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      disabled={loading}
                    />
                    <button
                      onClick={handleSend}
                      disabled={loading || !input.trim()}
                      className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col h-full">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <h3 className="font-semibold text-lg">Your Skills & Interests</h3>
                  <p className="text-sm text-gray-600">Add your skills and interests to get ML-powered career predictions</p>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Skills Input */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Skills
                    </label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyPress={handleSkillKeyPress}
                        placeholder="Enter a skill (e.g., Python, React, SQL)"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      />
                      <button
                        onClick={addSkill}
                        disabled={!skillInput.trim()}
                        className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <Plus size={20} />
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, idx) => (
                        <div
                          key={idx}
                          className="bg-gray-100 text-gray-800 px-4 py-2 rounded-full flex items-center gap-2 group hover:bg-gray-200"
                        >
                          <span>{skill}</span>
                          <button
                            onClick={() => removeSkill(skill)}
                            className="text-gray-500 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      {skills.length === 0 && (
                        <p className="text-gray-400 text-sm italic">No skills added yet</p>
                      )}
                    </div>
                  </div>

                  {/* Interests Input */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Interests
                    </label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={interestInput}
                        onChange={(e) => setInterestInput(e.target.value)}
                        onKeyPress={handleInterestKeyPress}
                        placeholder="Enter an interest (e.g., Data Science, AI, Web Development)"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      />
                      <button
                        onClick={addInterest}
                        disabled={!interestInput.trim()}
                        className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <Plus size={20} />
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {interests.map((interest, idx) => (
                        <div
                          key={idx}
                          className="bg-blue-50 text-blue-800 px-4 py-2 rounded-full flex items-center gap-2 group hover:bg-blue-100"
                        >
                          <span>{interest}</span>
                          <button
                            onClick={() => removeInterest(interest)}
                            className="text-blue-500 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      {interests.length === 0 && (
                        <p className="text-gray-400 text-sm italic">No interests added yet</p>
                      )}
                    </div>
                  </div>

                  {/* Experience Level */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Experience Level
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black bg-white"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  {/* Predict Button */}
                  <button
                    onClick={handlePredict}
                    disabled={loading || !canPredict}
                    className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed font-semibold text-lg flex items-center justify-center gap-2"
                  >
                    {loading && !predictions ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <TrendingUp size={20} />
                        Get Career Predictions
                      </>
                    )}
                  </button>

                  {/* Prediction Results */}
                  {predictions && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200">
                      <h4 className="font-bold text-lg mb-3 text-green-900">ML Model Predictions</h4>
                      <div className="space-y-3">
                        {predictions.map((pred, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3 border border-green-100">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-semibold text-gray-900">{pred.career}</span>
                              <span className="text-sm font-bold text-green-700">{pred.confidence}%</span>
                            </div>
                            <div className="w-full bg-green-100 rounded-full h-2.5">
                              <div
                                className="bg-green-500 h-2.5 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(pred.confidence, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Career Plan */}
          <div className="col-span-1 overflow-y-auto">
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 p-6">
              <h3 className="text-2xl font-bold mb-4">Career Plan</h3>
              <p className="text-gray-600 mb-6">
                {mode === 'ai'
                  ? "Once you've discussed your career goals, generate an actionable plan."
                  : predictions
                    ? "Great! Now generate your personalized career roadmap."
                    : "Add your skills and interests, then get predictions to generate a plan."
                }
              </p>

              <button
                onClick={handleGeneratePlan}
                disabled={loading || !canGeneratePlan}
                className="w-full px-6 py-4 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed font-semibold text-lg mb-4 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Generating...
                  </>
                ) : (
                  'Generate Plan'
                )}
              </button>

              {planData && (
                <div className="space-y-4">
                  <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <h4 className="font-bold text-lg mb-2">{planData.title}</h4>
                    <p className="text-sm text-gray-600 mb-3">{planData.summary}</p>

                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="font-semibold">Goals:</span> {planData.goals?.length || 0}
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold">Skills to develop:</span> {planData.skills_to_develop?.length || 0}
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold">Courses:</span> {planData.courses?.length || 0}
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold">Timeline phases:</span> {planData.timeline_phases?.length || 0}
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold">Milestones:</span> {planData.milestones?.length || 0}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('/myplan')}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold flex items-center justify-center gap-2"
                  >
                    <ArrowRight size={20} />
                    Go to My Plan
                  </button>

                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold flex items-center justify-center gap-2"
                  >
                    View Dashboard
                  </button>

                  <button
                    onClick={handleDownloadPlan}
                    className="w-full px-4 py-3 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 font-semibold flex items-center justify-center gap-2"
                  >
                    <Download size={20} />
                    Download JSON
                  </button>
                </div>
              )}

              {!planData && canGeneratePlan && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <p className="text-sm text-blue-900">
                    Ready to create your career plan? Click "Generate Plan" above!
                  </p>
                </div>
              )}

              {!planData && !canGeneratePlan && mode === 'interest' && !predictions && (
                <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                  <p className="text-sm text-yellow-900">
                    Add skills & interests, then click "Get Career Predictions" first
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HighOrderComponent(Career_Guidance);
