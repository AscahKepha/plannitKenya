import React from 'react';

export interface EventCardProps {
  id: string;
  title: string;
  image: string;
  description: string;
  date: string;
  onBookNow: (eventId: string) => void;
}

export default function EventCard({
  id,
  title,
  image,
  description,
  date,
  onBookNow,
}: EventCardProps) {
  const formattedDate = new Date(date).toLocaleString('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md">
      <img src={image} alt={title} className="h-52 w-full object-cover" />
      <div className="p-6">
        <h3 className="text-xl font-bold text-[#1A2B27]">{title}</h3>
        <p className="mt-2 text-sm font-semibold text-[#0D5C4D]">{formattedDate}</p>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">{description}</p>

        <button
          type="button"
          onClick={() => onBookNow(id)}
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-[#E06B00]"
        >
          Book Now
        </button>
      </div>
    </article>
  );
}
