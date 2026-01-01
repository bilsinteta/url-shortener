import { useState } from 'react';
import { FiCopy, FiTrash2, FiBarChart2, FiExternalLink, FiCheckCircle } from 'react-icons/fi';
import { BsQrCode } from 'react-icons/bs';
import { linkService } from '../api/linkService';
import toast from 'react-hot-toast';

const LinkCard = ({ link, onDelete, onViewAnalytics }) => {
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);

  const shortUrl = `http://localhost:8083/${link.short_code}`;
  const isExpired = link.expires_at && new Date(link.expires_at) < new Date();

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow ${isExpired ? 'opacity-60 border-2 border-red-300' : ''
      }`}>
      {/* Status Badge */}
      {isExpired && (
        <div className="mb-3">
          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
            Expired
          </span>
        </div>
      )}

      {/* Short URL */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 bg-blue-50 rounded-lg px-4 py-3 border border-blue-200">
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary font-semibold hover:underline flex items-center gap-2"
          >
            {shortUrl}
            <FiExternalLink size={14} />
          </a>
        </div>

        <button
          onClick={handleCopy}
          className={`p-3 rounded-lg transition ${copied ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
        >
          {copied ? <FiCheckCircle /> : <FiCopy />}
        </button>
      </div>

      {/* Original URL */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-1">Original URL:</p>
        <p className="text-sm text-gray-700 truncate">{link.original_url}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
        <div>
          <p className="text-xs text-gray-500">Clicks</p>
          <p className="text-2xl font-bold text-gray-800">{link.click_count}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Created</p>
          <p className="text-xs text-gray-700">{formatDate(link.created_at)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Expires</p>
          <p className="text-xs text-gray-700">{formatDate(link.expires_at)}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onViewAnalytics(link)}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition"
        >
          <FiBarChart2 />
          Analytics
        </button>

        <button
          onClick={() => setShowQR(!showQR)}
          className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition"
        >
          <BsQrCode />
        </button>

        <button
          onClick={() => onDelete(link.short_code)}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          <FiTrash2 />
        </button>
      </div>

      {/* QR Code */}
      {showQR && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
          <img
            src={linkService.getQRCodeUrl(link.short_code)}
            alt="QR Code"
            className="mx-auto w-48 h-48"
          />
          <p className="text-xs text-gray-600 mt-2">Scan to access link</p>
        </div>
      )}
    </div>
  );
};

export default LinkCard;