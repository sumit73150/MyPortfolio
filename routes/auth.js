const express = require('express');
const router = express.Router();
const passport = require('passport');
const { ensureGuest, ensureAuthenticated } = require('../middleware/auth');

// @desc    Show Login Page
// @route   GET /login
router.get('/login', ensureGuest, (req, res) => {
  res.render('login', {
    title: 'Admin Login',
    path: 'login'
  });
});

// @desc    Process Login
// @route   POST /login
router.post('/login', ensureGuest, (req, res, next) => {
  passport.authenticate('local', {
    successRedirect: '/admin',
    failureRedirect: '/login',
    failureFlash: true
  })(req, res, next);
});

// @desc    Logout Admin
// @route   POST /logout
router.post('/logout', ensureAuthenticated, (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success_msg', 'You have logged out successfully');
    res.redirect('/login');
  });
});

module.exports = router;
