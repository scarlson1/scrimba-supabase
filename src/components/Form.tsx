import { useActionState } from 'react';
import { useAuth } from '../context/AuthContext';
import supabase from '../supabaseClient';

// interface FormProps {
//   metrics: Metric[];
// }

type ErrorState = null | { message: string };

function Form() {
  // { metrics }: FormProps
  const { users, session } = useAuth();

  const [error, submitAction, isPending] = useActionState<ErrorState, any>(
    async (prevState, formData) => {
      // const submittedName = formData.get('name');
      // console.log(submittedName, 'submitted name');
      // const user = users?.find((u) => u.name === submittedName);

      const newDeal = {
        user_id: formData.get('name'),
        value: formData.get('value'),
      };
      console.log('newDeal: ', newDeal, prevState);

      const { error } = await supabase.from('sales_deals').insert(newDeal);

      if (error) return new Error(error.message);
      return null;
    },
    null // initial state
  );

  const currentUser = users?.find((u) => u.id === session?.user?.id);

  return (
    <div className='add-form-container'>
      <form
        aria-label='Add new sales deal'
        aria-describedby='form-description'
        action={submitAction}
      >
        <div id='form-description' className='sr-only'>
          Use this form to add a new sales deal. Select a sales rep and enter
          the amount.
        </div>

        {currentUser?.account_type === 'rep' ? (
          <label htmlFor='deal-name'>
            Name:
            <select
              id='deal-name'
              name='name'
              value={currentUser?.id || ''}
              aria-required='true'
              aria-invalid={error ? 'true' : 'false'}
              disabled={isPending}
            >
              <option key={currentUser.id} value={currentUser.id || ''}>
                {currentUser.name}
              </option>
            </select>
          </label>
        ) : (
          <label htmlFor='deal-name'>
            Name:
            <select
              id='deal-name'
              name='name'
              defaultValue={users?.[0]?.id || ''}
              aria-required='true'
              aria-invalid={error ? 'true' : 'false'}
              disabled={isPending}
            >
              {users?.map((o) => (
                <option key={o.id} value={o.id || ''}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Amount:&nbsp;$
          <input
            id='deal-value'
            type='number'
            name='value'
            defaultValue={0}
            className='amount-input'
            min='0'
            step='10'
            aria-required='true'
            aria-label='Deal amount in dollars'
            disabled={isPending}
          />
        </label>

        <button type='submit' disabled={isPending} aria-busy={isPending}>
          Add Deal
        </button>
      </form>
      {error ? (
        <div role='alert' className='error-message'>
          {error.message}
        </div>
      ) : null}
    </div>
  );
}

export default Form;
