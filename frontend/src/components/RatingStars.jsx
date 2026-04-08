import { Star } from "lucide-react";

function RatingStars({ value = 0, count, compact = false }) {
  return (
    <div className={`flex items-center gap-1 ${compact ? "text-xs" : "text-sm"}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={compact ? 12 : 16}
          className={star <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-stone-300"}
        />
      ))}
      <span className="ml-1 text-stone-500">
        {value?.toFixed?.(1) || Number(value || 0).toFixed(1)}
        {typeof count === "number" ? ` (${count})` : ""}
      </span>
    </div>
  );
}

export default RatingStars;
