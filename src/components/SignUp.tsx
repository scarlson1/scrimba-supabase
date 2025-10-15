import { useActionState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const SignUp = () => {
  const navigate = useNavigate();
  const { signUpUser } = useAuth();

  const [error, submitAction, isPending] = useActionState<Error | null, any>(
    async (_, formData) => {
      try {
        let email = formData.get('email');
        let password = formData.get('password');
        let name = formData.get('name');
        let accountType = formData.get('account_type');

        let {
          data,
          success,
          error: signUpError,
        } = await signUpUser(email, password, name, accountType);

        console.log(success, data, signUpError);
        if (signUpError) return new Error(signUpError);

        if (success && data?.session) {
          alert('Sign up successful - please verify email');
          navigate('/dashboard', { replace: true });
          return null;
        }

        return null;
      } catch (error) {
        return new Error('An unexpected error occurred. Try again.');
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
          aria-label='Sign up form'
          aria-describedby='form-description'
        >
          <div id='form-description' className='sr-only'>
            Use this form to create a new account. Enter your email and
            password.
          </div>

          <h2 className='form-title'>Sign up today!</h2>
          <p>
            Already have an account?{' '}
            <Link className='form-link' to='/'>
              Sign in
            </Link>
          </p>

          <label htmlFor='name'>Name</label>
          <input
            className='form-input'
            type='text'
            name='name'
            id='name'
            placeholder=''
            required
            aria-required='true'
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'signup-error' : undefined}
            disabled={isPending}
          />

          <label htmlFor='email'>Email</label>
          <input
            className='form-input'
            type='email'
            name='email'
            id='email'
            placeholder=''
            required
            aria-required='true'
            aria-invalid={Boolean(error)}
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
            aria-invalid={Boolean(error)}
            aria-describedby='password'
            disabled={isPending}
          />

          <fieldset
            className='form-fieldset'
            aria-required='true'
            aria-label='Select your role'
          >
            <legend>Select your role</legend>
            <div className='radio-group'>
              <label>
                <input
                  type='radio'
                  name='account_type'
                  value='admin'
                  required
                />{' '}
                Admin
              </label>
              <label>
                <input type='radio' name='account_type' value='rep' required />{' '}
                Sales Rep
              </label>
            </div>
          </fieldset>

          <button
            type='submit'
            className='form-button'
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? 'creating account...' : 'Sign Up'}
          </button>

          {error ? <div>{error.message}</div> : null}
        </form>
      </div>
    </>
  );
};

export default SignUp;
