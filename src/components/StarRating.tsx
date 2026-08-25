import React from 'react';

interface Props {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
}

const StarRating: React.FC<Props> = ({ value, onChange, size = 18 }) => {
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          className={`star ${star <= value ? 'filled' : ''} ${onChange ? 'interactive' : ''}`}
          style={{ fontSize: size }}
          onClick={() => onChange?.(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

export default StarRating;
