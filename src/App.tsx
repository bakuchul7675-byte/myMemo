import React, { useState, useEffect, useMemo, MouseEvent } from 'react';
import { 
  Plus, 
  Search, 
  Tag as TagIcon, 
  Trash2, 
  X, 
  Hash, 
  StickyNote,
  Clock,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

// --- Storage Key ---
const STORAGE_KEY = "mymemo.notes";

// --- Seed Data ---
const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜드 아이덴티티를 유지하며 새로운 디자인 시스템을 적용하는 방법에 대한 가이드라인입니다.",
    tags: ["디자인", "가이드"],
    updatedAt: "2024-04-20T10:00:00Z"
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 사피엔스\n2. 클린 코드\n3. 생각에 관한 생각\n올해 안에 모두 독파하기!",
    tags: ["독서", "자기개발"],
    updatedAt: "2024-04-21T14:30:00Z"
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "AI를 활용한 개인 비서 서비스. 일정을 관리하고 개인화된 추천을 제공하는 모델 설계.",
    tags: ["업무", "개발"],
    updatedAt: "2024-04-22T09:15:00Z"
  }
];

export default function App() {
  // --- States ---
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_NOTES;
      }
    }
    return INITIAL_NOTES;
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // --- Form States (within Modal) ---
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    tags: ""
  });

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  // --- Computed ---
  const allTags = useMemo(() => {
    const tagsMap = new Map<string, number>();
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagsMap.set(tag, (tagsMap.get(tag) || 0) + 1);
      });
    });
    return Array.from(tagsMap.entries()).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    let result = notes;

    if (selectedTag) {
      result = result.filter(note => note.tags.includes(selectedTag));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(note => 
        note.title.toLowerCase().includes(q) || 
        note.body.toLowerCase().includes(q) ||
        note.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    return [...result].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, selectedTag, searchQuery]);

  // --- Actions ---
  const openNewNoteModal = () => {
    setEditingNote(null);
    setFormData({ title: "", body: "", tags: "" });
    setIsModalOpen(true);
  };

  const openEditNoteModal = (note: Note) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      body: note.body,
      tags: note.tags.join(", ")
    });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.title.trim()) return;

    const processedTags = formData.tags
      .split(",")
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const now = new Date().toISOString();

    if (editingNote) {
      setNotes(prev => prev.map(n => 
        n.id === editingNote.id 
          ? { ...n, title: formData.title, body: formData.body, tags: processedTags, updatedAt: now } 
          : n
      ));
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: formData.title,
        body: formData.body,
        tags: processedTags,
        updatedAt: now
      };
      setNotes(prev => [newNote, ...prev]);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (e: MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm("정말 이 메모를 삭제하시겠습니까?")) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  // --- Rendering Helpers ---
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1D1D1F] font-sans selection:bg-[#E5E5E5]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FDFCFB]/80 backdrop-blur-md border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1D1D1F] flex items-center justify-center">
              <StickyNote className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight hidden sm:block">MyMemo</h1>
          </div>

          <div className="flex-1 max-w-xl relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B]" />
            <input 
              type="text" 
              placeholder="메모 제목, 내용, 태그 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 bg-[#F2F2F7] border-none rounded-full text-sm focus:ring-2 focus:ring-[#1D1D1F] transition-all"
            />
          </div>

          <button 
            onClick={openNewNoteModal}
            className="flex items-center gap-1 bg-[#1D1D1F] text-white px-4 h-10 rounded-full text-sm font-medium hover:bg-[#323235] active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
          <nav className="space-y-6">
            <div>
              <h2 className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-3 px-2">필터</h2>
              <button 
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${!selectedTag ? 'bg-[#F2F2F7] font-medium' : 'hover:bg-[#F2F2F7] text-[#86868B]'}`}
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  <span>전체 메모</span>
                </div>
                <span className="text-xs opacity-50">{notes.length}</span>
              </button>
            </div>

            {allTags.length > 0 && (
              <div>
                <h2 className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-3 px-2">태그</h2>
                <div className="flex flex-wrap md:flex-col gap-1">
                  {allTags.map(([tag, count]) => (
                    <button 
                      key={tag}
                      onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                      className={`flex md:flex-row flex-row items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${selectedTag === tag ? 'bg-[#F2F2F7] font-medium text-[#1D1D1F]' : 'hover:bg-[#F2F2F7] text-[#86868B]'}`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <Hash className="w-3.5 h-3.5 opacity-50 shrink-0" />
                        <span className="truncate">{tag}</span>
                      </div>
                      <span className="text-xs opacity-50 shrink-0 ml-2">{count}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {filteredNotes.length === 0 ? (
            <div className="h-[60vh] flex flex-col items-center justify-center text-[#86868B] space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#F2F2F7] flex items-center justify-center">
                <Search className="w-8 h-8 opacity-20" />
              </div>
              <p className="text-sm font-medium">검색 결과가 없습니다.</p>
              {searchQuery || selectedTag ? (
                <button 
                  onClick={() => { setSearchQuery(""); setSelectedTag(null); }}
                  className="text-xs text-[#1D1D1F] border-b border-[#1D1D1F] pb-0.5"
                >
                  필터 초기화
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => openEditNoteModal(note)}
                    className="group relative bg-white border border-[#EBEBEB] rounded-2xl p-6 hover:border-[#1D1D1F]/20 hover:shadow-[0_12px_24px_-10px_rgba(0,0,0,0.08)] transition-all cursor-pointer flex flex-col h-full"
                  >
                    <button 
                      onClick={(e) => handleDelete(e, note.id)}
                      className="absolute top-4 right-4 p-2 rounded-full bg-white border border-[#EBEBEB] text-[#FF3B30] md:opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#FFF2F1] shadow-sm z-10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex-1">
                      <h3 className="font-semibold text-lg leading-tight mb-2 pr-8">{note.title}</h3>
                      <p className="text-[#86868B] text-sm leading-relaxed line-clamp-3 mb-4 whitespace-pre-wrap">
                        {note.body}
                      </p>
                    </div>

                    <div className="mt-auto pt-4 border-t border-[#F2F2F7]">
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {note.tags.map(tag => (
                          <span key={tag} className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-[#F2F2F7] text-[#1D1D1F] rounded-md text-[11px] font-medium leading-none">
                            <Hash className="w-2.5 h-2.5 opacity-40" />
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#86868B] font-medium uppercase tracking-wider">
                        <Clock className="w-3 h-3" />
                        {formatDate(note.updatedAt)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            />
            
            <motion.div
              layoutId="modal"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2F2F7]">
                <h2 className="font-bold text-lg">{editingNote ? "메모 수정" : "새 메모 작성"}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-[#F2F2F7] rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-[#86868B]" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-1.5 px-1">제목</label>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="제목을 입력하세요"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full text-xl font-bold bg-transparent border-none p-0 focus:ring-0 placeholder:text-[#D1D1D6]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-1.5 px-1">메모 내용</label>
                  <textarea 
                    placeholder="생각을 기록하세요..."
                    value={formData.body}
                    onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                    className="w-full min-h-[160px] text-base bg-transparent border-none p-0 focus:ring-0 resize-none placeholder:text-[#D1D1D6] leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#86868B] uppercase tracking-wider mb-1.5 px-1 flex items-center gap-1.5">
                    <TagIcon className="w-3 h-3" />
                    태그 (쉼표로 구분)
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B]" />
                    <input 
                      type="text" 
                      placeholder="예: 업무, 디자인, 중요한"
                      value={formData.tags}
                      onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                      className="w-full h-11 pl-10 pr-4 bg-[#F2F2F7] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#1D1D1F] transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#F9F9F9] flex justify-end gap-3">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#EBEBEB] transition-colors"
                >
                  취소
                </button>
                <button 
                  onClick={handleSave}
                  disabled={!formData.title.trim()}
                  className="px-6 py-2.5 bg-[#1D1D1F] text-white rounded-xl text-sm font-semibold hover:bg-[#323235] disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
                >
                  {editingNote ? "업데이트" : "저장하기"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
