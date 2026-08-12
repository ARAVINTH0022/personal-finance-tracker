function App() {
  const [user, setUser] = React.useState(() => {
    return JSON.parse(localStorage.getItem('finance_current_user')) || null;
  });

  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('finance_current_user');
    localStorage.removeItem('finance_auth_token');
    setUser(null);
  };

  return (
    <div class="app-root">
      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : (
        <Auth onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

const rootElement = document.getElementById("root");
const root = ReactDOM.createRoot(rootElement);
root.render(<App />);
