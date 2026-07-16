require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('../models/User');
const Project = require('../models/Project');
const Blog = require('../models/Blog');
const Message = require('../models/Message');
const Certificate = require('../models/Certificate');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/portfolio_db';

const seedData = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB. Clearing old data...');

    // Clear existing data
    await User.deleteMany();
    await Project.deleteMany();
    await Blog.deleteMany();
    await Message.deleteMany();
    await Certificate.deleteMany();

    console.log('Old records cleared. Seeding database...');

    // 1. Create Admin User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('adminpassword123', salt);

    const admin = new User({
      username: 'admin',
      password: hashedPassword,
      name: 'Sumit Verma'
    });

    await admin.save();
    console.log('✔ Admin user created successfully (username: admin, password: adminpassword123)');

    // 2. Create Sample Projects
    const sampleProjects = [
      {
        title: 'Pinterest Clone',
        summary: 'A full-stack Pinterest clone featuring image uploading, search, user profiles, board creation, and pin-saving capabilities.',
        description: 'A robust Pinterest clone built with the MERN stack. Users can upload images (pins), categorize them into custom boards, follow other creators, and save pins to their profile. Features a modern grid masonry layout, responsive UI/UX, and token-based authentication.',
        technologies: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Git/GitHub'],
        githubLink: 'https://github.com/sumitverma/pinterest-clone',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=800&q=80',
        featured: true
      },
      {
        title: 'Hostel Management Website',
        summary: 'A digital portal designed to streamline room allocation, fee payments, student records, and Warden announcements.',
        description: 'Hostel Management system solves the offline paperwork hassle in college dormitories. It includes role-based access control for Warden and Students, room booking pipelines, digital fee receipts, and real-time announcement board alerts.',
        technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'CSS3'],
        githubLink: 'https://github.com/sumitverma/hostel-management',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
        featured: true
      },
      {
        title: 'Nova Tech Club Website',
        summary: 'The official community portal for Nova Club, facilitating workshop registration, project showcase, and event schedules.',
        description: 'Designed and developed as Secretary of the Nova Club. It allows college students to register for technical workshops, showcases previous club projects, introduces team members, and streams calendar schedules for upcoming technical challenges.',
        technologies: ['HTML5', 'CSS3', 'JavaScript', 'Node.js'],
        githubLink: 'https://github.com/sumitverma/nova-club-site',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
        featured: true
      },
      {
        title: 'Neo LearnX',
        summary: 'An online EdTech platform featuring video courses, instructor dashboard, interactive quizzes, and certification awards.',
        description: 'Neo LearnX is a responsive online learning hub where instructors can publish video courses and track student metrics. Students can register for free/paid courses, participate in quizzes, and download automatic B.Tech AKTU alignment progress trackers.',
        technologies: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
        githubLink: 'https://github.com/sumitverma/neo-learnx',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
        featured: true
      },
      {
        title: 'Currency Converter',
        summary: 'A client-side web utility fetching live exchange rates from external API to perform instant conversions.',
        description: 'A lightweight Javascript utility designed for immediate exchange calculations. Uses fetch API to integrate live rates and handles fallback values if network rates fail to respond.',
        technologies: ['JavaScript', 'HTML5', 'CSS3'],
        githubLink: 'https://github.com/sumitverma/currency-converter',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=800&q=80',
        featured: false
      },
      {
        title: 'Age Calculator',
        summary: 'A responsive calculator displaying exact years, months, and days based on the user\'s birthdate.',
        description: 'A beautiful CSS glassmorphic card allowing users to compute their age. Calculates years, months, days, and shows local notifications on their upcoming birthdays.',
        technologies: ['JavaScript', 'HTML5', 'CSS3'],
        githubLink: 'https://github.com/sumitverma/age-calculator',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80',
        featured: false
      },
      {
        title: 'Image Gallery',
        summary: 'An interactive grid portfolio featuring categories filter, lightbox views, and search functionalities.',
        description: 'A smooth masonry image gallery. Users can search by tag names and filter files dynamically using client-side JavaScript handlers.',
        technologies: ['JavaScript', 'HTML5', 'CSS3'],
        githubLink: 'https://github.com/sumitverma/image-gallery',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80',
        featured: false
      },
      {
        title: 'Music Player',
        summary: 'A web audio player featuring playlist navigation, album art display, volume controls, and playback seekbar.',
        description: 'An HTML5 Audio API powered player. It includes features like seek control, skip track, volume slider, list shuffling, and dynamic background colors matching the current album art.',
        technologies: ['JavaScript', 'HTML5', 'CSS3'],
        githubLink: 'https://github.com/sumitverma/music-player',
        liveLink: '',
        image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
        featured: false
      }
    ];

    await Project.insertMany(sampleProjects);
    console.log('✔ Sample projects seeded successfully');

    // 3. Create Sample Blogs
    const sampleBlogs = [
      {
        title: 'Mastering the Node.js Event Loop',
        summary: 'An depth study on how Node.js handles asynchronous events behind the scenes under the hood.',
        content: '<h2>Introduction</h2><p>Node.js is famous for its non-blocking, asynchronous nature. But how does it actually execute asynchronous tasks if JavaScript is single-threaded? The answer lies in the Event Loop.</p><h2>The Core Phases</h2><p>The event loop consists of several phases, executed repeatedly: </p><ul><li><strong>Timers:</strong> Executes callbacks scheduled by setTimeout() and setInterval().</li><li><strong>Pending Callbacks:</strong> Executes I/O callbacks deferred to the next loop iteration.</li><li><strong>Poll:</strong> Retrieves new I/O events; executes I/O related callbacks.</li><li><strong>Check:</strong> Executes setImmediate() callbacks.</li><li><strong>Close Callbacks:</strong> Handles cleanup callbacks like socket.on(\'close\').</li></ul><h2>Best Practices</h2><p>To avoid slowing down the server, never block the Event Loop. Avoid CPU-heavy calculations on the main thread and offload heavy processing to worker threads or background processes.</p>',
        tags: ['Nodejs', 'Javascript', 'Backend'],
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
        views: 142
      },
      {
        title: 'Designing Fluid UI with CSS Grid & Flexbox',
        summary: 'How to combine grid layouts and flex containers to achieve clean responsive design patterns.',
        content: '<h2>The Layout Dilemma</h2><p>For years, frontend developers struggled with positioning elements. Floating components and absolute offsets led to fragile designs. With CSS Grid and Flexbox, layouts are now declarative and clean.</p><h2>Grid vs. Flexbox</h2><p>When should you use which? The general rule of thumb is:</p><ul><li><strong>CSS Grid:</strong> Designed for two-dimensional layouts (rows and columns). Excellent for page shells, dash grids, and photo grids.</li><li><strong>Flexbox:</strong> Designed for one-dimensional layouts (either a single row OR a single column). Perfect for navigation headers, button groups, and form lines.</li></ul><h2>Responsive Variables</h2><p>Using relative units like <code>1fr</code> and <code>minmax()</code> allows components to stretch and collapse dynamically without relying on hundreds of rigid CSS media queries.</p>',
        tags: ['CSS', 'HTML', 'Frontend'],
        image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
        views: 89
      }
    ];

    await Blog.insertMany(sampleBlogs);
    console.log('✔ Sample blog posts seeded successfully');

    // 4. Create Sample Message
    const sampleMessage = new Message({
      name: 'Sarah Connor',
      email: 'sarah@resistance.org',
      subject: 'Urgent: Full-Stack Web Development Inquiry',
      message: 'Hello Sumit, I saw your Zenith Kanban Board project and was really impressed by the smooth glassmorphic aesthetic. We are looking to rebuild our internal task assignment interface and would love to hire you. Let me know your availability for a brief call next week!',
      read: false
    });

    await sampleMessage.save();
    console.log('✔ Sample message seeded successfully');
    
    // 5. Create Sample Certificates
    const sampleCertificates = [
      {
        title: 'Full Stack Web Development Certification',
        issuer: 'Udemy',
        issueDate: new Date('2025-11-15'),
        credentialId: 'UC-b9b2fa9b-8e10-449e-ba21-123456789abc',
        credentialUrl: 'https://www.udemy.com/certificate/UC-b9b2fa9b-8e10-449e-ba21-123456789abc/',
        image: '/images/certificate-placeholder.jpg'
      },
      {
        title: 'Java Programming Masterclass',
        issuer: 'Oracle Academy',
        issueDate: new Date('2025-08-10'),
        credentialId: 'ORACLE-JAVA-2025',
        credentialUrl: '',
        image: '/images/certificate-placeholder.jpg'
      },
      {
        title: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services (AWS)',
        issueDate: new Date('2026-03-22'),
        credentialId: 'AWS-CCP-987654',
        credentialUrl: 'https://aws.amazon.com/verification',
        image: '/images/certificate-placeholder.jpg'
      }
    ];

    await Certificate.insertMany(sampleCertificates);
    console.log('✔ Sample certificates seeded successfully');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err.message);
    process.exit(1);
  }
};

seedData();
