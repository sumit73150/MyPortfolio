const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Blog = require('../models/Blog');
const Message = require('../models/Message');
const Certificate = require('../models/Certificate');
const { sendContactEmail } = require('../utils/email');

// @desc    Home Page (Featured Projects & Recent Blogs)
// @route   GET /
router.get('/', async (req, res) => {
  try {
    const featuredProjects = await Project.find({ featured: true })
      .sort({ createdAt: -1 })
      .limit(3);
    const recentBlogs = await Blog.find()
      .sort({ createdAt: -1 })
      .limit(3);
    
    res.render('index', {
      title: 'Home',
      path: 'home',
      projects: featuredProjects,
      blogs: recentBlogs
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Internal Server Error' });
  }
});

// @desc    About Page
// @route   GET /about
router.get('/about', (req, res) => {
  res.render('about', {
    title: 'About Me',
    path: 'about'
  });
});

// @desc    Projects Listing
// @route   GET /projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    
    // Extract unique technologies for styling filter tags in frontend
    let allTech = [];
    projects.forEach(p => {
      allTech = allTech.concat(p.technologies);
    });
    const uniqueTech = [...new Set(allTech)];

    res.render('projects', {
      title: 'Projects',
      path: 'projects',
      projects,
      uniqueTech
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Internal Server Error' });
  }
});

// @desc    Project Detail Page
// @route   GET /projects/:id
router.get('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).render('error', { title: 'Not Found', message: 'Project not found' });
    }
    res.render('project-detail', {
      title: project.title,
      path: 'projects',
      project
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Internal Server Error' });
  }
});

// @desc    Blog Posts Listing
// @route   GET /blog
router.get('/blog', async (req, res) => {
  try {
    const tag = req.query.tag;
    let query = {};
    if (tag) {
      query.tags = tag;
    }
    
    const blogs = await Blog.find(query).sort({ createdAt: -1 });
    
    // Extract unique tags for sidebar filtering
    const allBlogs = await Blog.find();
    let allTags = [];
    allBlogs.forEach(b => {
      allTags = allTags.concat(b.tags);
    });
    const uniqueTags = [...new Set(allTags)];

    res.render('blog', {
      title: 'Blog',
      path: 'blog',
      blogs,
      uniqueTags,
      selectedTag: tag || null
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Internal Server Error' });
  }
});

// @desc    Blog Detail Page (Increments view count)
// @route   GET /blog/:slug
router.get('/blog/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) {
      return res.status(404).render('error', { title: 'Not Found', message: 'Blog post not found' });
    }
    
    // Increment views
    blog.views = (blog.views || 0) + 1;
    await blog.save();

    res.render('blog-detail', {
      title: blog.title,
      path: 'blog',
      blog
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Internal Server Error' });
  }
});

// @desc    Contact Page
// @route   GET /contact
router.get('/contact', (req, res) => {
  res.render('contact', {
    title: 'Contact Me',
    path: 'contact'
  });
});

// @desc    Submit Contact Form Message
// @route   POST /contact
router.post('/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  
  // Simple validation
  if (!name || !email || !subject || !message) {
    req.flash('error_msg', 'Please fill in all fields');
    return res.redirect('/contact');
  }

  try {
    const newMessage = new Message({
      name,
      email,
      subject,
      message
    });

    await newMessage.save();
    
    // Send email notification asynchronously
    sendContactEmail(name, email, subject, message);

    req.flash('success_msg', 'Thank you! Your message has been sent successfully.');
    res.redirect('/contact');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Something went wrong. Please try again.');
    res.redirect('/contact');
  }
});

// @desc    Certificates Listing
// @route   GET /certificates
router.get('/certificates', async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ issueDate: -1 });
    res.render('certificates', {
      title: 'Certificates',
      path: 'certificates',
      certificates
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Internal Server Error' });
  }
});

module.exports = router;
