function Auth({ onLoginSuccess }) {
  const [isSignup, setIsSignup] = React.useState(false);
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please fill out all required fields.');
      return;
    }

    if (isSignup) {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }

      const users = JSON.parse(localStorage.getItem('finance_users')) || [];
      if (users.some(u => u.email === email.trim())) {
        setErrorMsg('User with this email already exists.');
        return;
      }

      const newUser = { name: name.trim() || 'User', email: email.trim(), password };
      users.push(newUser);
      localStorage.setItem('finance_users', JSON.stringify(users));

      // Auto Login after Signup
      localStorage.setItem('finance_current_user', JSON.stringify(newUser));
      localStorage.setItem('finance_auth_token', 'token_' + Date.now());
      onLoginSuccess(newUser);
    } else {
      const users = JSON.parse(localStorage.getItem('finance_users')) || [
        { name: 'Demo User', email: 'user@financely.com', password: 'password123' }
      ];

      const user = users.find(u => u.email === email.trim() && u.password === password);
      if (!user) {
        setErrorMsg('Invalid email or password.');
        return;
      }

      localStorage.setItem('finance_current_user', JSON.stringify(user));
      localStorage.setItem('finance_auth_token', 'token_' + Date.now());
      onLoginSuccess(user);
    }
  };

  const handleGoogleAuth = () => {
    const googleUser = {
      name: 'Google User',
      email: 'google.user@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
    };

    localStorage.setItem('finance_current_user', JSON.stringify(googleUser));
    localStorage.setItem('finance_auth_token', 'google_token_' + Date.now());
    onLoginSuccess(googleUser);
  };

  return (
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2 class="auth-title">
          {isSignup ? 'Create Your Account' : 'Welcome Back to Financely.'}
        </h2>
        <p class="auth-subtitle">
          {isSignup ? 'Track your income, expenses, and savings seamlessly' : 'Login to manage your personal finances'}
        </p>

        {errorMsg && <p class="auth-error">⚠️ {errorMsg}</p>}

        <form onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <div class="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div class="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div class="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isSignup && (
            <div class="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" class="btn-auth-submit">
            {isSignup ? 'Sign Up with Email' : 'Log In with Email'}
          </button>
        </form>

        <div class="divider"><span>OR</span></div>

        {/* Google Authentication Button */}
        <button type="button" class="btn-google-auth" onClick={handleGoogleAuth}>
          <i class="fa-brands fa-google"></i> Continue with Google
        </button>

        <div class="auth-toggle">
          {isSignup ? (
            <p>Already have an account? <span onClick={() => setIsSignup(false)}>Log In</span></p>
          ) : (
            <p>Don't have an account? <span onClick={() => setIsSignup(true)}>Sign Up</span></p>
          )}
        </div>
      </div>
    </div>
  );
}
