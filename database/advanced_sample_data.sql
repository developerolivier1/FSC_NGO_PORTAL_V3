-- ============================================================
-- Sample Data for FSC NGO Portal V3
-- Run AFTER advanced_schema.sql
-- ============================================================

USE fsc_ngo_portal_v3;

-- ============================================================
-- ADDITIONAL USERS
-- ============================================================
INSERT INTO users (name, email, password, role, phone, address, bio, is_active, is_verified) VALUES 
('John Editor', 'editor@fscngo.org', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'editor', '+1234567891', '456 Editor St, City, Country', 'Content Editor and Writer', 1, 1),
('Jane User', 'jane@example.com', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'user', '+1234567892', '789 User Ave, City, Country', 'Community member and volunteer', 1, 1),
('Bob Smith', 'bob@example.com', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'user', '+1234567893', '321 Bob Lane, City, Country', 'Regular donor and supporter', 1, 1),
('Alice Williams', 'alice@example.com', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'user', '+1234567894', '555 Alice Rd, City, Country', 'Active volunteer', 1, 1),
('Charlie Brown', 'charlie@example.com', '$2a$10$H53gCL75kuJSeVcKytPffudTwAKhdgfNpci0ywYredCRypoQ/OKZa', 'user', '+1234567895', '777 Charlie Blvd, City, Country', 'Program participant', 1, 1);

-- ============================================================
-- ADDITIONAL CATEGORIES
-- ============================================================
INSERT INTO categories (name, slug, description, icon, sort_order, is_active) VALUES 
('Education', 'education', 'Education programs and initiatives', 'bi-book', 8, 1),
('Healthcare', 'healthcare', 'Health and medical programs', 'bi-heart-pulse', 9, 1),
('Environment', 'environment', 'Environmental conservation', 'bi-tree', 10, 1),
('Women & Children', 'women-children', 'Women and children support', 'bi-people', 11, 1),
('Emergency Relief', 'emergency-relief', 'Emergency response programs', 'bi-exclamation-triangle', 12, 1),
('Research', 'research', 'Research and studies', 'bi-graph-up', 13, 1),
('Fundraising', 'fundraising', 'Fundraising campaigns', 'bi-cash-coin', 14, 1),
('Volunteer', 'volunteer-opportunities', 'Volunteer opportunities', 'bi-hand-thumbs-up', 15, 1);

-- ============================================================
-- ARTICLES WITH TAGS
-- ============================================================
INSERT INTO articles (title, slug, content, excerpt, image, category_id, user_id, status, is_featured, views, published_at) VALUES 
('Empowering Rural Communities Through Education', 'empowering-rural-communities', 
'<h2>Transforming Lives Through Learning</h2><p>Education is the cornerstone of development. Our NGO has been working tirelessly to bring quality education to rural communities that have been historically underserved.</p><p>Through our flagship education program, we have established 15 community learning centers across three districts. These centers provide both formal and informal education to children and adults alike.</p><h3>Key Achievements</h3><ul><li>2,500+ children enrolled in our programs</li><li>85% of students showing improved literacy</li><li>120 teachers trained in modern methodologies</li><li>10 schools constructed or renovated</li></ul><p>We believe that education is not just about reading and writing - it is about empowering individuals to take control of their own futures.</p>',
'Education transforms lives. Our programs have brought learning to thousands of rural children.', 
'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800', 1, 1, 'published', 1, 1245, NOW()),

('Clean Water Initiative Reaches 10,000 Families', 'clean-water-initiative',
'<h2>Bringing Safe Drinking Water to Communities</h2><p>Access to clean water is a fundamental human right, yet millions lack this basic necessity. Our clean water initiative has made significant strides in addressing this critical issue.</p><p>Through the installation of boreholes, water purification systems, and rainwater harvesting structures, we have provided safe drinking water to over 10,000 families.</p><h3>Project Impact</h3><p>The program has reduced waterborne diseases by 65% in target communities and decreased the time women and children spend collecting water by an average of 2 hours per day.</p>',
'Safe water changes everything. Our initiative has transformed health and livelihoods.',
'https://images.unsplash.com/photo-1541976844346-718b7d28c590?w=800', 3, 1, 'published', 1, 892, NOW()),

('Annual Fundraising Gala Raises $500,000', 'annual-fundraising-gala',
'<h2>A Night of Generosity and Hope</h2><p>Our annual fundraising gala was a tremendous success, raising over $500,000 for our programs. The event brought together donors, partners, and community members who share our vision of a better world.</p><p>Guests enjoyed an evening of inspiring stories, live music, and delicious cuisine while learning about the impact of our work.</p>',
'Community comes together to support life-changing programs.',
'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', 7, 1, 'published', 0, 567, NOW()),

('Youth Volunteer Program Celebrates 5 Years', 'youth-volunteer-program',
'<h2>Building Tomorrow''s Leaders Today</h2><p>Our youth volunteer program marks its 5th anniversary this month, celebrating half a decade of inspiring young people to make a difference in their communities.</p><p>Over 500 youth volunteers have participated in various projects, contributing over 25,000 hours of service to causes ranging from environmental conservation to elderly care.</p>',
'Young volunteers leading the way to a brighter future.',
'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800', 8, 2, 'published', 0, 423, NOW()),

('Healthcare Camp Provides Free Services to 2,000', 'healthcare-camp',
'<h2>Bringing Healthcare to Underserved Areas</h2><p>A comprehensive healthcare camp was organized in a remote village, providing free medical checkups, medicines, and health education to over 2,000 residents.</p><p>The camp featured general physicians, pediatricians, gynecologists, and dentists who volunteered their time and expertise.</p>',
'Free healthcare services reach remote communities in need.',
'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800', 2, 1, 'published', 1, 789, NOW()),

('Success Story: Maria''s Journey from Student to Teacher', 'maria-success-story',
'<h2>Transforming Dreams into Reality</h2><p>Maria, a former student of our education program, has completed her teaching degree and returned to her community as a qualified teacher. Her journey is a testament to the power of education.</p><p>Now 24, Maria teaches at the same learning center where she first discovered her love for learning. She mentors 30 students, inspiring them to dream big.</p>',
'A former student becomes a teacher, giving back to her community.',
'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=800', 4, 2, 'published', 1, 1123, NOW()),

('Climate Action: Tree Planting Campaign Launches', 'climate-action-tree-planting',
'<h2>Building a Greener Future</h2><p>Our new climate action initiative aims to plant 100,000 trees over the next two years. The campaign brings together volunteers, local governments, and corporate partners in a unified effort against climate change.</p><p>Trees provide numerous environmental benefits including carbon sequestration, soil conservation, and habitat creation.</p>',
'Community unites to combat climate change through massive tree planting.',
'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800', 3, 1, 'published', 0, 345, NOW()),

('Emergency Relief: Responding to Flood Victims', 'emergency-relief-flood',
'<h2>Rapid Response to Natural Disaster</h2><p>When devastating floods struck the eastern region, our emergency response team was quickly deployed to provide relief to affected families.</p><p>Emergency supplies including food, clean water, medicine, and temporary shelter were distributed to over 1,500 families within the first week.</p>',
'Quick action saves lives during natural disasters.',
'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800', 5, 1, 'published', 1, 678, NOW());

-- Add tags to articles
INSERT INTO article_tags (article_id, tag_id) VALUES 
(1, 1), (1, 5), (1, 6),
(2, 3), (2, 6),
(3, 1), (3, 7),
(4, 1), (4, 8),
(5, 1), (5, 6),
(6, 1), (6, 4),
(7, 3), (7, 7),
(8, 2), (8, 5);

-- ============================================================
-- PROGRAMS
-- ============================================================
INSERT INTO programs (title, slug, description, full_description, image, category_id, user_id, goal_amount, raised_amount, donor_count, status, start_date, end_date, location, target_beneficiaries, current_beneficiaries) VALUES 
('Education for All', 'education-for-all',
'Providing quality education to children in rural areas',
'<h3>Program Overview</h3><p>Our Education for All program aims to ensure every child has access to quality education regardless of their socioeconomic background.</p><h3>What We Do</h3><ul><li>Establish community learning centers</li><li>Provide school supplies and materials</li><li>Train teachers in modern methodologies</li><li>Offer scholarship programs</li></ul><h3>Your Support Matters</h3><p>Every donation helps us reach more children with life-changing education.</p>',
'https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=800', 1, 1, 100000.00, 67500.00, 234, 'active', '2025-01-01', '2025-12-31', 'Rural Districts A, B, C', 2500, 1875),

('Clean Water Project', 'clean-water-project',
'Bringing safe drinking water to communities in need',
'<h3>Program Overview</h3><p>This program focuses on providing sustainable clean water solutions to rural communities facing water scarcity and contamination.</p><h3>Activities</h3><ul><li>Install boreholes and water pumps</li><li>Build rainwater harvesting systems</li><li>Establish water treatment facilities</li><li>Train community water committees</li></ul>',
'https://images.unsplash.com/photo-1541976590-713941681591?w=800', 3, 1, 75000.00, 45200.00, 156, 'active', '2025-01-15', '2025-12-15', 'Village Districts X, Y, Z', 10000, 7800),

('Healthcare Access Initiative', 'healthcare-access-initiative',
'Ensuring healthcare is accessible to everyone',
'<h3>Program Overview</h3><p>We bring healthcare services to remote areas through mobile clinics and health camps, ensuring no one is left behind.</p>',
'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800', 2, 1, 50000.00, 32000.00, 89, 'active', '2025-02-01', '2025-11-30', 'Remote Areas 1, 2, 3', 5000, 2800),

('Women Empowerment Program', 'women-empowerment-program',
'Empowering women through skills training and support',
'<h3>Program Overview</h3><p>This program provides vocational training, entrepreneurship support, and awareness programs to empower women in underserved communities.</p>',
'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800', 4, 2, 40000.00, 28000.00, 67, 'active', '2025-03-01', '2025-10-31', 'Districts P, Q, R', 500, 320),

('Emergency Relief Fund', 'emergency-relief-fund',
'Rapid response fund for disaster relief',
'<h3>Program Overview</h3><p>This fund enables us to respond quickly when natural or man-made disasters strike, providing immediate relief to affected communities.</p>',
'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800', 5, 1, 30000.00, 18500.00, 145, 'active', '2025-01-01', '2025-12-31', 'Nationwide', 2000, 1250),

('Youth Development Program', 'youth-development-program',
'Building skills and leadership in young people',
'<h3>Program Overview</h3><p>We engage youth in leadership training, volunteer opportunities, and skill development programs to prepare them for future roles.</p>',
'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800', 8, 2, 25000.00, 15000.00, 45, 'active', '2025-04-01', '2025-09-30', 'Urban Areas A, B', 300, 180);

-- ============================================================
-- EVENTS
-- ============================================================
INSERT INTO events (title, slug, description, full_description, date, end_date, location, venue_name, image, category_id, user_id, max_participants, current_participants, is_virtual, status, is_featured) VALUES 
('Annual Charity Run 2025', 'annual-charity-run-2025',
'Join us for our annual charity run to raise funds for education programs',
'<h3>Event Details</h3><p>Our annual charity run is a fun-filled event for the whole family. Participants can choose from 5K, 10K, or half-marathon distances.</p><h3>Registration Includes</h3><ul><li>Event t-shirt</li><li>Refreshments</li><li>Medal</li><li>Certificate</li></ul>',
'2025-06-15 06:00:00', '2025-06-15 12:00:00', 'City Central Park', 'Central Park Grounds', 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800', 3, 1, 500, 312, 0, 'upcoming', 1),

('Healthcare Awareness Workshop', 'healthcare-awareness-workshop',
'A free workshop on preventive healthcare and nutrition',
'<h3>What You Will Learn</h3><ul><li>Basic first aid</li><li>Nutrition and healthy eating</li><li>Common disease prevention</li><li>Mental health awareness</li></ul>',
'2025-05-20 09:00:00', '2025-05-20 14:00:00', 'Community Center Hall', 'City Community Center', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800', 2, 1, 100, 78, 0, 'upcoming', 0),

('Virtual Fundraising Gala', 'virtual-fundraising-gala',
'An online gala evening with performances and auctions',
'<h3>Event Highlights</h3><p>Enjoy live music, celebrity appearances, silent auctions, and inspiring stories from beneficiaries.</p>',
'2025-07-01 18:00:00', '2025-07-01 22:00:00', 'Online', 'Virtual Event Platform', 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', 7, 1, 1000, 456, 1, 'upcoming', 1),

('Community Clean-up Drive', 'community-clean-up-drive',
'Join us in cleaning up our neighborhoods and parks',
'<h3>Bring Your Family</h3><p>This is a great opportunity to teach children about environmental responsibility while making a tangible difference.</p>',
'2025-05-10 07:00:00', '2025-05-10 11:00:00', 'Riverside Park', 'Riverside Park Area', 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800', 3, 2, 200, 145, 0, 'upcoming', 0),

('Youth Leadership Summit', 'youth-leadership-summit',
'A conference for young leaders to share ideas and inspire action',
'<h3>For Ages 15-25</h3><p>Network with other young leaders, attend workshops on advocacy and community organizing.</p>',
'2025-08-15 09:00:00', '2025-08-16 17:00:00', 'Grand Hotel Conference Center', 'Grand Hotel', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', 8, 2, 150, 89, 0, 'upcoming', 1),

('Women Entrepreneurship Expo', 'women-entrepreneurship-expo',
'Showcasing women-owned businesses and startups',
'<h3>Features</h3><ul><li>Business exhibitions</li><li>Networking sessions</li><li>Mentorship programs</li><li>Funding opportunities</li></ul>',
'2025-09-05 10:00:00', '2025-09-06 18:00:00', 'Exhibition Center', 'City Exhibition Center', 'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800', 4, 2, 300, 167, 0, 'upcoming', 0),

('Past Event: 2024 Year in Review', '2024-year-in-review',
'Look back at our achievements in 2024',
'<h3>2024 Highlights</h3><p>Watch the video presentation of our programs and impact from the past year.</p>',
'2024-12-20 18:00:00', NULL, 'Online', 'Virtual', 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800', 1, 1, NULL, 850, 1, 'completed', 0);

-- ============================================================
-- GALLERY IMAGES
-- ============================================================
INSERT INTO gallery (title, image, thumbnail, category_id, user_id, description, tags, is_featured, view_count) VALUES 
('Children in Classroom', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300', 1, 1, 'Students engaged in learning activities', 'education,children,classroom', 1, 234),
('Water Well Construction', 'https://images.unsplash.com/photo-1541976590-713941681591?w=800', 'https://images.unsplash.com/photo-1541976590-713941681591?w=300', 3, 1, 'Workers constructing new water well', 'water,community,construction', 1, 189),
('Healthcare Camp', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300', 2, 1, 'Doctors providing free checkups', 'healthcare,medical,camp', 1, 312),
('Volunteers Planting Trees', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800', 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300', 3, 2, 'Community volunteers during tree planting', 'environment,trees,volunteer', 0, 156),
('Women Training Session', 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=800', 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300', 4, 2, 'Women learning new skills', 'women,training,empowerment', 0, 245),
('Food Distribution', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=300', 5, 1, 'Emergency food distribution', 'food,relief,emergency', 1, 456),
('Community Meeting', 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800', 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=300', 1, 1, 'Community gathering for discussion', 'community,meeting,gathering', 0, 178),
('Charity Event', 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800', 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=300', 7, 1, 'Annual charity gala night', 'event,gala,charity', 1, 567),
('Youth Volunteers', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=300', 8, 2, 'Young volunteers in action', 'youth,volunteer,community', 0, 234),
('Medical Team', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=300', 2, 1, 'Medical team preparing for camp', 'medical,team,healthcare', 0, 189),
('Farm Project', 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800', 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=300', 1, 2, 'Sustainable farming initiative', 'farm,agriculture,sustainable', 0, 145),
('Donation Boxes', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=300', 7, 1, 'Donation collection boxes', 'donation,fundraising,support', 0, 167);

-- ============================================================
-- COMMENTS
-- ============================================================
INSERT INTO comments (user_id, content_id, content_type, comment, is_approved) VALUES 
(3, 1, 'article', 'This is such an inspiring program! My children have benefited greatly from the education initiatives.', 1),
(4, 1, 'article', 'Great work! How can I volunteer for this program?', 1),
(5, 2, 'article', 'Clean water is a basic need. Thank you for your efforts!', 1),
(3, 5, 'article', 'The healthcare camp was very well organized. Thank you!', 1),
(4, 6, 'article', 'Maria''s story is truly inspiring. This shows the power of education.', 1),
(5, 1, 'article', 'Keep up the great work!', 1),
(3, 8, 'article', 'So glad you responded quickly to help those affected by floods.', 1);

-- ============================================================
-- LIKES
-- ============================================================
INSERT INTO likes (user_id, content_id, content_type) VALUES 
(3, 1, 'article'),
(4, 1, 'article'),
(5, 1, 'article'),
(3, 2, 'article'),
(4, 2, 'article'),
(3, 3, 'article'),
(4, 3, 'article'),
(5, 3, 'article'),
(3, 5, 'article'),
(4, 5, 'article'),
(3, 6, 'article'),
(5, 6, 'article'),
(3, 8, 'article'),
(4, 8, 'article'),
(5, 8, 'article'),
(3, 1, 'program'),
(4, 1, 'program'),
(5, 1, 'program'),
(3, 2, 'program'),
(4, 2, 'program'),
(3, 3, 'program'),
(4, 3, 'program'),
(3, 1, 'event'),
(4, 1, 'event'),
(5, 1, 'event'),
(3, 2, 'event'),
(4, 3, 'event'),
(3, 4, 'gallery'),
(4, 4, 'gallery'),
(5, 4, 'gallery'),
(3, 6, 'gallery'),
(4, 6, 'gallery');

-- ============================================================
-- EVENT PARTICIPANTS
-- ============================================================
INSERT INTO event_participants (event_id, user_id, participant_name, participant_email, participant_phone, status) VALUES 
(1, 3, 'Jane User', 'jane@example.com', '+1234567892', 'registered'),
(1, 4, 'Bob Smith', 'bob@example.com', '+1234567893', 'registered'),
(1, 5, 'Alice Williams', 'alice@example.com', '+1234567894', 'registered'),
(2, 3, 'Jane User', 'jane@example.com', '+1234567892', 'confirmed'),
(3, 4, 'Bob Smith', 'bob@example.com', '+1234567893', 'registered'),
(4, 3, 'Jane User', 'jane@example.com', '+1234567892', 'registered'),
(4, 5, 'Alice Williams', 'alice@example.com', '+1234567894', 'registered'),
(5, 4, 'Bob Smith', 'bob@example.com', '+1234567893', 'registered');

-- ============================================================
-- DONATIONS (SAMPLE)
-- ============================================================
INSERT INTO donations (user_id, program_id, amount, currency, donor_name, donor_email, donor_phone, payment_method, payment_status, transaction_id, anonymous, created_at) VALUES 
(3, 1, 50.00, 'USD', 'Jane User', 'jane@example.com', '+1234567892', 'credit_card', 'completed', 'TXN123456789', 0, NOW() - INTERVAL 5 DAY),
(4, 1, 100.00, 'USD', 'Bob Smith', 'bob@example.com', '+1234567893', 'paypal', 'completed', 'TXN123456790', 0, NOW() - INTERVAL 4 DAY),
(5, 1, 25.00, 'USD', 'Alice Williams', 'alice@example.com', '+1234567894', 'credit_card', 'completed', 'TXN123456791', 0, NOW() - INTERVAL 3 DAY),
(3, 2, 75.00, 'USD', 'Jane User', 'jane@example.com', '+1234567892', 'bank_transfer', 'completed', 'TXN123456792', 0, NOW() - INTERVAL 2 DAY),
(NULL, 1, 200.00, 'USD', 'Anonymous Donor', 'anonymous@email.com', NULL, 'credit_card', 'completed', 'TXN123456793', 1, NOW() - INTERVAL 1 DAY),
(4, 3, 150.00, 'USD', 'Bob Smith', 'bob@example.com', '+1234567893', 'credit_card', 'completed', 'TXN123456794', 0, NOW()),
(5, 2, 60.00, 'USD', 'Alice Williams', 'alice@example.com', '+1234567894', 'paypal', 'completed', 'TXN123456795', 0, NOW());

-- ============================================================
-- MESSAGES (CONTACT FORM SUBMISSIONS)
-- ============================================================
INSERT INTO messages (name, email, phone, subject, message, priority, status) VALUES 
('Sarah Johnson', 'sarah.j@email.com', '+1987654321', 'Volunteering Inquiry', 'I would like to volunteer for your education programs. I have experience teaching and can commit 10 hours per week.', 'normal', 'read'),
('Michael Chen', 'm.chen@email.com', '+1987654322', 'Partnership Proposal', 'Our company is interested in partnering with your NGO for CSR initiatives. Please provide partnership details.', 'high', 'replied'),
('Emily Davis', 'emily.d@email.com', '+1987654323', 'Donation Query', 'I would like to know more about how my donations will be used and what programs they support.', 'normal', 'new'),
('Robert Wilson', 'r.wilson@email.com', '+1987654324', 'Program Information', 'Can you provide more information about the Clean Water Project and how to support it?', 'normal', 'new'),
('Lisa Martinez', 'lisa.m@email.com', '+1987654325', 'Urgent - Emergency Support', 'Our community was affected by recent flooding. We need immediate assistance. Please contact us.', 'urgent', 'new'),
('David Brown', 'david.b@email.com', '+1987654326', 'Newsletter Subscription', 'Please add me to your newsletter to receive updates about your programs.', 'low', 'archived'),
('Jennifer Taylor', 'j.taylor@email.com', '+1987654327', 'Feedback', 'I attended the healthcare camp and was impressed by the organization. Thank you for your service!', 'normal', 'replied');

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
INSERT INTO notifications (user_id, type, title, message, link, is_read) VALUES 
(1, 'donation', 'New Donation Received', 'A donation of $50 was made to Education for All program', '/admin/donations', 1),
(1, 'donation', 'New Donation Received', 'A donation of $100 was made to Education for All program', '/admin/donations', 1),
(1, 'message', 'New Contact Message', 'New contact form submission from Sarah Johnson', '/admin/messages', 1),
(1, 'event', 'New Event Registration', 'Jane User registered for Annual Charity Run 2025', '/admin/events', 0),
(1, 'comment', 'New Comment', 'New comment on Empowering Rural Communities article', '/admin/articles', 0),
(2, 'system', 'Welcome to FSC NGO Portal', 'Thank you for joining our community!', '/dashboard', 1),
(3, 'donation', 'Donation Confirmed', 'Your donation of $50 has been received. Thank you!', '/dashboard/donations', 1),
(4, 'event', 'Event Reminder', 'Healthcare Awareness Workshop is coming up in 5 days', '/events', 0);

-- ============================================================
-- SMS LOGS (SAMPLE)
-- ============================================================
INSERT INTO sms_logs (to_number, to_name, message, subject, status, provider, user_id) VALUES 
('+1234567890', 'Admin User', 'New donation received: $50', 'Donation Alert', 'delivered', 'Twilio', 1),
('+1234567892', 'Jane User', 'Thank you for your donation!', 'Donation Confirmation', 'delivered', 'Twilio', 3),
('+1234567891', 'Editor', 'New article submitted for review', 'Content Alert', 'delivered', 'Twilio', 2);

-- ============================================================
-- EMAIL LOGS (SAMPLE)
-- ============================================================
INSERT INTO email_logs (to_email, to_name, subject, body, status, provider, sent_at) VALUES 
('admin@fscngo.org', 'Admin User', 'System Alert: New Donation', 'A new donation has been received...', 'sent', 'SMTP', NOW() - INTERVAL 1 DAY),
('jane@example.com', 'Jane User', 'Thank you for your donation!', 'Dear Jane, thank you for your generous donation...', 'sent', 'SMTP', NOW() - INTERVAL 2 DAY),
('editor@fscngo.org', 'Editor', 'New content submission', 'A new article has been submitted for review...', 'sent', 'SMTP', NOW() - INTERVAL 3 DAY),
('contact@fscngo.org', 'Site Contact', 'New contact form submission', 'You have a new message from the contact form...', 'sent', 'SMTP', NOW() - INTERVAL 4 DAY),
('jane@example.com', 'Jane User', 'Event Registration Confirmation', 'You have successfully registered for Annual Charity Run 2025...', 'sent', 'SMTP', NOW() - INTERVAL 5 DAY);

-- ============================================================
-- SUBSCRIPTIONS (NEWSLETTER)
-- ============================================================
INSERT INTO subscriptions (email, name, is_active, is_verified) VALUES 
('john.doe@example.com', 'John Doe', 1, 1),
('sarah.smith@example.com', 'Sarah Smith', 1, 1),
('mike.jones@example.com', 'Mike Jones', 1, 1),
('emily.brown@example.com', 'Emily Brown', 1, 0),
('david.wilson@example.com', 'David Wilson', 0, 1);

-- ============================================================
-- ANALYTICS (SAMPLE DATA)
-- ============================================================
INSERT INTO analytics (event_type, event_category, event_action, user_id, page_url, device_type, browser, country, city) VALUES 
('page_view', 'content', 'article_view', 3, '/articles/empowering-rural-communities', 'mobile', 'Chrome', 'United States', 'New York'),
('page_view', 'content', 'article_view', 4, '/articles/clean-water-initiative', 'desktop', 'Firefox', 'Canada', 'Toronto'),
('page_view', 'content', 'program_view', 5, '/programs/education-for-all', 'mobile', 'Safari', 'United Kingdom', 'London'),
('page_view', 'home', 'page_view', NULL, '/', 'desktop', 'Chrome', 'India', 'Mumbai'),
('page_view', 'content', 'event_view', 3, '/events/annual-charity-run-2025', 'tablet', 'Chrome', 'Australia', 'Sydney'),
('click', 'donation', 'donate_click', 4, '/programs/education-for-all', 'desktop', 'Chrome', 'Germany', 'Berlin'),
('page_view', 'content', 'gallery_view', NULL, '/gallery', 'mobile', 'Safari', 'France', 'Paris'),
('page_view', 'content', 'article_view', 5, '/articles/success-story-maria', 'desktop', 'Edge', 'Netherlands', 'Amsterdam'),
('page_view', 'admin', 'dashboard_view', 1, '/admin/dashboard', 'desktop', 'Chrome', 'United States', 'San Francisco'),
('sign_up', 'auth', 'register', NULL, '/register', 'mobile', 'Chrome', 'Brazil', 'Sao Paulo');

-- ============================================================
-- REPORTS (SAMPLE)
-- ============================================================
INSERT INTO reports (reporter_id, content_type, content_id, reason, description, status) VALUES 
(4, 'comment', 1, 'spam', 'This comment contains suspicious links', 'pending'),
(5, 'article', 3, 'inappropriate', 'This content may not be appropriate', 'investigated');

-- ============================================================
-- ACTIVITY LOGS (SAMPLE)
-- ============================================================
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, ip_address) VALUES 
(1, 'login', 'user', 1, '192.168.1.100'),
(1, 'create', 'article', 1, '192.168.1.100'),
(1, 'update', 'program', 1, '192.168.1.100'),
(2, 'login', 'user', 2, '192.168.1.101'),
(2, 'create', 'article', 4, '192.168.1.101'),
(3, 'register', 'user', 3, '192.168.1.102'),
(3, 'donate', 'donation', 1, '192.168.1.102'),
(1, 'view_dashboard', 'admin', 1, '192.168.1.100'),
(4, 'register_event', 'event', 1, '192.168.1.103');

SELECT 'Sample data inserted successfully!' as status;