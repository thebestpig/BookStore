import React, { useState, useEffect } from 'react';

interface Comment {
  id: number;
  author: string;
  text: string;
  notify: boolean;
  date: string;
}

interface CommentFormProps {
  book: any;
  onClose: () => void;
}

const CommentForm: React.FC<CommentFormProps> = ({ book, onClose }) => {
  const [author, setAuthor] = useState<string>('');
  const [commentText, setCommentText] = useState<string>('');
  const [notify, setNotify] = useState<boolean>(false);
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = () => {
    const savedComments = localStorage.getItem(`comments_${book.id}`);
    if (savedComments) {
      setComments(JSON.parse(savedComments));
    } else {
      const mockComments: Comment[] = [
        {
          id: 1,
          author: 'Анна Иванова',
          text: `Отличная книга "${book.title}"! Очень рекомендую к прочтению.`,
          notify: true,
          date: new Date('2026-01-15T10:30:00').toLocaleString(),
        },
        {
          id: 2,
          author: 'Петр Сидоров',
          text: 'Интересное произведение, особенно понравился стиль автора.',
          notify: false,
          date: new Date('2026-01-16T14:20:00').toLocaleString(),
        },
      ];
      setComments(mockComments);
    }
  };

  const saveComments = (updatedComments: Comment[]) => {
    localStorage.setItem(`comments_${book.id}`, JSON.stringify(updatedComments));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!author.trim() || !commentText.trim()) {
      alert('Пожалуйста, заполните имя и текст комментария');
      return;
    }

    const newComment: Comment = {
      id: Date.now(),
      author: author.trim(),
      text: commentText.trim(),
      notify: notify,
      date: new Date().toLocaleString(),
    };

    const updatedComments = [newComment, ...comments];
    setComments(updatedComments);
    saveComments(updatedComments);

    setAuthor('');
    setCommentText('');
    setNotify(false);

    if (notify) {
      alert('✓ Вы получите уведомление о новых комментариях к этой книге');
    }
  };

  const handleClear = () => {
    setAuthor('');
    setCommentText('');
    setNotify(false);
  };

  return (
    <div className="comment-modal">
      <div className="comment-modal-content">
        <div className="comment-modal-header">
          <h2> Обсуждение книги: {book.title}</h2>
          <button className="close-button" onClick={onClose}>✕</button>
        </div>
        
        <div className="comment-modal-body">
          <form onSubmit={handleSubmit} className="comment-form">
            <div className="form-group">
              <label>Ваше имя: <span className="required">*</span></label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Введите ваше имя"
              />
            </div>

            <div className="form-group">
              <label>Комментарий: <span className="required">*</span></label>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Поделитесь вашим мнением о книге..."
                rows={4}
              />
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={notify}
                  onChange={(e) => setNotify(e.target.checked)}
                />
                <span> Уведомлять о новых комментариях</span>
              </label>
            </div>

            <div className="button-group">
              <button type="submit" className="submit-button">
                 Опубликовать
              </button>
              <button type="button" onClick={handleClear} className="clear-button">
                 Очистить форму
              </button>
            </div>
          </form>

          <div className="comments-section">
            <h3> Комментарии читателей ({comments.length})</h3>
            {comments.length === 0 ? (
              <p className="empty-message">Пока нет комментариев. Будьте первым!</p>
            ) : (
              <div className="comments-list">
                {comments.map((comment) => (
                  <div key={comment.id} className="comment-card">
                    <div className="comment-header">
                      <strong className="author-name">{comment.author}</strong>
                      <span className="date">{comment.date}</span>
                      {comment.notify && (
                        <span className="notify-badge"> Уведомления включены</span>
                      )}
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentForm;