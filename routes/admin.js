const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { ensureAuthenticated } = require('../middleware/auth');

// Models
const Project = require('../models/Project');
const Blog = require('../models/Blog');
const Message = require('../models/Message');
const Certificate = require('../models/Certificate');

// Configure Multer for File Uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const uploadDir = path.join(__dirname, '../public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

// Check File Type for Images
function checkFileType(file, cb) {
  const filetypes = /jpeg|jpg|png|gif|svg|webp/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb('Error: Only images are allowed!');
  }
}

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function(req, file, cb) {
    checkFileType(file, cb);
  }
});

// Apply ensureAuthenticated to all routes in this router
router.use(ensureAuthenticated);

// -------------------------------------------------------------
// DASHBOARD LANDING
// -------------------------------------------------------------
router.get('/', async (req, res) => {
  try {
    const projectCount = await Project.countDocuments();
    const blogCount = await Blog.countDocuments();
    const messageCount = await Message.countDocuments();
    const unreadMessageCount = await Message.countDocuments({ read: false });
    const certificateCount = await Certificate.countDocuments();

    const recentMessages = await Message.find().sort({ createdAt: -1 }).limit(5);
    const recentProjects = await Project.find().sort({ createdAt: -1 }).limit(3);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      path: 'dashboard',
      user: req.user,
      stats: {
        projects: projectCount,
        blogs: blogCount,
        messages: messageCount,
        unreadMessages: unreadMessageCount,
        certificates: certificateCount
      },
      recentMessages,
      recentProjects
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Dashboard failed to load' });
  }
});

// -------------------------------------------------------------
// PROJECTS MANAGEMENT CRUD
// -------------------------------------------------------------

// List Projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.render('admin/projects', {
      title: 'Manage Projects',
      path: 'projects',
      projects
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch projects' });
  }
});

// New Project Form
router.get('/projects/new', (req, res) => {
  res.render('admin/project-form', {
    title: 'Add New Project',
    path: 'projects',
    project: {}, // Empty object for form consistency
    isEditing: false
  });
});

// Create Project
router.post('/projects', upload.single('imageFile'), async (req, res) => {
  const { title, summary, description, technologies, githubLink, liveLink, imageUrl, featured } = req.body;
  
  // Convert tech string to array
  const techArray = technologies
    ? technologies.split(',').map(tech => tech.trim()).filter(tech => tech.length > 0)
    : [];

  // Determine image source: file upload takes priority, then fallback to URL field, then default image
  let finalImage = '/images/project-placeholder.jpg';
  if (req.file) {
    finalImage = `/uploads/${req.file.filename}`;
  } else if (imageUrl && imageUrl.trim() !== '') {
    finalImage = imageUrl.trim();
  }

  try {
    const newProject = new Project({
      title,
      summary,
      description,
      technologies: techArray,
      githubLink,
      liveLink,
      image: finalImage,
      featured: featured === 'on' || featured === true
    });

    await newProject.save();
    req.flash('success_msg', 'Project added successfully!');
    res.redirect('/admin/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error adding project. Please try again.');
    res.redirect('/admin/projects/new');
  }
});

// Edit Project Form
router.get('/projects/:id/edit', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      req.flash('error_msg', 'Project not found');
      return res.redirect('/admin/projects');
    }
    res.render('admin/project-form', {
      title: `Edit: ${project.title}`,
      path: 'projects',
      project,
      isEditing: true
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch project' });
  }
});

// Update Project
router.put('/projects/:id', upload.single('imageFile'), async (req, res) => {
  const { title, summary, description, technologies, githubLink, liveLink, imageUrl, featured } = req.body;
  
  const techArray = technologies
    ? technologies.split(',').map(tech => tech.trim()).filter(tech => tech.length > 0)
    : [];

  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      req.flash('error_msg', 'Project not found');
      return res.redirect('/admin/projects');
    }

    // Determine image
    let finalImage = project.image;
    if (req.file) {
      // Delete old file if it was locally uploaded
      if (project.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '../public', project.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      finalImage = `/uploads/${req.file.filename}`;
    } else if (imageUrl && imageUrl.trim() !== '') {
      finalImage = imageUrl.trim();
    }

    project.title = title;
    project.summary = summary;
    project.description = description;
    project.technologies = techArray;
    project.githubLink = githubLink;
    project.liveLink = liveLink;
    project.image = finalImage;
    project.featured = featured === 'on' || featured === true;

    await project.save();
    req.flash('success_msg', 'Project updated successfully!');
    res.redirect('/admin/projects');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error updating project.');
    res.redirect(`/admin/projects/${req.params.id}/edit`);
  }
});

// Delete Project
router.delete('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Delete image if it is uploaded locally
    if (project.image.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, '../public', project.image);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await Project.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Project deleted successfully!');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error deleting project' });
  }
});


// -------------------------------------------------------------
// BLOG MANAGEMENT CRUD
// -------------------------------------------------------------

// List Blogs
router.get('/blog', async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.render('admin/blog', {
      title: 'Manage Blog',
      path: 'blog',
      blogs
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch blogs' });
  }
});

// New Blog Form
router.get('/blog/new', (req, res) => {
  res.render('admin/blog-form', {
    title: 'Create Blog Post',
    path: 'blog',
    blog: {},
    isEditing: false
  });
});

// Create Blog Post
router.post('/blog', upload.single('imageFile'), async (req, res) => {
  const { title, summary, content, tags, imageUrl } = req.body;
  const tagArray = tags
    ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
    : [];

  let finalImage = '/images/blog-placeholder.jpg';
  if (req.file) {
    finalImage = `/uploads/${req.file.filename}`;
  } else if (imageUrl && imageUrl.trim() !== '') {
    finalImage = imageUrl.trim();
  }

  try {
    const newBlog = new Blog({
      title,
      summary,
      content,
      tags: tagArray,
      image: finalImage
    });

    await newBlog.save();
    req.flash('success_msg', 'Blog post created successfully!');
    res.redirect('/admin/blog');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error creating blog post.');
    res.redirect('/admin/blog/new');
  }
});

// Edit Blog Form
router.get('/blog/:id/edit', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      req.flash('error_msg', 'Blog post not found');
      return res.redirect('/admin/blog');
    }
    res.render('admin/blog-form', {
      title: `Edit Blog: ${blog.title}`,
      path: 'blog',
      blog,
      isEditing: true
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch blog post' });
  }
});

// Update Blog Post
router.put('/blog/:id', upload.single('imageFile'), async (req, res) => {
  const { title, summary, content, tags, imageUrl } = req.body;
  const tagArray = tags
    ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
    : [];

  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      req.flash('error_msg', 'Blog post not found');
      return res.redirect('/admin/blog');
    }

    let finalImage = blog.image;
    if (req.file) {
      if (blog.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '../public', blog.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      finalImage = `/uploads/${req.file.filename}`;
    } else if (imageUrl && imageUrl.trim() !== '') {
      finalImage = imageUrl.trim();
    }

    blog.title = title;
    blog.summary = summary;
    blog.content = content;
    blog.tags = tagArray;
    blog.image = finalImage;

    // Trigger schema pre-save for slug recalculation if title changes
    await blog.save();
    req.flash('success_msg', 'Blog post updated successfully!');
    res.redirect('/admin/blog');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error updating blog post.');
    res.redirect(`/admin/blog/${req.params.id}/edit`);
  }
});

// Delete Blog Post
router.delete('/blog/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.image.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, '../public', blog.image);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await Blog.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Blog post deleted successfully!');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error deleting blog' });
  }
});


// -------------------------------------------------------------
// MESSAGES MANAGEMENT
// -------------------------------------------------------------

// List Messages
router.get('/messages', async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.render('admin/messages', {
      title: 'Contact Messages',
      path: 'messages',
      messages
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch messages' });
  }
});

// Mark Message as Read/Unread (AJAX)
router.patch('/messages/:id/read', async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    
    message.read = !message.read;
    await message.save();
    res.json({ success: true, read: message.read });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to update message status' });
  }
});

// Delete Message
router.delete('/messages/:id', async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Message deleted successfully!');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error deleting message' });
  }
});

// -------------------------------------------------------------
// CERTIFICATES MANAGEMENT CRUD
// -------------------------------------------------------------

// List Certificates
router.get('/certificates', async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ issueDate: -1 });
    res.render('admin/certificates', {
      title: 'Manage Certificates',
      path: 'certificates',
      certificates
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch certificates' });
  }
});

// New Certificate Form
router.get('/certificates/new', (req, res) => {
  res.render('admin/certificate-form', {
    title: 'Add New Certificate',
    path: 'certificates',
    certificate: {}, // Empty object for consistency
    isEditing: false
  });
});

// Create Certificate
router.post('/certificates', upload.single('imageFile'), async (req, res) => {
  const { title, issuer, issueDate, credentialId, credentialUrl, imageUrl } = req.body;
  
  let finalImage = '/images/certificate-placeholder.jpg';
  if (req.file) {
    finalImage = `/uploads/${req.file.filename}`;
  } else if (imageUrl && imageUrl.trim() !== '') {
    finalImage = imageUrl.trim();
  }

  try {
    const newCertificate = new Certificate({
      title,
      issuer,
      issueDate: new Date(issueDate),
      credentialId: credentialId ? credentialId.trim() : '',
      credentialUrl: credentialUrl ? credentialUrl.trim() : '',
      image: finalImage
    });

    await newCertificate.save();
    req.flash('success_msg', 'Certificate added successfully!');
    res.redirect('/admin/certificates');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error adding certificate. Please check input formats.');
    res.redirect('/admin/certificates/new');
  }
});

// Edit Certificate Form
router.get('/certificates/:id/edit', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      req.flash('error_msg', 'Certificate not found');
      return res.redirect('/admin/certificates');
    }
    res.render('admin/certificate-form', {
      title: `Edit Certificate: ${certificate.title}`,
      path: 'certificates',
      certificate,
      isEditing: true
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Server Error', message: 'Failed to fetch certificate' });
  }
});

// Update Certificate
router.put('/certificates/:id', upload.single('imageFile'), async (req, res) => {
  const { title, issuer, issueDate, credentialId, credentialUrl, imageUrl } = req.body;

  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      req.flash('error_msg', 'Certificate not found');
      return res.redirect('/admin/certificates');
    }

    let finalImage = certificate.image;
    if (req.file) {
      // Delete old file if locally uploaded
      if (certificate.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '../public', certificate.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      finalImage = `/uploads/${req.file.filename}`;
    } else if (imageUrl && imageUrl.trim() !== '') {
      finalImage = imageUrl.trim();
    }

    certificate.title = title;
    certificate.issuer = issuer;
    certificate.issueDate = new Date(issueDate);
    certificate.credentialId = credentialId ? credentialId.trim() : '';
    certificate.credentialUrl = credentialUrl ? credentialUrl.trim() : '';
    certificate.image = finalImage;

    await certificate.save();
    req.flash('success_msg', 'Certificate updated successfully!');
    res.redirect('/admin/certificates');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error updating certificate.');
    res.redirect(`/admin/certificates/${req.params.id}/edit`);
  }
});

// Delete Certificate
router.delete('/certificates/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    // Delete image if uploaded locally
    if (certificate.image.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, '../public', certificate.image);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await Certificate.findByIdAndDelete(req.params.id);
    req.flash('success_msg', 'Certificate deleted successfully!');
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error deleting certificate' });
  }
});

module.exports = router;
