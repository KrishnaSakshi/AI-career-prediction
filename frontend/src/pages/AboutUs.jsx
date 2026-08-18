import React from 'react';
import { Target, TrendingUp, Users, Lightbulb, Heart, Award, ArrowRight, Facebook, Twitter, Linkedin } from 'lucide-react';

function AboutUs() {
  const values = [
    {
      icon: <Target size={32} />,
      title: "Purpose-Driven",
      description: "We believe every professional deserves clarity and direction in their career journey."
    },
    {
      icon: <Lightbulb size={32} />,
      title: "Innovation First",
      description: "Leveraging cutting-edge AI to solve real career challenges faced by modern professionals."
    },
    {
      icon: <Heart size={32} />,
      title: "Empathy at Core",
      description: "Understanding that career decisions impact lives, families, and futures."
    },
    {
      icon: <Award size={32} />,
      title: "Excellence Always",
      description: "Committed to delivering the highest quality insights and recommendations."
    }
  ];

  const team = [
    {
      emoji: "👩‍💻",
      name: "Skashi Yadav",
      role: "CEO & Founder",
      bio: "Btech in computer science and technology with experience in product development"
    },
    {
      emoji: "👩‍🎨",
      name: " Chandni Kashyap",
      role: "Chief Technology Officer",
      bio: "AI researcher specializing in personalization and machine learning"
    },
    {
      emoji: "👨‍🔬",
      name: "Ankit Shiv Kumar",
      role: "Head of Career Insights",
      bio: "Btech in computer science and technology with experience in product development"
    },
    {
      emoji: "👨‍💼",
      name: "Abhishek Maddehshiya",
      role: "Head of Product",
      bio: "Btech in computer science and technology with experience in product development"
    }
  ];

  const milestones = [
    { year: "2025", event: "Syce founded with a vision to democratize career guidance" },
    { year: "2026", event: "Launched AI-powered career assessment tool" },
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
            <a href="/about" className="text-gray-900 font-semibold">About us</a> 
            <a href="/" className="text-gray-700 hover:text-gray-900">FAQ</a>
            <a href="/contact" className="text-gray-700 hover:text-gray-900">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            <button className="px-4 py-2 text-gray-700 hover:text-gray-900">Sign up</button>
            <button className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800">Login</button>
          </div>
        </div>
      </nav>

      <section className="px-8 py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-6xl font-bold mb-6">
            We're building the future of career guidance
          </h1>
          <p className="text-2xl text-gray-600 mb-8">
            Syce was born from a simple belief: every professional deserves personalized, data-driven guidance to unlock their full career potential.
          </p>
        </div>
      </section>
      <section className="px-8 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-5xl font-bold mb-6">Our Mission</h2>
              <p className="text-xl text-gray-600 mb-6">
                To empower professionals worldwide with AI-driven career insights that transform ambition into achievement.
              </p>
              <p className="text-lg text-gray-600 mb-6">
                We believe that career growth shouldn't be left to chance. With the right tools, insights, and guidance, every professional can navigate their career path with confidence and clarity.
              </p>
              <p className="text-lg text-gray-600">
                Syce combines cutting-edge artificial intelligence with deep industry expertise to deliver personalized career roadmaps that adapt to your unique goals, skills, and aspirations.
              </p>
            </div>
            <div className="bg-gray-100 rounded-2xl p-12">
              <div className="grid grid-cols-2 gap-8">
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">50K+</div>
                  <div className="text-gray-600">Active Users</div>
                </div>
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">30+</div>
                  <div className="text-gray-600">Countries</div>
                </div>
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">500+</div>
                  <div className="text-gray-600">Companies</div>
                </div>
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">95%</div>
                  <div className="text-gray-600">Satisfaction</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="px-8 py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">Our Values</h2>
            <p className="text-xl text-gray-600">The principles that guide everything we do</p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            {values.map((value, idx) => (
              <div key={idx} className="bg-white rounded-2xl p-10">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-6">
                  {value.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3">{value.title}</h3>
                <p className="text-lg text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-8 py-20 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-5xl font-bold mb-8 text-center">Our Story</h2>
          <div className="space-y-6 text-lg text-gray-600">
            <p>
              Syce was founded in 2025 by a team of career development experts, AI researchers, and technologists who shared a common frustration: traditional career guidance was either too generic, too expensive, or simply unavailable to most professionals.
            </p>
            <p>
              Our founders had witnessed countless talented individuals struggle to navigate their careers, not because they lacked ambition or skills, but because they lacked access to personalized, actionable insights. Career coaches were prohibitively expensive, and generic online resources couldn't account for individual circumstances, goals, and industry dynamics.
            </p>
            <p>
              We saw an opportunity to democratize career guidance through artificial intelligence. By combining machine learning, industry data, and behavioral psychology, we could create a platform that delivers personalized career insights at scale.
            </p>
            <p>
              Today, Syce serves thousands of professionals across diverse industries and career stages, from recent graduates to seasoned executives. Our AI-powered platform has helped users achieve promotions, transition to new industries, and develop critical skills for career advancement.
            </p>
          </div>
        </div>
      </section>

      <section className="px-8 py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-5xl font-bold mb-16 text-center">Our Journey</h2>
          <div className="space-y-8">
            {milestones.map((milestone, idx) => (
              <div key={idx} className="flex gap-8 items-start">
                <div className="w-32 flex-shrink-0">
                  <div className="text-3xl font-bold">{milestone.year}</div>
                </div>
                <div className="flex-1">
                  <div className="h-px bg-gray-300 w-full mb-4 mt-5"></div>
                  <p className="text-xl text-gray-700">{milestone.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-8 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-xl text-gray-600">The minds behind Syce</p>
          </div>

          <div className="grid grid-cols-4 gap-8">
            {team.map((member, idx) => (
              <div key={idx} className="text-center">
                <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-6xl mb-4">
                  {member.emoji}
                </div>
                <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                <p className="text-sm text-gray-600 font-semibold mb-2">{member.role}</p>
                <p className="text-sm text-gray-500">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-8 py-32 bg-black text-white text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-6xl font-bold mb-4">Join us on this journey</h2>
          <p className="text-2xl text-gray-400 mb-12">
            Be part of the career revolution and unlock your full potential with AI-powered guidance.
          </p>
          <button className="px-12 py-4 bg-white text-black rounded-lg font-semibold text-lg hover:bg-gray-100">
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

export default AboutUs;