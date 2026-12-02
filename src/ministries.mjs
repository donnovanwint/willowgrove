// Shared content for the directory, detail pages, homepage and leadership cards.
// Assign a gallery key with a matching manifest to enable its photo section.
export const ministries = [
  { id: 'community-service', title: 'Community Service', leader: 'Stacia Smith', role: 'Community Service Leader', image: '1593113598332-cd288d649433', alt: 'Volunteers sorting food for neighbors', summary: 'Sharing Christ’s love through practical care for our neighbors.', description: 'Serve alongside our church family as we care for people in our community. Bring your compassion and willingness to help, and connect with our leader to learn about current opportunities.' },
  { id: 'ay', title: 'Adventist Youth (AY)', leader: 'Yolanda Wallace', role: 'AY Leader', image: '1523580494863-6f3031224c94', alt: 'Young people gathered together', summary: 'Helping young people grow in faith, friendship, and service.', description: 'A place for young people to explore faith and take part in church life. Connect with our AY leader to learn how to get involved in upcoming gatherings and activities.' },
  { id: 'pathfinders', title: 'Pathfinders', leader: 'Elaine Williams', role: 'Pathfinder Leader', image: '1517486808906-6ca8b3f04846', alt: 'Young people on an outing together', summary: 'Growing in Christ through outdoor activities, service, and leadership.', description: 'Pathfinders helps young people build friendships, develop practical skills, and discover ways to serve. Contact our leader for club information and upcoming activities.' },
  { id: 'womens-ministries', title: 'Women’s Ministries', leader: 'Sis. Jasmin Richardson', role: 'Women’s Ministries Leader', image: '1511632765486-a01980e01a18', alt: 'People spending time together in fellowship', summary: 'Encouraging women through faith, fellowship, and care.', description: 'Find encouragement and community as we grow in Christ together. Connect with our Women’s Ministries leader to learn about opportunities for fellowship and involvement.' },
  { id: 'sabbath-school', title: 'Sabbath School', leader: 'Pamela Brown', role: 'Sabbath School Leader', image: '1541339907198-e08756dedf3f', alt: 'Friends studying together', summary: 'Studying God’s Word and growing together, Saturdays at 9:30 AM.', description: 'Join us Saturdays at 9:30 AM. Bring your Bible and your questions as we study Scripture together. Connect with our leader for class information and Sabbath School details.' },
  { id: 'young-adults', title: 'Young Adult Ministry', leader: 'Pastor Marleena', role: 'Young Adult Ministry Leader', summary: 'Real faith. Real community. A greater purpose.', description: 'A community of young adults seeking to know Jesus, build authentic relationships, and make a difference. From time together outdoors to fellowship at church, there’s room for you to connect and grow with us.', gallery: 'young-adults' },
];
export const leaders = [
  { name: 'Stacia Smith', role: 'Community Service Leader', ministry: 'community-service' },
  { name: 'Elder Lisa Turner', role: 'Church Clerk' },
  ...ministries.slice(1).map(m => ({ name: m.leader, role: m.role, ministry: m.id })),
];
export const photoDescriptions = {
  '5fc70b84-b9c8-42da-a3fe-ee7e75964aa9': ['Young adults playing volleyball on the church lawn', 'Time together outdoors'],
  '7ab7ba7a-5847-4724-b2ee-85e6576aee73': ['Young adults lined up for an outdoor game beside the church', 'Friendship in motion'],
  '9ab7bfa6-f180-42b4-8475-e549d67e7c6d': ['Young Adult Ministry members posing together inside the church', 'Our young adult community'],
  'afb4057f-05ab-4a07-b6fd-2d986c19023a': ['Young adults playing a game outside the church', 'Making memories together'],
  'c771fbb0-2f3a-4148-816f-46143ea00674': ['Young adults at the starting line of an outdoor race', 'A little friendly competition'],
  'img_4943': ['Young Adult Ministry members posing together at an indoor karting venue', 'A day out together'],
  'img_5136': ['A young adult navigating an indoor ropes course', 'Stepping into adventure'],
  'img_5137': ['A young adult balancing on an obstacle in an indoor ropes course', 'Encouraging each other'],
  'img_5144': ['Young Adult Ministry members sharing a meal around a restaurant table', 'Fellowship around the table'],
  'img_5145': ['Young Adult Ministry members smiling for a group selfie', 'Together as a church family'],
  'img_9754': ['Three young adults standing beneath a flowering tree', 'Growing in friendship'],
};
