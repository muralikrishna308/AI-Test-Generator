import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { generateAPI } from '../api';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import {
  Brain, Plus, X, Sparkles, Loader2, BookOpen,
  Target, Hash, Save, ChevronDown, Download
} from 'lucide-react';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30];

export default function CreateTest() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [topics, setTopics] = useState([]);
  const [difficulty, setDifficulty] = useState('Medium');
  const [numQuestions, setNumQuestions] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState(null);
  const [testTitle, setTestTitle] = useState('');
  const [bulkSyllabus, setBulkSyllabus] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const [showBulk, setShowBulk] = useState(false);

  const addTopic = () => {
    const t = topicInput.trim();
    if (!t) return;
    if (topics.includes(t)) {
      toast.error('Topic already added');
      return;
    }
    setTopics(p => [...p, t]);
    setTopicInput('');
  };

  const handleSummarize = async () => {
    if (!bulkSyllabus.trim()) return toast.error('Please enter some text');
    setSummarizing(true);
    try {
      const res = await generateAPI.summarize(bulkSyllabus);
      if (res.data.topics && res.data.topics.length > 0) {
        // Filter out duplicates
        const newTopics = res.data.topics.filter(t => !topics.includes(t));
        setTopics(p => [...p, ...newTopics]);
        toast.success(`Extracted ${res.data.topics.length} topics!`);
        setShowBulk(false);
        setBulkSyllabus('');
      } else {
        toast.error('Could not extract topics. Try different text.');
      }
    } catch (err) {
      toast.error('Summarization failed');
    } finally {
      setSummarizing(false);
    }
  };

  const removeTopic = (t) => setTopics(p => p.filter(x => x !== t));

  const handleTopicKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addTopic(); }
    if (e.key === ',') { e.preventDefault(); addTopic(); }
  };

  const handleGenerate = async () => {
    if (!subject.trim()) return toast.error('Please enter a subject name');
    if (topics.length === 0) return toast.error('Please add at least one topic');
    setGenerating(true);
    setGeneratedQuestions(null);
    try {
      // The generation call still goes to the Express backend (proxy) to keep API key hidden
      const res = await generateAPI.generate({
        subject: subject.trim(),
        topics,
        difficulty,
        numQuestions
      });
      setGeneratedQuestions(res.data.questions);
      setTestTitle(`${subject} — ${difficulty} (${res.data.count}Q)`);
      toast.success(`Generated ${res.data.count} questions!`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Generation failed';
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedQuestions || !user) return;
    setSaving(true);
    try {
      const paperData = {
        userId: user.uid,
        title: testTitle || `${subject} Test`,
        subject,
        topics,
        difficulty,
        numQuestions: generatedQuestions.length,
        questions: generatedQuestions,
        createdAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'testPapers'), paperData);
      toast.success('Test paper saved!');
      navigate(`/papers/${docRef.id}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to save test');
    } finally {
      setSaving(false);
    }
  };

  const downloadPDF = async () => {
    if (!generatedQuestions) return;
    const btn = document.getElementById('preview-pdf-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<Loader2 class="animate-spin inline mr-2" size="16"/> Generating...';
    btn.disabled = true;

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const margin = 20;
      const pageWidth = pdf.internal.pageSize.getWidth();
      let y = margin;

      // Header
      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.text(testTitle || "TEST PAPER", pageWidth / 2, y, { align: 'center' });
      
      y += 12;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100);
      pdf.text(`Subject: ${subject}  |  Difficulty: ${difficulty}`, pageWidth / 2, y, { align: 'center' });
      
      y += 15;
      pdf.setDrawColor(200);
      pdf.line(margin, y, pageWidth - margin, y);
      
      y += 10;
      pdf.setTextColor(0);
      pdf.setFontSize(11);
      pdf.text("Name: ___________________________________", margin, y);
      pdf.text("Date: __________________", pageWidth - margin - 50, y);
      
      y += 15;

      // Questions
      generatedQuestions.forEach((q, i) => {
        if (y > 260) { pdf.addPage(); y = margin; }
        pdf.setFont("helvetica", "bold");
        pdf.text(`${i + 1}.`, margin, y);
        const splitQuestion = pdf.splitTextToSize(q.question, pageWidth - margin * 2 - 10);
        pdf.setFont("helvetica", "normal");
        pdf.text(splitQuestion, margin + 8, y);
        y += (splitQuestion.length * 6) + 4;
        q.options.forEach((opt, j) => {
          pdf.text(`[   ]  ${['A', 'B', 'C', 'D'][j]}. ${opt}`, margin + 12, y);
          y += 7;
        });
        y += 8;
      });

      // Answer Key
      pdf.addPage();
      y = margin;
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.text("ANSWER KEY & EXPLANATIONS", pageWidth / 2, y, { align: 'center' });
      y += 15;
      pdf.setFontSize(11);
      generatedQuestions.forEach((q, i) => {
        if (y > 260) { pdf.addPage(); y = margin; }
        pdf.setFont("helvetica", "bold");
        const correctPrefix = ['A', 'B', 'C', 'D'][q.correctAnswer];
        pdf.text(`Question ${i + 1}: Correct Answer (${correctPrefix})`, margin, y);
        y += 6;
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(100);
        const splitExpl = pdf.splitTextToSize(`Explanation: ${q.explanation || 'No explanation provided.'}`, pageWidth - margin * 2);
        pdf.text(splitExpl, margin, y);
        y += (splitExpl.length * 5) + 12;
        pdf.setTextColor(0);
        pdf.setFontSize(11);
      });

      pdf.save(`${(testTitle || subject || 'test').replace(/[^a-z0-9]/gi, '_')}.pdf`);
      toast.success('Professional PDF generated!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF');
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            Generate AI Test
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1.5">
            Fill in the details below and let AI create a custom MCQ test for you.
          </p>
        </div>

        {/* Form Card */}
        <div className="card p-6 sm:p-8 space-y-7">
          {/* Form fields identical to before... */}
          <div>
            <label className="label flex items-center gap-1.5">
              <BookOpen size={14} className="text-gray-400" /> Subject Name
            </label>
            <input
              id="subject"
              type="text"
              placeholder="e.g., Biology, Mathematics, History..."
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label flex items-center gap-1.5 mb-0">
                <Target size={14} className="text-gray-400" /> Syllabus Topics
              </label>
              <button 
                onClick={() => setShowBulk(!showBulk)}
                className="text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 flex items-center gap-1 transition-colors"
              >
                <Sparkles size={12} />
                {showBulk ? 'Hide Bulk Import' : 'Bulk Import / Paste Syllabus'}
              </button>
            </div>

            {showBulk && (
              <div className="mb-4 space-y-3 animate-fade-in bg-gray-50 dark:bg-gray-800/40 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Paste your syllabus text or course content below</p>
                </div>
                <textarea
                  placeholder="e.g., Chapter 1: Newton's Laws. Chapter 2: Momentum. Chapter 3: Energy and Work..."
                  value={bulkSyllabus}
                  onChange={e => setBulkSyllabus(e.target.value)}
                  className="input-field min-h-[120px] text-sm py-3 leading-relaxed bg-white dark:bg-gray-900"
                />
                <button
                  onClick={handleSummarize}
                  disabled={summarizing || !bulkSyllabus.trim()}
                  className="btn-secondary w-full py-2.5 text-sm bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300"
                >
                  {summarizing ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      AI Summarizing Topics...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} className="text-brand-600 dark:text-brand-400" />
                      Extract Topics with AI
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <input
                id="topic-input"
                type="text"
                placeholder="Type a topic and press Enter..."
                value={topicInput}
                onChange={e => setTopicInput(e.target.value)}
                onKeyDown={handleTopicKeyDown}
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={addTopic}
                className="btn-secondary px-3 py-3 flex-shrink-0"
              >
                <Plus size={18} />
              </button>
            </div>
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {topics.map(t => (
                  <span key={t} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 text-sm font-medium rounded-lg border border-brand-200 dark:border-brand-800">
                    {t}
                    <button onClick={() => removeTopic(t)} className="hover:text-red-500 transition-colors">
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {topics.length === 0 && (
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Add multiple topics separated by Enter or comma.</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="label">Difficulty Level</label>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTIES.map((d) => {
                  const isSelected = difficulty === d;
                  const colors = {
                    Easy: isSelected ? 'bg-green-500 text-white border-green-500 shadow-green-200 dark:shadow-green-900/40' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-green-300 dark:hover:border-green-700',
                    Medium: isSelected ? 'bg-yellow-500 text-white border-yellow-500 shadow-yellow-200 dark:shadow-yellow-900/40' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-yellow-300 dark:hover:border-yellow-700',
                    Hard: isSelected ? 'bg-red-500 text-white border-red-500 shadow-red-200 dark:shadow-red-900/40' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-red-300 dark:hover:border-red-700',
                  };
                  return (
                    <button
                      key={d}
                      id={`difficulty-${d.toLowerCase()}`}
                      onClick={() => setDifficulty(d)}
                      className={`py-2.5 rounded-xl border-2 text-sm font-semibold transition-all duration-200 ${isSelected ? `${colors[d]} shadow-md -translate-y-0.5` : `${colors[d]} bg-white dark:bg-gray-800`}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label flex items-center gap-1.5">
                <Hash size={14} className="text-gray-400" /> Number of Questions
              </label>
              <div className="relative">
                <select
                  id="num-questions"
                  value={numQuestions}
                  onChange={e => setNumQuestions(Number(e.target.value))}
                  className="input-field appearance-none pr-10 cursor-pointer"
                >
                  {QUESTION_COUNTS.map(n => (
                    <option key={n} value={n}>{n} questions</option>
                  ))}
                  <option value={50}>50 questions</option>
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <button
            id="generate-btn"
            onClick={handleGenerate}
            disabled={generating}
            className="btn-primary w-full text-base py-4 shadow-glow"
          >
            {generating ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                AI is generating your test...
              </>
            ) : (
              <>
                <Brain size={20} />
                Generate Test with AI
              </>
            )}
          </button>
        </div>

        {/* Generating Animation */}
        {generating && (
          <div className="mt-6 card p-8 text-center animate-fade-in">
            <div className="relative inline-flex items-center justify-center w-20 h-20 mb-4">
              <div className="absolute inset-0 rounded-full border-4 border-brand-200 dark:border-brand-900" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-600 animate-spin" />
              <Brain size={28} className="text-brand-600 animate-pulse-slow" />
            </div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">GPT-4o is working...</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Generating {numQuestions} {difficulty} questions on {topics.join(', ')}
            </p>
            <div className="mt-4 flex justify-center gap-1">
              {[0,1,2,3,4].map(i => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full bg-brand-500 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Generated Preview */}
        {generatedQuestions && !generating && (
          <div className="mt-6 animate-slide-up space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Preview — {generatedQuestions.length} Questions Generated
              </h2>
              <span className={`badge-${difficulty.toLowerCase()}`}>{difficulty}</span>
            </div>

            {generatedQuestions.slice(0, 3).map((q, i) => (
              <div key={i} className="card p-5">
                <p className="font-medium text-gray-900 dark:text-white text-sm mb-3">
                  <span className="text-brand-600 dark:text-brand-400 font-bold mr-2">Q{i + 1}.</span>
                  {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, j) => (
                    <div key={j} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent">
                      <span className="font-bold text-xs w-4">{['A','B','C','D'][j]}.</span>
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {generatedQuestions.length > 3 && (
              <div className="text-center py-3 text-sm text-gray-400 dark:text-gray-500 card">
                + {generatedQuestions.length - 3} more questions — save to view all
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                id="save-test-btn"
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex-1"
              >
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {saving ? 'Saving...' : 'Save & View Full Test'}
              </button>
              <button 
                id="preview-pdf-btn"
                onClick={downloadPDF} 
                className="btn-secondary px-4"
              >
                <Download size={18} />
                Export PDF
              </button>
              <button onClick={handleGenerate} className="btn-secondary px-4">
                Regenerate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
