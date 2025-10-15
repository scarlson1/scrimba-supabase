import { useActionState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils';

const SignIn = () => {
  let navigate = useNavigate();
  const { signInUser } = useAuth();

  const [err, submitAction, isPending] = useActionState<Error | null, any>(
    async (_, formData) => {
      try {
        let email = formData.get('email');
        let password = formData.get('password');

        let { data, error, success } = await signInUser(email, password);
        if (!success) console.log(error);
        if (error) return new Error(error.message);

        if (success && data.session) {
          navigate('/dashboard', { replace: true });
          return null;
        }

        return null;
      } catch (error) {
        console.error('Sign in error: ', error);
        return new Error(getErrorMessage(error));
      }
    },
    null
  );

  return (
    <>
      <h1 className='landing-header'>Paper Like A Boss</h1>
      <div className='sign-form-container'>
        <form
          action={submitAction}
          aria-label='Sign in form'
          aria-describedby='form-description'
        >
          <div id='form-description' className='sr-only'>
            Use this form to sign in to your account. Enter your email and
            password.
          </div>

          <h2 className='form-title'>Sign in</h2>
          <p>
            Don't have an account yet?{' '}
            <Link className='form-link' to='/signup'>
              Sign up
            </Link>
          </p>

          <label htmlFor='email'>Email</label>
          <input
            className='form-input'
            type='email'
            name='email'
            id='email'
            placeholder=''
            required
            aria-required='true'
            aria-invalid={Boolean(err)}
            aria-describedby='email'
            disabled={isPending}
          />

          <label htmlFor='password'>Password</label>
          <input
            className='form-input'
            type='password'
            name='password'
            id='password'
            placeholder=''
            required
            aria-required='true'
            aria-invalid={Boolean(err)}
            aria-describedby='password'
            disabled={isPending}
          />

          <button
            type='submit'
            className='form-button'
            //className=
            aria-busy={isPending}
          >
            {isPending ? 'Signing in...' : 'Sign In'}
          </button>

          {/* Error message */}
          {err ? <div>{err.message}</div> : null}
        </form>
      </div>
    </>
  );
};

export default SignIn;
