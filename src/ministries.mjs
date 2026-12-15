// Shared content for the directory, detail pages, homepage and leadership cards.
// Assign a gallery key with a matching manifest to enable its photo section.
export const ministries = [
  { id: 'community-service', title: 'Community Service', leader: 'Stacia Smith', role: 'Community Service Leader', summary: 'Sharing Christ’s love through practical care for our neighbors.', description: 'Serve alongside our church family as we care for people in our community. Bring your compassion and willingness to help, and connect with our leader to learn about current opportunities.', gallery: 'community-service' },
  { id: 'ay', title: 'Adventist Youth (AY)', leader: 'Yolanda Wallace', role: 'AY Leader', summary: 'Helping young people grow in faith, friendship, and service.', description: 'A place for young people to explore faith and take part in church life. Connect with our AY leader to learn how to get involved in upcoming gatherings and activities.' },
  { id: 'pathfinders', title: 'Pathfinders', leader: 'Elaine Williams', role: 'Pathfinder Leader', summary: 'Growing in Christ through outdoor activities, service, and leadership.', description: 'Pathfinders helps young people build friendships, develop practical skills, and discover ways to serve. Contact our leader for club information and upcoming activities.', gallery: 'pathfinders' },
  { id: 'womens-ministries', title: 'Women’s Ministries', leader: 'Sis. Jasmin Richardson', role: 'Women’s Ministries Leader', summary: 'Encouraging women through faith, fellowship, and care.', description: 'Find encouragement and community as we grow in Christ together. Connect with our Women’s Ministries leader to learn about opportunities for fellowship and involvement.', gallery: 'womens-ministries' },
  { id: 'sabbath-school', title: 'Sabbath School', leader: 'Pamela Brown', role: 'Sabbath School Leader', summary: 'Studying God’s Word and growing together, Saturdays at 9:30 AM.', description: 'Join us Saturdays at 9:30 AM. Bring your Bible and your questions as we study Scripture together. Connect with our leader for class information and Sabbath School details.', gallery: 'sabbath-school' },
  { id: 'young-adults', title: 'Young Adult Ministry', leader: 'Pastor Marleena', role: 'Young Adult Ministry Leader', summary: 'Real faith. Real community. A greater purpose.', description: 'A community of young adults seeking to know Jesus, build authentic relationships, and make a difference. From time together outdoors to fellowship at church, there’s room for you to connect and grow with us.', gallery: 'young-adults' },
];
export const leaders = [
  { name: 'Stacia Smith', role: 'Community Service Leader', ministry: 'community-service' },
  { name: 'Elder Lisa Turner', role: 'Church Clerk' },
  ...ministries.slice(1).map(m => ({ name: m.leader, role: m.role, ministry: m.id })),
];
export const photoDescriptions = {
  'community-service-01-service-team-on-steps': ['Community Services team members in navy uniforms and other church members gather on the front steps of the church', ''],
  'church-life-01-pulpit': ['A church member smiles while speaking at a glass pulpit beside a bouquet of flowers in the sanctuary', ''],
  'pathfinders-08-march-in-ponchos': ['A Pathfinder leader in uniform walks with young Pathfinders in blue rain ponchos behind the Hummingbirds Pathfinder Club banner', ''],
  'pathfinders-09-conference-banner': ['A Pathfinder in a blue beret and honor sash holds an Allegheny East Conference banner as Pathfinder clubs gather behind her', ''],
  'pathfinders-10-evening-gathering': ['A large crowd gathers at dusk in front of a brightly lit outdoor stage', ''],
  'womens-ministries-01-game-in-the-park': ['Three women play a colorful board game together under a canopy at a park gathering', ''],
  'sabbath-school-01-volcano-experiment': ['Three young people reach toward a model volcano releasing mist during a hands-on Sabbath School lesson', ''],
  'sabbath-school-02-gathered-around-volcano': ['Four young people lean in around a model volcano with glowing red lava veins and rising mist', ''],
  'pathfinders-01-group-on-steps': ['Pathfinder families and leaders in matching blue “Speak, Lord!” shirts gathered on the church steps', 'The Willow Grove Pathfinder family'],
  'pathfinders-02-standing-in-worship': ['Pathfinders in uniform standing in the pews during a service, with a Master Guide in the foreground', 'Standing together in worship'],
  'pathfinders-03-master-guide-and-pathfinders': ['A Master Guide wearing a sash of honor patches stands beside Pathfinders during a service', 'Leaders who serve with honor'],
  'pathfinders-04-captain-at-microphone': ['A Pathfinder captain speaks at the microphone beneath the Willow Grove Chieftains banner', 'Learning to lead'],
  'pathfinders-05-pathfinder-with-red-cord': ['A young Pathfinder holds a red cord while speaking at the microphone in front of lit candles', 'Courage to share'],
  'pathfinders-06-guide-at-microphone': ['A Pathfinder guide speaks at the microphone as two leaders stand beside the candle display', 'Voices of the next generation'],
  'pathfinders-07-sash-ceremony': ['Pathfinder leaders pinning a sash on a Pathfinder during a candlelit ceremony', 'A moment to remember'],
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
