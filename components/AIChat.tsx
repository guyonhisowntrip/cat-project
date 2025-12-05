import React, { useState, useRef, useEffect } from 'react';
import { chatWithVetAI } from '../services/geminiService';
import { ChatMessage, PetProfile } from '../types';
import FeedbackWidget from './FeedbackWidget';

interface Props {
  petProfile: PetProfile;
  username: string;
}

const AIChat: React.FC<Props> = ({ petProfile, username }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: `Hello! I'm your Pawrently Assistant. I know ${petProfile.name ? petProfile.name : 'your pet'} is a ${petProfile.ageYears} year old ${petProfile.species}. Ask me anything about their health, food, or behavior!`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const context = `Name: ${petProfile.name}, Species: ${petProfile.species}, Weight: ${petProfile.weightKg}kg, Age: ${petProfile.ageYears}`;
      const responseText = await chatWithVetAI(input, context);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-teal-100 h-[650px] flex flex-col">
      <div className="bg-indigo-600 px-6 py-4 rounded-t-2xl">
        <h2 className="text-xl font-bold text-white flex items-center">
          <span className="mr-2">💬</span> Ask Pawrently AI
        </h2>
        <p className="text-indigo-200 text-xs mt-1">AI-powered advice. Always consult a vet for emergencies.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-500 text-white rounded-tr-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <span className={`text-[10px] block mt-1 opacity-70 ${msg.role === 'user' ? 'text-indigo-100' : 'text-gray-400'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                <div className="flex space-x-2">
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                   <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <form onSubmit={handleSend} className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about training, diet, or behavior..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-gray-900"
            disabled={loading}
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 font-medium disabled:opacity-50 transition"
          >
            Send
          </button>
        </form>
      </div>

      {/* General Chat Feedback */}
      <div className="p-4 bg-gray-50 rounded-b-2xl border-t border-gray-200">
         <FeedbackWidget 
           context="Chat" 
           username={username} 
           petProfile={petProfile}
         />
      </div>
    </div>
  );
};

export default AIChat;