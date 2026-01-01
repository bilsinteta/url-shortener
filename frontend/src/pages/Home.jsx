import { useState } from 'react';
import Navbar from '../components/Navbar';
import { linkService } from '../api/linkService';
import { FiLink, FiCopy, FiCheckCircle, FiArrowRight, FiZap, FiBarChart2, FiLock } from 'react-icons/fi';
import { BsQrCode } from 'react-icons/bs';
import toast, { Toaster } from 'react-hot-toast';

const Home = () => {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expirationHours, setExpirationHours] = useState('24');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const data = await linkService.createLink({
        original_url: url,
        custom_code: customCode || undefined,
        expiration_hours: parseInt(expirationHours),
      });

      setResult(data);
      toast.success('Link ready!');
      setUrl('');
      setCustomCode('');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create link');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result.short_url);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen pt-20">
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid #334155',
          },
        }}
      />
      <Navbar />

      <div className="container mx-auto px-4 py-16 lg:py-24">
        {/* Hero Section */}
        <div className="text-center mb-16 relative">
          {/* Decorative Elements */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

          <h1 className="relative text-5xl md:text-7xl font-bold mb-6 tracking-tight animate-slide-up">
            Make your links <br />
            <span className="text-gradient">Short & Powerful</span>
          </h1>
          <p className="relative text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Transform long, ugly links into smart, trackable short URLs.
            Perfect for social media, marketing, and cleaner sharing.
          </p>
        </div>

        {/* Main Form Card */}
        <div className="max-w-4xl mx-auto relative z-10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="glass-card rounded-3xl p-1 shadow-2xl">
            <div className="bg-dark/50 rounded-[22px] p-6 md:p-10 border border-white/5">
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                  <div className="flex-1 relative group">
                    <FiLink className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-white placeholder-gray-500 outline-none transition-all"
                      placeholder="Paste your long URL here..."
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <span className="animate-spin">⌛</span>
                    ) : (
                      <>
                        Shorten
                        <FiArrowRight />
                      </>
                    )}
                  </button>
                </div>

                {/* Advanced Toggle */}
                <details className="group">
                  <summary className="inline-flex items-center gap-2 cursor-pointer text-gray-400 hover:text-indigo-400 text-sm font-medium transition-colors select-none">
                    <span>Customize settings</span>
                    <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </summary>

                  <div className="grid md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-white/10">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Custom Alias (Optional)
                      </label>
                      <input
                        type="text"
                        value={customCode}
                        onChange={(e) => setCustomCode(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-1 focus:ring-indigo-500 text-white placeholder-gray-600 outline-none"
                        placeholder="e.g. my-campaign-2024"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Expiration
                      </label>
                      <select
                        value={expirationHours}
                        onChange={(e) => setExpirationHours(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:ring-1 focus:ring-indigo-500 text-white outline-none appearance-none"
                      >
                        <option className="bg-slate-800" value="1">1 Hour</option>
                        <option className="bg-slate-800" value="24">24 Hours</option>
                        <option className="bg-slate-800" value="168">7 Days</option>
                        <option className="bg-slate-800" value="720">30 Days</option>
                        <option className="bg-slate-800" value="0">Never Expire</option>
                      </select>
                    </div>
                  </div>
                </details>
              </form>

              {/* Result Section */}
              {result && (
                <div className="mt-8 overflow-hidden rounded-xl border border-indigo-500/30 bg-indigo-500/10 animate-fade-in">
                  <div className="p-6">
                    <p className="text-sm text-indigo-300 mb-2 font-medium">✨ Your shortened link is ready</p>
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                      <div className="flex-1 w-full bg-black/20 rounded-lg px-4 py-3 border border-white/5 border-dashed">
                        <a
                          href={result.short_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white font-mono text-lg hover:text-indigo-400 transition-colors break-all"
                        >
                          {result.short_url}
                        </a>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <button
                          onClick={handleCopy}
                          className={`flex-1 md:flex-none px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${copied
                            ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                            : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                            }`}
                        >
                          {copied ? <FiCheckCircle /> : <FiCopy />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          onClick={() => setShowQR(!showQR)}
                          className={`px-4 py-3 rounded-lg transition-all border border-white/10 ${showQR ? 'bg-indigo-500 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'
                            }`}
                        >
                          <BsQrCode size={24} />
                        </button>
                      </div>
                    </div>

                    {showQR && (
                      <div className="mt-6 flex flex-col items-center justify-center p-6 bg-white rounded-xl animate-fade-in">
                        <img
                          src={linkService.getQRCodeUrl(result.link.short_code)}
                          alt="QR Code"
                          className="w-48 h-48"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-6xl mx-auto px-4">
          <FeatureCard
            icon={<FiZap className="text-amber-400" size={32} />}
            title="Lightning Fast"
            desc="Redirects that happen in milliseconds. Built on high-performance Go infrastructure."
            delay="0s"
          />
          <FeatureCard
            icon={<FiBarChart2 className="text-blue-400" size={32} />}
            title="Analytics"
            desc="Track clicks, geographic data, and devices to optimize your reach."
            delay="0.1s"
          />
          <FeatureCard
            icon={<FiLock className="text-green-400" size={32} />}
            title="Secure"
            desc="All links are encrypted and protected with enterprise-grade security."
            delay="0.2s"
          />
        </div>
      </div>
    </div>
  );
};

// Sub-component for clean code
const FeatureCard = ({ icon, title, desc, delay }) => (
  <div
    className="p-8 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all duration-300 transform hover:-translate-y-1 animate-slide-up"
    style={{ animationDelay: delay }}
  >
    <div className="mb-4 inline-block p-3 bg-white/5 rounded-xl">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
    <p className="text-gray-400 leading-relaxed">{desc}</p>
  </div>
);

export default Home;