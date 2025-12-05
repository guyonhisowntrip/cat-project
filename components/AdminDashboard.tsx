import React, { useEffect, useState } from 'react';
import { getFeedbackLogs, getLoginLogs, getFoodScans } from '../services/storageService';
import { FeedbackItem, LoginLog } from '../types';

const AdminDashboard: React.FC = () => {
  const [logins, setLogins] = useState<LoginLog[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'logins' | 'feedback' | 'scans'>('logins');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [loginData, feedbackData, scanData] = await Promise.all([
        getLoginLogs(),
        getFeedbackLogs(),
        getFoodScans()
      ]);
      setLogins(loginData || []);
      setFeedback(feedbackData || []);
      setScans(scanData || []);
    } catch (error) {
      console.error("Failed to load admin data", error);
      // Ensure we don't crash if these fail
      setLogins([]);
      setFeedback([]);
      setScans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 min-h-[600px] overflow-hidden">
      <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-white flex items-center">
          <span className="mr-2">🛡️</span> Admin Dashboard
        </h2>
        <div className="flex items-center space-x-4">
            <button 
                onClick={fetchData} 
                className="text-gray-400 hover:text-white transition"
                title="Refresh Data"
            >
                🔄
            </button>
            <div className="flex space-x-2">
            <button
                onClick={() => setActiveTab('logins')}
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                activeTab === 'logins' ? 'bg-teal-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
                User Logins
            </button>
            <button
                onClick={() => setActiveTab('feedback')}
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                activeTab === 'feedback' ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
                User Feedback
            </button>
            <button
                onClick={() => setActiveTab('scans')}
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                activeTab === 'scans' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
            >
                Food Scans
            </button>
            </div>
        </div>
      </div>

      <div className="p-0 overflow-x-auto">
        {loading ? (
          <div className="flex justify-center items-center h-64">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-800"></div>
          </div>
        ) : (
          <>
            {activeTab === 'logins' && (
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Username</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Pet Info</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Details</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logins && logins.length > 0 ? (
                    logins.map((log, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-semibold text-gray-800">{log.username}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {log.petSpecies ? (
                            <div className="flex flex-col">
                                <span className="font-medium">{log.petSpecies}</span>
                                <span className="text-xs text-gray-400">{log.petBreed}</span>
                            </div>
                          ) : <span className="text-gray-400 italic">Not set</span>}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                           {log.petAge ? (
                               <div className="text-xs">
                                   <span className="mr-2">{log.petAge} yrs</span>
                                   <span>{log.petWeight} kg</span>
                               </div>
                           ) : <span className="text-gray-400">-</span>}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500 italic">No logins recorded yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'feedback' && (
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Module</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Rating/Comment</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Pet Context</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {feedback && feedback.length > 0 ? (
                    feedback.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-semibold text-gray-800">{item.username}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <span className={`inline-block px-2 py-1 rounded text-xs ${
                            item.context === 'Nutrition' ? 'bg-teal-100 text-teal-800' :
                            item.context === 'FoodAnalyzer' ? 'bg-orange-100 text-orange-800' :
                            'bg-indigo-100 text-indigo-800'
                          }`}>
                            {item.context}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center mb-1">
                             <span className="mr-2">{item.rating === 'up' ? '👍' : '👎'}</span>
                             <span className="text-xs text-gray-500" title={item.relatedData}>{item.relatedData || '-'}</span>
                          </div>
                          {item.comment && (
                             <p className="text-gray-700 italic text-xs">"{item.comment}"</p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-600">
                           {item.petSpecies ? (
                               <>
                                {item.petSpecies} ({item.petAge}y, {item.petWeight}kg)
                                <br/>
                                <span className="text-gray-400">{item.petBreed}</span>
                               </>
                           ) : <span className="text-gray-400">-</span>}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-400 whitespace-nowrap">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500 italic">No feedback received yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'scans' && (
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">User / Pet</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Brand</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Image</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Result</th>
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {scans && scans.length > 0 ? (
                    scans.map((scan) => (
                      <tr key={scan.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-600">
                            <span className="font-semibold block text-gray-800">{scan.username}</span>
                            {scan.pet_species && <span className="text-xs text-gray-500">{scan.pet_species} ({scan.pet_breed})</span>}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-orange-600">
                            {scan.brand_name || 'Unknown'}
                        </td>
                        <td className="px-6 py-4">
                           {scan.image_base64 ? (
                               <img 
                                 src={scan.image_base64} 
                                 alt="Scan" 
                                 className="h-16 w-16 object-cover rounded-lg border border-gray-200 hover:scale-150 transition-transform origin-left z-10 relative" 
                               />
                           ) : <span className="text-gray-400 text-xs">No image</span>}
                        </td>
                        <td className="px-6 py-4 text-xs">
                           {scan.ai_response && (
                               <div className="space-y-1">
                                   <span className="font-bold">Rating: {scan.ai_response.rating}/10</span>
                                   <p className="line-clamp-2 text-gray-500 w-48">{scan.ai_response.verdict}</p>
                               </div>
                           )}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-400 whitespace-nowrap">
                          {new Date(scan.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500 italic">No food scans recorded yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;