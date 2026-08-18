import React, { useState, useEffect } from 'react';
import { Menu, LogOut, Upload, Download, Eye, Trash2, FileText, X, TrendingUp, Target, Award, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import HighOrderComponent from '../components/HOC';

function MyResume() {
  const [resumes, setResumes] = useState([]);
  const [previewResume, setPreviewResume] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedResumeForAnalysis, setSelectedResumeForAnalysis] = useState(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load resumes from backend when component mounts
  useEffect(() => {
    loadResumesFromBackend();
  }, []);

  const loadResumesFromBackend = async () => {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/resume/list?user_id=${userId}`);
      const data = await response.json();
      
      if (data.resumes && data.resumes.length > 0) {
        const loadedResumes = data.resumes.map(resume => ({
          id: resume._id,
          name: resume.name,
          uploadDate: resume.uploadDate,
          size: resume.size,
          file: null,
          url: null,
          isFromBackend: true
        }));
        setResumes(loadedResumes);
      }
    } catch (error) {
      console.error('Error loading resumes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      alert('Please login first');
      return;
    }

    const newResumes = [];
    
    for (const file of Array.from(files)) {
      const resumeData = {
        id: Date.now() + Math.random(),
        name: file.name,
        file: file,
        uploadDate: new Date().toLocaleDateString(),
        size: (file.size / 1024).toFixed(2) + ' KB',
        url: URL.createObjectURL(file),
        isFromBackend: false
      };
      
      // Save to backend
      try {
        const response = await fetch('http://localhost:5000/api/resume/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: userId,
            resume: {
              name: resumeData.name,
              uploadDate: resumeData.uploadDate,
              size: resumeData.size
            }
          })
        });
        
        const result = await response.json();
        if (result.success) {
          resumeData.id = result.resume_id;
          resumeData.isFromBackend = true;
          newResumes.push(resumeData);
        }
      } catch (error) {
        console.error('Error saving resume:', error);
        newResumes.push(resumeData);
      }
    }
    
    setResumes([...resumes, ...newResumes]);
  };

  const handleAnalyze = async (resume) => {
    console.log("Analyze button clicked for:", resume.name);
    
    // Check if file exists
    if (!resume.file) {
      alert('File not available. Please re-upload the resume to analyze it.');
      return;
    }
    
    setSelectedResumeForAnalysis(resume);
    setAnalyzing(true);
    setAnalysisResult(null);
    setShowAnalysisModal(true); // This should open the modal
    
    const formData = new FormData();
    formData.append('resume', resume.file);
    const userId = localStorage.getItem('user_id');
    formData.append('user_id', userId);

    try {
      console.log("Sending analysis request...");
      const response = await fetch('http://localhost:5000/api/resume/analyze', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      console.log("Analysis response:", data);
      
      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }
      
      setAnalysisResult(data);
      console.log("Analysis completed successfully");
    } catch (error) {
      console.error('Analysis error:', error);
      setAnalysisResult({ error: error.message });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id) => {
    const userId = localStorage.getItem('user_id');
    
    const resumeToDelete = resumes.find(r => r.id === id);
    if (resumeToDelete && resumeToDelete.isFromBackend) {
      try {
        await fetch(`http://localhost:5000/api/resume/delete/${id}?user_id=${userId}`, {
          method: 'DELETE'
        });
      } catch (error) {
        console.error('Error deleting resume from backend:', error);
      }
    }
    
    setResumes(resumes.filter(r => r.id !== id));
    if (previewResume && previewResume.id === id) {
      setPreviewResume(null);
    }
    if (selectedResumeForAnalysis && selectedResumeForAnalysis.id === id) {
      setSelectedResumeForAnalysis(null);
      setShowAnalysisModal(false);
    }
  };

  const handleDownload = (resume) => {
    if (resume.url) {
      const link = document.createElement('a');
      link.href = resume.url;
      link.download = resume.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert('File not available for download. Please re-upload the resume.');
    }
  };

  const handlePreview = (resume) => {
    if (resume.url) {
      setPreviewResume(resume);
    } else {
      alert('Preview not available. Please re-upload the resume to view it.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      handleFileUpload(files);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBackground = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-purple-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5 text-gray-700" />
            </button>
            <h1 className="text-xl font-semibold text-gray-900">My Resume</h1>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">
            My Resumes
          </h2>
          <p className="text-gray-600">
            Upload, preview, analyze, and download your resumes
          </p>
        </div>

        {/* Upload Section */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`mb-8 border-2 border-dashed rounded-2xl p-12 text-center transition-colors ${
            isDragging 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 bg-white'
          }`}
        >
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Upload className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Upload Your Resume
            </h3>
            <p className="text-gray-600 mb-6">
              Drag and drop your resume here, or click to browse
            </p>
            <label className="cursor-pointer">
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <span className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-block">
                Browse Files
              </span>
            </label>
            <p className="text-sm text-gray-500 mt-4">
              Supported formats: PDF, DOC, DOCX
            </p>
          </div>
        </div>

        {/* Resumes List */}
        {resumes.length > 0 ? (
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              Your Resumes ({resumes.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 truncate">
                          {resume.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {resume.uploadDate}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(resume.id)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      Size: {resume.size}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePreview(resume)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">Preview</span>
                    </button>
                    <button
                      onClick={() => handleAnalyze(resume)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-medium">Analyze</span>
                    </button>
                    <button
                      onClick={() => handleDownload(resume)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span className="text-sm font-medium">Download</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No resumes uploaded yet
            </h3>
            <p className="text-gray-600">
              Upload your first resume to get started
            </p>
          </div>
        )}
      </main>

      {/* Preview Modal */}
      {previewResume && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-5xl w-full h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-blue-600" />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {previewResume.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Uploaded on {previewResume.uploadDate}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(previewResume)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="font-medium">Download</span>
                </button>
                <button
                  onClick={() => setPreviewResume(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-700" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              {previewResume.file?.type === 'application/pdf' ? (
                <iframe
                  src={previewResume.url}
                  className="w-full h-full border-0"
                  title="Resume Preview"
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-50">
                  <div className="text-center">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">
                      Preview not available for this file type
                    </p>
                    <button
                      onClick={() => handleDownload(previewResume)}
                      className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mx-auto"
                    >
                      <Download className="w-5 h-5" />
                      <span className="font-medium">Download to View</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Analysis Result Modal */}
      {showAnalysisModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-purple-600" />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Resume Analysis Report
                  </h3>
                  <p className="text-sm text-gray-600">
                    {selectedResumeForAnalysis?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAnalysisModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-700" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {analyzing ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="animate-spin w-12 h-12 text-purple-600 mb-4" />
                  <p className="text-gray-600">Analyzing your resume against your career predictions...</p>
                </div>
              ) : analysisResult?.error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                  <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                  <p className="text-red-700">{analysisResult.error}</p>
                  <p className="text-sm text-gray-600 mt-2">
                    Please make sure you have career predictions first.
                  </p>
                </div>
              ) : analysisResult ? (
                <div className="space-y-6">
                  {/* ATS Score */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Target size={24} className="text-purple-600" />
                        <h4 className="font-semibold text-lg">ATS Compatibility Score</h4>
                      </div>
                      <span className={`text-3xl font-bold ${getScoreColor(analysisResult.ats?.score || 0)}`}>
                        {analysisResult.ats?.score || 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div 
                        className={`${getScoreBackground(analysisResult.ats?.score || 0)} h-3 rounded-full transition-all duration-500`}
                        style={{ width: `${analysisResult.ats?.score || 0}%` }}
                      ></div>
                    </div>
                    <div className={`p-3 rounded-lg ${analysisResult.ats?.is_ats_friendly ? 'bg-green-50' : 'bg-yellow-50'}`}>
                      <p className="text-sm">{analysisResult.ats?.status}</p>
                    </div>
                  </div>

                  {/* Career Alignments */}
                  {analysisResult.career_alignments && analysisResult.career_alignments.length > 0 && (
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingUp size={24} className="text-green-600" />
                        <h4 className="font-semibold text-lg">Career Alignment Analysis</h4>
                      </div>
                      <div className="space-y-4">
                        {analysisResult.career_alignments.map((career, idx) => (
                          <div key={idx} className="border border-gray-100 rounded-lg p-4 bg-gray-50">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h5 className="font-bold text-gray-900">{career.career_name}</h5>
                                <p className="text-xs text-gray-500">
                                  ML Confidence: {career.ml_confidence}%
                                </p>
                              </div>
                              <div className="text-right">
                                <span className={`text-2xl font-bold ${getScoreColor(career.match_percentage)}`}>
                                  {career.match_percentage}%
                                </span>
                                <p className="text-xs text-gray-500">Resume Match</p>
                              </div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                              <div 
                                className={`${getScoreBackground(career.match_percentage)} h-2 rounded-full transition-all duration-500`}
                                style={{ width: `${career.match_percentage}%` }}
                              ></div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 mt-3">
                              <div>
                                {/* <p className="text-xs font-semibold text-green-600 mb-1"> */}
                                  {/* ✓ Matched ({career.matched_count})
                                </p> */}
                                <div className="flex flex-wrap gap-1">
                                  {career.matched_skills?.slice(0, 3).map((skill, i) => (
                                    <span key={i} className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-red-600 mb-1">
                                  ✗ Missing ({career.missing_count})
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {career.missing_skills?.slice(0, 3).map((skill, i) => (
                                    <span key={i} className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded">
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommendations */}
                  {analysisResult.recommendations && analysisResult.recommendations.length > 0 && (
                    <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
                      <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                        <AlertCircle size={20} className="text-blue-600" />
                        Recommendations
                      </h4>
                      <div className="space-y-4">
                        {analysisResult.recommendations.map((rec, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-semibold text-blue-900">{rec.area}</h5>
                              <span className={`text-xs px-2 py-1 rounded ${
                                rec.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {rec.priority} Priority
                              </span>
                            </div>
                            <ul className="space-y-1">
                              {rec.suggestions.map((suggestion, sIdx) => (
                                <li key={sIdx} className="text-sm text-gray-700 flex items-start gap-2">
                                  <span className="text-blue-500">•</span>
                                  {suggestion}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setShowAnalysisModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
              {analysisResult && !analysisResult.error && (
                <button
                  onClick={() => {
                    const dataStr = JSON.stringify(analysisResult, null, 2);
                    const blob = new Blob([dataStr], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `resume_analysis_${new Date().toISOString().split('T')[0]}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
                >
                  <Download size={16} />
                  Download Report
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HighOrderComponent(MyResume);