import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { ArrowLeft, Download, CheckCircle, XCircle, Trash2, Eye, EyeOff, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function ViewPaper() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  
  const pdfRef = useRef(null);

  useEffect(() => {
    if (user && id) loadPaper();
  }, [user, id]);

  const loadPaper = async () => {
    try {
      const docRef = doc(db, 'testPapers', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.userId !== user.uid) {
          toast.error('Unauthorized access');
          navigate('/dashboard');
        } else {
          setPaper({ _id: docSnap.id, ...data });
        }
      } else {
        toast.error('Paper not found');
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load paper');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (qIndex, oIndex) => {
    if (submitted) return;
    setAnswers(p => ({ ...p, [qIndex]: oIndex }));
  };

  const handleSubmit = () => {
    if (!paper) return;
    let s = 0;
    paper.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) s++;
    });
    setScore(s);
    setSubmitted(true);
    setShowAnswers(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this test paper? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'testPapers', id));
      toast.success('Test deleted');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const downloadPDF = async () => {
    if (!paper) return;
    const btn = document.getElementById('pdf-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<Loader2 class="animate-spin inline mr-2" size="16"/> Generating PDF...';
    btn.disabled = true;

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const margin = 20;
      const pageWidth = pdf.internal.pageSize.getWidth();
      let y = margin;

      // --- PAGE 1: TEST PAPER ---
      // Header
      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.text(paper.title.toUpperCase(), pageWidth / 2, y, { align: 'center' });
      
      y += 12;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100);
      pdf.text(`Subject: ${paper.subject}  |  Difficulty: ${paper.difficulty}`, pageWidth / 2, y, { align: 'center' });
      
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
      paper.questions.forEach((q, i) => {
        // Check for page break
        if (y > 260) {
          pdf.addPage();
          y = margin;
        }

        pdf.setFont("helvetica", "bold");
        pdf.text(`${i + 1}.`, margin, y);
        
        // Wrap question text
        const splitQuestion = pdf.splitTextToSize(q.question, pageWidth - margin * 2 - 10);
        pdf.setFont("helvetica", "normal");
        pdf.text(splitQuestion, margin + 8, y);
        
        y += (splitQuestion.length * 6) + 4;

        // Options
        q.options.forEach((opt, j) => {
          const prefix = ['A', 'B', 'C', 'D'][j];
          pdf.text(`[   ]  ${prefix}. ${opt}`, margin + 12, y);
          y += 7;
        });

        y += 8; // Spacer between questions
      });

      // --- PAGE 2: ANSWER KEY ---
      pdf.addPage();
      y = margin;
      
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.text("ANSWER KEY & EXPLANATIONS", pageWidth / 2, y, { align: 'center' });
      
      y += 15;
      pdf.setFontSize(11);
      
      paper.questions.forEach((q, i) => {
        if (y > 260) {
          pdf.addPage();
          y = margin;
        }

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

      pdf.save(`${paper.title.replace(/[^a-z0-9]/gi, '_')}.pdf`);
      toast.success('Professional PDF generated!');
    } catch (err) {
      console.error('PDF generation failed', err);
      toast.error('Failed to generate PDF');
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-brand-500" size={32} />
          <p className="text-gray-500 dark:text-gray-400">Loading test paper...</p>
        </div>
      </div>
    );
  }

  if (!paper) return null;

  const pct = Math.round((score / paper.questions.length) * 100) || 0;
  const passed = pct >= 60;

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Top Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link to="/dashboard" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={16} className="mr-1.5" /> Back to Dashboard
          </Link>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn-secondary text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2"
            >
              <Trash2 size={16} /> Delete
            </button>
            <button id="pdf-btn" onClick={downloadPDF} className="btn-secondary px-3 py-2">
              <Download size={16} /> Export PDF
            </button>
          </div>
        </div>

        {/* Test Container for PDF Export */}
        <div ref={pdfRef} className="bg-white dark:bg-gray-900 rounded-3xl p-1 sm:p-2">
          
          {/* Header Info */}
          <div className="card p-6 sm:p-8 mb-6 border-l-4 border-l-brand-500">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {paper.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-medium text-brand-600 dark:text-brand-400">{paper.subject}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                  <span>{paper.topics.join(', ')}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                  <span>{paper.questions.length} Questions</span>
                </div>
              </div>
              <span className={`badge shrink-0 ${
                paper.difficulty === 'Easy' ? 'badge-easy' : 
                paper.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'
              }`}>
                {paper.difficulty}
              </span>
            </div>
          </div>

          {/* Results Summary */}
          {submitted && (
            <div className={`card p-6 sm:p-8 mb-8 border-2 animate-slide-up ${
              passed ? 'border-green-500/30 bg-green-50/50 dark:bg-green-900/10' : 'border-red-500/30 bg-red-50/50 dark:bg-red-900/10'
            }`}>
              <div className="flex flex-col sm:flex-row items-center gap-6 justify-between">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2 mb-1">
                    {passed ? (
                      <><CheckCircle className="text-green-500" /> Great job!</>
                    ) : (
                      <><XCircle className="text-red-500" /> Needs Improvement</>
                    )}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300">
                    You scored <strong className="text-gray-900 dark:text-white">{score}</strong> out of <strong className="text-gray-900 dark:text-white">{paper.questions.length}</strong> points.
                  </p>
                </div>
                
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-gray-200 dark:text-gray-700"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none" stroke="currentColor" strokeWidth="3"
                    />
                    <path
                      className={passed ? 'text-green-500' : 'text-red-500'}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none" stroke="currentColor" strokeWidth="3"
                      strokeDasharray={`${pct}, 100`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-xl font-bold text-gray-900 dark:text-white">{pct}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Answer Key Toggle */}
          {submitted && (
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg"
              >
                {showAnswers ? <><EyeOff size={16}/> Hide Explanations</> : <><Eye size={16}/> Show Explanations</>}
              </button>
            </div>
          )}

          {/* Questions */}
          <div className="space-y-6">
            {paper.questions.map((q, i) => {
              const uAns = answers[i];
              const cAns = q.correctAnswer;
              const isCorrectRow = uAns === cAns;
              
              return (
                <div key={i} className={`card p-6 sm:p-8 transition-all ${
                  submitted && showAnswers && isCorrectRow ? 'ring-2 ring-green-500/30' : 
                  submitted && showAnswers && uAns !== undefined && !isCorrectRow ? 'ring-2 ring-red-500/30' : ''
                }`}>
                  <div className="flex gap-4 mb-5">
                    <div className="w-8 h-8 shrink-0 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-sm">
                      {i + 1}
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white leading-relaxed pt-0.5">
                      {q.question}
                    </h3>
                  </div>

                  <div className="space-y-3 pl-0 sm:pl-12">
                    {q.options.map((opt, j) => {
                      const isSelected = uAns === j;
                      const isActualCorrect = cAns === j;
                      
                      let btnState = 'hover:bg-gray-50 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300';
                      
                      if (!submitted) {
                        if (isSelected) btnState = 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500';
                      } else if (showAnswers) {
                        if (isActualCorrect) {
                          btnState = 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 ring-1 ring-green-500';
                        } else if (isSelected && !isActualCorrect) {
                          btnState = 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 ring-1 ring-red-500';
                        } else {
                          btnState = 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-400 opacity-60';
                        }
                      } else {
                         if (isSelected) btnState = 'border-gray-500 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white';
                      }

                      return (
                        <button
                          key={j}
                          onClick={() => handleSelect(i, j)}
                          disabled={submitted}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3 ${btnState}`}
                        >
                          <div className={`w-5 h-5 flex-shrink-0 rounded-full border flex items-center justify-center ${
                            isSelected || (submitted && showAnswers && isActualCorrect)
                              ? 'border-transparent bg-current'
                              : 'border-gray-300 dark:border-gray-600'
                          }`}>
                            {(isSelected || (submitted && showAnswers && isActualCorrect)) && (
                              <div className="w-2 h-2 rounded-full bg-white dark:bg-gray-900" />
                            )}
                          </div>
                          <span className="flex-1">{opt}</span>
                          
                          {submitted && showAnswers && (
                            <div className="flex-shrink-0">
                              {isActualCorrect && <CheckCircle className="text-green-500" size={18} />}
                              {isSelected && !isActualCorrect && <XCircle className="text-red-500" size={18} />}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation Block */}
                  {submitted && showAnswers && (
                    <div className="mt-6 pl-0 sm:pl-12 animate-fade-in">
                      <div className={`p-4 rounded-xl text-sm ${
                        isCorrectRow 
                          ? 'bg-green-50 dark:bg-green-900/10 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-900/30'
                          : 'bg-red-50 dark:bg-red-900/10 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-900/30'
                      }`}>
                        <span className="font-bold block mb-1">Explanation:</span>
                        {q.explanation || 'No explanation provided.'}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Button */}
          {!submitted && (
            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col items-center">
              <button
                onClick={handleSubmit}
                disabled={Object.keys(answers).length !== paper.questions.length}
                className="btn-primary px-8 py-3 text-lg w-full sm:w-auto shadow-glow group"
              >
                Submit and Correct Test
                <CheckCircle className="ml-2 group-hover:scale-110 transition-transform" size={20} />
              </button>
              {Object.keys(answers).length !== paper.questions.length && (
                <p className="mt-3 text-sm text-gray-400">
                  Answer all {paper.questions.length} questions to reveal corrections
                </p>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
