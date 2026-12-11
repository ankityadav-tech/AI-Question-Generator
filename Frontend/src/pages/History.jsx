import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { serverUrl } from '../App';
import { AnimatePresence, motion } from 'motion/react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { GiHamburgerMenu } from 'react-icons/gi';
import FinalResult from '../components/FinalResult';

function History() {
  const { userData } = useSelector((state) => state.user);
  const credits = userData?.credits ?? 0;
  const navigate = useNavigate();

  const [topics, setTopics] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState(null)

  useEffect(() => {
    const myNotes = async () => {
      try {
        const res = await axios.get(
          serverUrl + '/api/notes/getnotes',
          { withCredentials: true }
        );

        console.log(res.data);
        setTopics(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error(
          'Get Notes Error:',
          error.response?.data || error.message
        );
      }
    };

    myNotes();
  }, []);

  const openNotes = async (noteId) => {
    setLoading(true);

    setActiveNoteId(noteId)

    try {
      const res = await axios.get(
        serverUrl + `/api/notes/${noteId}`,
        { withCredentials: true }
      );

      setSelectedNote(res.data.content);
    } catch (error) {
      console.error(
        'Open Notes Error:',
        error.response?.data || error.message
      );
      setSelectedNote(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 1024);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 px-6 py-8">
      <motion.header
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-10 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 px-8 py-6 items-center flex justify-between md:items-center gap-4 flex-wrap shadow-[0_20px_45px_rgba(0,0,0,0.6)]"
      >
        <div onClick={() => navigate('/')} className="cursor-pointer">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
            ExamNotes AI
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            AI-powered exam-oriented notes & revision
          </p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          {!isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-white text-2xl p-2"
            >
              <GiHamburgerMenu />
            </button>
          )}

          <button
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm"
            onClick={() => navigate('/pricing')}
          >
            <span className="text-xl">💎</span>
            <span>{credits}</span>

            <motion.span
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.97 }}
              className="ml-2 h-5 w-5 flex items-center justify-center rounded-full bg-white text-black text-xs font-bold"
            >
              ➕
            </motion.span>
          </button>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              />

              <motion.aside
                initial={{ x: -320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -320, opacity: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 30,
                }}
                className="fixed top-0 left-0 z-50 w-80 max-w-[85vw] h-screen lg:static lg:col-span-1 lg:w-auto lg:max-w-none lg:h-[75vh] lg:rounded-3xl lg:block bg-black/90 lg:bg-black/80 backdrop-blur-xl border border-white/10 shadow-[0_20px_45px_rgba(0,0,0,0.6)] p-6 overflow-y-auto"
              >
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="text-white text-base mb-6 px-3 py-2 rounded-lg hover:bg-white/10 lg:hidden"
                >
                  ⬅️ Back
                </button>

                <div className="mb-4 space-y-1">
                  <button
                    onClick={() => navigate('/notes')}
                    className="w-full px-3 py-2 rounded-lg text-sm text-gray-200 bg-white/10 hover:bg-white/20"
                  >
                    ➕ New Notes
                  </button>

                  <hr className="border-white/10 mb-4" />

                  <h2 className="mb-4 text-lg font-bold bg-gradient-to-r from-white via-gray-300 to-white bg-clip-text text-transparent">
                    📚 Your Notes
                  </h2>

                  {topics.length === 0 && (
                    <p className="text-sm text-gray-400"></p>
                  )}

                  <ul className="space-y-3">
                    {topics.slice(0, 8).map((t, i) => (
                      <li
                        onClick={() => openNotes(t._id)}
                        key={t._id || i}
                        className={`cursor-pointer rounded-xl p-3 bg-white/5 border border-white/10 hover:bg-white/10


                        ${activeNoteId === t._id
                            ? "bg-white/5 border-indigo-400 shadow-[0_0_0_1px_rgba(99,102,241,0.6)]"
                            : "bg-white/5 border-white/10 hover:bg-white/10"
                          }
                        `}>




                        <p className="text-sm font-semibold text-white">
                          {t.topic}
                        </p>

                        <div className="flex flex-wrap gap-2 mt-2 text-xs">
                          {t.classLevel && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                              ClassLevel: {t.classLevel}
                            </span>
                          )}

                          {t.examType && (
                            <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                              {t.examType}
                            </span>
                          )}
                        </div>

                        <div className="flex gap-3 mt-2 text-xs text-gray-300">
                          {t.revisionMode && <span>📕 Revision</span>}
                          {t.includeDiagram && <span>📊 Diagram</span>}
                          {t.includeChart && <span>📈 Chart</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-3 rounded-2xl bg-white shadow-[0_15px_40px_rgba(0,0,0,0.15)] p-6 min-h-[75vh]"
        >
          {loading && (
            <p className="text-center text-gray-500">
              Loading notes
            </p>
          )}

          {!loading && !selectedNote && (
            <div className="h-full flex items-center justify-center text-gray-400">
              Select a topic from the Sidebar
            </div>
          )}

          {!loading && selectedNote && (
            <FinalResult result={selectedNote} />
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default History;