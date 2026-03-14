import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, orderBy } from 'firebase/firestore';
import toast from 'react-hot-toast';
import {
  Plus, FileText, BookOpen, Trash2, Eye, Loader2,
  Brain, BarChart3, Clock, ChevronRight, Trophy
} from 'lucide-react';

const diffBadge = (d) => {
  const map = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };
  return <span className={map[d] || 'badge'}>{d}</span>;
};

const formatDate = (isoOrTs) => {
  if (!isoOrTs) return '';
  const d = isoOrTs.toDate ? isoOrTs.toDate() : new Date(isoOrTs);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function Dashboard() {
  const { user } = useAuth();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (user) loadPapers();
  }, [user]);

  const loadPapers = async () => {
    try {
      const q = query(
        collection(db, 'testPapers'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
      setPapers(docs);
    } catch (err) {
      if (err.message.includes('requires an index')) {
        console.warn('Firestore index required for ordering. Falling back to unsorted fetch.');
        const fbq = query(collection(db, 'testPapers'), where('userId', '==', user.uid));
        const fbSnapshot = await getDocs(fbq);
        const fbDocs = fbSnapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
        fbDocs.sort((a, b) => b.createdAt?.toMillis?.() - a.createdAt?.toMillis?.());
        setPapers(fbDocs);
      } else {
        toast.error('Failed to load test papers');
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this test paper? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'testPapers', id));
      setPapers(p => p.filter(x => x._id !== id));
      toast.success('Test paper deleted');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  const subjects = [...new Set(papers.map(p => p.subject))];
  const totalQuestions = papers.reduce((acc, p) => acc + (p.numQuestions || 0), 0);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
              <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Here's an overview of your test generation activity.</p>
          </div>
          <Link to="/create" className="btn-primary shadow-glow flex-shrink-0">
            <Plus size={18} /> New Test
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Tests Created', value: papers.length, icon: FileText, color: 'text-brand-500', bg: 'bg-brand-50 dark:bg-brand-900/30' },
            { label: 'Subjects', value: subjects.length, icon: BookOpen, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/30' },
            { label: 'Total Questions', value: totalQuestions, icon: Brain, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/30' },
            { label: 'Mock Streak', value: 3, icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/30' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-5 hover:-translate-y-0.5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
                <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
                  <Icon size={18} className={color} />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">{value}</div>
            </div>
          ))}
        </div>

        {/* Test Papers */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Generated Tests</h2>
            <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">{papers.length} total</span>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex items-center gap-4">
                  <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-4 w-1/3 rounded" />
                    <div className="skeleton h-3 w-1/4 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : papers.length === 0 ? (
            <div className="py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                <Brain size={28} className="text-gray-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">No tests yet</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
                Create your first AI-generated test in seconds.
              </p>
              <Link to="/create" className="btn-primary">
                <Plus size={16} /> Generate your first test
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {papers.map((paper) => (
                <div key={paper._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors duration-150 group">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <FileText size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{paper.title}</p>
                      {diffBadge(paper.difficulty)}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                      <span>{paper.subject}</span>
                      <span>·</span>
                      <span>{paper.numQuestions} questions</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {formatDate(paper.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Link
                      to={`/papers/${paper._id}`}
                      className="p-2 rounded-lg text-gray-500 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
                      title="View test"
                    >
                      <Eye size={16} />
                    </Link>
                    <button
                      onClick={() => handleDelete(paper._id)}
                      disabled={deletingId === paper._id}
                      className="p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Delete test"
                    >
                      {deletingId === paper._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    </button>
                    <Link to={`/papers/${paper._id}`} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
