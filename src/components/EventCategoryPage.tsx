import React from 'react';
import { Link, useParams } from 'react-router-dom';
import EventCard from './EventCard';
import { events } from '../data/events';

interface EventCategoryPageProps {
  onBookNow: (eventId: string) => void;
}

function getCategoryTitle(category: string): string {
  return category
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function EventCategoryPage({ onBookNow }: EventCategoryPageProps) {
  const { category = '' } = useParams<{ category: string }>();
  const normalizedCategory = category.toLowerCase();
  const categoryTitle = getCategoryTitle(normalizedCategory);

  const filteredEvents = events
    .filter((event) => event.category === normalizedCategory)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <section className="min-h-screen bg-[#F8F9FA] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10">
          <Link
            to="/#explore"
            className="inline-flex items-center text-sm font-semibold text-[#0D5C4D] hover:text-[#0A473B]"
          >
            Back to Explore
          </Link>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-[#1A2B27] md:text-5xl">
            {categoryTitle} Events
          </h1>
          <p className="mt-3 max-w-2xl text-base text-gray-600">
            Browse upcoming events in this category and reserve your slot in seconds.
          </p>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-lg font-semibold text-[#1A2B27]">No events found for this category yet.</p>
            <p className="mt-2 text-sm text-gray-600">Check back soon for new listings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                id={event.id}
                title={event.title}
                image={event.image}
                description={event.description}
                date={event.date}
                onBookNow={onBookNow}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
