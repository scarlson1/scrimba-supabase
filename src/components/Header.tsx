import { useCallback, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const accountTypeMap = {
  rep: 'Sales Rep',
  admin: 'Admin',
};

function Header() {
  const navigate = useNavigate();
  const { session, signOut, users } = useAuth();
  const [err, setErr] = useState<string | null>(null);

  const currentUser = users?.find((u) => u.id === session?.user?.id);

  const handleSignOut = useCallback(
    async (e: MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();

      const { success, error } = await signOut();
      if (success) {
        navigate('/');
      } else {
        setErr(error || 'an error occurred. try again.');
      }
    },
    []
  );

  return (
    <>
      <header role='banner' aria-label='Dashboard header'>
        <div
          className='header-email'
          role='navigation'
          aria-label='User account navigation'
        >
          <h2>
            <span className='sr-only'>Logged in as:</span>
            {currentUser?.name}
            {currentUser?.account_type
              ? accountTypeMap[currentUser.account_type as 'rep' | 'admin']
              : ''}
            {/* {session?.user?.email} */}
          </h2>
          {err && (
            <div role='role' className='error-message' id='signout-error'>
              {err}
            </div>
          )}
          <button onClick={handleSignOut} aria-label='Sign out of your account'>
            Sign out
          </button>
        </div>
        <h1>
          <svg
            width='28'
            height='28'
            viewBox='0 0 24 24'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
            style={{ marginRight: '8px' }}
          >
            <path
              d='M12 2v8M12 14v8M4.93 4.93l5.66 5.66M13.41 13.41l5.66 5.66M2 12h8M14 12h8M4.93 19.07l5.66-5.66M13.41 10.59l5.66-5.66'
              stroke='#29d952'
              strokeWidth='2.5'
              strokeLinecap='round'
            />
          </svg>
          Sales Team Dashboard
        </h1>
      </header>
    </>
  );
}

export default Header;
