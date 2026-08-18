import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, Facebook, Twitter, Linkedin } from 'lucide-react';

export default function Contacts() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = () => {
    if (formData.name && formData.email && formData.subject && formData.message) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: '', email: '', subject: '', message: '' });
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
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
            <a href="/#faq" className="text-gray-700 hover:text-gray-900">FAQ</a>
            <a href="/contact" className="text-gray-700 hover:text-gray-900 font-semibold">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            <button className="px-4 py-2 text-gray-700 hover:text-gray-900">Sign up</button>
            <button className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800">Login</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-6xl font-bold mb-4">Get in touch</h1>
          <p className="text-3xl text-gray-500 mb-8">
            We're here to help you accelerate your career journey.
          </p>
        </div>
      </section>

      {/* Contact Information & Form Section */}
      <section className="px-8 py-20 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h2 className="text-4xl font-bold mb-8">Let's start a conversation</h2>
            <p className="text-xl text-gray-600 mb-12">
              Whether you have questions about our platform, need technical support, or want to explore partnership opportunities, our team is ready to assist you.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Mail size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Email us</h3>
                  <p className="text-gray-600">Our team typically responds within 24 hours</p>
                  <a href="mailto:support@syce.ai" className="text-black font-medium hover:underline">
                    support@syce.ai
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Call us</h3>
                  <p className="text-gray-600">Monday to Friday, 9am to 6pm EST</p>
                  <a href="tel:+1234567890" className="text-black font-medium hover:underline">
                    +1 (234) 567-890
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">Visit us</h3>
                  <p className="text-gray-600">
                    123 Innovation Drive<br />
                    San Francisco, CA 94105<br />
                    United States
                  </p>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="mt-12">
              <h3 className="font-semibold text-lg mb-4">Follow us</h3>
              <div className="flex items-center gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <Facebook size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <Twitter size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                  <Linkedin size={20} />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-gray-50 rounded-2xl p-8">
            <h3 className="text-2xl font-bold mb-6">Send us a message</h3>
            
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-12">
                <CheckCircle size={64} className="text-green-600 mb-4" />
                <h4 className="text-2xl font-bold mb-2">Message sent!</h4>
                <p className="text-gray-600 text-center">
                  Thank you for reaching out. We'll get back to you shortly.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Your name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                    placeholder="How can we help?"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="6"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black resize-none"
                    placeholder="Tell us more about your inquiry..."
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  className="w-full px-8 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 flex items-center justify-center gap-2"
                >
                  Send message
                  <Send size={20} />
                </button>
              </div>
            )}
          </div>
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