import { FiStar } from 'react-icons/fi';

const StarRating = ({ rating = 0, maxRating = 5, size = 'sm', showValue = false }) => {
  const sizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxRating }, (_, i) => (
        <FiStar
          key={i}
          className={`${sizes[size]} ${
            i < Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
          }`}
        />
      ))}
      {showValue && (
        <span className="text-sm text-gray-600 ml-1">({rating.toFixed(1)})</span>
      )}
    </div>
  );
};

export default StarRating;
