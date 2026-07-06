import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2 } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { useComments } from '@/hooks/useComments';
import { useAuth } from '@/contexts/AuthContext';
import { formatRelativeTime } from '@/lib/utils';

export function CommentThread({ taskId }: { taskId: string }) {
  const { comments, addComment, deleteComment } = useComments(taskId);
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await addComment(text.trim());
      setText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {comments.length === 0 && <p className="py-4 text-center text-sm text-slate-500">No comments yet. Start the conversation.</p>}
          {comments.map((comment) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="group flex gap-3"
            >
              <Avatar name={comment.author?.username ?? 'User'} src={comment.author?.avatar_url} size="sm" />
              <div className="min-w-0 flex-1 rounded-xl bg-white/5 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">{comment.author?.username}</span>
                  <span className="text-[10px] text-slate-500">{formatRelativeTime(comment.created_at)}</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-300">{comment.content}</p>
              </div>
              {comment.user_id === user?.id && (
                <button
                  onClick={() => deleteComment(comment.id)}
                  className="self-start text-slate-600 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder="Write a comment..."
          className="flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
        />
        <Button size="icon" onClick={submit} loading={sending} disabled={!text.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
