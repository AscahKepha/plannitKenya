export interface EventItem {
  id: string;
  category: string;
  title: string;
  image: string;
  description: string;
  date: string;
}

export const events: EventItem[] = [
  {
    id: 'ev-business-001',
    category: 'business',
    title: 'Nairobi Business Leadership Summit',
    image: 'https://images.unsplash.com/photo-1758519289200-384c7ef2d163?auto=format&fit=crop&q=80&w=1200',
    description: 'A high-level forum for founders, operators, and investors shaping East Africa.',
    date: '2026-10-10T09:00:00+03:00',
  },
  {
    id: 'ev-business-002',
    category: 'business',
    title: 'SME Growth Expo',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200',
    description: 'Discover practical strategies for scaling small and medium enterprises.',
    date: '2026-09-05T08:30:00+03:00',
  },
  {
    id: 'ev-academic-001',
    category: 'academic',
    title: 'University Innovation Bootcamp',
    image: 'https://images.unsplash.com/photo-1665586510498-4d2e5d29e2f4?auto=format&fit=crop&q=80&w=1200',
    description: 'Hands-on sessions for students building impactful ideas and startups.',
    date: '2026-08-15T10:00:00+03:00',
  },
  {
    id: 'ev-academic-002',
    category: 'academic',
    title: 'STEM Educators Conference',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1200',
    description: 'Modern teaching frameworks for science, technology, and mathematics.',
    date: '2026-11-02T09:30:00+03:00',
  },
  {
    id: 'ev-entertainment-001',
    category: 'entertainment',
    title: 'Sunset Sounds Festival',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1200',
    description: 'An open-air celebration of music, culture, and creative performances.',
    date: '2026-09-20T16:00:00+03:00',
  },
  {
    id: 'ev-sports-001',
    category: 'sports',
    title: 'National Club Championship',
    image: 'https://images.unsplash.com/photo-1686947079063-f1e7a7dfc6a9?auto=format&fit=crop&q=80&w=1200',
    description: 'Top clubs compete for seasonal titles in a packed arena experience.',
    date: '2026-08-30T14:00:00+03:00',
  },
  {
    id: 'ev-technology-001',
    category: 'technology',
    title: 'Kenya Tech Builders Meetup',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200',
    description: 'Product engineers and designers share practical lessons from production systems.',
    date: '2026-07-25T18:00:00+03:00',
  },
  {
    id: 'ev-culture-001',
    category: 'culture',
    title: 'Heritage and Arts Showcase',
    image: 'https://images.unsplash.com/photo-1566417898929-52af8d8cdab7?auto=format&fit=crop&q=80&w=1200',
    description: 'Celebrate local heritage through visual arts, dance, and storytelling.',
    date: '2026-12-05T11:00:00+03:00',
  },
  {
    id: 'ev-nonprofit-001',
    category: 'nonprofit',
    title: 'Community Impact Fundraiser',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1200',
    description: 'A mission-driven event supporting grassroots social impact projects.',
    date: '2026-08-02T15:30:00+03:00',
  },
  {
    id: 'ev-faith-events-001',
    category: 'faith-events',
    title: 'Faith and Community Gathering',
    image: 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&q=80&w=1200',
    description: 'A reflective gathering with inspirational talks and community sessions.',
    date: '2026-09-12T09:00:00+03:00',
  },
  {
    id: 'ev-food-festivals-001',
    category: 'food-festivals',
    title: 'City Food and Flavor Week',
    image: 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&q=80&w=1200',
    description: 'Taste curated menus, street cuisine, and chef-led culinary demos.',
    date: '2026-10-01T12:00:00+03:00',
  },
  {
    id: 'ev-fashion-001',
    category: 'fashion',
    title: 'Nairobi Fashion Weekend',
    image: 'https://images.unsplash.com/photo-1511576661531-b34d7da5d0bb?auto=format&fit=crop&q=80&w=1200',
    description: 'A runway experience featuring emerging designers and bold collections.',
    date: '2026-11-14T17:00:00+03:00',
  },
  {
    id: 'ev-public-sector-001',
    category: 'public-sector',
    title: 'County Public Service Forum',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200',
    description: 'Collaborative sessions on governance innovation and service delivery.',
    date: '2026-09-28T08:00:00+03:00',
  },
  {
    id: 'ev-others-001',
    category: 'others',
    title: 'Creators and Community Live Day',
    image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&q=80&w=1200',
    description: 'A mixed-format showcase for creators, communities, and local brands.',
    date: '2026-08-22T13:00:00+03:00',
  },
];
