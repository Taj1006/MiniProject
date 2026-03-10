/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Clock, Calendar, Sparkles, Loader2, ListTodo, AlertCircle } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [input, setInput] = useState('');
  const [schedule, setSchedule] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSchedule = async () => {
    if (!input.trim()) {
      setError('Please enter some tasks first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: input,
        config: {
          systemInstruction: "You are an expert AI Time-Blocker. Your job is to take the user's list of tasks and generate a realistic, structured daily schedule from morning to night.\n\nCRITICAL FORMATTING RULES:\n\nDO NOT use Markdown tables. Absolutely NO use of the \"|\" character.\n\nUse a simple, clean timeline format using standard line breaks.\n\nUse this exact structure for each item:\n\n⏰ [Time Range] : [Main Activity]\n\n[Short detail or note]\n\nExample:\n⏰ 09:00 AM - 12:00 PM : Cloud Mini-Project\n\nFocus on coding and deployment setup.\n\nOutput ONLY the cleanly formatted schedule list. Do not include any introductory or concluding text. Respond in the same language the user inputs.",
        },
      });

      const text = response.text;
      if (text) {
        setSchedule(text);
      } else {
        throw new Error('No schedule generated.');
      }
    } catch (err) {
      console.error('Error generating schedule:', err);
      setError('Failed to generate schedule. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-zinc-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">AI Time-Blocker</h1>
          </div>
          <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest hidden sm:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid gap-8">
          {/* Input Section */}
          <section className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-zinc-400" />
                <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Brain Dump</h2>
              </div>
              <span className="text-xs text-zinc-400">List everything you need to do today</span>
            </div>
            <div className="p-6">
              <textarea
                id="task-input"
                className="w-full min-h-[200px] p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-zinc-800 placeholder:text-zinc-400"
                placeholder="Example:&#10;- Morning workout&#10;- Client meeting at 10am&#10;- Finish the project report&#10;- Grocery shopping&#10;- Cook dinner"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <div className="mt-6 flex justify-end">
                <button
                  id="generate-btn"
                  onClick={generateSchedule}
                  disabled={isLoading}
                  className="group relative flex items-center gap-2 bg-zinc-900 text-white px-8 py-3 rounded-xl font-medium hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-zinc-200 active:scale-95"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-indigo-400 group-hover:rotate-12 transition-transform" />
                      <span>Generate Schedule</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Output Section */}
          <AnimatePresence>
            {schedule && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden"
              >
                <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Your Daily Schedule</h2>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                  >
                    Print Schedule
                  </button>
                </div>
                <div className="p-8 prose prose-zinc max-w-none">
                  <div className="markdown-body">
                    <Markdown>{schedule}</Markdown>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="max-w-4xl mx-auto px-6 py-12 text-center">
        <p className="text-xs text-zinc-400 font-medium uppercase tracking-widest">
          Powered by Gemini AI • AI Time-Blocker
        </p>
      </footer>

      <style>{`
        .markdown-body h1, .markdown-body h2, .markdown-body h3 {
          margin-top: 1.5em;
          margin-bottom: 0.5em;
          font-weight: 600;
          color: #18181b;
        }
        .markdown-body p {
          margin-bottom: 1em;
          line-height: 1.6;
        }
        .markdown-body ul {
          list-style-type: none;
          padding-left: 0;
        }
        .markdown-body li {
          margin-bottom: 0.75em;
          padding-left: 1.5em;
          position: relative;
        }
        .markdown-body li::before {
          content: "•";
          position: absolute;
          left: 0;
          color: #4f46e5;
          font-weight: bold;
        }
        .markdown-body strong {
          color: #4f46e5;
          font-weight: 600;
        }
        .markdown-body table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 1rem;
          margin-bottom: 1rem;
          font-size: 0.95rem;
        }
        .markdown-body th {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 0.75rem 1rem;
          text-align: left;
          font-weight: 600;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.025em;
          font-size: 0.75rem;
        }
        .markdown-body td {
          border: 1px solid #e2e8f0;
          padding: 0.75rem 1rem;
          color: #1e293b;
        }
        .markdown-body tr:nth-child(even) {
          background-color: #fcfcfd;
        }
        .markdown-body tr:hover {
          background-color: #f1f5f9;
        }
        @media print {
          header, footer, section:first-of-type, #generate-btn {
            display: none !important;
          }
          main {
            padding: 0;
            max-width: 100%;
          }
          section {
            border: none;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}
