import { NavLink, Outlet, useNavigate } from 'react-router';
import { useCarUiStore } from '../store/useCarUiStore';
import { useAuthStore } from '../store/useAuthStore';

export default function RootLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const favoriteCarIdsByUser = useCarUiStore((state) => state.favoriteCarIdsByUser);
  const favoriteCount = user ? (favoriteCarIdsByUser[user.id] ?? []).length : 0;
  const navClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div>
      <header className="layout-header">
        <div className="container">
          <h2 className="h3">Cars Application</h2>
          <nav className="menu nav align-items-center">
            <NavLink className={navClass} to="/" end>Strona główna</NavLink>
            {user && <>
              <NavLink className={navClass} to="/cars" end>Samochody</NavLink>
              <NavLink className={navClass} to="/cars/new">Dodaj samochód</NavLink>
            </>}
            <NavLink className={navClass} to="/about">O aplikacji</NavLink>
            {user ? <>
              <span className="favorite-counter">Ulubione: {favoriteCount}</span>
              <div className={`user-profile${user.roles.includes('Admin') ? ' admin-profile' : ''}`}>
                <div className="user-avatar">{user.userName.charAt(0).toUpperCase()}</div>
                <div className="user-details">
                  <span className="user-name">{user.userName}</span>
                  <span className="user-role">{user.roles.includes('Admin') ? 'Administrator' : 'Użytkownik'}</span>
                </div>
              </div>
              <button type="button" className="btn btn-outline-light" onClick={handleLogout}>Wyloguj</button>
            </> : <>
              <NavLink className={navClass} to="/login">Logowanie</NavLink>
              <NavLink className={navClass} to="/register">Rejestracja</NavLink>
            </>}
          </nav>
        </div>
      </header>
      <main className="main-content container bg-white rounded shadow-sm">
        <Outlet />
      </main>
    </div>
  );
}
