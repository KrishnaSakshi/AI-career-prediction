import React, { useState } from 'react';
import { Target, TrendingUp, BarChart3, Users, ArrowRight, ChevronDown, Facebook, Twitter, Linkedin } from 'lucide-react';
import { useNavigate } from 'react-router';

export default function Home() {
  const [openFaq, setOpenFaq] = useState(null);
  const navigate = useNavigate();

  const faqs = [
    { question: "What is Syce?", answer: "Syce is an AI-powered career guidance platform that helps professionals accelerate their career growth through personalized learning paths and strategic planning." },
    { question: "How is Syce different from other career platforms?", answer: "Syce uses advanced AI to provide truly personalized recommendations based on your unique skills, goals, and industry trends." },
    { question: "How do I get started with Syce?", answer: "Simply sign up for a free account and complete your profile assessment to receive your personalized career roadmap." },
    { question: "Is Syce suitable for all career levels?", answer: "Yes, Syce is designed for professionals at all stages, from students to senior executives." },
    { question: "How accurate are the AI recommendations?", answer: "Our AI recommendations are based on extensive industry data and are continuously refined based on user feedback and outcomes." },
    { question: "Can I cancel my subscription anytime?", answer: "Yes, you can cancel your subscription at any time from your account settings." },
    { question: "How do I update my career goals?", answer: "You can update your career goals anytime from your dashboard settings." },
    { question: "What if I change industries completely?", answer: "Syce can help you transition between industries by identifying transferable skills and creating a tailored learning path." },
    { question: "Do you offer career coaching sessions?", answer: "Yes, we offer one-on-one career coaching sessions with industry experts." }
  ];

  const testimonials = [
    {
      image: "👩‍💼",
      quote: "Thanks to Syce, I discovered career opportunities I never knew existed. The AI-powered recommendations were spot-on!",
      name: "Sarah Johnson",
      role: "Product Manager"
    },
    {
      image: "👨‍💻",
      quote: "After my university, The AI coaching feature helped me navigate my career transition seamlessly.",
      name: "Michael Chen",
      role: "Software Engineer"
    },
    {
      image: "👨‍🔬",
      quote: "career's skill gap analysis showed me exactly what I needed to advance to the next level.",
      name: "David Kumar",
      role: "Data Scientist"
    }
  ];

  return (
    <div className="min-h-screen bg-white">

      <nav className="border-b border-gray-200 px-8 py-4 sticky top-0 bg-white z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 40 40" className="w-8 h-8">
              <path d="M10 8 Q 15 8, 18 12 Q 21 16, 18 20 Q 15 24, 10 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
              <path d="M22 16 Q 25 16, 28 20 Q 31 24, 28 28 Q 25 32, 22 32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
            </svg>
            <span className="text-2xl font-bold">Career.ai</span>
          </div>
          
          <div className="flex items-center gap-8">
            <a href="/" className="text-gray-700 hover:text-gray-900">Home</a>
            <a href="/about" className="text-gray-700 hover:text-gray-900">About us</a>
            <a href="#faq" className="text-gray-700 hover:text-gray-900">FAQ</a>
            <a href="contact" className="text-gray-700 hover:text-gray-900">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            <button className="px-4 py-2 text-gray-700 hover:text-gray-900" onClick={() => {navigate("/signUp")}}>Sign up</button>
            <button className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800" onClick={() => {navigate("/login")}}>Login</button>
          </div>
        </div>
      </nav>


      <section className="px-8 py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto grid grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-6xl font-bold mb-4">
              AI guides your career
            </h1>
            <p className="text-3xl text-gray-500 mb-8">
              Syce is the intelligent platform for accelerating your professional growth and career success.
            </p>

            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target size={24} />
                  <h3 className="font-semibold text-lg">Personalized roadmaps</h3>
                </div>
                <p className="text-gray-600 text-sm">Get custom career paths tailored to your goals and skills.</p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target size={24} />
                  <h3 className="font-semibold text-lg">Skill assessments</h3>
                </div>
                <p className="text-gray-600 text-sm">Identify strengths and gaps with AI-powered evaluations.</p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={24} />
                  <h3 className="font-semibold text-lg">Market insights</h3>
                </div>
                <p className="text-gray-600 text-sm">Understand industry trends and salary benchmarks.</p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 size={24} />
                  <h3 className="font-semibold text-lg">Progress tracking</h3>
                </div>
                <p className="text-gray-600 text-sm">Monitor your professional growth and achievements.</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="px-8 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800" onClick={() => {navigate("/dashboard")}}>
                Start your career journey
              </button>
              <button className="px-8 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 flex items-center gap-2" onClick={() => {navigate("/dashboard")}}>
                Empower your workforce with Syce
                <ArrowRight size={20} />
              </button>
            </div>
          </div>

          <div className="bg-gray-100 rounded-2xl p-8 shadow-lg">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-sm">●</div>
                <h3 className="font-semibold">Your next step</h3>
              </div>
              
              <div className="bg-white rounded-lg p-6 mb-4">
                <div className="flex items-center gap-3 mb-4">
                  <Target size={24} className="text-purple-600" />
                  <div>
                    <h4 className="font-semibold">Skills to Develop</h4>
                    <p className="text-sm text-gray-500">Your learning path</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">🎯 Skills (3)</span>
                  </div>
                  <div className="flex gap-2 ml-6">
                    <span className="px-2 py-1 bg-gray-100 text-xs rounded">Application Security</span>
                    <span className="px-2 py-1 bg-gray-100 text-xs rounded">Secure Coding</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">🔧 Tools (2)</span>
                  </div>
                  <div className="flex gap-2 ml-6">
                    <span className="px-2 py-1 bg-gray-100 text-xs rounded">Burp Suite</span>
                    <span className="px-2 py-1 bg-gray-100 text-xs rounded">Veracode</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold mb-4">Your Progress Timeline</h4>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm">1</div>
                  <span className="text-sm">Learn Skills</span>
                </div>
                <div className="flex-1 h-px bg-gray-300"></div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm">2</div>
                  <span className="text-sm">Gain Experience</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-sm text-gray-600 mb-4">2 of 3 — Path Planner</p>
          <h2 className="text-4xl font-bold mb-2">Powering the world's best product teams.</h2>
          <p className="text-xl text-gray-500 mb-12">From next-gen startups to established enterprises.</p>
        </div>
      </section>

      <section className="px-8 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-12 items-center mb-20">
            <div>
              <h2 className="text-5xl font-bold mb-4">Built for ambitious professionals</h2>
            </div>
            <div>
              <p className="text-xl text-gray-600">
                Syce is designed around the habits that make professionals successful: continuous learning, strategic planning, and data-driven career decisions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8">
            <div className="bg-gray-100 rounded-2xl p-12">
              <div className="mb-8">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4">
                  <Target size={24} />
                </div>
              </div>
              <h3 className="text-6xl font-bold mb-2">93%</h3>
              <p className="text-lg">Career clarity</p>
            </div>

            <div className="bg-gray-100 rounded-2xl p-12">
              <div className="mb-8">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4">
                  <TrendingUp size={24} />
                </div>
              </div>
              <h3 className="text-6xl font-bold mb-2">2.5x</h3>
              <p className="text-lg">Faster growth</p>
            </div>

            <div className="bg-gray-100 rounded-2xl p-12">
              <div className="mb-8">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4">
                  <Target size={24} />
                </div>
              </div>
              <h3 className="text-6xl font-bold mb-2">87%</h3>
              <p className="text-lg">Skill improvement</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 text-right mt-4">*based on user surveys</p>
        </div>
      </section>

      <section id="faq" className="px-8 py-20 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="grid grid-cols-2 gap-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="border-b border-gray-200 pb-4">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between text-left py-4 hover:text-gray-600"
                >
                  <span className="font-medium text-gray-700">{faq.question}</span>
                  <ChevronDown size={20} className={`transform transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <p className="text-gray-600 pb-4">{faq.answer}</p>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            {/* <button className="px-8 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50">
              View All FAQs
            </button> */}
          </div>
        </div>
      </section>

      <section className="px-8 py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16">
            <h2 className="text-5xl font-bold mb-4">Trusted by career-driven professionals</h2>
            <div className="flex items-center justify-between">
              <p className="text-xl text-gray-600 max-w-3xl">
                Syce empowers professionals to unlock their potential through AI-driven career insights, personalized learning paths, and strategic career planning that accelerates professional growth.
              </p>
              {/* <button className="px-6 py-3 bg-white border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 flex items-center gap-2 whitespace-nowrap">
                Read our Success Stories
                <ArrowRight size={20} />
              </button> */}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className="bg-white rounded-2xl overflow-hidden shadow-lg">
                <div className="h-64 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-6xl">
                  {testimonial.image}
                </div>
                <div className="p-8">
                  <p className="text-green-600 text-lg mb-4 font-semibold">"{testimonial.quote}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-8 py-32 bg-black text-white text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-6xl font-bold mb-4">Your career starts now.</h2>
          <p className="text-4xl text-gray-400 mb-12">Your future won't wait.</p>
          <button className="px-12 py-4 bg-white text-black rounded-lg font-semibold text-lg hover:bg-gray-100" onClick={() => navigate("/login")}>
            Start your career journey free
          </button>
        </div>
      </section>

      <footer className="bg-black text-white px-8 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <div className="space-y-2">
                <a href="#" className="block text-gray-400 hover:text-white">Home</a>
                <a href="#" className="block text-gray-400 hover:text-white">Success Metrics</a>
                <a href="#" className="block text-gray-400 hover:text-white">Career Planning</a>
                <a href="#" className="block text-gray-400 hover:text-white">AI Insights</a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <div className="space-y-2">
                <a href="#" className="block text-gray-400 hover:text-white">About</a>
                <a href="#" className="block text-gray-400 hover:text-white">Pricing</a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <div className="space-y-2">
                <a href="#" className="block text-gray-400 hover:text-white">FAQ</a>
                <a href="#" className="block text-gray-400 hover:text-white">Contact</a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Service</h3>
              <div className="space-y-2">
                <a href="#" className="block text-gray-400 hover:text-white">Terms of service</a>
                <a href="#" className="block text-gray-400 hover:text-white">Privacy policy</a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex items-center justify-between">
            <p className="text-gray-400">© 2025 Syce - <a href="#" className="underline hover:text-white">syce.ai</a></p>
            <div className="flex items-center gap-4">
              <Facebook size={20} className="text-gray-400 hover:text-white cursor-pointer" />
              <Twitter size={20} className="text-gray-400 hover:text-white cursor-pointer" />
              <Linkedin size={20} className="text-gray-400 hover:text-white cursor-pointer" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}